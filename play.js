const $=id=>document.getElementById(id),I=Relics.img,{Game,REGIONS,PROJECTS,SIZE,CAP,REGEN,COST,MAX,POTION,SELL}=March;
const TROOP=['盾卫','弓手','祭司','刺客','幼龙'],SHOP=['盾卫工坊','弓手工坊','祭司工坊','刺客工坊','幼龙工坊'];
const KEY='starvale-orders-4';
const art=p=>p.kind==='shop'?['factory',p.id,p.tier]:p.kind==='potion'?['potion',0,p.tier]:[p.kind,p.id,p.tier];
const pic=(p,c='')=>I(...art(p),c+' '+p.kind+'Art t'+p.tier+(p.kind==='unit'&&p.id===4?' wide':''));
const nameOf=p=>p.kind==='unit'?p.tier+' 级'+TROOP[p.id]:p.kind==='shop'?p.tier+' 级'+SHOP[p.id]:p.kind==='potion'?p.tier+' 级魔晶药水':SHOP[p.id]+(p.tier===1?'木料':'屋架');
const put=(el,v)=>{if(el.textContent!==String(v))el.textContent=v};
const view=new FaeView($('scene')),stage=new Theatre();
const ui={sel:-1,drag:null,idle:0,hint:[],last:0,start:0,sheet:'',tiles:[],saveAt:0,played:0};
let g;
for(const el of document.querySelectorAll('i[data-img]'))el.innerHTML=I(el.dataset.img,0,1);
for(let i=0;i<SIZE;i++){const el=document.createElement('button');el.dataset.i=i;el.className='tile';el.setAttribute('role','gridcell');
 el.addEventListener('click',e=>{if(e.detail===0)tap(i)});$('grid').append(el);ui.tiles.push(el)}
for(let i=0;i<5;i++){const el=document.createElement('button');el.className='card';el.addEventListener('click',()=>orderTap(i));$('orders').append(el)}

const towerPic=new Map();
function towerImg(base){if(!towerPic.has(base)){const c=document.createElement('canvas');c.width=c.height=150;const x=c.getContext('2d');x.imageSmoothingEnabled=false;FaeArt.structure(x,base,1,75,146,base?140:144);towerPic.set(base,c.toDataURL())}return '<img class="hd" alt="" src="'+towerPic.get(base)+'">'}
// —— 存档
function save(){try{localStorage.setItem(KEY,JSON.stringify({at:Date.now(),played:ui.played,g:g.save()}))}catch{}}
function load(){
 try{const d=JSON.parse(localStorage.getItem(KEY));if(!d?.g?.cells)return null;ui.played=d.played||0;ui.away=Math.max(0,(Date.now()-d.at)/1000);return Game.load(d.g)}catch{return null}
}
function begin(fresh){
 ui.away=0;ui.hold={coins:0,energy:0,gifts:0};ui.run=(ui.run||0)+1;
 g=fresh?new Game((Date.now()%1e6)|0):load()||new Game();if(fresh)ui.played=0;
 g.events=[];ui.sel=-1;ui.idle=0;ui.drag=null;$('ghost').hidden=true;close();
 stage.load(g);view.reset();view.scene(g.region);view.jump(stage.front);
 $('sparks').replaceChildren();paint(true);if(ui.away>1)catchUp(ui.away);else g.act();save()
}
// 离开的这段时间一次结算，敌军的推进会当面演一遍
function catchUp(sec){g.act();g.tick(sec);const hit=!!g.siege;flush();if(!hit)g.act();else g.idle=0,g.nextPush=0}
stage.onRegion=n=>{
 $('fade').animate([{opacity:1},{opacity:1,offset:.35},{opacity:0}],{duration:1100});
 view.scene(n);view.jump(20);notice('新战线 · '+REGIONS[n].name)
};
// —— 绘制界面
function paint(force){
 const wanted=new Set();g.orders.forEach(o=>{if(o)for(const i of g.match(o))if(i>=0)wanted.add(i)});
 for(let i=0;i<SIZE;i++){
  const el=ui.tiles[i],p=g.cells[i],key=p?[p.uid,p.lock].join('-'):'';
  if(force||el.dataset.key!==key){
   el.dataset.key=key;
   el.innerHTML=!p?'':p.lock===2?'':pic(p)+(p.lock?I('vine',0,1,'vine'):'')+(p.lock?'':p.kind==='shop'?'<span class="bolt">'+I('crystal')+COST+'</span>':'')+
    (p.kind==='part'?'':'<span class="tier" data-t="'+p.tier+'">'+p.tier+'</span>')+'<span class="ok">✓</span>';
   el.setAttribute('aria-label',!p?'空格':p.lock===2?'迷雾':(p.lock?'被困的':'')+nameOf(p))
  }
  el.className='tile'+((i+(i/7|0))%2?' alt':'')+(p?(p.kind==='unit'&&!p.lock?' r'+p.tier:'')+(p.lock===2?' fog':p.lock?' web':' has '+p.kind):'')+(i===ui.sel?' selected':'')+(wanted.has(i)?' wanted':'')+(ui.drag?.moved&&ui.drag.from===i?' source':'')
 }
 paintOrders(force);paintDock();info();hud()
}
function paintOrders(force){
 $('orders').style.gridTemplateColumns='repeat('+g.slots+',minmax(0,1fr)) minmax(0,1.22fr)';$('orders').classList.toggle('siege',!!g.siege);
 [...$('orders').children].forEach((el,i)=>{
  if(i===4)return paintMain(el,force);
  const o=g.orders[i];el.hidden=!o;if(!o){el.dataset.key='';return}
  drawCard(el,o,g.ready(i),force,o.kind==='elite'?(g.siege?'逆转':'精锐'):o.kind==='defend'?'防守':'')
 })
}
function needs(o,got){return '<div class="needs n'+o.needs.length+'">'+o.needs.map(([t,k],n)=>'<span class="need'+(got[n]>=0?' got':'')+'">'+pic({kind:'unit',id:t,tier:k})+'<em>'+k+'</em></span>').join('')+'</div>'}
function drawCard(el,o,ready,force,tag){
 const got=g.match(o),key=[o.id,tag,ready,got.map(n=>n>=0?1:0).join('')].join(':');
 if(!force&&el.dataset.key===key)return;
 const fresh=!el.dataset.key?.startsWith(o.id+':');el.dataset.key=key;
 el.className='card '+o.kind+(ready?' ready':'');
 el.innerHTML=(tag?'<b class="tag">'+tag+'</b>':'')+needs(o,got)+'<div class="go">'+(ready?'出战':I('coin')+o.coins+(o.gift?I('gift'):''))+'</div>';
 el.setAttribute('aria-label',(tag||'订单')+'：'+o.needs.map(([t,k])=>k+'级'+TROOP[t]).join('、')+'，奖励 '+o.coins+' 金币');
 if(fresh&&!force)el.animate([{transform:'translateY(-22px) scale(.8)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.7},{transform:'none'}],{duration:380,easing:'ease-out'})
}
// 最右侧固定是主线：平时显示离总攻还差几步，到了就亮成红金大卡
function paintMain(el,force){
 el.hidden=false;const r=REGIONS[g.region],o=g.orders[4];
 if(o&&g.mainOpen)return drawCard(el,o,g.ready(4),force,g.region===4?'攻破王城':'主线总攻');
 const p=g.project,won=g.cleared>g.region;let art=towerImg(g.region===4),line,key;
 if(won&&!p)line='远征完成';
 else if(won){art=I(...p.icon);line='去建设'}
 else line=g.siege?'阵地告急':'再推 <b>'+(r.steps-g.step)+'</b> 步';
 key='m'+[g.region,won,line,g.built].join();if(!force&&el.dataset.key===key)return;el.dataset.key=key;
 el.className='card main wait';el.innerHTML='<b class="tag">主线</b><div class="needs">'+art+'</div><div class="go">'+line+'</div>'
}
function paintDock(){
 const p=g.project,b=$('build');
 gifts();
 if(!p){put($('buildName'),'营地已全部建成');$('buildIcon').innerHTML=I('castle');$('buildBar').hidden=true;b.className='btn done';return}
 $('buildBar').hidden=false;if(b.dataset.k!==String(g.built)){b.dataset.k=g.built;$('buildIcon').innerHTML=I(...p.icon)}
 put($('buildName'),p.name);
 b.className='btn'+(g.canBuild()?' afford':'');
 put($('buildCost'),g.blocked?'先攻下'+REGIONS[p.clear-1].name:g.coins+' / '+p.cost);
 $('buildBar').firstElementChild.style.width=Math.min(100,g.coins/p.cost*100)+'%'
}
function gifts(){const n=g.gifts.length-ui.hold.gifts;$('gifts').hidden=n<1&&!ui.hold.gifts;$('gifts').classList.toggle('empty',n<1);put($('giftCount'),n)}
function hud(){
 put($('energyText'),Math.max(0,g.energy-ui.hold.energy));put($('coins'),Math.max(0,g.coins-ui.hold.coins));
 const th=g.threat,al=g.siege?'敌军反扑　守住 '+g.siege.hold+' / '+March.HOLD:th!==null?'敌军正在集结　'+th+' 秒':'';
 if($('alarm').dataset.k!==al){$('alarm').dataset.k=al;$('alarm').textContent=al;$('alarm').className=g.siege?'on siege':al?'on':'';$('field').classList.toggle('danger',!!al)}
 put($('timer'),g.energy>=CAP?'':'+1 '+Math.ceil(REGEN-g.regen)+'s');
 $('energy').classList.toggle('low',g.energy<COST*4);
 const r=REGIONS[g.region],won=g.cleared>g.region,key=[g.region,g.step,won,!!g.siege].join();
 if($('front').dataset.k!==key){$('front').dataset.k=key;put($('region'),(g.region+1)+'. '+r.name);
  $('pips').innerHTML=Array.from({length:r.steps},(_,i)=>'<i'+(i<g.step?' class="on"':'')+'></i>').join('')+'<i class="flag'+(won?' on':g.step>=r.steps?' now':'')+'">⚑</i>'}
}
function info(){
 const p=g.cells[ui.sel];let h='';
 if(p&&p.lock<2){
  const top=p.kind==='part'?false:p.tier>=MAX[p.kind];
  const txt=p.lock?'被藤蔓困住。拖一个相同的上来合成，就能救出':
   p.kind==='shop'?'点一下花 '+COST+' 魔晶产兵'+(p.tier>1?'，'+Math.round(March.CHANCE[p.tier]*100)+'% 直接出 2 级':'')+(top?'':'。两座同级可合成'):
   p.kind==='potion'?'喝下恢复 '+POTION[p.tier]+' 魔晶'+(top?'':'，合成后更划算'):
   p.kind==='part'?(p.tier===1?'两份木料合成屋架':'两座屋架合成一座'+SHOP[p.id]):
   top?'最高等级，留给关键一战':'两个相同的合成 '+(p.tier+1)+' 级';
  h=pic(p)+'<div class="copy"><strong>'+nameOf(p)+'</strong><small>'+txt+'</small></div>';
  if(!p.lock&&p.kind==='potion')h+='<button class="btn small green" data-act="drink">喝下 +'+POTION[p.tier]+'</button>';
  if(!p.lock&&p.kind==='unit')h+='<button class="btn small brown" data-act="sell">遣散'+(SELL[p.tier]?' +'+SELL[p.tier]:'')+'</button>'
 }else{const [icon,a,b]=guide();h=I(...icon)+'<div class="copy"><strong>'+a+'</strong><small>'+b+'</small></div>'}
 if(ui.infoKey!==h){ui.infoKey=h;$('info').innerHTML=h}
}
function guide(){
 const n=g.orders.findIndex((o,i)=>g.ready(i));
 if(n>=0)return [['castle'],'小队集结完毕','点上方发光的订单，送他们上战场'];
 if(g.siege)return [['unit',0,3],'敌军反扑！先守住阵地','完成 '+(March.HOLD-g.siege.hold)+' 张防守订单，或交出精锐直接逆转'];
 if(g.energy<COST&&!g.canBuild()&&!g.gifts.length)return [['crystal'],'魔晶用完了',g.cells.some(c=>c?.kind==='potion'&&!c.lock)?'喝掉棋盘上的药水，或等它慢慢恢复':'每 '+REGEN*COST+' 秒恢复一次产兵，稍后回来再战'];
 if(g.canBuild())return [g.project.icon,'金币够了','点下方「'+g.project.name+'」，'+g.project.text];
 if(g.gifts.length)return [['gift'],'有补给待领取','点左上角的木箱，放到棋盘上'];
 if(g.taps<2)return [['factory',0,1],'点一下盾卫工坊','每次花 '+COST+' 魔晶，产出一个 1 级盾卫'];
 if(g.merges<2)return [['unit',0,2],'拖动两个相同的伙伴合成','凑齐上方订单要的等级'];
 if(g.merges<5)return [['vine'],'救出被困的伙伴','拖一个相同的到藤蔓上合成，还能驱散旁边的迷雾'];
 const part=g.cells.find(c=>c?.kind==='part'&&!c.lock);
 if(part&&!g.cells.some(c=>c?.kind==='shop'&&c.id===part.id))return [['part',part.id,2],'拼出'+SHOP[part.id],'4 份木料 → 2 座屋架 → 1 座工坊'];
 if(g.mainOpen)return [['tower'],'主线总攻已开启','完成最右侧的红金订单，攻下'+REGIONS[g.region].name];
 if(g.blocked)return [['tower'],'攻下敌塔才能继续建设','再推进 '+Math.max(0,REGIONS[g.region].steps-g.step)+' 步，最右侧主线就会开启总攻'];
 if(!g.project)return [['castle'],g.done?'远征成功，可继续迎战':'最后一战','凑齐订单，继续推进战线'];
 return [['coin'],'交付订单，攒金币建设','还差 '+(g.project.cost-g.coins)+' 金币：'+g.project.name]
}
// —— 特效
const at=el=>{const f=$('game').getBoundingClientRect(),a=el.getBoundingClientRect();return [a.x+a.width/2-f.x,a.y+a.height/2-f.y]};
function effect(el,frames,o={}){const {done,...rest}=o;$('sparks').append(el);const a=el.animate(frames,{duration:540,easing:'ease-out',fill:'both',...rest});a.onfinish=()=>{el.remove();done?.()}}
function pop(el,k=1.15){el.animate([{transform:'scale(.85)'},{transform:'scale('+k+')',filter:'brightness(1.35)'},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})}
function bits(el,n=8){const [x,y]=at(el);for(let i=0;i<n;i++){const d=document.createElement('div');d.className='spark';d.style.background=['#ffffa6','#ffcb47','#affff4'][i%3];const a=i*2.4,r=16+Math.random()*28;
 effect(d,[{transform:'translate('+x+'px,'+y+'px)'},{opacity:0,transform:'translate('+(x+Math.cos(a)*r)+'px,'+(y+Math.sin(a)*r)+'px) rotate(80deg)'}],{duration:440})}}
function label(el,t){const [x0,y]=at(el),a=document.createElement('div');a.className='label';a.textContent=t;const x=Math.max(46,Math.min($('game').clientWidth-46,x0)),s='translate(-50%,-60%) translate('+x+'px,';
 effect(a,[{transform:s+y+'px)'},{opacity:1,offset:.6},{opacity:0,transform:s+(y-42)+'px)'}],{duration:900})}
function fly(src,[x,y],[X,Y],delay=0,size=1,done){const a=new Image();a.src=src;a.className='fly';const t=(x,y,k)=>'translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+k*size+')';
 effect(a,[{transform:t(x,y,1)},{offset:.5,transform:t((x+X)/2,Math.min(y,Y)+Math.abs(y-Y)*.32,1.25)},{transform:t(X,Y,.75),opacity:.5}],{duration:480,delay,easing:'ease-in-out',done})}
// 数字等东西真正飞到了才跳
function pour(kind,amount,from,to,src,pieces){
 if(amount<1)return;const run=ui.run,n=Math.min(pieces,amount),each=Math.floor(amount/n);ui.hold[kind]+=amount;
 for(let i=0;i<n;i++){const v=i===n-1?amount-each*(n-1):each;fly(src,[from[0]+(i%3-1)*14,from[1]+(i%2)*12],at(to),i*65,.62,()=>{if(run!==ui.run)return;ui.hold[kind]-=v;hud();if(i===n-1)pop(to,1.12)})}
}
// 礼物：先在面前亮相，再一件件飞进左上角木箱
function present(list,from){
 if(!list.length)return;const run=ui.run,w=$('game').clientWidth,h=$('game').clientHeight,gap=Math.min(w*.19,w*.86/list.length);
 ui.hold.gifts+=list.length;gifts();
 list.forEach((p,i)=>{
  const a=document.createElement('div');a.className='present';a.innerHTML='<u></u>'+pic(p);
  const X=w/2+(i-(list.length-1)/2)*gap,Y=h*.5,[tx,ty]=at($('gifts')),t=(x,y,k)=>'translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+k+')';
  effect(a,[{transform:t(from[0],from[1],.2),opacity:0},{transform:t(X,Y,1.25),opacity:1,offset:.22},{transform:t(X,Y,1.05),offset:.62,easing:'ease-in'},{transform:t(tx,ty,.4),opacity:1}],
   {duration:1500,delay:i*130,easing:'ease-out',done:()=>{if(run!==ui.run)return;ui.hold.gifts--;gifts();pop($('gifts'),1.3);bits($('gifts'),6)}})
 })
}
function banner(...a){(ui.banners??=[]).push(a);if(!ui.showing)nextBanner()}
function nextBanner(){const a=ui.banners.shift();ui.showing=!!a;if(!a)return;setTimeout(nextBanner,ui.banners.length?1300:1700);const [kind,title,sub,art='']=a,b=$('banner');b.className=kind;b.innerHTML='<div>'+art+'<p><b>'+title+'</b><small>'+sub+'</small></p></div>';void b.offsetWidth;b.classList.add('show')}
function notice(t){const m=$('message');m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')}
function beam(el){for(let i=0;i<3;i++){const r=el.getBoundingClientRect(),f=$('game').getBoundingClientRect(),d=document.createElement('div');d.className='beam';Object.assign(d.style,{left:r.x-f.x+'px',top:r.y-f.y+'px',width:r.width+'px',height:r.height+'px'});effect(d,[{transform:'scale(1)',opacity:1},{transform:'scale(1.55)',opacity:0}],{duration:760,delay:300+i*380})}}
function shake(el){el.animate([{translate:'0'},{translate:'-4px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],{duration:240})}

function flush(){
 const list=g.events.splice(0),open=g.mainOpen;let newGifts=[];
 const mid=[$('game').clientWidth/2,$('game').clientHeight*.45];
 for(const e of list){
  // 先记下交付棋子的位置，再重绘棋盘
  if(e.kind==='deliver'){
   const f=$('field').clientHeight;e.from.forEach((i,n)=>fly(Relics.paint('unit',e.order.needs[n][0],e.order.needs[n][1]),at(ui.tiles[i]),[$('game').clientWidth*.1,f*.7],n*70));
   const c=at($('orders').children[e.slot]);pour('coins',e.order.coins,c,$('purse'),Relics.paint('coin'),7);if(e.gift)present([e.order.gift],c)
  }
  if(e.kind==='built'){present(e.project.gift,at($('build')));pour('energy',e.project.energy,mid,$('energy'),Relics.paint('crystal'),8)}
  if(e.kind==='aid'){pour('energy',e.amount,mid,$('energy'),Relics.paint('crystal'),8);notice('王城送来补给 · 魔晶 +'+e.amount)}
  if(e.kind==='cleared'){present([{kind:'potion',id:0,tier:2}],[mid[0],80]);pour('energy',March.BOSS_ENERGY,[mid[0],90],$('energy'),Relics.paint('crystal'),8)}
 }
 if(list.length)paint();
 for(const e of list){
  const T=ui.tiles;
  if(e.kind==='make'){const [x,y]=at(T[e.from]),[X,Y]=at(T[e.to]);pop(T[e.from],1.06);
   T[e.to].firstElementChild?.animate([{transform:'translate('+(x-X)+'px,'+(y-Y)+'px) scale(.4)'},{transform:'none'}],{duration:210,easing:'ease-out'});
   if(e.tier>1){label(T[e.to],'2 级！');bits(T[e.to])}}
  else if(e.kind==='merge'){pop(T[e.to],1.24);bits(T[e.to],e.piece.kind==='shop'?18:9);
   if(e.piece.kind==='shop')notice((e.piece.tier===1?'建成 ':'升级 ')+nameOf(e.piece));else if(e.freed)label(T[e.to],'救出！');else if(e.piece.kind==='unit'&&e.piece.tier>=4)label(T[e.to],nameOf(e.piece))}
  else if(e.kind==='reveal'){T[e.index].animate([{opacity:.2,filter:'brightness(2)'},{opacity:1,filter:'none'}],{duration:480})}
  else if(e.kind==='gift'){const [x,y]=at($('gifts')),[X,Y]=at(T[e.to]),el=T[e.to];
   el.firstElementChild?.animate([{transform:'translate('+(x-X)+'px,'+(y-Y)+'px) scale(.5)'},{transform:'translate('+(x-X)*.4+'px,'+(y-Y)*.55+'px) scale(1.5)',offset:.5},{transform:'none'}],{duration:420,easing:'ease-in-out'}).finished.then(()=>bits(el),()=>{});el.style.zIndex=6;setTimeout(()=>el.style.zIndex='',430)}
  else if(e.kind==='drink'){label($('energy'),'+'+e.amount);bits($('energy'),12)}
  else if(e.kind==='sell'&&e.amount)label($('purse'),'+'+e.amount);
  else if(e.kind==='deliver'){
   stage.deliver(e.slot,e.order,Theatre.at(g.region,e.order.kind==='main'?REGIONS[g.region].steps:e.step),e.turned);
   if(e.turned)banner(e.order.kind==='elite'?'gold':'blue',e.order.kind==='elite'?'逆转战局！':'守住了！',e.order.kind==='elite'?'精锐出击，全线反攻':'阵地全部夺回',pic({kind:'unit',id:e.order.needs[0][0],tier:e.order.needs[0][1]}))}
  else if(e.kind==='order'){
   if(e.slot===4){stage.order(4,e.order);ui.mainSeen=e.order.id;banner('red',g.region===4?'攻破王城！':'总攻开启！','完成最右侧的主线订单',towerImg(g.region===4));beam($('orders').children[4])}
   else stage.order(e.slot,e.order)}
  else if(e.kind==='siege'){stage.attack();banner('red','敌军反扑！','你停手太久，防线正在后退',pic({kind:'unit',id:3,tier:4}))}
  else if(e.kind==='push')stage.push(Theatre.at(g.region,e.step));
  else if(e.kind==='relieved'){if(g.mainOpen&&g.orders[4]?.id===ui.mainSeen)beam($('orders').children[4])}
  else if(e.kind==='region')stage.region_(e.region);
  else if(e.kind==='built'){if(e.project.tower)stage.raise();bits($('build'),20);pop($('build'),1.05)}
  else if(e.kind==='cleared'){const last=e.done&&e.region===4;ui.finale=last;ui.boss=REGIONS[e.region].name}
 }
 save()
}
// —— 操作
function select(i){ui.sel=i;paint()}
function tap(i){
 ui.idle=0;const p=g.cells[i];
 if(!p){select(-1);return}
 if(p.lock){ui.sel=i;if(p.lock===2){shake(ui.tiles[i]);notice('在迷雾旁边合成，就能驱散它')}paint();return}
 ui.sel=i;
 if(p.kind==='shop'){
  const r=g.tap(i);
  if(r==='energy'){paint();return sheetEnergy()}
  if(r==='full'){paint();shake($('tray'));notice('棋盘满了，先合成或遣散');return}
 }
 flush();paint()
}
function orderTap(i){
 ui.idle=0;const o=g.orders[i];
 if(i===4&&!g.mainOpen){if(g.cleared>g.region&&g.project)return sheetBuild();return notice(g.siege?'先击退反扑，再谈总攻':g.done?'远征已经完成':'再推进 '+(REGIONS[g.region].steps-g.step)+' 步就能总攻')}
 if(!o)return;
 if(g.ready(i)){ui.sel=-1;g.deliver(i);flush();return}
 shake($('orders').children[i]);
 const lack=g.match(o).map((n,k)=>n<0?o.needs[k]:null).filter(Boolean);
 notice('还缺 '+lack.map(([t,k])=>k+' 级'+TROOP[t]).join('、'))
}
$('info').addEventListener('click',e=>{const a=e.target.closest('[data-act]')?.dataset.act;if(!a)return;const i=ui.sel;ui.sel=-1;g[a](i);flush()});
$('gifts').onclick=()=>{ui.idle=0;if(g.openGift()==='full'){shake($('tray'));notice('棋盘满了，先腾出空格')}flush()};
$('build').onclick=()=>sheetBuild();
$('energy').onclick=()=>sheetEnergy();$('menu').onclick=()=>sheetMenu();
const idx=e=>{const r=$('grid').getBoundingClientRect(),x=Math.floor((e.clientX-r.x)/r.width*7),y=Math.floor((e.clientY-r.y)/r.height*7);return x<0||y<0||x>6||y>6?-1:y*7+x};
$('grid').addEventListener('pointerdown',e=>{if(ui.drag||e.button>0)return;const i=idx(e);if(i<0)return;e.preventDefault();$('grid').setPointerCapture(e.pointerId);ui.idle=0;clearHint();ui.drag={id:e.pointerId,from:i,x:e.clientX,y:e.clientY,moved:false,over:-1}});
$('grid').addEventListener('pointermove',e=>{
 const d=ui.drag;if(!d||d.id!==e.pointerId)return;
 if(!d.moved){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7||!g.movable(d.from))return;d.moved=true;ui.sel=d.from;$('ghost').innerHTML=pic(g.cells[d.from]);$('ghost').hidden=false;paint();
  for(let i=0;i<SIZE;i++){ui.tiles[i].classList.toggle('mate',g.canMerge(d.from,i))}}
 const r=$('game').getBoundingClientRect();$('ghost').style.left=e.clientX-r.x+'px';$('ghost').style.top=e.clientY-r.y+'px';
 const o=idx(e);if(o!==d.over){ui.tiles[d.over]?.classList.remove('drop');d.over=o;if(o>=0&&g.canDrop(d.from,o))ui.tiles[o].classList.add('drop');$('ghost').classList.toggle('hot',o>=0&&g.canMerge(d.from,o))}
});
function release(e,cancel){
 const d=ui.drag;if(!d||d.id!==e.pointerId)return;ui.drag=null;$('ghost').hidden=true;$('ghost').classList.remove('hot');ui.tiles.forEach(t=>t.classList.remove('mate','drop'));
 if(cancel){paint();return}
 if(!d.moved){if(idx(e)===d.from)tap(d.from);return}
 const to=idx(e);if(to>=0&&to!==d.from){if(g.move(d.from,to))ui.sel=to;else if(g.cells[to]?.lock)shake(ui.tiles[to])}
 flush();paint()
}
$('grid').addEventListener('pointerup',e=>release(e));$('grid').addEventListener('pointercancel',e=>release(e,true));
// —— 弹层
function open(name,html){ui.sheet=name;$('dialog').innerHTML='<button class="btn small brown close" data-do="close" aria-label="关闭">×</button>'+html;$('scrim').hidden=false}
function close(){ui.sheet='';$('scrim').hidden=true}
function sheetBuild(){
 const p=g.project;
 const rows=PROJECTS.map((q,i)=>'<li class="'+(i<g.built?'on':i===g.built?'now':'')+'">'+I(...q.icon)+'<span>'+(i<=g.built+1?q.name:'？？？')+'</span><em>'+(i<g.built?'已建成':i<=g.built+1?I('coin')+q.cost:'')+'</em></li>').join('');
 open('build','<h2>远征建设</h2>'+(p?'<div class="plan">'+I(...p.icon)+'<div><b>'+p.name+'</b><p>'+p.text+'</p><p class="gain">魔晶 +'+p.energy+(p.gift.length?'　补给 ×'+p.gift.length:'')+'</p></div></div><button class="btn wide '+(g.canBuild()?'green':'')+'" data-do="build" '+(g.canBuild()?'':'disabled')+'>'+
  (g.blocked?'先攻下'+REGIONS[p.clear-1].name+'的敌塔':g.canBuild()?'建造 '+I('coin')+p.cost:'还差 '+I('coin')+(p.cost-g.coins))+'</button>':'<p class="center">所有建设都已完成。</p>')+'<ul class="list">'+rows+'</ul>')
}
function sheetEnergy(){open('energy','<h2>魔晶</h2><div class="hero">'+I('crystal')+'<b id="sheetEnergy">'+g.energy+' / '+CAP+'</b></div><p>工坊每产一个兵花 '+COST+' 魔晶。低于 '+CAP+' 时，每 '+REGEN+' 秒恢复 1 点。建设、攻下敌塔和喝药水也能补充。</p><button class="btn wide" data-do="fill">补 50 魔晶（仅供测试）</button>')}
function sheetMenu(){const m=Math.floor(ui.played/60);open('menu','<h2>怎么玩</h2><ol><li>点工坊产兵，相同的两个拖到一起合成。</li><li>在迷雾旁合成可驱散迷雾；拖相同的到藤蔓上可救出伙伴。</li><li>订单凑齐后点一下出战，推进战线，赚金币。</li><li>金币用来建设，开辟新战线和新兵种。</li><li>4 份木料合出 1 座工坊，两座同级工坊还能再合。</li><li>停手或离开 30 秒，敌军会反扑。完成 3 张防守订单夺回阵地，或交出 5 级精锐直接逆转。</li></ol><p class="stat">本局 '+m+' 分钟　点击 '+g.taps+'　合成 '+g.merges+'　出战 '+g.wins+'</p><button class="btn wide green" data-do="close">继续</button><button class="btn wide brown" data-do="again">重新开始</button>')}
function sheetWin(){open('win','<h2>赤焰王城已攻破</h2><div class="hero">'+I('castle')+'</div><p class="center">第一章远征完成。用时 '+Math.max(1,Math.round(ui.played/60))+' 分钟，出战 '+g.wins+' 次，合成 '+g.merges+' 次。</p><button class="btn wide green" data-do="close">继续迎战</button><button class="btn wide brown" data-do="again">重新开始</button>')}
$('scrim').addEventListener('click',e=>{
 const a=e.target.closest('[data-do]');if(e.target===$('scrim'))return close();if(!a||a.disabled)return;
 const k=a.dataset.do;if(k==='close')close();
 if(k==='build'){const p=g.project;if(g.build()){close();flush();notice(p.name+' 建成')}}
 if(k==='fill'){g.energy+=50;close();paint();save()}
 if(k==='again'){if(a.dataset.sure)begin(true);else{a.dataset.sure=1;a.textContent='再点一次，清空本局进度'}}
});
// —— 停手几秒后轻轻提示
function clearHint(){document.querySelectorAll('.prompt').forEach(e=>e.classList.remove('prompt'))}
function hint(){
 clearHint();let list=[];const n=[4,0,1,2,3].find(i=>g.ready(i));
 if(n!==undefined)list=[$('orders').children[n]];
 else if(g.canBuild())list=[$('build')];
 else if(g.gifts.length&&g.free())list=[$('gifts')];
 else{
  // 只提示能合的一对，不替玩家决定生产什么
  const need=new Set(g.orders.filter(Boolean).flatMap(o=>g.match(o)).filter(i=>i>=0));let best=0;
  for(let a=0;a<SIZE;a++)if(g.movable(a)&&!need.has(a))for(let b=0;b<SIZE;b++)if(!need.has(b)&&g.canMerge(a,b)){const v=g.cells[b].lock?2:1;if(v>best){best=v;list=[ui.tiles[a],ui.tiles[b]]}}
  if(!list.length&&g.taps<4){const s=g.cells.findIndex(c=>c?.kind==='shop');list=[ui.tiles[s]]}
 }
 list.forEach(e=>e.classList.add('prompt'))
}
function resize(){$('outside').hidden=innerWidth<=$('game').clientWidth+1;if(!$('outside').hidden)forestBackdrop($('outside'));view.resize()}
function frame(now){
 const dt=Math.min(.05,(now-ui.last)/1000||0),real=Math.min(5,(now-ui.last)/1000||0);ui.last=now;
 if(!document.hidden){ui.played+=real;const n=stage.backlog;for(let i=0;i<=Math.min(5,n);i++)stage.step(dt);view.events(stage.events.splice(0));view.frame(stage,dt)}
 g.tick(real);if(g.events.length)flush();hud();if(ui.sheet==='energy'&&$('sheetEnergy'))put($('sheetEnergy'),g.energy+' / '+CAP);
 ui.idle+=dt;if(ui.idle>4.5&&!ui.sheet&&!ui.drag){ui.idle=1.5;hint()}
 if(ui.boss&&!stage.busy&&stage.structures[1].hp<=0){notice('攻克 '+ui.boss+' · 魔晶 +'+March.BOSS_ENERGY);ui.boss='';if(ui.finale){ui.finale=false;setTimeout(sheetWin,1300)}}
 if(now>ui.saveAt&&!document.hidden){ui.saveAt=now+5000;save()}
 requestAnimationFrame(frame)
}
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden){ui.left=Date.now();save()}else if(ui.left){const s=(Date.now()-ui.left)/1000;ui.left=0;ui.last=performance.now();if(s>1)catchUp(s)}});
// 任何触碰都算在操作，敌军不会动
addEventListener('pointerdown',()=>{g.act();hud()},true);addEventListener('pointermove',e=>{if(e.buttons)g.act()},true);addEventListener('keydown',()=>g.act(),true);
globalThis.__march={get g(){return g},stage,ui,flush,paint,begin};
begin(false);resize();requestAnimationFrame(frame);
