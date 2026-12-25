// 用机器人整局驱动战场，检查站位：后排不越过前排，活人不凭空消失，推进时没人往回跑。
const test=require('node:test'),a=require('node:assert'),fs=require('node:fs');require('./rules.js');
const Theatre=new Function(fs.readFileSync(__dirname+'/theatre.js','utf8')+';return Theatre')(),{Game,REGIONS,SIZE}=March;
test('整局演出的站位与退场',()=>{
 const g=new Game(7),s=new Theatre();s.load(g);g.events=[];let frames=0,ahead=0,back=0,lost=0,deaths=0,maxArmy=0,wait=0,sieges=0;
 const feed=()=>{for(const e of g.events.splice(0)){
  if(e.kind==='deliver')s.deliver(e.slot,e.order,Theatre.at(g.region,e.order.kind==='main'?REGIONS[g.region].steps:e.step),e.turned);
  else if(e.kind==='order')s.order(e.slot,e.order);else if(e.kind==='siege'){s.attack();sieges++}else if(e.kind==='push')s.push(Theatre.at(g.region,e.step));else if(e.kind==='region')s.region_(e.region)}};
 const run=sec=>{for(let t=0;t<sec;t+=1/30){
  const before=new Map(s.army().map(u=>[u.id,u.x])),r=s.region;s.step(1/30);frames++;const dead=new Set(s.events.filter(e=>e.kind==='death').map(e=>e.id));deaths+=dead.size;s.events=[];
  const now=new Map(s.army().map(u=>[u.id,u]));maxArmy=Math.max(maxArmy,now.size);if(s.region!==r)continue;
  for(const [id,x] of before){const u=now.get(id);if(!u){if(!dead.has(id))lost++;continue}if(!s.siege&&u.x<x-1.4)back++}
  const line=s.line();for(const u of now.values())if((u.type===1||u.type===2)&&!u.hero&&u.x>line-8)ahead++;
 }};
 for(let n=0;n<70;n++){
  g.act();if(g.canBuild()){g.build();feed()}
  if(n%12===11){g.tick(50);feed();run(6);g.act()}
  const i=[4,0,1,2,3].find(i=>g.orders[i]&&(i!==4||g.mainOpen)&&!(n%3&&g.orders[i].kind==='elite'));const o=g.orders[i];
  g.cells.forEach((c,k)=>{if(c&&!c.lock&&c.kind!=='shop')g.cells[k]=null});o.needs.forEach(([t,k])=>{g.cells[g.cells.indexOf(null)]=g._piece('unit',t,k)});g.deliver(i);feed();run(2+n%4)
 }
 for(let k=0;k<30&&s.busy;k++){run(1);wait++}
 console.log({frames,sieges,deaths,maxArmy,ahead,back,lost,wait,region:g.region});
 a.equal(lost,0,'有人凭空消失');a.ok(ahead/frames<.01,'后排跑到前面 '+ahead);a.ok(back/frames<.05,'推进时后退 '+back);a.ok(!s.busy&&maxArmy<=14)
});
