// Small pixel-art cutouts, painted once and shared by board, previews and effects.
const Relics=(()=>{
 const cache=new Map();
 const themes=[
 ['#173571','#2662ca','#49affe','#afffff'],
 ['#145044','#168953','#66d32e','#ceff70'],
 ['#045157','#09a794','#37ecbc','#defff7'],
 ['#301756','#5722b5','#a770ff','#eed1ff'],
 ['#8d253c','#eb452d','#ff9225','#ffed79']];
 const ink='#311c31',coal='#28213b',bone='#fff8d7',gold='#ffbb32',lite='#fff495',rust='#ac5029',lilac='#cdcafa';
 function paint(kind,id=0,tier=1){
  const key=[kind,id,tier].join('-');
  if(cache.has(key))return cache.get(key);
  const c=document.createElement('canvas'),s=40;c.width=c.height=s;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
  function save(){let url=c.toDataURL();cache.set(key,url);return url}
  const [dark,mid,hi,glint]=themes[id]||themes[0];
  const pix=Array.from({length:s},()=>Array(s));
  const R=Math.round;
  function set(x,y,col){x=R(x);y=R(y);if(x>=0&&x<s&&y>=0&&y<s)pix[y][x]=col}
  function b(col,x,y,w=1,h=1){for(let i=0;i<w;i++)for(let j=0;j<h;j++)set(x+i,y+j,col)}
  function l(col,x,y,X,Y,k=1){
   const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
   for(let j=0;j<=n;j++)b(col,x+(X-x)*j/n,y+(Y-y)*j/n,k,k);
  }
  function poly(col,...v){
   const a=[];for(let i=0;i<v.length;i+=2)a.push([v[i],v[i+1]]);
   for(let j=0;j<s;j++){
    const xs=[];
    for(let i=0;i<a.length;i++){let [x,y]=a[i],[u,w]=a[(i+1)%a.length];if((y<=j&&j<w)||(w<=j&&j<y))xs.push(x+(j-y)*(u-x)/(w-y))}
    xs.sort((x,y)=>x-y);
    for(let i=0;i+1<xs.length;i+=2)for(let k=Math.ceil(xs[i]);k<=Math.floor(xs[i+1]);k++)set(k,j,col)
   }
   a.forEach(([x,y],i)=>l(col,x,y,...a[(i+1)%a.length]))
  }
  function oval(col,x,y,w,h=w){for(let i=-h;i<=h;i++){let d=R(Math.sqrt(1-i*i/(h*h))*w);b(col,x-d,y+i,d*2+1)}}
  function gem(x,y,k,col=themes[2]){
   const [a,d,f,g]=col;
   poly(a,x,y-2*k,x+k,y-k,x+k,y+k,x,y+2*k,x-k,y+k,x-k,y-k);
   poly(d,x,y-2*k,x+k,y-k,x,y+2*k,x-k,y+k,x-k,y-k);
   poly(f,x,y-2*k,x+k,y-k,x,y,x-k,y+k,x-k,y-k);
   l(g,x-k,y-k,x,y-2*k);
   poly(g,x,y-k,x+1,y,x,y+k,x-1,y);
  }
  function star(x,y,r=3,col=lite){b(col,x-r,y,r*2+1,1);b(col,x,y-r,1,r*2+1);if(r>=3)b(col,x-1,y-1,3,3);b(bone,x,y)}
  function leaf(x,y,flip=1,k=4){
   poly('#1a633d',x,y,x+flip*k,y-k,x+flip*(k+1),y-k-2,x+flip,y-k,x-1*flip,y-1);
   l('#93d432',x,y-2,x+flip*k,y-k-2);b('#ddff77',x+flip,y-3)
  }
  function wings(x,y,dir,sz){
   for(let i=0;i<3;i++){
    let u=Math.min(36,x+dir*(sz-i*2)),v=y+i*4-sz+3;
    poly('#9193cd',x,y+i*2,u,v,u-2*dir,v+6,x,y+i*2+4);
    l(bone,x,y+i*2,u,v,2);l('#ece5ff',x,y+i*2+1,u-2*dir,v+3)
   }
  }
  function flame(x,y){
   poly('#e53a22',x-4,y,x-5,y-6,x-2,y-5,x-1,y-12,x+2,y-8,x+3,y-4,x+5,y-6,x+4,y,x,y+2);
   poly('#ff9420',x-3,y,x,y-8,x+3,y,x,y+1);b(lite,x-1,y-3,2,4);
  }
  function crown(x,y){poly(rust,x-7,y-6,x-3,y-3,x,y-8,x+3,y-3,x+7,y-6,x+5,y,x-5,y);
   l(gold,x-6,y-5,x-4,y-1,2);l(gold,x+5,y-5,x+3,y-1,2);b(gold,x-4,y-3,9,3);b(lite,x-1,y-6,3,4);b('#fa455f',x-1,y-3,3,3);b(bone,x,y-3)}
  function shield(x,y,r){
   poly('#7f78a5',x-r,y-r+2,x,y-r-1,x+r,y-r+2,x+r-1,y+3,x,y+r+3,x-r+1,y+3);
   poly('#d3e6ff',x-r,y-r+2,x,y-r-1,x+r-1,y-r+2,x,y+r+2,x-r+1,y+3);
   l('#ffffef',x-r,y-r+2,x,y-r-1);
   poly('#163970',x-r+2,y-r+3,x,y-r+1,x+r-2,y-r+3,x+r-3,y+2,x,y+r,x-r+3,y+2);
   poly('#1e93fb',x-r+2,y-r+3,x,y-r+1,x,y+r,x-r+3,y+2);
   star(x,y,Math.floor(r*.56),gold)
  }
  function blessing(x,y){
   oval('#8a582a',x,y,8);oval(gold,x,y-1,7);oval('#006b58',x,y-1,6);
   oval('#079d73',x,y-2,5);
   b('#f2ffed',x-1,y-6,3,11);b('#f2ffed',x-5,y-3,11,3);
   b('#ffffff',x,y-5,1,9);
  }
  function mask(x,y){
   poly(dark,x-9,y-2,x-5,y-7,x,y-9,x+6,y-6,x+9,y-1,x+6,y+5,x,y+7,x-6,y+5);
   poly(coal,x-7,y-1,x,y-6,x+7,y-1,x+5,y+4,x,y+5,x-5,y+4);
   for(let s of [-1,1]){
    poly(hi,x+6*s,y-2,x+s,y,x+s,y+2,x+4*s,y+1);
    l(glint,x+5*s,y-1,x+2*s,y+1);l(hi,x+8*s,y-2,x,y-7);
   }
   l(mid,x-4,y+3,x,y+5);l(mid,x,y+5,x+4,y+3);
  }
  if(kind==='crystal'){
   gem(20,20,9,['#064879','#0479bd','#21deed','#bcffff']);
   l('#fffffd',13,12,20,5,2);l('#bbf4ff',13,14,13,22);star(32,10,3,bone);star(7,27,2,bone)
  }else if(kind==='lock'){
   oval(ink,20,16,11,12);oval('#a56b39',20,15,10);oval('#ffd96b',20,15,9);oval('#3b2d39',20,15,5,6);
   b('#7c4125',6,15,29,20);b(rust,7,16,27,17);b('#efa22b',8,16,25,14);b('#ffd85a',8,17,21,12);
   b('#fff1ae',8,16,24,3);b('#fff1ae',8,18,3,11);
   oval('#753723',20,23,3);b('#753723',19,24,3,5)
  }else if(kind==='mine'){
   poly('#483a51',2,33,5,21,10,13,17,12,23,8,33,18,37,31,30,35,5,35);
   poly('#786584',3,30,6,21,12,13,19,19,34,20,34,30);l('#b59895',6,21,11,14,2);
   for(let [x,y,k] of [[9,16,4],[25,11,5],[16,9,4]])gem(x,y,k,['#11437d','#147fc6','#4ef5ff','#c8fffd']);
   b('#2d1e31',10,21,18,14);b('#703436',13,24,12,10);b('#241a2d',15,25,8,9);
   for(let x of [9,26]){b('#85402a',x,19,5,16);b('#d77d35',x,22,3,11);b('#ffd873',x,21,1,11);b('#4f363f',x,32,5,3)}
   b('#813c24',7,18,26,5);b('#fbab45',7,17,25,4);b('#ffe78a',8,17,24);b(ink,10,19,2,2);b(ink,27,19,2,2);
   l('#b1acb6',16,33,12,37,2);l('#b1acb6',22,33,26,37,2);gem(32,30,3);
  }else if(kind==='castle'||kind==='tower'){
   for(let x of (kind==='tower'?[20]:[20,8,32])){
    let dy=x===20?0:9;
    b('#736489',x-5,dy+11,11,23-dy);b('#f2ddae',x-5,dy+11,7,22-dy);b(bone,x-4,dy+11,2,18-dy);
    b('#977e85',x-5,dy+15,10,2);b(coal,x-2,dy+17,3,6);b('#513845',x-7,dy+11,15,3);
    poly(mid,x,dy+1,x-7,dy+11,x+7,dy+11);poly(hi,x,dy+1,x-6,dy+10,x,dy+9);
    l(glint,x,dy+2,x-4,dy+8);b(gold,x-7,dy+11,15,2);b(lite,x-7,dy+11,8);b(gold,x-1,dy+1,3,2)
   }
   b('#826278',1,32,38,4);b('#e7ba80',2,32,35,2);b('#af916f',11,25,18,10);b('#fadfa6',12,25,15,9);
   for(let x of [11,18,25])b('#ffe6a1',x,23,4,4);
   oval('#3d2642',20,32,4,5);b('#372138',16,32,9,5);b(rust,18,31,5,6);b(gold,21,33,2,2)
  }else if(kind==='potion'){
   // A blue reserve of mana. Higher ranks add a golden harness and winged crown.
   const a=tier===1?10:tier===2?12:13, y=tier===1?23:22;
   if(tier>=3){wings(12,18,-1,10);wings(28,18,1,10)}
   oval('#293470',20,y,a+1,a+1);oval('#6bcaff',20,y-1,a,a);
   oval('#e5ffff',19,y-1,a-1,a-1);oval('#92dafa',20,y,a-2,a-1);
   b('#43619d',14,8,13,10);b('#68c4f8',15,9,11,8);b('#e7ffff',16,9,6,7);
   b('#76383a',15,4,10,6);b('#ca6a34',16,4,8,5);b('#ffb447',16,4,8,2);
   b(tier>1?rust:'#466c9e',12,9,16,4);b(tier>1?gold:'#96deff',12,9,16,3);b(bone,13,9,12);
   oval('#132ba0',20,y+1,a-1,a-2);
   oval('#2456f2',20,y,a-2,a-3);oval('#00c7ff',18,y-1,a-4,a-5);
   b('#05a0ff',21-a,y-4,2*a-1,3);b('#60ffff',22-a,y-4,2*a-3);
   b('#ffffff',22-a,y-4,3,5);b('#f4ffff',24-a,y+1,2,2);
   b('#82fffa',22,y+4,2,2);b('#f9ffff',24,y+1,2,2);
   if(tier===1)star(22,y-1,3,'#acffff');
   if(tier>=2){
    for(let s of [-1,1]){
     l(rust,19+s*11,26,19+s*7,32,3);l(gold,19+s*11,26,19+s*7,32,2);
     l(lite,19+s*11,26,19+s*7,32);
    }
    poly('#25479e',16,23,21,16,25,16,22,21,26,21,18,30,20,24);
    poly(lite,16,22,21,16,24,16,21,21,25,21,18,29,20,23);
    l(bone,21,17,18,21);b(gold,14,31,12,3);b(lite,16,31,7);
   }
   if(tier>=3){crown(20,10);star(32,9,3);star(5,22,2);gem(20,33,2,themes[0])}
  }else if(kind==='hourglass'){
   // Amber crystal sand, pinched glass and a two-sided metal frame.
   let a=tier===1?10:tier===2?12:13;
   if(tier>=3){wings(11,17,-1,9);wings(29,17,1,9)}
   for(let s of [-1,1]){
    const u=19+s*a;
    b('#653234',u-1,7,4,26);b(tier>1?gold:'#bc7353',u,8,2,24);b(tier>1?lite:'#f7ad6b',u,9,1,20);
    if(tier>=2){b(rust,u-2,17,6,6);b(gold,u-2,18,6,4);b(bone,u-1,18,3)}
   }
   poly('#274674',12,8,28,8,28,13,22,20,28,27,28,31,12,31,12,26,18,20,12,14);
   poly('#66c7e9',13,9,27,9,27,13,21,20,27,27,27,30,13,30,13,27,19,20,13,13);
   poly('#c7fff2',14,10,25,10,24,13,20,20,24,26,14,28,20,20,14,13);
   poly('#de5724',14,12,26,12,20,20);poly(gold,14,12,24,12,20,18);b(lite,15,12,8);
   b('#fe7e18',19,18,2,9);poly('#ed5b24',12,30,20,24,27,30);poly(gold,13,29,20,24,24,29);
   l(lite,15,28,20,24);l(bone,14,23,16,21);
   for(let y of [5,30]){
    b('#79352b',19-a-2,y,2*a+6,5);b(tier>1?gold:'#dc8141',18-a,y,2*a+4,3);
    b(tier>1?bone:'#ffce7a',20-a,y,2*a-2);
    if(tier>=2)gem(20,y+2,2,themes[3]);
   }
   if(tier>=3){
    b(gold,9,3,23,2);star(20,5,3);star(32,24,3);star(6,13,2);
    for(let side of [-1,1]){
     let u=20+side*13;
     poly(rust,u,18,u+side*4,14,u+side*4,21,u,24);
     poly(lite,u,19,u+side*4,15,u+side*3,20,u,22);
     b('#ff9525',u-1,11,3,6);
    }
    gem(20,20,2,themes[2]);
   }
  }else if(kind==='hammer'){
   // Slanted oak haft and a beveled smith's hammer.
   if(tier>=3){flame(17,15);flame(10,19);star(31,28,3)}
   l('#64333c',5,29,20,14,7);l('#bd6530',6,30,21,15,5);l('#ed9844',6,29,21,14,3);
   l('#f7c081',7,29,20,16);
   for(let j=0;j<3;j++)l('#67364a',7+3*j,26-3*j,12+3*j,31-3*j,2);
   l(rust,4,30,9,35,3);l(tier>=2?gold:'#9da4c8',4,29,10,35,2);l(bone,5,29,8,32);
   let base=tier===1?'#575577':tier===2?'#174899':'#994910';
   let face=tier===1?'#909abb':tier===2?'#398ded':'#f1a41d';
   let edge=tier===1?'#cce2f4':tier===2?'#7cecff':'#ffe167';
   poly(base,11,10,19,2,37,20,29,29,24,24,16,17,11,15);
   poly(face,12,10,20,3,36,19,30,25,24,20,19,16);
   poly(edge,12,10,19,3,22,6,16,14);l(bone,13,9,19,3,2);
   poly(edge,18,13,23,7,32,16,27,21);l(bone,23,8,30,15);
   l(base,15,15,22,7,2);l(base,25,23,32,15,2);
   l(edge,28,24,34,18,2);l(bone,28,24,34,18);
   if(tier>=2){
    for(let i of [0,10]){l(rust,15+i,14+i,22+i,6+i,3);l(gold,15+i,14+i,22+i,6+i,2);l(lite,15+i,14+i,22+i,6+i)}
    oval(ink,24,15,5);oval(gold,24,15,4);gem(24,15,2,themes[tier===2?0:2]);
   }
   if(tier>=3){star(12,12,3);star(29,6,2);star(16,32,2)}
  }else if(kind==='scroll'){
   // Drawn battlements on the charter identify the castle discount.
   if(tier>=3){wings(11,17,-1,9);wings(29,17,1,9)}
   const x=tier===1?11:9,X=40-x;
   poly('#944825',x,7,X,7,X-1,17,X+1,31,x,31,x+2,19);
   poly('#dfa65e',x+1,8,X-1,8,X-2,20,X,30,x+1,30,x+3,19);
   poly('#fff0ab',x+2,8,X-2,8,X-3,20,X-1,28,x+2,28,x+4,19);
   l(bone,x+4,10,x+5,19,2);
   for(let y of [5,28]){
    oval('#74342b',x-1,y+2,3);b('#9e4828',x-1,y-1,X-x+3,7);b('#e18e39',x,y-1,X-x+2,5);b('#ffdc77',x+1,y,X-x,3);
    b(bone,x+2,y,X-x-2);
    for(let u of [x-3,X]){b(tier===1?'#985535':rust,u,y-2,5,9);b(tier===1?'#da7841':gold,u,y-2,4,7);b(bone,u+1,y-1,2,3)}
   }
   let stamp=tier===1?'#a55230':tier===2?'#6d328e':'#213ca8';
   b(stamp,15,17,11,5);b(stamp,18,14,5,4);b(stamp,15,15,2,4);b(stamp,24,15,2,4);
   b('#fff4c5',19,19,3,3);b('#c16b2d',15,24,10,1);
   poly('#97243c',22,27,29,27,32,36,28,34,26,37,23,34,20,36);
   oval('#89234d',26,28,6);oval('#f4394b',26,27,5);oval('#ff6951',25,26,3);
   if(tier===1)star(26,27,2);else gem(26,27,2,themes[tier===2?3:0]);
   if(tier>=3){
    b('#6730a5',6,10,4,19);b('#a06deb',6,10,2,19);
    b('#6730a5',29,10,4,14);b('#a06deb',29,10,2,14);
    crown(20,10);star(9,22,3);star(34,13,2)
   }
  }else if(kind==='heart'){
   if(tier>=2){
    for(let s of [-1,1]){
     const y=tier===2?12:6;
     poly('#8879b9',20+s*9,23,20+s*17,y,20+s*16,y+8,20+s*17,y+9,20+s*13,25);
     poly(bone,20+s*10,21,20+s*17,y,20+s*16,y+7,20+s*13,22);
     l('#f0dcff',20+s*17,y+7,20+s*13,24);
    }
   }
   function heart(y,a,c){
    oval(c,20-a+1,y,a);oval(c,19+a,y,a);
    poly(c,21-2*a,y+2,20,y+a+9,18+2*a,y+2);
   }
   let a=tier===1?6:tier===2?6:7;
   if(tier>=2)heart(16,a+1,rust);
   if(tier>=2)heart(15,a+1,gold);
   heart(16,a,'#9c1351');heart(15,a,'#ea2047');heart(14,a-1,'#ff4764');
   l('#ff9793',11,14,14,11,2);b('#fffad4',13,11,3,2);b('#ff989b',24,10,3,2);
   poly('#ff7584',13,19,17,23,22,25,20,27);
   b('#aa194b',17,14,7,13);b('#aa194b',14,17,13,7);
   b(bone,18,13,5,13);b(bone,14,17,13,5);b('#ffffff',19,14,3,8);
   if(tier>=3){crown(20,10);star(32,23,3);star(7,12,2);gem(20,32,2,themes[2])}
  }else if(kind==='factory'){
   // Each shrine's roof and crest identify the family even while it is locked.
   if(id===2){wings(11,19,-1,9);wings(29,19,1,9)}
   if(id===3){
    for(let x of [8,31]){gem(x,11,4,themes[3]);star(x,11,2,lilac)}
   }
   if(id===4){
    poly('#763139',4,29,8,14,16,6,24,6,32,15,36,30);
    for(let s of [-1,1]) {
     poly(rust,20+10*s,15,20+16*s,4,20+16*s,13,20+12*s,18);
     l(lite,20+15*s,7,20+12*s,14,2);
    }
    flame(20,14);
   }
   b('#392037',4,30,32,5);b('#945538',5,28,30,6);b('#e8ae62',6,31,27,2);
   b('#985435',8,16,24,16);b('#e7a75c',9,17,18,14);b('#ffd487',10,18,14,11);
   for(let x of [10,26]){b('#703839',x,19,4,12);b('#986139',x,20,3,10);b('#ffd05b',x,20,2,9);b(rust,x-1,28,5,3)}
   oval(ink,20,26,6);b(ink,14,25,13,7);oval(mid,20,27,4,5);b(dark,16,26,9,6);b(hi,18,25,5,6);b(glint,19,26,2,4);
   if(id===2){
    oval(dark,20,15,15,7);oval(mid,20,13,13,7);oval(hi,19,12,11,7);
    oval(glint,20,11,8,8);b(gold,6,18,28,2);b(lite,7,18,25);
    blessing(20,12);leaf(12,17,-1,5);leaf(28,17,1,5)
   }else{
    poly(ink,3,20,9,12,19,4,29,12,36,20,33,22,20,19,7,22);
    poly(dark,4,19,13,10,20,5,30,12,35,20,26,19,19,17,10,20);
    poly(mid,6,18,14,10,20,4,30,12,33,17,23,15,18,15,12,18);
    poly(hi,7,17,19,4,17,13);l(glint,7,16,18,5);
    l(gold,4,19,19,12,1);l(gold,20,12,35,19,1);
    if(id===0){shield(20,14,7);l(bone,8,12,6,6,2);l(bone,30,12,32,6,2);b(gold,9,13,2,3);b(gold,29,12,2,3)}
    if(id===1){for(let x of [10,17,24,31]){leaf(x,14,x<20?-1:1,5);leaf(x,10,x<20?-1:1,3)}
     gem(20,13,4,themes[1]);l(gold,9,16,18,10);star(29,8,2)}
    if(id===3){
     for(let s of [-1,1]){
      poly('#999edf',20+4*s,19,20+12*s,12,20+16*s,5,20+10*s,8,20+s,19);
      l(bone,20+6*s,16,20+14*s,7,2);l(gold,20+6*s,10,20+12*s,17,2);
     }
     mask(20,14);
    }
    if(id===4){b(dark,14,9,13,10);flame(20,16);b(glint,19,11,2,4);b(gold,8,15,3,2);b(gold,30,15,3,2)}
   }
   for(let x of [6,30]){leaf(x,33,x<20?-1:1,3);b(hi,x-1,30,3,2);b(glint,x,30)}
   if(tier>=2){
    for(let x of [5,34]){
     b(rust,x-2,19,5,14);b(gold,x-2,18,3,14);b(lite,x-2,20,1,11);
     b(gold,x-3,19,7,3);b(lite,x-3,19,5);
     gem(x,23,tier===2?2:3,themes[id]);
    }
    b(gold,11,32,18,3);b(lite,13,33,14,2)
   }
   if(tier>=3){crown(20,9);star(5,14,2);star(34,17,2)}
  }else if(kind==='unit'&&tier>=2){
   // Board pieces grow into the actual deployed creature, with matching equipment.
   const h=[0,0,26,30,33,34][tier];
   if(tier>=3){ctx.fillStyle=tier>=4?'#ffad16':'#a980ff';ctx.fillRect(6,31,28,4);ctx.fillRect(10,34,20,2)}
   FaeArt.fit(ctx,id,0,tier,19,19,h+5,h);
   return save();
  }else if(kind==='unit'){
   // Unhatched level-one familiars.
   if(id===0){l('#ffd773',11,14,5,6,3);l(bone,6,6,7,10,2);l('#feb03f',27,14,32,6,3);l(bone,32,5,33,8,2)}
   if(id===2){wings(13,21,-1,10);wings(26,21,1,10)}
   if(id===3){
    for(let s of [-1,1]){
     poly('#9088bb',20+10*s,23,20+15*s,8,20+11*s,10,20+6*s,20);
     l(lilac,20+9*s,19,20+14*s,10,2);l(gold,20+7*s,17,20+13*s,21,2);
    }
   }
   if(id===4){flame(22,14);flame(12,18);
    for(let s of [-1,1]){
     poly(dark,20+8*s,15,20+17*s,12,20+14*s,18,20+17*s,21,20+9*s,24);
     poly(mid,20+9*s,16,20+15*s,13,20+12*s,18,20+14*s,20,20+9*s,22);
     l(gold,20+10*s,16,20+15*s,13);
    }
   }
   oval(dark,20,23,11,12);oval(mid,19,21,10,12);oval(mid,20,15,8,8);
   oval(hi,18,19,8,10);oval(glint,16,15,3,4);b(bone,15,12,3,4);
   if(id===0){shield(20,23,8);b(gold,14,11,12,2);b(lite,14,11,7)}
   if(id===1){leaf(21,11,1,7);leaf(20,13,-1,6);l('#266033',14,27,26,16,2);l(lite,14,27,26,15);b(lite,20,15,7);b(lite,26,15,1,7)}
   if(id===2){blessing(20,22);leaf(21,12,1,6);leaf(20,12,-1,5);b(bone,19,9,3,3)}
   if(id===3){mask(20,22);gem(20,13,2,themes[3]);star(10,28,2,lilac)}
   if(id===4){
    for(let x of [12,18,24]){l(dark,x,20,x+3,23,2);l(dark,x+3,23,x+6,20,2)}
    b(lite,17,26,4,4);b(gold,23,28,3,3);b(lite,24,24,2,2);b(dark,13,27,2,2);
   }
  }else if(kind==='time'){
   oval('#9e502b',20,20,16);oval('#ffd66e',20,19,15);oval('#62383d',20,19,12);b(lite,19,10,3,11);l(lite,20,19,27,23,2)
  }else if(kind==='spark'){star(20,20,14,bone);star(20,20,7,gold)}
  else if(kind==='pause'){b('#ffc74c',7,5,10,29);b('#ffc74c',23,5,10,29);for(let x of [7,23]){b(bone,x,5,10,5);b(lite,x,8,4,20)}}
  else if(kind==='leaf'){leaf(10,32,1,17);leaf(23,25,-1,14);leaf(23,32,1,10)}
  else if(kind==='coin'){
   oval('#8a4a1c',20,21,15);oval('#e2951f',20,20,14);oval('#ffc93a',19,19,12);oval('#d98a1e',20,20,9);oval('#ffdf62',19,19,8);
   star(19,19,6,'#fff6b8');l(bone,9,13,14,8,2)
  }else if(kind==='part'){
   if(tier===1){
    // 一捆木料，系着兵种颜色的绸带
    for(let j=0;j<4;j++){const y=14+j*5,x=5+(j%2)*2;b('#6d3a2b',x,y,28,5);b('#b06f3c',x,y,27,4);b('#dba057',x+1,y,24,1);oval('#f3cd86',x+27,y+2,2);b('#8b5230',x+27,y+2)}
    b(dark,16,12,7,23);b(mid,17,12,5,23);b(hi,17,12,2,23);gem(19,12,3,themes[id]);star(31,9,2)
   }else{
    // 搭了一半的工坊屋架
    b('#6d3a2b',5,31,30,4);b('#dba057',6,31,28,1);
    for(const x of [7,18,29]){b('#7c4530',x,17,4,15);b('#c98848',x,17,3,15);b('#f0c278',x,17,1,15)}
    l('#a05f36',9,30,19,19,2);l('#a05f36',30,30,21,19,2);
    poly(dark,3,19,12,9,20,5,20,19);poly(mid,6,18,13,10,19,7,19,18);l(glint,6,17,18,7,1);
    l('#7c4530',20,6,36,19,2);l('#e0a45a',20,5,35,17,1);l('#7c4530',27,11,27,18,2);
    gem(20,22,3,themes[id]);star(33,8,2)
   }
  }else if(kind==='vine'){
   // 缠在被困伙伴上的藤蔓，透明中心
   for(const [x,y,X,Y] of [[1,10,12,1],[27,1,38,12],[1,28,12,38],[1,24,38,30],[1,2,1,37],[37,2,37,37],[2,37,37,37],[2,1,37,1]])l('#5f9a45',x,y,X,Y,1);
   for(const [x,y,f] of [[5,9,1],[34,9,-1],[4,24,1],[35,33,-1],[14,37,1],[22,4,-1]])leaf(x,y,f,3)
  }else if(kind==='gift'){
   b('#7a3a24',5,16,30,20);b('#c5743a',6,17,28,17);b('#e9a759',7,18,24,3);poly('#8b4629',4,17,8,8,32,8,36,17);poly('#dd8f48',6,16,10,9,30,9,34,16);
   b(gold,17,8,6,27);b(lite,18,8,2,27);b(rust,15,18,10,8);b(gold,16,19,8,6);b(ink,19,21,2,3);star(32,8,3)
  }
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
   let color=pix[y][x];
   if(!color)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(pix[y+dy]?.[x+dx])color=ink;
   if(color){ctx.fillStyle=color;ctx.fillRect(x,y,1,1)}
  }
  return save()
 }
 const img=(kind,id=0,tier=1,cl='')=>'<img class="'+cl+'" alt="" draggable="false" src="'+paint(kind,id,tier)+'">';
 return {paint,img,themes}
})();
