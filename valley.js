// Pixel landscape in three independently scrolling planes.
function meadow(width,height,layer,seed=402){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 const g=c.getContext('2d'),w=width,h=height,r=Math.round;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const num=(a,b)=>a+Math.floor(rand()*(b-a+1));
 function b(x,y,s,t,col){g.fillStyle=col;g.fillRect(r(x),r(y),r(s),r(t))}
 function grad(y,v,cols){let fill=g.createLinearGradient(0,y,0,v);cols.forEach(([at,col])=>fill.addColorStop(at,col));return fill}
 function stroke(x,y,X,Y,col,s=1){const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,col)}
 function mass(x,y,rx,ry,col){for(let i=-ry;i<=ry;i++){let d=r(rx*Math.sqrt(1-i*i/(ry*ry)));b(x-d,y+i,2*d+1,1,col)}}
 function cloud(x,y,a){
  for(let [i,j,k] of [[0,0,1],[-11,3,.59],[11,4,.68],[19,5,.45],[-16,6,.37]]){
   let u=x+r(i*a/9),v=y+r(j*a/9),k0=r(k*a);
   mass(u,v,k0+3,k0,'#ffe2b3');mass(u-1,v-1,k0+1,Math.max(1,k0-1),'#fff9dc')
  }
  b(x-a*2.8,y+a,a*5.8,2,'#ffebc9');b(x-a*1.9,y+a+3,a*3.9,1,'#ffffd9')
 }
 function pine(x,y,a,pal){
  b(x-1,y-a+1,2,a,pal[0]);
  for(let k=0;k<4;k++){
   const u=r((k+1)*a*.167);
   for(let j=0;j<a*.32;j++){
    const d=r((j/(a*.32))*(a*.13+k*1.1));
    b(x-d,y-a+u+j,d*2+1,1,pal[0]);
    b(x-d,y-a+u+j,d+1,1,pal[1]);
    if(j%3===0)b(x-d,y-a+u+j,Math.ceil(d*.8),1,pal[2])
   }
  }
 }
 function oak(x,y,a){
  let trunk='#583a49';
  b(x-3,y-a,7,a,trunk);b(x-2,y-a,2,a,'#9f654c');b(x-4,y-4,9,4,trunk);
  for(let sign of [-1,1]){
   stroke(x,y-2,x+sign*9,y+1,trunk,2);
   stroke(x-1,y-a*.42,x+sign*13,y-a*.7,trunk,3)
  }
  for(let i=0;i<23;i++){
   let p=x+num(-r(a*.45),r(a*.45)),q=y-a+num(-5,7)+Math.abs(p-x)*.35;
   let size=num(6,12);
   mass(p,q,size+1,r(size*.8),'#154046');
   mass(p,q-2,size,r(size*.76),'#17624d');
   mass(p-1,q-4,size-2,r(size*.58),'#399044');
   mass(p-3,q-5,r(size*.63),r(size*.32),'#76bc43');
   for(let j=0;j<4;j++)b(p+num(-size,2),q-num(4,9),num(1,4),1,'#bcde54')
  }
 }
 const floor=r(h*.52);
 if(layer===0){
  b(0,0,w,h,grad(0,floor,[[0,'#4eb4d9'],[.5,'#88dfed'],[1,'#fff7ba']]));
  for(let x=-10;x<w;x+=num(35,80))cloud(x,num(9,r(floor*.64)),num(4,9));
  for(let i=0;i<50;i++)b(num(0,w),num(3,floor-10),num(3,18),1,'#fffad989');
  for(let p=0;p<2;p++){
   const skyline=[];
   for(let x=-42;x<w+42;){
    let tall=num(9,r(floor*.46))+(p?0:6),l=num(21,50);
    skyline.push([x,tall,l]);x+=num(23,42)
   }
   let slope=0;
   for(let x=0;x<w;x++){
    let mountain=0,side=0;
    for(let [v,t,d] of skyline){
     const top=t*(1-Math.abs(x-v)/d);
     if(mountain<top){mountain=top;side=x-v}
    }
    slope=slope*.65+rand()*1.4-.7;
    const y=r(floor-mountain+slope);
    b(x,y,1,floor-y+1,p?side<0?'#6299ad':'#5281a0':side<0?'#9fc5c9':'#83afc4');
    if(!p&&mountain>19&&Math.abs(side)<6)b(x,y,1,num(1,5),side<0?'#fffbde':'#d0ece9')
   }
  }
  // Aqueducts, high spires and distant waterfalls.
  for(let cx=93;cx<w+40;cx+=144){
   let top=floor-18;
   for(let x=-18;x<39;x+=8){
    b(cx+x,top,8,3,'#67829d');b(cx+x,top-1,8,1,'#9dc0be');b(cx+x,top+3,3,17,'#56758e');b(cx+x,top+3,4,3,'#5a819c')
   }
   for(let [x,a,s] of [[-9,10,4],[-5,13,7],[1,7,5],[6,4,3],[24,7,6]]){
    b(cx+x,top-a,s,a+5,'#8199ad');b(cx+x,top-a,Math.ceil(s*.45),a+1,'#b6ccbf');
    for(let j=0;j<=s;j++)b(cx+x+r((s-j)/2)-1,top-a-s+j-1,j+2,1,'#5b7fa2');
    b(cx+x+1,top-a+2,1,3,'#517195')
   }
   b(cx+12,top+2,6,17,'#63c6cc');b(cx+12,top+2,2,17,'#b1e4dd')
  }
 }
 if(layer===1){
  for(let p=0;p<2;p++){
   for(let x=-4;x<w+8;x++){
    const y=r(floor-Math.max(1,(p?3:7)+3*Math.sin(x*.066)+3*Math.cos(x*.025)));
    b(x,y,1,floor-y+5,p?'#347373':'#3b8c86');
    if(rand()<.18)pine(x,y+5,num(7,19),p?['#2b646a','#2c7771','#3d9479']:['#3c8583','#479a87','#64b47c'])
   }
  }
  for(let x=8;x<w;x+=num(46,108)){
   pine(x,floor+2,num(20,32),['#1f5456','#2b8255','#4ea444']);
   if(rand()>.48)pine(x+9,floor+3,num(16,25),['#205160','#397e60','#679f4d']);
  }
  for(let x=0;x<w;x+=num(4,7)){
   let y=floor-num(0,5);
   mass(x,y,7,5,'#23644c');mass(x-1,y-2,5,3,'#40934b');b(x-1,y-5,4,1,'#8ac955')
  }
 }
 if(layer===2){
  const pathTop=r(h*.602),pathEnd=r(h*.914);
  b(0,floor,w,h-floor,grad(floor,h,[[0,'#67ac43'],[.19,'#b7db64'],[.77,'#9fc842'],[1,'#306637']]));
  for(let x=0;x<w;x++){
   let y=floor+num(0,2);
   b(x,y,1,num(1,3),'#afd54d');if(rand()>.65)b(x,y-1,1,1,'#dff98b');
   const t=pathTop+r(Math.sin(x*.08)+.85*Math.sin(x*.187))+num(-1,1),k=pathEnd+num(-1,1)+r(Math.sin(x*.07));
   b(x,t-1,1,k-t+3,'#b1a052');b(x,t,1,k-t+1,'#d6b674');b(x,t+1,1,k-t-3,'#edcc8c');
   if(rand()>.75)b(x,t,1,1,'#ffe1a3');
  }
  for(let j=0;j<4;j++){
   let base=r(pathTop+2+j*(pathEnd-pathTop-3)/4);
   for(let i=-7;i<w;){
    let z=num(6,16),q=base+num(0,2);
    b(i+1,q,z-1,3,'#f1d394');b(i,q+1,z+1,2,'#f1d394');
    if(rand()>.6)b(i+2,q+3,z-3,1,'#dcb87c');if(rand()>.45)b(i+1,q,z-2,1,'#f9da99');i+=z+2
   }
  }
  for(let i=0;i<w/2;i++){
   let x=num(0,w),y=num(pathTop+2,pathEnd-1);
   b(x,y,num(1,4),1,rand()<.5?'#bb915855':'#fff3c144')
  }
  function patch(x,y){
   for(let i=0;i<5;i++){
    let u=x+num(-4,4);b(u,y-1,num(2,5),1,'#538737');b(u,y-3,1,2,'#479045');b(u+1,y-2,1,2,'#81b747')
   }
   if(rand()>.4){
    let col=['#fffad7','#ffc543','#ff877b','#d695ff'][num(0,3)];
    b(x,y-4,3,1,col);b(x+1,y-5,1,3,col);b(x+1,y-4,1,1,'#fff285')
   }
  }
  for(let x=3;x<w;x+=num(6,14)){patch(x,num(floor+1,pathTop-1));patch(x+1,num(pathEnd+4,h+1))}
  for(let x=10;x<w;x+=num(83,129)){
   let a=num(0,2);
   if(a===1)oak(x,floor+2,num(26,34));
   else if(a===2){
    b(x-1,floor-12,3,15,'#664132');b(x,floor-12,1,13,'#d89946');b(x-6,floor-11,13,6,'#643638');b(x-5,floor-10,11,4,'#c48236');b(x-2,floor-9,6,1,'#ffe5a1');patch(x,floor+3)
   }
  }
  for(let x=-3;x<w;x+=num(3,6)){
   let y=h-num(0,3);b(x,y-1,6,6,'#1c513c');b(x,y-2,5,3,'#317345');b(x+2,y-3,2,1,'#67a644');
  }
 }
 return c
}
function forestBackdrop(canvas){
 const w=canvas.width=Math.ceil(innerWidth/3),h=canvas.height=Math.ceil(innerHeight/3);
 const c=canvas.getContext('2d');
 c.imageSmoothingEnabled=false;
 for(let i=0;i<3;i++)c.drawImage(meadow(w,h,i),0,0);
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#24396d63');g.addColorStop(.48,'#0a2a3d9e');g.addColorStop(1,'#0b1c31f7');c.fillStyle=g;c.fillRect(0,0,w,h)
}
