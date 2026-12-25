// 战场纯演出，胜负由规则层决定。
// 站位原则：盾卫顶在最前，刺客跟上，幼龙居中，弓手和祭司始终在后排；没有人会掉头跑出战场。
const MELEE=t=>t===0||t===3;
class Theatre{
 constructor(){Object.assign(this,{units:[],structures:[],events:[],queues:[[],[],[]],winner:null,time:0,front:150,goal:150,id:0,region:0,tower:false,onRegion:null,siege:false,queue:[],fights:[]})}
 static ROWS=[.13,.5,.87];
 static DEPTH=[26,82,100,42,62];
 static CAP=8;
 static at(region,step){return 150+step/March.REGIONS[region].steps*545}
 load(g){
  Object.assign(this,{units:[],queue:[],fights:[],region:g.region,tower:g.tower,siege:!!g.siege});
  this.build(g.cleared>g.region);this.front=this.goal=Theatre.at(g.region,g.step);
  this.spawn(0,0,2,this.front-30,1);
  if(g.wins>1)this.spawn(0,0,2,this.front-30,0);
  g.troops.forEach((t,i)=>{if(i)this.spawn(0,t,2,this.front-Theatre.DEPTH[t],[2,0,1,2][i-1])});
  g.orders.forEach((o,i)=>{if(o&&(i!==March.MAIN||g.mainOpen))this.foes(i,o,true)});
  if(this.siege)this.horde(true)
 }
 build(fallen=false){
  const mk=(team,base,x,hp=100)=>({id:++this.id,team,type:6,tier:0,base,x,y:.5,hp,maxHp:100,fire:0,hit:0});
  this.structures=[mk(0,true,46),mk(1,this.region===4,800,fallen?0:100)];
  if(this.tower)this.structures.push(mk(0,false,118))
 }
 raise(){this.tower=true;this.build(this.structures[1].hp<=0)}
 spawn(team,type,tier,x,row,more={}){
  const u={id:++this.id,team,type,tier,hero:false,x,to:x,y:Theatre.ROWS[row],row,hp:100,maxHp:100,flying:type===4,face:team?-1:1,slot:-1,
   moving:false,fire:0,hit:0,block:0,heal:0,cast:0,burn:0,leap:0,windup:0,wait:Math.random()*.8,speed:team?105:MELEE(type)?150:118,...more};
  this.units.push(u);return u
 }
 emit(kind,u,v=u,more={}){this.events.push({kind,id:u.id,team:u.team,type:u.type,tier:u.tier,x:u.x,y:u.y,hero:!!u.hero,base:!!u.base,flying:!!u.flying,
  target:v.id,tx:v.x,ty:v.y,targetType:v.type,targetFlying:!!v.flying,effect:kind,duration:.2,...more})}
 army(){return this.units.filter(u=>!u.team)}
 foes(slot,o,instant){
  for(const u of this.units)if(u.team&&u.slot===slot)this.kill(u);
  const row=slot===March.MAIN?1:slot%3,at=Math.max(this.front,this.goal);
  for(let i=0;i<o.foe.n;i++)this.spawn(1,o.foe.type,o.foe.tier,at+(instant?60:190)+i*22,row,{slot,back:slot===3?26:slot===March.MAIN?18:0,hero:o.kind==='main'})
 }
 horde(instant){for(let i=0;i<6;i++)this.spawn(1,[3,0,3,0,1,1][i],3,this.front+(instant?50:185)+i*14,i%3,{slot:9,back:0})}
 kill(u){if(u.dead)return;u.dead=true;u.hp=0;this.emit('death',u)}
 // —— 规则层送来的事件
 order(slot,o,open=true){if(open)this.queue.push({kind:'foes',slot,o})}
 deliver(slot,o,front,turned){this.queue.push({kind:'fight',slot,o,front,turned})}
 attack(front){this.queue.push({kind:'siege',front})}
 push(front){this.queue.push({kind:'push',front})}
 region_(n){this.queue.push({kind:'gate',n})}
 get busy(){return this.fights.length>0||this.queue.length>0}
 get backlog(){return Math.max(0,this.queue.filter(j=>j.kind==='fight').length-1)}
 start({slot,o,front,turned}){
  const sweep=turned,row=slot===March.MAIN?1:slot%3;
  const foes=this.units.filter(u=>u.team&&!u.dead&&(u.slot===slot||(sweep&&u.slot!==March.MAIN)||(this.siege&&u.slot===9&&u.row===row)));
  const order=[0,3,4,1,2],list=o.needs.slice().sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
  let gap=0;
  const crew=list.map(([t,k],i)=>{
   const hero=k===5,u=this.spawn(0,t,k,this.front-172-(gap+=i?30:0),row,{hero,wait:.1+i*.12,fresh:true});
   if(o.kind==='elite'){u.x=this.front-(MELEE(t)?6:52);u.row=1;u.y=.5;this.emit('hero',u)}
   return u});
  // 队伍满员时，等级最低的老兵跟着冲锋并战死在前线，而不是掉头离场
  const army=this.army().filter(u=>!crew.includes(u)),over=army.length+crew.length-Theatre.CAP,shields=army.concat(crew).filter(u=>u.type===0).length;
  let spare=shields-2;const doomed=[],extra=Math.max(over,Math.min(2,shields-4));
  for(const u of army.slice().sort((a,b)=>(b.type===0&&shields>4)-(a.type===0&&shields>4)||a.tier-b.tier||a.id-b.id)){if(doomed.length>=extra)break;if(u.type===0&&spare--<=0)continue;if(!u.doom){u.doom=1;doomed.push(u)}}
  this.fights.push({slot,row,foes,crew,doomed,front,turned,main:o.kind==='main',elite:o.kind==='elite',age:0,hurt:Math.ceil(Math.max(1,foes.length)*100/(crew.length*(o.kind==='main'?5.2:3.3)))})
 }
 strike(f,u,list,harm=true){
  const v=list.reduce((a,b)=>!a||Math.abs(b.x-u.x)+Math.abs(b.y-u.y)*30<Math.abs(a.x-u.x)+Math.abs(a.y-u.y)*30?b:a,null);if(!v)return;
  u.fire=.24;const effect=['bash','arrow','staff','slash','flame'][u.type];
  if(u.type===2){
   const pal=this.units.filter(a=>a.team===u.team&&a!==u&&!a.dead&&a.hp<96&&Math.abs(a.x-u.x)<120).sort((a,b)=>a.hp-b.hp)[0];
   if(pal){pal.hp=Math.min(100,pal.hp+30);pal.heal=.55;u.cast=.38;this.emit('heal',u,pal,{duration:.38});return}
  }
  this.emit('attack',u,v,{effect,endX:v.x+u.face*14,hits:list.length,duration:effect==='arrow'?.22:.12});
  if(!u.team&&harm)for(const x of effect==='flame'?list:[v]){x.hp-=effect==='flame'?f.hurt*1.2/list.length+6:f.hurt;x.hit=.18;if(effect==='flame')x.burn=.8}
  else{v.hp=Math.max(38,v.hp-(u.team?9:3));v.hit=.16;if(v.type===0&&u.type===1){v.block=.4;this.emit('block',v,u)}}
 }
 fight(f,dt){
  f.age+=dt;
  const live=f.foes.filter(u=>!u.dead),line=this.line();
  if(live.length){
   const edge=Math.min(...live.map(u=>u.x));
   for(const u of f.crew){
    if(u.dead)continue;
    const spot=MELEE(u.type)||u.type===4;
    if(spot)u.to=edge-(u.type===4?64:27)-f.crew.filter(a=>MELEE(a.type)&&f.crew.indexOf(a)<f.crew.indexOf(u)).length*17;
    if(Math.abs(u.x-u.to)<5||(!spot&&edge-u.x<135)){u.wait-=dt;if(u.wait<=0){u.wait=.5;this.strike(f,u,live.filter(a=>a.hp>0))}}
   }
   // 后排老兵原地掩护射击
   for(const u of this.army())if(!f.crew.includes(u)&&!MELEE(u.type)&&edge-u.x<140){u.wait-=dt;if(u.wait<=0){u.wait=1.1;this.strike(f,u,live,false)}}
   for(const u of f.doomed)if(MELEE(u.type)&&!u.dead)u.to=edge-25;
   const near=this.army().filter(u=>!u.dead&&edge-u.x<70).concat(f.crew.filter(u=>!u.dead&&edge-u.x<100));
   if(near.length)for(const u of live){u.wait-=dt;if(u.wait<=0){u.wait=.95+u.id%3*.13;this.strike(f,u,near)}}
   f.doomed.forEach((u,i)=>{if(!u.dead&&f.age>1.5+i*.35){const by=live[0];this.emit('attack',by,u,{effect:['bash','arrow','staff','slash','flame'][by.type],endX:u.x,hits:1});this.kill(u)}});
   if(f.age>(f.main?6:4.4))live.forEach(u=>u.hp=0);
   for(const u of f.foes)if(u.hp<=0)this.kill(u);
   return false
  }
  f.doomed.forEach(u=>this.kill(u));
  if(f.main){const t=this.structures[1];t.hp=0;this.emit('tower',t);this.emit('tower',t,t,{base:true})}
  if(f.turned){this.siege=false;for(const u of this.units)if(u.team&&u.slot===9)this.kill(u)}
  this.goal=this.siege?f.front:Math.max(this.goal,f.front);
  for(const u of f.crew){
   u.hp=100;const n=[0,1,2].map(r=>this.army().filter(a=>a!==u&&a.row===r&&(a.type===u.type?2:MELEE(a.type)===MELEE(u.type))).length);
   if(!u.hero||n[u.row]>1)u.row=n.indexOf(Math.min(...n))
  }
  return true
 }
 // 前排所在的位置，后排任何时候都不得越过
 line(){const s=this.army().filter(u=>!u.dead&&u.type===0);const m=s.length?s:this.army().filter(u=>!u.dead&&u.type===3);return m.length?Math.max(...m.map(u=>u.x)):Infinity}
 run(j){
  if(j.kind==='foes')this.foes(j.slot,j.o);
  else if(j.kind==='fight')this.start(j);
  else if(j.kind==='siege'){this.siege=true;for(const u of this.units)if(u.team&&u.slot!==March.MAIN)u.slot=9;this.horde()}
  else if(j.kind==='push')this.goal=j.front
 }
 step(dt){
  this.time+=dt;
  while(this.queue.length){
   const j=this.queue[0];
   if(j.kind==='gate'){if(this.fights.length)break;this.queue.shift();this.enter(j.n);continue}
   // 同一路要等上一仗打完；翻盘的一仗要等所有人就位
   if((j.kind==='fight'||j.kind==='foes')&&this.fights.some(f=>f.slot===j.slot||f.turned||j.turned))break;
   if(j.kind==='siege'&&this.fights.length)break;
   this.queue.shift();this.run(j)
  }
  this.fights=this.fights.filter(f=>!this.fight(f,dt));
  this.front+=(this.goal-this.front)*(1-Math.exp(-dt*(this.siege?1.1:1.7)));
  // 没有战斗时也保持对峙；反扑时两军短兵相接
  if(this.siege&&!this.fights.length){
   const a=this.army(),e=this.units.filter(u=>u.team&&!u.dead);
   for(const u of this.units){u.wait-=dt;if(u.wait<=0){u.wait=.8+Math.random()*.9;const t=(u.team?a:e).filter(v=>Math.abs(v.x-u.x)<(MELEE(u.type)?46:150));if(t.length)this.strike({hurt:0},u,t,false)}}
  }
  const seat={},line=this.line();
  for(const u of this.units){
   for(const k of ['fire','hit','block','heal','cast','burn'])u[k]=Math.max(0,u[k]-dt);
   const f=this.fights.find(f=>f.crew.includes(u)||f.foes.includes(u)||f.doomed.includes(u));
   const key=u.team+'-'+u.row+'-'+u.type,n=seat[key]=(seat[key]??-1)+1;
   if(u.team){
    if(!f)u.to=this.front+(this.siege?Theatre.DEPTH[u.type]*.55-6:Theatre.DEPTH[u.type]+14)+n*20+(u.back||0)
   }else{
    const post=this.front-Theatre.DEPTH[u.type]*(this.siege?.85:1)-n*(MELEE(u.type)?15:11);
    if(!f||!(MELEE(u.type)||u.type===4))u.to=post;
    if(!MELEE(u.type)&&!u.hero)u.to=Math.min(u.to,line-(u.type===4?24:34));
   }
   const d=u.to-u.x,fall=!u.team&&d<0&&!this.siege; // 归队时面朝敌人慢慢退半步
   const m=Math.min(Math.abs(d),(fall?38:f?u.speed:Math.max(u.speed,Math.abs(d)*1.7))*dt);
   u.y+=Math.max(-dt,Math.min(dt,Theatre.ROWS[u.row]-u.y));
   u.moving=Math.abs(d)>1.5;u.x+=Math.sign(d)*m;u.face=u.team?-1:1
  }
  this.units=this.units.filter(u=>!u.dead)
 }
 enter(n){
  const keep=this.army().sort((a,b)=>b.tier-a.tier),pick=keep.filter(u=>u.type===0).slice(0,2);
  for(const u of keep)if(pick.length<6&&!pick.includes(u))pick.push(u);
  this.region=n;this.siege=false;const foes=this.units.filter(u=>u.team&&u.slot<4&&!u.dead);
  this.units=[];this.build();this.front=this.goal=150;
  pick.forEach(u=>this.spawn(0,u.type,u.tier,150-Theatre.DEPTH[u.type]-70,u.row,{hero:u.hero}));
  foes.forEach(u=>this.spawn(1,u.type,u.tier,340,u.row,{slot:u.slot,back:u.back}));
  this.onRegion?.(n)
 }
}
