// 远征规则：体力生产、合成解锁、订单出战、金币建设。不依赖浏览器，可单独测试。
(root=>{
'use strict';
const W=7,H=7,SIZE=W*H,CAP=100,REGEN=15,BOSS_ENERGY=20;
const MAX={unit:5,part:2,shop:3,potion:3};
const POTION=[0,5,12,28],CHANCE=[0,0,.3,.55],SELL=[0,0,1,2,5,12];
// 锁：0 可用，1 被藤蔓困住（拖同款上去救出），2 迷雾（在旁边合成一次驱散）
// 字母：S盾 B弓 H祭 K刺 F龙，小写为该工坊的零件，p为药水，W为起始工坊
const MAP=[
 'k1 F1 H3 k2 F2 H2 f1',
 'K1 H1 S3 B1 b1 B2 K2',
 'B2 S2 .  .  .  S1 h1',
 'H1 S1 .  W  .  S2 B3',
 'b1 p1 .  .  .  S1 H2',
 'K2 B1 s1 S2 S3 p1 K1',
 'f1 h1 H1 K3 p2 F1 F3'];
const S=0,B=1,P=2,K=3,D=4;
const REGIONS=[
 {name:'林间小径',steps:4,script:[[[S,2]],[[S,1],[S,2]],[[S,3]],[[S,2],[S,2]],[[S,3],[S,1]]],
  boss:[[S,4],[S,2]],pool:[[[S,3]],[[S,2],[S,2]],[[S,3],[S,2]],[[S,2],[S,1]]]},
 {name:'碎石古道',steps:6,script:[[[B,1],[S,2]],[[B,2]],[[S,3],[B,2]],[[B,3]],[[S,2],[B,3]],[[S,4]]],
  boss:[[S,4],[B,4]],pool:[[[S,3],[B,3]],[[B,3],[B,2]],[[S,4]],[[S,3],[S,3]],[[S,2],[B,3]]]},
 {name:'圣泉高地',steps:6,script:[[[P,1],[S,3]],[[P,2]],[[S,3],[P,2]],[[B,3],[P,3]],[[S,3],[B,2],[P,2]],[[P,3]]],
  boss:[[S,4],[B,4],[P,4]],pool:[[[S,3],[B,3],[P,2]],[[P,3],[S,3]],[[B,4]],[[B,3],[P,3]],[[S,4],[P,2]]]},
 {name:'暗影隘口',steps:7,script:[[[K,1],[B,3]],[[K,2],[S,3]],[[K,3]],[[K,3],[P,3]],[[S,3],[B,3],[K,2]],[[K,4]]],
  boss:[[S,5],[K,4]],pool:[[[S,4],[K,3]],[[B,4],[P,2]],[[K,3],[P,3],[S,3]],[[B,3],[K,3]],[[K,4]]]},
 {name:'赤焰王城',steps:7,script:[[[D,1],[S,4]],[[D,2],[P,3]],[[D,3]],[[B,4],[D,2]],[[D,3],[K,3]],[[D,4]]],
  boss:[[S,5],[B,5],[D,4]],pool:[[[D,3],[P,3],[S,3]],[[B,4],[D,3]],[[S,4],[P,4]],[[K,4],[D,2]],[[D,4]]]}
];
const part=(id,tier=1)=>({kind:'part',id,tier}),pot=t=>({kind:'potion',id:0,tier:t});
// clear：需先攻克第几条战线；open：建成后开辟的战线；troop：解锁兵种
const PROJECTS=[
 {name:'搭建前线营地',icon:['castle',0,1],cost:20,clear:0,slot:3,energy:10,gift:[],text:'同时迎战 3 路敌军'},
 {name:'修复箭塔',icon:['tower',0,1],cost:30,clear:0,tower:1,energy:10,gift:[part(S),part(S),pot(1)],text:'前线立起箭塔，送盾卫工坊零件'},
 {name:'弓手营地',icon:['factory',B,1],cost:45,clear:1,open:1,troop:B,energy:15,gift:[part(B),part(B),part(B),part(B)],text:'开辟碎石古道，开始招募弓手'},
 {name:'扩建盾卫营',icon:['factory',S,2],cost:65,clear:1,energy:10,gift:[part(S,2),pot(1)],text:'送盾卫工坊零件，可合成 2 级工坊'},
 {name:'祭司圣所',icon:['factory',P,1],cost:90,clear:2,open:2,troop:P,energy:15,gift:[part(P,2),part(P),part(P)],text:'开辟圣泉高地，开始招募祭司'},
 {name:'前线瞭望台',icon:['tower',0,1],cost:105,clear:2,energy:10,gift:[part(B,2),part(B),pot(2)],text:'送弓手工坊零件和魔晶药水'},
 {name:'影刃据点',icon:['factory',K,1],cost:135,clear:3,open:3,troop:K,energy:15,gift:[part(K,2),part(K),part(K)],text:'开辟暗影隘口，开始招募刺客'},
 {name:'幼龙巢穴',icon:['factory',D,1],cost:180,clear:4,open:4,troop:D,energy:15,gift:[part(D,2),part(D),part(D)],text:'开辟赤焰王城，开始驯养幼龙'}
];
const worth=needs=>needs.reduce((n,[t,k])=>n+2**(k-1),0);
const same=(a,b)=>a&&b&&a.kind===b.kind&&a.id===b.id&&a.tier===b.tier;

class Game{
 constructor(seed=5927){
  Object.assign(this,{seed:seed>>>0,energy:CAP,coins:0,region:0,step:0,cleared:0,built:0,slots:2,tower:false,
   nextId:1,regen:0,scriptAt:0,taps:0,merges:0,wins:0,done:false,gifts:[],orders:[null,null,null],events:[],troops:[S]});
  this.cells=MAP.join(' ').trim().split(/\s+/).map(code=>this._decode(code));
  for(let i=0;i<SIZE;i++)if(this.cells[i]?.lock===2&&this.near(i).some(n=>!this.cells[n]))this.cells[i].lock=1;
  this._refill();
 }
 static load(data){const g=Object.create(Game.prototype);return Object.assign(g,data,{events:[]})}
 save(){const {events,...data}=this;return data}
 _decode(c){
  if(c==='.')return null;
  if(c==='W')return this._piece('shop',S,1);
  const tier=+c[1];
  if(c[0]==='p')return this._piece('potion',0,tier,2);
  const i='SBHKF'.indexOf(c[0]);
  return i>=0?this._piece('unit',i,tier,2):this._piece('part','sbhkf'.indexOf(c[0]),tier,2)
 }
 _piece(kind,id,tier,lock=0){return {uid:this.nextId++,kind,id,tier,lock}}
 _rand(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 _emit(kind,data={}){this.events.push({kind,...data})}
 near(i){const x=i%W,out=[];if(x)out.push(i-1);if(x<W-1)out.push(i+1);if(i>=W)out.push(i-W);if(i<SIZE-W)out.push(i+W);return out}
 free(){return this.cells.filter(c=>!c).length}
 _spot(from){
  let best=-1,score=Infinity;
  for(let i=0;i<SIZE;i++)if(!this.cells[i]){
   const dx=i%W-from%W,dy=(i/W|0)-(from/W|0),d=dx*dx+dy*dy+Math.abs(dx)*.01;
   if(d<score){score=d;best=i}
  }
  return best
 }
 // —— 棋盘
 movable(i){return !!this.cells[i]&&!this.cells[i].lock}
 canMerge(a,b){
  const x=this.cells[a],y=this.cells[b];
  return a!==b&&this.movable(a)&&!!y&&y.lock<2&&same(x,y)&&(x.kind==='part'||x.tier<MAX[x.kind])
 }
 canDrop(a,b){return a!==b&&b>=0&&b<SIZE&&this.movable(a)&&(!this.cells[b]||!this.cells[b].lock||this.canMerge(a,b))}
 move(a,b){
  if(!this.canDrop(a,b))return false;
  if(!this.canMerge(a,b)){
   [this.cells[a],this.cells[b]]=[this.cells[b],this.cells[a]];
   this._emit('move',{from:a,to:b});return true
  }
  const p=this.cells[a],freed=this.cells[b].lock===1;
  // 两个 2 级零件拼成一座真正的工坊
  const made=p.kind==='part'&&p.tier===MAX.part?this._piece('shop',p.id,1):this._piece(p.kind,p.id,p.tier+1);
  this.cells[a]=null;this.cells[b]=made;this.merges++;
  this._emit('merge',{from:a,to:b,freed,piece:made});
  for(const n of this.near(b))if(this.cells[n]?.lock===2){this.cells[n].lock=1;this._emit('reveal',{index:n})}
  return true
 }
 tap(i){
  const p=this.cells[i];
  if(!p||p.lock)return 'no';
  if(p.kind==='shop'){
   if(this.energy<1)return 'energy';
   const to=this._spot(i);if(to<0)return 'full';
   this.energy--;this.taps++;
   const tier=this._rand()<CHANCE[p.tier]?2:1;
   this.cells[to]=this._piece('unit',p.id,tier);
   this._emit('make',{from:i,to,tier});return 'ok'
  }
  return 'no'
 }
 drink(i){
  const p=this.cells[i];if(p?.kind!=='potion'||p.lock)return false;
  this.energy+=POTION[p.tier];this.cells[i]=null;this._emit('drink',{index:i,amount:POTION[p.tier]});return true
 }
 sell(i){
  const p=this.cells[i];if(p?.kind!=='unit'||p.lock)return false;
  this.coins+=SELL[p.tier];this.cells[i]=null;this._emit('sell',{index:i,amount:SELL[p.tier]});return true
 }
 openGift(from=SIZE-4){
  if(!this.gifts.length)return 'none';
  const to=this._spot(from);if(to<0)return 'full';
  const g=this.gifts.shift();this.cells[to]=this._piece(g.kind,g.id,g.tier);
  this._emit('gift',{to});return 'ok'
 }
 // —— 订单
 match(order){
  const used=new Set();
  return order.needs.map(([t,k])=>{
   const i=this.cells.findIndex((c,n)=>c&&!c.lock&&c.kind==='unit'&&c.id===t&&c.tier===k&&!used.has(n));
   if(i>=0)used.add(i);return i
  })
 }
 ready(slot){const o=this.orders[slot];return !!o&&this.match(o).every(i=>i>=0)}
 _make(needs,boss){
  const last=needs[needs.length-1][0],pick=[[K,B,S],[D,S],[B,K],[P,B],[B,S]][last],foe=boss?[S,B,P,K,D][this.region]:pick[this.wins%pick.length===0&&this.orders.some(o=>o?.foe.type===pick[0])?1%pick.length:this.wins%pick.length];
  const v=worth(needs);
  return {id:this.nextId++,needs:needs.slice(),boss,coins:boss?v*2:Math.round(v*1.7)+2,
   foe:{type:foe,tier:boss?5:Math.min(4,2+(v>5)+(v>10)),n:boss?1:Math.min(3,1+(v>3)+(v>8))}}
 }
 _refill(){
  for(let i=0;i<this.slots;i++)if(!this.orders[i]){
   const r=REGIONS[this.region],fought=this.cleared>this.region;
   let o;
   if(!fought&&this.step>=r.steps&&!this.orders.some(x=>x?.boss))o=this._make(r.boss,true);
   else if(this.scriptAt<r.script.length)o=this._make(r.script[this.scriptAt++],false);
   else{
    const shown=new Set(this.orders.filter(Boolean).map(x=>JSON.stringify(x.needs)));
    const list=r.pool.filter(x=>!shown.has(JSON.stringify(x)));
    o=this._make(list[Math.floor(this._rand()*list.length)],false)
   }
   this.orders[i]=o;this._emit('order',{slot:i,order:o})
  }
 }
 deliver(slot){
  const o=this.orders[slot];if(!o)return false;
  const from=this.match(o);if(from.some(i=>i<0))return false;
  for(const i of from)this.cells[i]=null;
  this.coins+=o.coins;this.orders[slot]=null;this.wins++;
  if(!o.boss)this.step=Math.min(REGIONS[this.region].steps,this.step+1);
  this._emit('deliver',{slot,order:o,from,step:this.step});
  if(o.boss){
   this.cleared=this.region+1;this.energy+=BOSS_ENERGY;this.gifts.push(pot(2));
   if(this.cleared===REGIONS.length)this.done=true;
   this._emit('cleared',{region:this.region,done:this.done})
  }
  this._refill();return true
 }
 // —— 建设
 get project(){return PROJECTS[this.built]??null}
 get blocked(){return !!this.project&&this.cleared<this.project.clear}
 canBuild(){return !!this.project&&!this.blocked&&this.coins>=this.project.cost}
 build(){
  if(!this.canBuild())return false;
  const p=this.project;this.coins-=p.cost;this.built++;this.energy+=p.energy;this.gifts.push(...p.gift.map(g=>({...g})));
  if(p.slot)this.slots=p.slot;
  if(p.tower)this.tower=true;
  if(p.troop!==undefined)this.troops.push(p.troop);
  this._emit('built',{project:p});
  if(p.open){
   this.region=p.open;this.step=0;this.scriptAt=0;
   // 新战线立刻出现新兵种订单，优先换掉一张还没凑齐的旧订单
   let n=2;while(n>0&&this.ready(n))n--;
   this.orders[n]=null;this._emit('region',{region:p.open})
  }
  this._refill();return true
 }
 tick(dt){
  if(this.energy>=CAP){this.regen=0;return}
  this.regen+=dt;
  while(this.regen>=REGEN&&this.energy<CAP){this.regen-=REGEN;this.energy++}
 }
}
root.March={BOSS_ENERGY,Game,REGIONS,PROJECTS,W,H,SIZE,CAP,REGEN,MAX,POTION,CHANCE,SELL,worth};
})(globalThis);
