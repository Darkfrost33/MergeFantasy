// 机器人试玩：估算每段的点击、合成、体力等待和棋盘拥挤程度。
// 高效：几乎不浪费。普通：动作慢，一次连点一串，常顺手合过头，偶尔产错兵。追精锐：普通之上，先凑精锐订单。新手：连点更多、更常合过头、很少去救藤蔓里的免费兵。
require('./rules.js');const {Game,PROJECTS,REGIONS,SIZE}=March;
function play(seed,log,mode=0){
 const casual=mode>0;let burst=0,burstType=0;
 const g=new Game(seed);let dry=null,luck=seed+9;const rnd=()=>(luck=(luck*16807+11)%2147483647)/2147483647;let t=0,wait=0,stuck=0,min=99,marks=[];
 const tick=s=>{if(casual&&s<10)s*=1.6;t+=s;g.tick(s)};
 for(let n=0;n<20000&&!g.done;n++){
  min=Math.min(min,g.free());
  if(g.canBuild()){g.build();tick(4);marks.push(PROJECTS[g.built-1].name+' '+(t/60).toFixed(1)+'分 点'+g.taps+' 体力'+g.energy);continue}
  g.act();const boss=g.mainOpen&&g.orders[4],only=boss,elite=mode===2&&g.orders.find(o=>o?.kind==='elite'),focus=only?[boss]:elite?[elite]:g.orders.slice(0,4).filter(Boolean);
  let s=[4,0,1,2,3].find(i=>g.ready(i)&&(!only||i===4));if(s!==undefined){const b=s===4;g.deliver(s);tick(2.5);if(b)marks.push('  攻克'+REGIONS[g.cleared-1].name+' '+(t/60).toFixed(1)+'分 点'+g.taps+' 体力'+g.energy);continue}
  if(g.gifts.length&&g.free()>1){g.openGift();tick(1);continue}
  // 需求清单，已有的先扣除
  const need={};for(const o of focus)for(const [a,k] of o.needs)need[a+'-'+k]=(need[a+'-'+k]||0)+1;
  const have={};g.cells.forEach(c=>{if(c&&!c.lock&&c.kind==='unit')have[c.id+'-'+c.tier]=(have[c.id+'-'+c.tier]||0)+1});
  let best=null,score=-1;
  for(let a=0;a<SIZE;a++)if(g.movable(a))for(let b=0;b<SIZE;b++)if(g.canMerge(a,b)){
   const p=g.cells[a],web=g.cells[b].lock===1;if(web&&mode===3&&p.kind==='unit'&&(p.uid+g.cells[b].uid)%5>0)continue;let v=web?5:3;
   if(p.kind==='unit'){const k=p.id+'-'+p.tier,spare=(have[k]||0)-(web?1:2);if(spare<(need[k]||0))v=g.free()<2?.5:-1;
    const wants=[1,2,3,4,5].some(q=>q>p.tier&&need[p.id+'-'+q]);if(!wants&&!web&&v>0)v=g.free()<5?1:-1}
   v+=g.near(b).filter(i=>g.cells[i]?.lock===2).length*.3;
   if(v>score){score=v;best=[a,b]}
  }
  if(casual&&burst>0&&g.energy>=(March.COST??1)&&g.free()>1){const i=g.cells.findIndex(c=>c&&!c.lock&&c.kind==='shop'&&c.id===burstType);if(i>=0){burst--;g.tap(i);tick(.5);continue}}
  if(casual&&score<0&&rnd()<(mode===3?.6:.35)){const pairs=[];for(let a=0;a<SIZE;a++)if(g.movable(a))for(let b=a+1;b<SIZE;b++)if(g.canMerge(a,b)&&g.cells[a].kind==='unit'&&g.cells[a].tier<4)pairs.push([a,b]);if(pairs.length){g.move(...pairs[Math.floor(rnd()*pairs.length)]);tick(1.3);continue}}
  if(best&&score>=0){g.move(...best);tick(1.3);continue}
  const jar=g.cells.findIndex(c=>c&&!c.lock&&c.kind==='potion');
  if(jar>=0&&(g.energy<(March.COST??1)||g.free()<3)){g.drink(jar);tick(1);continue}
  if(g.free()<1){let i=-1,k=9;g.cells.forEach((c,n)=>{if(c&&!c.lock&&c.kind==='unit'&&c.tier<k&&!need[c.id+'-'+c.tier]){k=c.tier;i=n}});
   if(i<0)g.cells.forEach((c,n)=>{if(c&&!c.lock&&c.kind==='unit'&&c.tier<k){k=c.tier;i=n}});
   if(i<0){stuck=1;break}g.sell(i);tick(1);continue}
  // 生产缺口最大的兵种
  const gap=[0,0,0,0,0];for(const o of focus)for(const [a,k] of o.needs)gap[a]+=2**(k-1);
  g.cells.forEach(c=>{if(c&&!c.lock&&c.kind==='unit')gap[c.id]-=2**(c.tier-1)});
  let shop=-1,m=-99;g.cells.forEach((c,i)=>{if(c&&!c.lock&&c.kind==='shop'){const v=gap[c.id]+c.tier*.1;if(v>m){m=v;shop=i}}});
  if(g.energy<(March.COST??1)){if(!g.region)throw Error('第一关断粮');dry??={region:g.region+1,step:g.step,steps:REGIONS[g.region].steps,min:+(t/60).toFixed(1),taps:g.taps};if(log==='dry')return dry;tick(15);wait+=15;continue}
  if(casual&&rnd()<.2){const all=g.cells.map((c,i)=>c&&!c.lock&&c.kind==='shop'?i:-1).filter(i=>i>=0);shop=all[Math.floor(rnd()*all.length)]}
  if(casual){burst=(mode===3?4:2)+Math.floor(rnd()*5);burstType=g.cells[shop].id}
  g.tap(shop);tick(.7);
 }
 if(log==="dry")return dry;
 if(log)console.log(marks.join('\n'));
 return {seed,done:g.done,min:+(t/60).toFixed(1),wait:+(wait/60).toFixed(1),taps:g.taps,merges:g.merges,wins:g.wins,left:g.coins,freeMin:min,locked:g.cells.filter(c=>c?.lock).length,stuck}
}
const avgOf=(list,k)=>(list.reduce((n,a)=>n+Number(a[k]),0)/list.length).toFixed(1);
for(const casual of [0,1,2,3]){
 const name=['高效','普通','追精锐','新手'][casual],dry=Array.from({length:40},(_,i)=>play(i*977+3,'dry',casual)).map(d=>d??{region:9,step:0,steps:1,min:0,taps:0}),spread={};
 for(const d of dry){const k=d.region>5?'没用完':'第'+d.region+'关 '+d.step+'/'+d.steps;spread[k]=(spread[k]||0)+1}
 console.log(name,'首次耗尽',spread,'平均',avgOf(dry,'min'),'分钟',avgOf(dry,'taps'),'次点击');
 const all=Array.from({length:40},(_,i)=>play(i*977+3,false,casual));
 console.log(name,'通关',all.filter(a=>a.done).length+'/40','总分钟',avgOf(all,'min'),'其中等体力',avgOf(all,'wait'),'点击',avgOf(all,'taps'),'合成',avgOf(all,'merges'))
}
