// Field camera and feedback. The simulation itself stays in world coordinates.
class FaeView{
 constructor(canvas){
  this.region=0;this.cv=canvas;this.c=canvas.getContext('2d',{alpha:false});this.resize();this.reset()
 }
 scene(region){this.region=region;this.resize()}
 jump(x){this.cam=Math.min(854,Math.max(106,x))}
 reset(){
  this.t=0;this.cam=106;this.focus=106;this.manual=0;this.pin=106;
  this.fx=[];this.landings=new Map();this.lastClash=0;this.clash=480;this.size=1;this.trackHero=false;this.lastCall=-1;this.compact=false;
 }
 resize(){
  let cv=this.cv,rect=cv.getBoundingClientRect(),ratio=this.dpi=Math.min(2,Math.max(devicePixelRatio,1.5));
  this.W=cv.width=Math.max(4,Math.round(rect.width*ratio));this.H=cv.height=Math.max(4,Math.round(rect.height*ratio));
  this.clearance=Math.max(this.W*.117,(document.getElementById('hud').getBoundingClientRect().bottom-rect.top+3)*ratio);
  this.c.imageSmoothingEnabled=false;
  const vh=Math.max(88,Math.round(this.H/this.W*244));
  const s=402+this.region*31;this.layers=[meadow(420,vh,0,s),meadow(670,vh,1,s),meadow(994,vh,2,s)];
 }
 unitH(u){
  return Math.round(Math.min(this.H*.253,this.W*.127)*(u.hero?1.56:(u.tier===4?1.07:u.tier===3?.97:.88)*this.size)*(u.type===4?(u.hero?1.05:1.29):1))
 }
 x(pos){return Math.round((.5+(pos-this.cam)/276)*this.W)}
 y(y){return Math.round(this.H*(.605+.339*y))}
 loc(u){
  let y=this.y(u.y)-(u.flying?Math.round(this.H*.24):0);
  return [this.x(u.x),Math.max(y,this.clearance+this.unitH(u)+this.W*(u.flying?.028:.018))]
 }
 // In a crowd, nearby identical companions in the same formation share a
 // sprite, health bar and headcount. Movement and damage remain individual.
 groups(fig){
  if(this.visible>=10||fig.some(a=>Math.abs(a.x-this.cam)<138&&fig.filter(b=>b.team===a.team&&Math.abs(a.x-b.x)<56).length>=6))this.compact=true;
  if(this.visible<7)this.compact=false;
  const groups=[];
  for(const u of fig){
   let g=this.compact&&!u.hero&&!u.leap&&!u.windup&&groups.find(a=>!a.u.hero&&!a.u.leap&&!a.u.windup&&u.team===a.u.team&&u.type===a.u.type&&
    a.u.flying===u.flying&&Math.abs(a.u.x-u.x)<36&&Math.abs(a.u.y-u.y)<.39);
   if(!g){groups.push({u,n:1,hp:u.hp,max:u.maxHp});continue}
   g.n++;g.hp+=u.hp;g.max+=u.maxHp;
   if(u.tier>g.u.tier)g.u=u;
  }
  return groups.sort((a,b)=>(a.u.hero-b.u.hero)*10+a.u.y-b.u.y)
 }
 events(list){
  for(let e of list){
   let life={death:.48,block:.52,heal:.62,tower:1.2,leap:.55,warn:1.10,hero:.99}[e.kind];
   if(e.kind==='leap'||e.kind==='warn'){
    this.lastClash=this.t;this.clash=(e.x+e.tx)*.5;life=e.duration||life;
    if(this.t-this.lastCall>.75&&Math.abs(e.tx-this.cam)<133){
     this.lastCall=this.t;this.fx.push({...e,kind:'call',msg:e.kind==='leap'?'突袭':'龙息蓄力',life:.76,start:this.t});
    }
   }
   if(e.kind==='block'&&e.targetType===4){
    this.fx=this.fx.filter(a=>a.kind!=='call'||Math.abs(a.tx-e.x)>52);this.lastCall=this.t
   }
   if(e.kind==='attack'){
    if(e.type!==6||this.t-this.lastClash>.7){this.clash=(e.tx+e.x)*.5;this.lastClash=this.t}
    life=e.effect==='flame'?.52:Math.max(.27,e.duration||0)+.14
    const msg=e.effect==='flame'&&e.hits>=2?'灼烧 ×'+e.hits:e.effect==='arrow'&&e.targetFlying?'对空':'';
    if(msg&&this.t-this.lastCall>.88&&Math.abs(e.tx-this.cam)<126){
     this.lastCall=this.t;this.fx.push({...e,kind:'call',msg,life:.84,start:this.t+.09});
    }
   }
   if(e.kind==='hero'){
    this.landings.set(e.id,this.t+.55);this.pin=e.x;this.manual=1.36;this.trackHero=true;
   }
   if(life)this.fx.push({...e,life,start:this.t+(e.kind==='hero'?.52:0)})
  }
 }
 frame(b,dt){
  this.t+=dt;
  const {c,W:w,H:h,t}=this,r=Math.round,P=Math.max(1,r(w/267));
  let ally=-Infinity,enemy=Infinity;
  for(let u of b.units) {
   if(u.team===0)ally=Math.max(ally,u.x);else enemy=Math.min(enemy,u.x)
  }
  const target=b.front+10;
  this.focus=Math.min(854,Math.max(106,target));
  this.manual=Math.max(0,this.manual-dt);
  const goal=this.manual>0?this.pin:this.focus;
  const rate=this.manual>0?10:b.winner!==null?8:4.4;
  const delta=(Math.min(854,Math.max(106,goal))-this.cam);
  this.cam+=delta*(1-Math.exp(-dt*(rate*.62)));
  for(let i=0;i<3;i++){
   let img=this.layers[i],scroll=(this.cam-106)/748*(img.width-244);
   c.drawImage(img,r(scroll),0,244,img.height,0,0,w,h);
  }
  const tint=[null,'#ffdba4','#bfe9f6','#b9a2ee','#ffa283'][this.region];
  if(tint){c.save();c.globalCompositeOperation='multiply';c.fillStyle=tint;c.fillRect(0,0,w,h);c.restore()}
  const box=(x,y,a,d,color)=>{c.fillStyle=color;c.fillRect(r(x),r(y),Math.max(1,r(a)),Math.max(1,r(d)))};
  const line=(x,y,X,Y,k,col)=>{
   let n=Math.max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))/k));for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,k,k,col)
  };
  function shadow(x,y,len){
   box(x-len/2,y-P,len,3*P,'#754a3a51');box(x-len*.39,y-2*P,len*.78,4*P,'#753c294f')
  }
  function life(x,y,len,pct,team,hero=false){
   const fill=team?'#ff5160':'#26c7ee';
   x-=len/2;let k=Math.max(2,P*2);
   box(x-P,y-P,len+2*P,k+2*P,hero?'#ffd445':'#24223b');box(x,y,len,k,'#643844');
   if(pct>0){box(x,y,len*pct,k,fill);box(x,y,len*pct,1,team?'#ffe497':'#ddffff')}
  }
  const star=(x,y,size,col)=>{box(x-size*P,y,size*2*P+P,P,col);box(x,y-size*P,P,size*2*P+P,col);box(x,y,P,P,'#ffffff')};
  for(let i=0;i<18;i++){
   const x=w*((i*.3451+Math.sin(t*.39+i)*.055+2-this.cam*.0003)%1),y=h*(.42+Math.sin(i*11.3+t*.71)*.16);
   if((i+r(t*4))%8===0)star(x,y,1,'#ffffbf');else box(x,y,P,P,'#fcffb5bc')
  }
  for(let a of b.structures){
   let x=this.x(a.x),y=h*.665;
   const room=y-Math.max(this.clearance,h*.196);
   let hh=r(Math.min(room-(a.base?0:5*P),h*(a.base?.485:.385),w*(a.base?.28:.19)));
   if(x< -hh||x>w+hh)continue;
   shadow(x,y,hh*(a.base?1.25:.85));
   if(a.hp>0){
    const jig=a.hit>0?Math.sin(t*98)*P:0;
    FaeArt.structure(c,a.base,a.team,x+jig,y,hh,Math.floor(t*4),a.hp<a.maxHp*.44);
    if(!a.base)life(x,y-hh-4*P,hh*.52,a.hp/a.maxHp,a.team);
    if(a.fire>.04)star(x,y-hh*.58,4,'#afffff')
   }else{
    for(let i=0;i<10;i++){
     let u=x+(i-5)*3*P,v=-(i*7%4+2)*P;box(u,y+v,6*P,-v,'#544051');box(u+P,y+v,4*P,2*P,'#a87e74')
    }
   }
  }
  let fig=b.units.filter(u=>Math.abs(u.x-this.cam)<196).sort((u,v)=>(u.hero-v.hero)*10+u.y-v.y);
  this.visible=fig.filter(u=>Math.abs(u.x-this.cam)<138).length;
  this.size+=(1-Math.min(.29,Math.max(0,this.visible-7)*.027)-this.size)*(1-Math.exp(-dt*3));
  const hp=[],badges=[];
  const cross=(x,y,k)=>{
   box(x-1.4*k,y-3.4*k,3*k,7*k,'#175347');box(x-3.4*k,y-1.4*k,7*k,3*k,'#175347');
   box(x-.8*k,y-2.8*k,1.8*k,5.7*k,'#57ff9e');box(x-2.8*k,y-.8*k,5.7*k,1.8*k,'#87ffbc');box(x-k,y-k,k*2,k*2,'#ffffec')
  };
  // Paint the projected cone on the ground before drawing the units.
  for(const e of this.fx)if(e.kind==='warn'&&t>=e.start&&t-e.start<e.life){
   let q=(t-e.start)/e.life;
   const origin=this.x(e.x),end=this.x(e.endX??e.tx),sy=this.y(e.y),ty=this.y(e.ty);
   c.save();c.globalAlpha=.26+.18*Math.cos(q*13)+q*.28;
   for(let j=0;j<32;j++){
    const k=j/32,x=origin+(end-origin)*k,y=sy+(ty-sy)*k;
    const spread=P+h*(.04+.115*k);
    box(x-Math.abs(end-origin)/64,y-spread,1+Math.abs(end-origin)/32,spread*2,j<q*32?'#ff5a14':'#e87a1a');
    if(j%3!==0){box(x,y-spread,P*2,P*1.4,'#fff398');box(x,y+spread,P*2,P*1.4,'#fff398')}
   }
   c.restore()
  }
  for(let {u,n,hp:health,max} of this.groups(fig)){
   let [x,y]=this.loc(u),hh=this.unitH(u),flying=u.flying;
   const appears=this.landings.get(u.id)??0;
   if(appears>t)continue;
   let lift=flying?Math.sin(t*6+u.id)*2.5*P:u.moving?Math.abs(Math.sin((t*8+u.id)*1.3))*P:0;
   if(u.leap>0)lift+=Math.sin(Math.PI*Math.min(1,u.leap/.55))*h*.27;
   if(appears&&t-appears<.22)lift+=hh*.4*Math.max(0,1-(t-appears)/.22);
   lift=Math.min(lift,y-hh-this.clearance-4*P);
   shadow(x,this.y(u.y),hh*.92);
   if(u.heal>0){box(x-hh*.44,y-P,hh*.88,P*2,'#34f994');box(x-hh*.28,y,hh*.56,P,'#efffbf')}
   if(u.leap>0){
    for(let n=1;n<6;n++){
     let xx=x-u.face*P*n*3,yy=y-lift-hh*.43+P*n;
     box(xx,yy,3*P,2*P,n<3?'#fbf1ff':'#9846ed');box(xx,yy+P*3,2*P,P,'#f3a4ff')
    }
   }
   let swing=u.fire>0?Math.sin(u.fire*13)*P*2.55*u.face:0;
   if(u.hero){box(x-hh*.45,y-2*P,hh*.9,3*P,'#ffa500');box(x-hh*.32,y-2*P,hh*.64,2*P,'#fff688')}
   let pose=u.fire>.04||u.cast>0||u.leap>0||u.windup>0?'attack':u.hit>.04?'hurt':u.moving?'walk':'idle';
   let frame=u.windup>0?2:u.cast>0||u.fire>.15?2:Math.floor(t*(u.moving?9:5)+u.id);
   c.save();c.translate(r(x+swing),r(y-lift));
   if(u.face!==(u.team?-1:1))c.scale(-1,1);
   FaeArt.unit(c,u.type,u.team,u.tier,0,0,hh,frame,pose);
   c.restore();
   if(u.windup>0){
    const q=1-Math.min(1,u.windup/1.1),xx=x+u.face*hh*.62,yy=y-lift-hh*.37;
    for(let i=0;i<7;i++){
     const a=i*2.399+t*6,s=P*(10-6*q);
     box(xx+s*Math.cos(a),yy+s*Math.sin(a),2*P,2*P,'#ff651c')
    }
    star(xx,yy,3+q*4,'#ffed60');box(xx-2*P,yy-2*P,P*4,P*4,'#ff9935')
   }
   if(u.heal>0)cross(x+hh*.3,y-lift-hh*.78,P);
   if(u.burn>0){
    for(let i=0;i<5;i++){
     let v=1+Math.abs(Math.sin(i*7+t*11))*5;
     box(x-hh*.4+i*hh*.185,y-v*P,P*3,(v+1)*P,'#ff5c21');box(x-hh*.4+i*hh*.185+P,y-v*.6*P,P,v*.6*P,'#ffe666')
    }
   }
   if(u.block>0){
    const xx=x+u.face*hh*.41;line(xx,y-hh*.84,xx+u.face*3*P,y-hh*.5,P*2,'#baffff');
    line(xx+u.face*3*P,y-hh*.5,xx,y-3*P,P*2,'#79f8ff')
   }
   {
    if(!u.hero&&health===max&&this.visible>9){
     box(x-hh*.22,y,hh*.44,2*P,u.team?'#f94359':'#277cdf')
    }else hp.push([x,y-hh-lift-P*3,Math.min(w*.084,hh*.66),health/max,u.team,u.hero])
   }
   if(n>1)badges.push([x+hh*.33,y-P*1.4,u.team,n]);
  }
  for(let a of hp)life(...a);
  for(let [x,y,team,n] of badges){
   let k=r(w*.029);c.textAlign='center';c.font='bold '+k+'px Arial';
   box(x-k*.84,y-k*.84,k*1.68,k*1.13,team?'#8a263c':'#183862');
   c.fillStyle='#fff2a9';c.fillText('×'+n,r(x),r(y+k*.07))
  }
  for(let [id,end] of this.landings)if(t>end+.32)this.landings.delete(id);
  this.fx=this.fx.filter(e=>t-e.start<e.life);
  for(let e of this.fx){
   let age=t-e.start;if(age<0)continue;
   let q=age/e.life;
   let x=this.x(e.x),y=e.type===6?h*(e.base?.37:.40):this.loc(e)[1]-this.unitH(e)*.52;
   let X=this.x(e.tx),Y=e.targetType===6?h*.5:this.y(e.ty)-(e.targetFlying?h*.198:0)-h*.113;
   if(e.kind==='warn')continue;
   if(e.targetFlying){const tar=b.units.find(u=>u.id===e.target);if(tar){[X,Y]=this.loc(tar);Y-=this.unitH(tar)*.54}}
   if(e.kind==='heal'){
    const target=b.units.find(u=>u.id===e.target),source=b.units.find(u=>u.id===e.id);
    if(target){[X,Y]=this.loc(target);Y-=this.unitH(target)*.56}
    if(source){[x,y]=this.loc(source);x+=this.unitH(source)*.48*source.face;y-=this.unitH(source)*.84}
    c.save();c.globalAlpha=Math.min(1,(1-q)*2.8);
    for(let i=0;i<23;i++){
     const k=i/22,z=x+(X-x)*k,j=y+(Y-y)*k-4*k*(1-k)*h*.092;
     if(i%4===r(q*9)%4)star(z,j,1.7,'#afff8d');
     box(z-P,j-P,2*P,2*P,'#157457');box(z-P,j-P,2*P,P,'#76ff9f')
    }
    cross(X+P*3,Y-h*q*.16,P*1.25);c.restore()
   }else if(e.kind==='leap'){
    for(let i=0;i<10;i++){
     let k=q-i*.033;if(k<0)break;
     let z=x+(X-x)*k,j=y+(Y-y)*k-h*.26*Math.sin(Math.PI*k);
     box(z,j,2*P,2*P,i%2?'#7333c3':'#fac3ff')
    }
    let kk=4*P*(1-q)+P;
    for(let d of [-1,1])line(X+d*kk,Y-kk,X-d*kk,Y+kk,P,'#f6a5ff')
   }else if(e.kind==='call'){
    let dy=Math.max(this.clearance+P*9,Y-h*(.15+q*.12));
    c.font='900 '+r(w*.035)+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.lineWidth=P*2;c.strokeStyle='#3f1d2a';c.fillStyle='#ffec91';
    c.strokeText(e.msg,X,dy);c.fillText(e.msg,X,dy)
   }else if(e.kind==='attack'){
    const p=Math.min(1,age/(e.duration||.21)),d=x<X?1:-1;
    if(e.effect==='flame'){
     X=this.x(e.endX??e.tx);
     x+=d*Math.min(Math.abs(X-x)*.4,this.unitH(e)*.61);y+=.15*this.unitH(e);
     for(let i=0;i<37;i++){
      let k=Math.min(1,p*(.1+(i*13%37)/36));
      let u=x+(X-x)*k,v=y+(Y-y)*k+Math.sin(t*24+i*9)*k*11*P;
      let size=(4+((i*7)%5))*P*(1-q*.72);
      box(u,v,size*1.45,size,'#ff5524e6');box(u,v,size,size*.66,i%3?'#ffb225':'#fff056')
     }
    }else if(e.effect==='bash'||e.effect==='staff'||e.effect==='slash'){
     const type=e.effect==='slash';
     for(let i=0;i<(type?3:1);i++){
      let z=X-d*(4+i*3)*P;
      if(q<.56)line(z-4*P*d,Y-5*P,z+2*P*d,Y+5*P,P*1.5,type?'#eb95ff':'#fff6dd')
     }
     if(q<.4)star(X,Y,4,'#ffdd61')
    }else{
     let u=x+(X-x)*p,v=y+(Y-y)*p-4*p*(1-p)*h*.039;
     if(p<1){
      if(e.effect==='arrow'){
       line(u-10*P*d,v-3*P*(Y-y)/(Math.abs(X-x)+1),u,v,P*1.5,'#663630');line(u-3*P*d,v-2*P,u,v,P*1.5,'#f4fbff');line(u-3*P*d,v+2*P,u,v,P*1.5,'#ffffff')
      }else{
       line(u-10*P*d,v-(Y-y)*.12,u,v,P*2,'#ffe45d');star(u,v,3,'#ff8d4e')
      }
     }else if(q<.86)star(X,Y,2,'#fff096')
    }
   }else{
    let big=e.kind==='hero'||e.kind==='tower',k=big?20:7;
    for(let i=0;i<k;i++){
     let angle=i*2.399,v=1-q,s=Math.max(1,(big?5:3)*v)*P;
     let xx=x+Math.cos(angle)*P*q*k*2,yy=y+Math.sin(angle)*P*q*k-P*q*10;
     let col=e.kind==='hero'?'#ffdf43':e.kind==='block'?'#7cffff':e.kind==='tower'?'#ff9956':'#e3bbff';
     box(xx,yy,s,s,i%3?col:'#fffed0')
    }
    if(e.kind==='block'&&(e.targetType===4||!this.fx.some(z=>z.kind==='call'&&Math.abs(z.tx-e.x)<54))){
     c.font='900 '+Math.max(10,r(w*.034))+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.lineWidth=P*2;c.strokeStyle='#182037';c.fillStyle='#c4fcff';
     let msg=e.targetType===4?'挡火':'格挡',dy=Math.max(this.clearance+P*9,y-h*(.14+q*.12));c.strokeText(msg,x,dy);c.fillText(msg,x,dy)
    }
   }
  }
 }
}
