// 机器人试玩：估算每段的点击、合成、体力等待和棋盘拥挤程度。
require('./rules.js');const {Game,PROJECTS,REGIONS,SIZE}=March;
function play(seed,log){
 const g=new Game(seed);let t=0,wait=0,stuck=0,min=99,marks=[];
 const tick=s=>{t+=s;g.tick(s)};
 for(let n=0;n<20000&&!g.done;n++){
  min=Math.min(min,g.free());
  if(g.canBuild()){g.build();tick(4);marks.push(PROJECTS[g.built-1].name+' '+(t/60).toFixed(1)+'分 点'+g.taps+' 体力'+g.energy);continue}
  const boss=g.orders.find(o=>o?.boss),focus=g.orders.filter(o=>o&&(!boss||o.boss));
  let s=[0,1,2].find(i=>g.ready(i)&&(!boss||g.orders[i].boss));if(s!==undefined){const b=g.orders[s].boss;g.deliver(s);tick(2.5);if(b)marks.push('  攻克'+REGIONS[g.cleared-1].name+' '+(t/60).toFixed(1)+'分 点'+g.taps+' 体力'+g.energy);continue}
  if(g.gifts.length&&g.free()>1){g.openGift();tick(1);continue}
  // 需求清单，已有的先扣除
  const need={};for(const o of focus)for(const [a,k] of o.needs)need[a+'-'+k]=(need[a+'-'+k]||0)+1;
  const have={};g.cells.forEach(c=>{if(c&&!c.lock&&c.kind==='unit')have[c.id+'-'+c.tier]=(have[c.id+'-'+c.tier]||0)+1});
  let best=null,score=-1;
  for(let a=0;a<SIZE;a++)if(g.movable(a))for(let b=0;b<SIZE;b++)if(g.canMerge(a,b)){
   const p=g.cells[a],web=g.cells[b].lock===1;let v=web?5:3;
   if(p.kind==='unit'){const k=p.id+'-'+p.tier,spare=(have[k]||0)-(web?1:2);if(spare<(need[k]||0))v=g.free()<2?.5:-1;
    const wants=[1,2,3,4,5].some(q=>q>p.tier&&need[p.id+'-'+q]);if(!wants&&!web&&v>0)v=g.free()<5?1:-1}
   v+=g.near(b).filter(i=>g.cells[i]?.lock===2).length*.3;
   if(v>score){score=v;best=[a,b]}
  }
  if(best&&score>=0){g.move(...best);tick(1.3);continue}
  const jar=g.cells.findIndex(c=>c&&!c.lock&&c.kind==='potion');
  if(jar>=0&&(g.energy<20||g.free()<3)){g.drink(jar);tick(1);continue}
  if(g.free()<1){let i=-1,k=9;g.cells.forEach((c,n)=>{if(c&&!c.lock&&c.kind==='unit'&&c.tier<k&&!need[c.id+'-'+c.tier]){k=c.tier;i=n}});
   if(i<0)g.cells.forEach((c,n)=>{if(c&&!c.lock&&c.kind==='unit'&&c.tier<k){k=c.tier;i=n}});
   if(i<0){stuck=1;break}g.sell(i);tick(1);continue}
  // 生产缺口最大的兵种
  const gap=[0,0,0,0,0];for(const o of focus)for(const [a,k] of o.needs)gap[a]+=2**(k-1);
  g.cells.forEach(c=>{if(c&&!c.lock&&c.kind==='unit')gap[c.id]-=2**(c.tier-1)});
  let shop=-1,m=-99;g.cells.forEach((c,i)=>{if(c&&!c.lock&&c.kind==='shop'){const v=gap[c.id]+c.tier*.1;if(v>m){m=v;shop=i}}});
  if(g.energy<1){tick(15);wait+=15;continue}
  g.tap(shop);tick(.7);
 }
 if(log)console.log(marks.join('\n'));
 return {seed,done:g.done,min:+(t/60).toFixed(1),wait:+(wait/60).toFixed(1),taps:g.taps,merges:g.merges,wins:g.wins,left:g.coins,freeMin:min,locked:g.cells.filter(c=>c?.lock).length,stuck}
}
console.log(play(5927,true));const all=Array.from({length:40},(_,i)=>play(i*977+3));
console.table(all.slice(0,8));const avg=k=>(all.reduce((n,a)=>n+Number(a[k]),0)/all.length).toFixed(1);
console.log('通关',all.filter(a=>a.done).length+'/40','平均分钟',avg('min'),'等待',avg('wait'),'点击',avg('taps'),'合成',avg('merges'),'剩余封格',avg('locked'));
