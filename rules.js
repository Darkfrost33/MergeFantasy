// 远征规则：体力生产、合成解锁、订单出战、金币建设。不依赖浏览器，可单独测试。
(root=>{
'use strict';
const W=7,H=7,SIZE=W*H,CAP=60,REGEN=15,BOSS_ENERGY=6,COST=2;
// 第一条战线低于 AID_AT 就送 AID，保证不断粮；开辟第二条战线时补到至少 SECOND，从这里开始才会真正用完
const AID_AT=10,AID=20,SECOND=30;
// 反扑：停手或离开 IDLE 秒后开始，每 PUSH 秒丢一步阵地；守住 HOLD 张防守订单即可夺回
const IDLE=30,PUSH=3,HOLD=3,MAIN=4;
const MAX={unit:5,part:2,shop:3,potion:3};
const POTION=[0,3,8,20],CHANCE=[0,0,.3,.55],SELL=[0,0,1,2,5,12];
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
 {name:'搭建前线营地',icon:['castle',0,1],cost:20,clear:0,slot:4,energy:4,gift:[],text:'多接一张战线订单'},
 {name:'修复箭塔',icon:['tower',0,1],cost:30,clear:0,tower:1,energy:4,gift:[part(S),part(S),pot(1)],text:'前线立起箭塔，送盾卫工坊零件'},
 {name:'弓手营地',icon:['factory',B,1],cost:45,clear:1,open:1,troop:B,energy:4,gift:[part(B),part(B),part(B),part(B)],text:'开辟碎石古道，开始招募弓手'},
 {name:'扩建盾卫营',icon:['factory',S,2],cost:65,clear:1,energy:4,gift:[part(S,2),pot(1)],text:'送盾卫工坊零件，可合成 2 级工坊'},
 {name:'祭司圣所',icon:['factory',P,1],cost:90,clear:2,open:2,troop:P,energy:4,gift:[part(P,2),part(P),part(P)],text:'开辟圣泉高地，开始招募祭司'},
 {name:'前线瞭望台',icon:['tower',0,1],cost:105,clear:2,energy:4,gift:[part(B,2),part(B),pot(2)],text:'送弓手工坊零件和魔晶药水'},
 {name:'影刃据点',icon:['factory',K,1],cost:135,clear:3,open:3,troop:K,energy:4,gift:[part(K,2),part(K),part(K)],text:'开辟暗影隘口，开始招募刺客'},
 {name:'幼龙巢穴',icon:['factory',D,1],cost:180,clear:4,open:4,troop:D,energy:4,gift:[part(D,2),part(D),part(D)],text:'开辟赤焰王城，开始驯养幼龙'}
];
// 防守订单：量小、要得急，按已解锁兵种挑
const DEFEND=[[[S,2]],[[S,1],[S,1]],[[S,2],[S,1]],[[S,3]],[[B,2],[S,1]],[[S,2],[B,1]],[[P,2]],[[S,2],[P,1]],[[K,2]],[[S,2],[K,1]],[[D,2]],[[D,1],[S,2]]];
const worth=needs=>needs.reduce((n,[t,k])=>n+2**(k-1),0);
const same=(a,b)=>a&&b&&a.kind===b.kind&&a.id===b.id&&a.tier===b.tier;

class Game{
 constructor(seed=5927){
  Object.assign(this,{seed:seed>>>0,energy:CAP,coins:0,region:0,step:0,cleared:0,built:0,slots:3,tower:false,
   nextId:1,regen:0,scriptAt:0,taps:0,merges:0,wins:0,done:false,gifts:[],orders:[null,null,null,null,null],idle:0,nextPush:0,siege:null,stash:null,eliteAt:3,events:[],troops:[S]});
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
   if(this.energy<COST)return 'energy';
   const to=this._spot(i);if(to<0)return 'full';
   this.energy-=COST;this.taps++;
   const tier=this._rand()<CHANCE[p.tier]?2:1;
   this.cells[to]=this._piece('unit',p.id,tier);
   this._emit('make',{from:i,to,tier});
   if(!this.region&&this.energy<AID_AT){this.energy+=AID;this._emit('aid',{amount:AID})}
   return 'ok'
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
 get mainOpen(){return this.cleared<=this.region&&this.step>=REGIONS[this.region].steps&&!this.siege}
 ready(slot){const o=this.orders[slot];return !!o&&(slot!==MAIN||this.mainOpen)&&this.match(o).every(i=>i>=0)}
 _make(needs,kind){
  const last=needs[needs.length-1][0],v=worth(needs),pick=[[K,B,S],[D,S],[B,K],[P,B],[B,S]][last];
  const foe=kind==='main'?[S,B,P,K,D][this.region]:pick[this.nextId%pick.length];
  const coins=kind==='main'?v*2:kind==='elite'?Math.round(v*2.2):Math.round(v*1.7)+2;
  return {id:this.nextId++,needs:needs.slice(),kind,coins,gift:kind==='elite'?pot(2):null,
   foe:{type:foe,tier:kind==='main'||kind==='elite'?5:Math.min(4,2+(v>5)+(v>10)),n:kind==='main'||kind==='elite'?1:Math.min(2,1+(v>5))}}
 }
 _fresh(list){
  const shown=new Set(this.orders.filter(Boolean).map(x=>JSON.stringify(x.needs)));
  const left=list.filter(x=>!shown.has(JSON.stringify(x)));
  return left[Math.floor(this._rand()*left.length)]??list[0]
 }
 _elite(){
  const t=this.troops[this.eliteTurn=((this.eliteTurn??-1)+1)%this.troops.length];
  return this._make([[t,5]],'elite')
 }
 _put(i,o){this.orders[i]=o;this._emit('order',{slot:i,order:o})}
 _refill(){
  const r=REGIONS[this.region];
  for(let i=0;i<this.slots;i++)if(!this.orders[i]){
   const elite=this.orders.some(o=>o?.kind==='elite');
   if(this.siege)this._put(i,elite?this._make(this._fresh(DEFEND.filter(n=>n.every(([t])=>this.troops.includes(t)))),'defend'):this._elite());
   else if(!elite&&this.region>0&&this.wins>=this.eliteAt){this.eliteAt=this.wins+8;this._put(i,this._elite())}
   else this._put(i,this._make(this.scriptAt<r.script.length?r.script[this.scriptAt++]:this._fresh(r.pool),'normal'))
  }
  if(this.mainOpen&&!this.orders[MAIN])this._put(MAIN,this._make(r.boss,'main'))
 }
 deliver(slot){
  const o=this.orders[slot];if(!this.ready(slot))return false;
  const from=this.match(o),max=REGIONS[this.region].steps,sieged=!!this.siege;
  for(const i of from)this.cells[i]=null;
  this.coins+=o.coins;this.orders[slot]=null;this.wins++;
  if(o.gift)this.gifts.push({...o.gift});
  let turned=false;
  if(this.siege){
   const s=this.siege;
   if(o.kind==='elite'){this.step=Math.min(max,s.from+2);turned=true}
   else{s.hold++;this.step=Math.max(this.step,Math.round(this.step+(s.from-this.step)/(HOLD+1-s.hold)));turned=s.hold>=HOLD}
  }else if(o.kind!=='main')this.step=Math.min(max,this.step+(o.kind==='elite'?2:1));
  this._emit('deliver',{slot,order:o,from,step:this.step,gift:o.gift?1:0,sieged,turned});
  if(o.kind==='main'){
   this.cleared=this.region+1;this.energy+=BOSS_ENERGY;this.gifts.push(pot(2));
   if(this.cleared===REGIONS.length)this.done=true;
   this._emit('cleared',{region:this.region,done:this.done,gift:1})
  }
  if(turned)this._relieve(o.kind==='elite');
  this._refill();return true
 }
 // —— 敌军反扑
 act(){this.idle=0;this.nextPush=0}
 get threat(){return this.wins>=2&&!this.siege&&this.idle>=IDLE-10?Math.max(0,Math.ceil(IDLE-this.idle)):null}
 _besiege(){
  this.siege={from:this.step,hold:0};this.stash=this.orders.slice(0,MAIN);
  this._emit('siege');
  for(let i=0;i<MAIN;i++)if(this.orders[i]?.kind==='elite')this.stash[i]=null;else this.orders[i]=null;
  // 精锐订单固定留一张，它就是翻盘的机会
  if(!this.orders.slice(0,MAIN).some(Boolean))this._put(this.slots-1,this._elite());
  this._refill()
 }
 _relieve(elite){
  const old=this.stash;this.siege=this.stash=null;this._emit('relieved',{elite,step:this.step});
  for(let i=0;i<this.slots;i++){
   if(this.orders[i]?.kind==='elite'&&!old[i])continue;
   this.orders[i]=null;if(old[i])this._put(i,old[i])
  }
 }
 _idle(dt){
  this.idle+=dt;if(this.wins<2||this.idle<IDLE)return;
  if(!this.siege)this._besiege();
  if(!this.nextPush)this.nextPush=IDLE;
  const old=this.step;
  while(this.nextPush<=this.idle){this.nextPush+=PUSH;this.step=Math.max(0,this.step-1)}
  if(this.step!==old)this._emit('push',{step:this.step})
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
  this._emit('built',{project:p,gift:p.gift.length});
  if(p.open){
   if(p.open===1&&this.energy<SECOND){const n=SECOND-this.energy;this.energy=SECOND;this._emit('aid',{amount:n})}
   if(this.siege)this._relieve(false);
   this.region=p.open;this.step=0;this.scriptAt=0;
   // 新战线立刻出现新兵种订单，优先换掉一张还没凑齐的旧订单
   let n=this.slots-1;while(n>0&&(this.ready(n)||this.orders[n]?.kind==='elite'))n--;
   this.orders[n]=null;this.orders[MAIN]=null;this._emit('region',{region:p.open})
  }
  this._refill();return true
 }
 tick(dt){
  this._idle(dt);
  if(this.energy>=CAP){this.regen=0;return}
  this.regen+=dt;
  while(this.regen>=REGEN&&this.energy<CAP){this.regen-=REGEN;this.energy++}
 }
}
root.March={AID,AID_AT,SECOND,COST,IDLE,PUSH,HOLD,MAIN,BOSS_ENERGY,Game,REGIONS,PROJECTS,W,H,SIZE,CAP,REGEN,MAX,POTION,CHANCE,SELL,worth};
})(globalThis);
