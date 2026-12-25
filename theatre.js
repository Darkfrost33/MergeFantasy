// 战场纯演出。每张订单占一条路，胜负早已决定，这里只负责好看。
class Theatre{
 constructor(){this.units=[];this.structures=[];this.events=[];this.queues=[[],[],[]];this.winner=null;this.time=0;this.front=150;this.goal=150;this.id=0;this.region=0;this.tower=false;this.onRegion=null;this.lanes=[0,1,2].map(n=>({n,queue:[],order:null,fight:null}))}
 static ROWS=[.13,.5,.87];
 static at(region,step){return 150+step/March.REGIONS[region].steps*545}
 load(g){
  this.units=[];this.region=g.region;this.tower=g.tower;this.build(g.cleared>g.region);
  this.front=this.goal=Theatre.at(g.region,g.step);
  for(const l of this.lanes){l.queue=[];l.fight=null;l.order=null}
  g.troops.forEach((t,i)=>{if(i<3)this.spawn(0,t,2,this.front-52-(i%2)*14,i)});
  g.orders.forEach((o,i)=>{if(o)this.foes(this.lanes[i],o,true)})
 }
 build(fallen=false){
  const mk=(team,base,x,hp=100)=>({id:++this.id,team,type:6,tier:0,base,x,y:.5,hp,maxHp:100,fire:0,hit:0});
  this.structures=[mk(0,true,46),mk(1,this.region===4,800,fallen?0:100)];
  if(this.tower)this.structures.push(mk(0,false,118))
 }
 raise(){this.tower=true;this.build(this.structures[1].hp<=0)}
 spawn(team,type,tier,x,lane,hero=false){
  const u={id:++this.id,team,type,tier,hero,x,to:x,y:Theatre.ROWS[lane],lane,hp:100,maxHp:100,flying:type===4,face:team?-1:1,
   moving:false,fire:0,hit:0,block:0,heal:0,cast:0,burn:0,leap:0,windup:0,wait:0,speed:team?70:125,gone:false};
  this.units.push(u);return u
 }
 emit(kind,u,v=u,more={}){this.events.push({kind,id:u.id,team:u.team,type:u.type,tier:u.tier,x:u.x,y:u.y,hero:!!u.hero,base:!!u.base,flying:!!u.flying,
  target:v.id,tx:v.x,ty:v.y,targetType:v.type,targetFlying:!!v.flying,effect:kind,duration:.2,...more})}
 foes(lane,o,instant=false){
  lane.order=o;
  for(let i=0;i<o.foe.n;i++){
   const home=42+lane.n%2*12+i*25,u=this.spawn(1,o.foe.type,o.foe.tier,this.front+(instant?home:185+i*25),lane.n,o.boss);u.home=home
  }
 }
 // 来自规则层的事件
 order(slot,o){this.lanes[slot].queue.push({kind:'foes',o})}
 deliver(slot,o,front){this.lanes[slot].queue.push({kind:'fight',o,front})}
 region_(n){for(const l of this.lanes)l.queue.push({kind:'gate',n})}
 // 玩家连续交付时，积压越多播得越快，战场始终跟得上棋盘
 get backlog(){return Math.max(...this.lanes.map(l=>l.queue.filter(j=>j.kind==='fight').length))}
 get busy(){return this.lanes.some(l=>l.fight||l.queue.length)}
 start(lane,job){
  const order=[0,3,4,1,2],list=job.o.needs.slice().sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
  const old=this.units.filter(u=>!u.team&&u.lane===lane.n&&!u.gone);
  old.forEach(u=>{u.gone=true});
  const foes=this.units.filter(u=>u.team&&u.lane===lane.n&&!u.gone);
  const crew=list.map(([t,k],i)=>{const u=this.spawn(0,t,k,this.front-168-i*30,lane.n,k===5);u.slot=i;return u});
  const strikes=job.o.boss?5.2:3.3;
  lane.fight={crew,foes,front:job.front,boss:job.o.boss,hurt:Math.ceil(foes.length*100/(crew.length*strikes)),age:0}
 }
 strike(f,u,list){
  const v=list.reduce((a,b)=>!a||Math.abs(b.x-u.x)<Math.abs(a.x-u.x)?b:a,null);if(!v)return;
  u.fire=.24;u.face=v.x>u.x?1:-1;
  const effect=['bash','arrow','staff','slash','flame'][u.type];
  if(u.type===2){
   const pal=(u.team?f.foes:f.crew).filter(a=>a!==u&&a.hp>0&&a.hp<96).sort((a,b)=>a.hp-b.hp)[0];
   if(pal){pal.hp=Math.min(100,pal.hp+30);pal.heal=.55;u.cast=.38;this.emit('heal',u,pal,{duration:.38})}
  }
  this.emit('attack',u,v,{effect,endX:v.x+u.face*14,hits:list.length,duration:effect==='arrow'?.2:.12});
  if(u.team){
   v.hp=Math.max(38,v.hp-9);v.hit=.16;
   if(v.type===0){v.block=.4;this.emit('block',v,u)}
  }else{
   for(const x of effect==='flame'?list:[v]){x.hp-=effect==='flame'?f.hurt*1.2/list.length+6:f.hurt;x.hit=.18;if(effect==='flame')x.burn=.8}
  }
 }
 fight(lane,dt){
  const f=lane.fight;f.age+=dt;
  const reach=[27,88,78,26,78],live=f.foes.filter(u=>u.hp>0);
  if(live.length){
   const edge=Math.min(...live.map(u=>u.x));
   for(const u of f.crew){
    u.to=edge-reach[u.type]-f.crew.filter(a=>a.slot<u.slot&&reach[a.type]<=reach[u.type]).length*(reach[u.type]>50?8:19);
    if(u.x>=u.to-3){u.wait-=dt;if(u.wait<=0){u.wait=.52+u.slot*.07;this.strike(f,u,live.filter(a=>a.hp>0))}}
   }
   const near=f.crew.filter(u=>edge-u.x<105);
   if(near.length)for(const u of live){u.wait-=dt;if(u.wait<=0){u.wait=.95+u.id%3*.13;this.strike(f,u,near)}}
   // 演出有上限，绝不让玩家等
   if(f.age>(f.boss?6:4.4))live.forEach(u=>u.hp=0);
   for(const u of f.foes)if(u.hp<=0&&!u.gone){u.gone=true;u.dead=true;this.emit('death',u)}
   return
  }
  if(f.boss){const t=this.structures[1];t.hp=0;this.emit('tower',t);this.emit('tower',t,t,{base:true})}
  this.goal=Math.max(this.goal,f.front);
  f.crew.forEach(u=>{u.hp=100});lane.fight=null;lane.order=null
 }
 step(dt){
  this.time+=dt;
  const gate=this.lanes.every(l=>!l.fight&&l.queue[0]?.kind==='gate');
  if(gate){const n=this.lanes[0].queue[0].n;this.lanes.forEach(l=>l.queue.shift());this.enter(n)}
  for(const l of this.lanes){
   while(!l.fight&&l.queue.length&&l.queue[0].kind!=='gate'){
    const job=l.queue.shift();
    if(job.kind==='foes'){this.units.forEach(u=>{if(u.team&&u.lane===l.n)u.gone=u.dead=true});this.foes(l,job.o)}else this.start(l,job)
   }
   if(l.fight)this.fight(l,dt)
  }
  this.front+=(this.goal-this.front)*(1-Math.exp(-dt*1.7));
  const guard=[0,0,0];
  for(const u of this.units){
   for(const k of ['fire','hit','block','heal','cast','burn'])u[k]=Math.max(0,u[k]-dt);
   const fighting=this.lanes[u.lane].fight;
   if(u.gone&&!u.team)u.to=this.front-260;
   else if(u.team)u.to=this.front+u.home;
   else if(!fighting?.crew.includes(u))u.to=this.front-48-u.lane%2*12-24*guard[u.lane]++;
   if(u.team&&fighting)u.to=u.x;
   const d=u.to-u.x,m=Math.min(Math.abs(d),u.speed*dt);
   u.moving=Math.abs(d)>1.5;u.x+=Math.sign(d)*m;
   u.face=u.moving&&(!u.team)&&d<0&&u.gone?-1:u.team?-1:1
  }
  this.units=this.units.filter(u=>!u.dead&&!(u.gone&&u.x<this.front-200))
 }
 enter(n){
  const keep=[0,1,2].map(l=>this.units.find(u=>!u.team&&u.lane===l&&!u.gone)),orders=this.lanes.map(l=>l.order);
  this.region=n;this.units=[];this.build();this.front=this.goal=150;
  keep.forEach((u,l)=>{if(u)this.spawn(0,u.type,u.tier,40-l*20,l,u.hero)});
  // 已被换掉的那张订单会在队列里带来新的敌军
  orders.forEach((o,l)=>{if(o&&!this.lanes[l].queue.some(q=>q.kind==='foes'))this.foes(this.lanes[l],o)});
  this.onRegion?.(n)
 }
}
