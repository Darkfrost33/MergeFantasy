/* Original pixel sprites for the enchanted valley.  Coordinates in a sprite
   are native pixels. Boots touch y=31, and x=0 is the ground anchor. */
(() => {
  'use strict';
  const ink=0x241938, plum=0x4d3158, brown=0x833e34, tan=0xc67b40,
    brass=0xaf582b, gold=0xffb329, sun=0xffe96d, milk=0xfffbd1,
    snow=0xfffefa, ice=0x99faff, teal=0x15cbea, navy=0x244490,
    metal=0x63618b, steel=0x94a4ca, pearl=0xdcefff, skin=0xffc786,
    rose=0xec795c, leaf=0x25bc6d, pine=0x117852, fir=0x14394a,
    lime=0xbcfa54, mint=0x64e965, grape=0x6039a6, lilac=0xb28aff,
    violet=0x8854ee, ember=0xb02732, fire=0xfe5222, orange=0xff9429;
  const teams=[[0x243384,0x1960eb,0x3dbdff,0xa2ffff],[0x711e68,0xe2225d,0xff6755,0xffc590]];
  let dark,flag,bright,glow, tier,armored,elite,hero, f,wave,walk,attack,hurt,stride,reach,lift;
  let W,H,X,Y,pixels;
  const palettes=new Map();
  function rgba(c) {
    let n=palettes.get(c);
    if(n===undefined){
      n=0xff000000 | (c&255)<<16 | c&0xff00 | c>>>16;
      palettes.set(c,n);
    }
    return n;
  }
  function at(x,y,draw) {X+=x;Y+=y;draw();X-=x;Y-=y}
  function r(c,x,y,w=1,h=1) {
    let i=(Y+y)*W+X+x, v=rgba(c);
    for(let j=0;j<h;j++,i+=W)pixels.fill(v,i,i+w);
  }
  function line(v,x,y,u,t) {
    const dx=Math.abs(u-x),dy=-Math.abs(t-y),sx=x<u?1:-1,sy=y<t?1:-1;
    let e=dx+dy;
    for(;;) {
      pixels[(Y+y)*W+X+x]=v;
      if(x===u&&y===t)return;
      const e2=e*2;
      if(e2>=dy){e+=dy;x+=sx}
      if(e2<=dx){e+=dx;y+=sy}
    }
  }
  function l(c,...q) {
    for(let i=2;i<q.length;i+=2)line(rgba(c),q[i-2],q[i-1],q[i],q[i+1]);
  }
  function fill(c,q,edge) {
    let y0=q[1],y1=y0, xs=[];
    for(let i=3;i<q.length;i+=2){y0=Math.min(y0,q[i]);y1=Math.max(y1,q[i])}
    for(let y=y0;y<y1;y++) {
      xs.length=0;
      for(let i=0,j=q.length-2;i<q.length;j=i,i+=2) {
        const a=q[j+1],b=q[i+1];
        if((a>y)!==(b>y)) {
          let x=Math.round(q[j]+(q[i]-q[j])*(y-a)/(b-a));
          let k=xs.length;
          while(k>0&&xs[k-1]>x){xs[k]=xs[k-1];k--}
          xs[k]=x;
        }
      }
      for(let i=1;i<xs.length;i+=2)r(c,xs[i-1],y,xs[i]-xs[i-1]+1);
    }
    for(let i=0,j=q.length-2;i<q.length;j=i,i+=2)line(rgba(edge),q[j],q[j+1],q[i],q[i+1]);
  }
  function p(c,...q){fill(c,q,c)}
  function b(c,...q){fill(c,q,ink)}
  function o(c,x,y,rx,ry=rx) {
    for(let j=-ry;j<=ry;j++) {
      const d=Math.round(rx*Math.sqrt(1-(j/(ry+.2))**2));
      r(c,x-d,y+j,2*d+1);
    }
  }
  function d(c,x,y,rx,ry=rx) {o(ink,x,y,rx,ry);o(c,x,y,rx-1,ry-1)}
  function diamond(c,x,y,a=2,h=a) {p(c,x-a,y,x,y-h,x+a,y,x,y+h)}
  function shine(x,y,c=milk) {r(c,x-1,y,3);r(c,x,y-2,1,5);r(snow,x,y)}
  function gem(x,y,a=2) {
    diamond(brass,x,y,a+1);diamond(glow,x,y,a);diamond(flag,x,y,a-1);r(snow,x,y-1);
  }
  function crown(x,y,size=7) {
    at(x,y,()=>{
      b(gold,-size+1,0,-size,-7,-3,-4,0,-9,3,-4,size,-7,size-1,0);
      p(sun,-size+1,-5,-3,-2,0,-7,3,-2,size-1,-5,size-2,-1,-size+2,-1);
      r(brass,-size+1,0,2*size-1); r(milk,-size+2,-1,2*size-3);
      for(const s of [-1,1]){r(gold,s*size-1,-8,3,2);r(milk,s*size-1,-8);r(brass,s*(size-2),-3)}
      gem(0,-2);r(milk,0,-7);
    });
  }
  function cape(x,y,len) {
    at(x,y,()=>{
      let a=-len,t=wave-(walk?2:0);
      b(dark,2,-1,-6,-2,a,6+t,a+3,6+t,a-1,11+t,-8,11,-1,13,4,7);
      p(flag,-5,-1,a+2,5+t,a+6,5+t,a+1,10+t,-7,8,1,11,1,2);
      l(bright,a+3,5+t,-5,0,0,1);l(bright,a+2,9+t,-6,6,-3,6);
      if(elite)l(gold,a+2,8+t,a+4,7+t,a+3,10+t,-7,9,-4,10);
      if(hero){l(sun,a+4,4+t,-8,2,-7,3);diamond(milk,a+6,6+t,1)}
    });
  }
  function boots(sep) {
    for(let s of [1,-1]) {
      let x=s*(sep+stride),y=28+(walk&&((s===1?1:3)===f)?-3:0);
      at(x,y,()=>{
        b(plum,-3,-6,2,-6,2,-1,4,0,4,2,3,3,-3,3);
        r(armored?metal:brown,-2,-4,4,6);r(armored?steel:tan,-2,0,5,2);
        r(elite?gold:brass,-2,-2,4);r(elite?milk:skin,1,0,2);
      });
    }
  }
  function eyes(x,y,sep,c=ink) {
    for(let a of [x,x+sep]) {
      if(hurt){l(c,a-1,y,a+1,y+1,a-1,y+2);continue}
      r(c,a,y,2,4);r(snow,a,y);r(c===ink?navy:teal,a,y+3);
    }
  }
  function guardian() {
    boots(5);
    at(reach,lift,()=>{
      cape(-2,14,hero?16:12);
      b(dark,-8,15,5,15,7,24,4,27,-6,27,-10,23);
      r(flag,-7,17,11,8);r(brown,-8,23,13,3);r(gold,-2,23,3,3);
      d(armored?metal:flag,-9,19,5,5);
      r(armored?pearl:bright,-11,16,5,2);r(elite?gold:steel,-13,19,8,2);
      // Braided copper beard and broad nose.
      d(brown,0,14,10,11);o(skin,2,12,7,6);r(rose,-5,15,14,2);
      p(hero?sun:orange,-8,12,-5,14,-3,19,0,17,4,18,7,15,6,20,2,24,0,21,-2,24,-6,20);
      l(hero?milk:gold,-7,13,-5,18,-3,20);l(brass,-3,17,-1,20,0,19,2,22,4,19);
      // Steel cap, split visor and rising horns.
      d(metal,-1,7,10,7);o(steel,0,6,8,5);o(pearl,-2,5,5,3);
      p(metal,-10,8,-5,8,-5,14,-8,16,-10,14);r(steel,-8,10,2,4);
      r(ink,-6,10,15,2);r(armored?brass:dark,-10,8,20,3);
      r(armored?gold:bright,-9,8,18,2);r(armored?milk:glow,-6,8,10);
      r(brass,0,1,3,10);r(gold,0,1,2,9);r(sun,0,2,1,6);gem(1,9,1);
      r(ink,-5,11,14,4);r(brown,-4,15,12);
      if(hurt){r(ice,-3,13,3);r(ice,4,13,3)}
      else {
        for(let x of [-3,3]){r(glow,x,12,2,3);r(snow,x,12,2)}
        l(ink,-4,11,-1,12);l(ink,2,12,5,11);
      }
      o(rose,2,16,3,1);r(skin,0,15,5);r(milk,1,15);
      l(hero?milk:sun,-1,17,-3,16,-5,18);
      l(brass,-1,18,-3,17,-5,19);
      if(armored)for(let s of [-1,1]) {
        at(s*7,5,()=>{
          let t=elite?9:6;
          b(gold,0,0,4*s,1,t*s,-3,t*s,-8,(t-3)*s,-4,s,-4);
          l(milk,s,-3,(t-2)*s,-2,t*s,-6);r(brass,2*s,-1,1,2);
        });
      }
      if(elite) {
        b(flag,-2,1,-4,-3,-11,-2,-14,0,-12,-4,-7,-6,0,-5,2,1);
        l(bright,-12,-3,-8,-5,-4,-5,-1,-3);
      }
      if(hero)crown(0,3);
      at(11+reach*2,22+(attack?-2:0),()=>{
        let a=armored?10:9;
        d(brass,0,0,a);o(gold,0,-1,a-1);o(sun,-1,-2,a-2);
        d(dark,0,0,a-2);o(flag,0,0,a-4);
        p(bright,-5,-1,-4,-4,0,-5,3,-4,-4,1);
        if(elite){
          for(let s of [-1,1])p(gold,s*2,0,s*8,-3,s*6,0,s*4,0,s*5,2,s*2,2);
          diamond(gold,0,0,4,7);diamond(milk,0,0,3,5);gem(0,0,2);
        }else{
          diamond(gold,0,0,3,5);diamond(milk,0,-1,2,3);r(sun,-4,-1,9,2);r(gold,0,0,1,3);
        }
        for(const [x,y] of [[0,1],[0,-1],[-1,0],[1,0]])r(milk,x*(a-1),y*(a-1));
        if(hero)shine(-6,-6);
      });
    });
  }
  function ranger() {
    boots(4);
    at(reach,lift,()=>{
      cape(-3,14,hero?19:elite?17:armored?13:10);
      if(elite) {
        // White-and-gold falcon mantle, trailing leaves.
        b(gold,-7,15,-15,16,-22,12,-19,17,-21,17,-16,20,-19,21,-13,22,-7,19);
        p(pearl,-9,16,-15,17,-20,14,-16,18,-18,18,-14,20,-10,19);
        l(milk,-9,17,-14,18,-18,16);
        l(sun,-8,19,-14,21,-17,21);
      }
      for(let x of [-14,-11]){l(brown,x,9,x+7,21);p(milk,x-2,7,x+1,8,x+2,12,x,11)}
      b(brown,-14,14,-9,12,-4,22,-9,24);l(gold,-13,15,-9,14);
      b(pine,-5,14,4,15,7,21,5,22,8,26,2,25,-1,27,-9,25,-6,20);
      p(armored?steel:leaf,-4,15,4,16,5,22,0,25,-6,24);
      l(armored?sun:mint,-7,24,-2,25,4,24);
      r(brown,-6,21,12,2);r(gold,-1,21,3,2);
      // Pointed leaf hood, long ear and swept hair.
      b(pine,-5,16,-10,14,-10,8,-15,5,-11,5,-15,0,-6,2,0,0,7,3,10,10,6,16);
      p(leaf,-9,10,-10,6,-13,2,-6,3,1,1,6,4,8,9,2,7,-5,10,-6,14);
      l(mint,-11,3,-6,4,-1,2,3,3,6,5);l(lime,-6,6,-2,4,1,4);
      o(fir,1,11,8,6);o(skin,2,12,7,5);
      p(gold,-6,8,0,5,6,6,9,10,6,9,4,7,2,10,1,8,-2,11,-4,16,-6,14);
      p(milk,-4,8,-1,6,4,6,0,7,-2,9);r(rose,-3,14,3,2);r(rose,8,13);
      b(skin,-5,11,-14,8,-9,14,-5,15);l(rose,-11,10,-7,13,-6,12);
      r(sun,-9,14,2,2);
      eyes(0,10,6);r(brown,4,15,2);r(snow,2,11);
      if(!hurt){l(brown,-1,9,1,9,2,10);l(brown,5,10,6,9,8,9);r(ink,0,13,2);r(ink,6,13,2)}
      if(armored) {
        b(flag,-8,7,-15,3,-17,-3,-11,-1,-7,4);
        l(glow,-16,-2,-11,2,-8,7);l(bright,-13,-1,-10,1,-8,4);
        // Brass hood trim and cheek guard.
        l(gold,-7,9,-4,6,2,4,6,5,9,9);
        l(sun,-6,9,-3,6,2,5,6,6);
        p(elite?gold:steel,-7,7,-4,8,-4,14,-6,16,-7,12);
        l(elite?milk:pearl,-5,9,-5,13);
        if(elite) {
          b(lime,-6,5,-10,0,-10,-6,-5,-2,-4,3);
          l(milk,-9,-4,-7,2);l(gold,-8,8,-3,5,2,4,7,6);
          p(gold,-7,6,-15,4,-20,-3,-12,0,-8,2);
          p(milk,-9,4,-14,3,-18,-1,-12,1);
          l(sun,-15,5,-10,5,-8,7);
          diamond(gold,3,5,2,3);diamond(milk,3,4,1);
        }
        gem(-7,7);
      }
      if(hero)crown(0,4,6);
      r(dark,-7,16,12,3);r(flag,-6,16,11,2);r(bright,-6,16,8);
      let pull=attack?[2,6,0,0][f]:3, a=13+reach;
      l(ink,3,17,a,17);r(pine,3,18,a-2,2);r(skin,a-2,16,3,4);
      // The grip stays fixed as the near hand draws the string back.
      at(a,17,()=>{
        l(milk,-4,-11,-4-pull,0,-4,11);
        let arch=elite?[-4,-14,1,-11,4,-5,4,0,4,5,1,11,-4,14]:[-5,-12,-1,-10,2,-5,3,0,2,5,-1,10,-5,12];
        for(let x of [-1,0,1])at(x,0,()=>l(ink,...arch));
        l(armored?gold:tan,...arch);l(armored?milk:gold,-2,-10,1,-5,2,-2);
        if(elite)for(let s of [-1,1]){
          b(gold,2,s*6,7,s*13,7,s*9,9,s*10,5,s*3,2,s*3);
          l(milk,4,s*5,7,s*9);l(sun,2,s*4,3,s*7,0,s*11,-3,s*13);
          diamond(lime,-4,s*12,2,2);diamond(milk,-4,s*12,1);
        }
        if(!(attack&&f>1)) {
          r(brown,-5-pull,-1,17,2);r(milk,-5-pull,-1,17);
          let tip=11-pull;
          p(elite?lime:pearl,tip-4,-3,tip+1,-1,tip-4,1);
        }else if(f===2)shine(7,-1,lime);
        r(brass,1,0,elite?4:3,3);r(gold,2,0);
        if(elite)gem(4,0,1);
      });
      let k=a-5-pull;
      b(armored?metal:leaf,-7,17,-4,18,k,17,k,20,-5,22,-8,20);
      r(armored?pearl:mint,-6,18,5);r(armored?gold:tan,k-3,18,2,3);o(skin,k,18,1,1);
      if(armored) {
        b(elite?gold:steel,-11,20,-10,17,-7,15,-3,16,-1,19,-3,21,-8,21);
        p(elite?sun:pearl,-10,19,-8,16,-4,17,-3,18,-7,18);
        l(elite?brass:metal,-9,20,-5,19,-2,19);r(gold,-9,21,6);
        if(elite)gem(-6,18,1);
      }
    });
  }
  const jade=0x008b75,aqua=0x30ebbc,mist=0xadffde,orchid=0xe9bcff,smoke=0x483172;
  function healer() {
    const tend=attack?[0,-2,4,2][f]:0, sway=walk?stride:wave;
    const cross=(x,y,k,c)=>{r(c,x-1,y-k,3,k*2+1);r(c,x-k,y-1,k*2+1,3)};
    boots(3);
    at(reach,lift,()=>{
      cape(-3,14,elite?15:11);
      // The elder has a pair of leaves that open into white wings.
      if(armored)for(let s of [-1,1]){
        at(s*6,17,()=>{
          let t=wave-(attack?3:0);
          b(jade,0,3,s*6,5,s*5,2,s*9,2,s*7,-1,s*11,-6+t,s*4,-4+t);
          p(aqua,s,2,s*5,4,s*4,1,s*7,1,s*5,-1,s*9,-4+t,s*4,-3+t);
          if(elite) {
            b(steel,0,2,s*5,4,s*4,1,s*10,1,s*8,-1,s*15,-6+t,s*10,-5+t,s*13,-11+t,s*6,-7+t);
            p(snow,s,1,s*4,3,s*3,0,s*8,0,s*6,-2,s*12,-5+t,s*8,-4+t,s*11,-9+t,s*6,-6+t);
            l(gold,s*10,-7+t,s*5,-4+t,s*3,0);
            l(ice,s*6,-2,s*9,-4+t);
          }
        });
      }
      // Layered lily gown, colored stole and linen sleeves.
      b(jade,-6,14,5,15,7,22,10,28,4,27,1,30,-3,28,-9,29,-13,27+wave,-8,22);
      p(aqua,-5,16,4,16,8,26,3,25,1,28,-3,26,-9,27,-6,23);
      p(pearl,-5,18,5,18,8,26,3,25,1,28,-3,25,-9,26);
      p(snow,-5,17,4,17,6,24,3,23,1,26,-2,23,-6,24);
      l(armored?gold:jade,-10,26,-5,26,-3,25,1,28,4,25,8,26);
      p(dark,-6,16,5,16,2,20,3,25,0,27,-2,20);
      l(flag,-4,17,0,19,1,25);l(bright,4,17,1,19,2,24);
      // Aqua braids and a white traveling hood beneath a leaf coronet.
      b(jade,-8,11,-11,16,-10,19,-13,22,-7,21,-3,18,5,19,8,17,8,10);
      p(aqua,-7,12,-9,17,-9,19,-11,21,-7,20,-5,17);
      d(steel,-1,9,10,10);o(pearl,-1,8,9,8);o(snow,-1,6,8,6);
      o(jade,1,11,8,7);o(aqua,1,11,7,6);o(skin,2,12,6,5);
      p(jade,-6,8,-2,5,6,6,8,10,5,9,4,7,2,10,1,8,-3,12,-4,16,-6,14);
      p(aqua,-5,8,-1,6,5,6,6,8,3,7,2,9,1,7,-2,10,-5,13);
      l(mist,-5,9,-2,7,0,7);r(rose,-3,14,2);r(rose,7,14,2);
      eyes(0,10,6);r(brown,3,15,2);
      if(attack&&f===1){r(skin,0,10,8,4);r(jade,0,12,3);r(jade,5,12,3)}
      l(armored?gold:pearl,-9,10,-6,6,1,4,6,5,9,8);
      if(armored){
        for(let s of [-1,1]){
          b(jade,s*4,4,s*8,5,s*14,-2,s*9,-1,s*9,-5,s*5,-2);
          p(aqua,s*5,3,s*8,3,s*12,-1,s*8,1,s*8,-3,s*6,-1);
          l(mist,s*5,3,s*8,0);
        }
        diamond(gold,0,3,3,4);diamond(milk,0,2,2);r(jade,0,2);
      }
      if(elite){
        const k=-5+wave;
        d(gold,-1,k,10,3);o(milk,-1,k,8,2);o(jade,-1,k,6,1);
        r(mist,-6,k,11);shine(-8,k);shine(4,k-1);
      }
      if(hero)crown(0,4,7);
      // Small temple blossom.
      o(gold,-8,9,3);cross(-8,9,3,snow);r(jade,-9,8,3,3);r(mist,-8,8);
      r(dark,-5,17,10,2);r(flag,-4,17,8);gem(0,18,1);
      b(steel,-8,17,-4,18,0,21,4,20,3,24,-3,24,-9,21);
      p(snow,-7,18,-5,18,-1,21,1,23,-4,22,-8,20);
      l(armored?gold:jade,-2,20,-3,23);o(skin,3,21,2,1);
      // Lift the crozier high during a healing cast.
      let u=15+tend, v=6+sway-(attack?[0,4,7,2][f]:0);
      for(let i of [-1,1])l(ink,u+i,v,10+i,29);
      l(armored?gold:jade,u,v,10,29);l(milk,u-1,v,9,29);
      o(skin,12,19,2,1);diamond(gold,10,29,1);
      at(u,v,()=>{
        if(elite)diamond(gold,0,0,8,9);
        d(armored?gold:jade,0,0,6);o(aqua,0,0,5);o(jade,0,0,4);
        if(armored){
          for(let s of [-1,1]){
            l(sun,s*6,0,s*7,-3,s*7,-4);diamond(milk,s*6,-3,1);
            diamond(aqua,s*5,5,1,2);
          }
        }
        cross(0,0,5,snow);
        if(attack||hero){shine(7,-5+wave,ice);shine(-4,-7-wave,mist)}
      });
    });
  }
  function assassin() {
    const dart=attack?[0,-2,5,3][f]:0;
    boots(5);
    at(reach,lift,()=>{
      // Trailing smoke curls change with both stride and direction of attack.
      const puff=(x,y,a)=>{
        o(smoke,x,y,a);o(grape,x,y-1,a-1);r(lilac,x-1,y-a+1,2);
      };
      puff(-14-stride,23+wave,4);puff(-18,19+wave*2,3);puff(-7,27,3);
      puff(-22,25+wave,3);puff(-17,28-wave,3);
      l(violet,-22,28+wave,-17,30,-9,29,-6,27);
      r(orchid,-23,24+wave,2);
      if(elite){puff(-23,19-wave,3);diamond(orchid,-20,12+wave,1,2)}
      cape(-2,13,elite?18:13);
      b(smoke,-8,17,4,16,7,24,5,26,-3,28,-10,26);
      p(grape,-6,18,3,18,5,23,-1,26,-7,24);r(brown,-7,23,13,2);r(gold,0,23,3,2);
      // Mask and folded indigo hood. The eye slits stay lit in shadow.
      b(smoke,-10,16,-12,10,-10,4,-14,0,-5,1,0,-1,7,2,11,9,10,15,5,19,-5,19);
      p(grape,-9,14,-10,8,-8,4,-11,1,-5,3,1,0,6,3,9,8,3,5,-3,8,-7,16);
      p(violet,-9,8,-6,4,0,1,4,2,0,3,-6,7);
      l(lilac,-7,5,-3,3,0,2);
      p(ink,-6,12,-3,8,3,5,9,9,9,14,5,17,-2,16,-6,14);
      l(elite?gold:violet,-7,13,-4,8,3,5,9,9);
      if(hurt){r(orchid,-2,12,3);r(orchid,5,12,3)}
      else {
        p(lilac,-3,10,1,11,2,13,-1,13);p(lilac,5,11,8,10,7,13,5,13);
        r(snow,0,12,2);r(snow,6,11,2);r(violet,0,13,2);
      }
      p(smoke,-4,14,3,15,8,14,6,18,-2,18);l(grape,-3,14,3,16,7,15);
      if(armored){
        b(metal,-11,11,-10,6,-5,5,1,2,7,4,10,8,4,6,-4,10,-6,15,-9,15);
        l(pearl,-9,8,-4,6,2,3,6,4,9,7);
        l(steel,-9,9,-4,7,2,4);gem(-7,9,1);
        if(!elite) {
          b(grape,-9,7,-17,-2,-11,-1,-7,4);
          l(lilac,-15,-1,-11,1,-8,5);
          b(metal,-8,7,-12,-4,-7,-1,-6,5);
          l(pearl,-11,-3,-7,3);
        }
      }
      if(elite){
        for(const s of [-1,1]){
          b(gold,s*4,4,s*11,4,s*15,-5,s*10,-1,s*9,-6,s*6,0);
          p(sun,s*6,3,s*10,3,s*13,-2,s*10,1,s*9,-3);
          l(milk,s*8,2,s*12,-1);
        }
        l(sun,-10,8,-4,6,1,3,6,4,9,7);gem(1,4,1);
      }
      if(hero)crown(1,4);
      // Ribbon flares opposite the thrust.
      let k=-17-(attack?dart:0);
      b(dark,-6,16,k,9+wave,k+1,13+wave,k-3,15+wave,-8,19,4,20,8,17,-1,17);
      p(flag,-7,16,k+2,11+wave,k+3,14+wave,k,15+wave,-6,18,4,19,6,18);
      l(bright,k+3,12+wave,-6,17,2,18);
      if(elite)l(gold,k,15+wave,-8,18,-2,19);
      // One forward blade, one reverse grip. Both blades sweep in an attack.
      at(8+dart,20+(attack?[0,-4,-1,1][f]:wave),()=>{
        d(armored?metal:grape,0,1,4,3);
        r(brass,1,-1,5,2);r(skin,1,-1,3,3);
        if(attack&&f>=2) {
          b(steel,4,-2,10,-2,18,-1,12,1,4,2);
          l(orchid,5,-1,15,-1);l(snow,5,0,12,0);r(gold,4,-3,2,7);
        }else{
          b(steel,3,-2,8,-5,13,-11,12,-5,6,0);
          l(snow,5,-2,11,-7);l(lilac,6,-1,11,-5);
          l(gold,2,-4,7,1);l(sun,2,-3,6,1);
        }
        if(elite)diamond(lilac,4,-1,1);
      });
      at(-6+(attack?dart:0),21+(walk?stride:0),()=>{
        d(armored?metal:smoke,0,0,5,4);r(armored?pearl:violet,-2,-2,5);
        if(elite){l(gold,-4,0,-2,-3,2,-3,4,-1);gem(0,0,1)}
        r(brass,-6,1,5,2);r(skin,-5,1,3,2);
        b(steel,-6,0,-11,2,-17,7,-10,6,-5,3);
        l(orchid,-7,1,-13,4);l(snow,-7,2,-14,5);
        l(gold,-8,-1,-5,5);l(sun,-8,0,-6,4);
        if(armored)diamond(lilac,-7,2,1);
      });
    });
  }
  function spark(x,y,s) {
    at(x,y,()=>{
      p(ember,-s,0,-s,-4,-1,-2,1,-s-4,s,-2,s,0,0,2);
      p(orange,1-s,-1,0,-1,1,-s,2,0,0,1);r(sun,0,-1,2,2);
    });
  }
  function dragon() {
    const flap=[0,-5,3,13][f], bend=[0,-5,5,19][f];
    const bob=attack?[0,2,-2,0][f]:[0,1,-1,-2][f];
    const h=reach+(attack&&f===2?2:0);
    at(1,bob,()=>{
      // The tail and folded claws hang freely, even during travel.
      at(0,walk?wave:0,()=>{
        let t=18+wave*3;
        b(ember,-5,15,-15,19,-23,24,-30,t,-29,t+5,-25,28,-17,29,-5,24);
        p(fire,-7,17,-16,20,-22,25,-26,24,-23,27,-16,27,-8,23);
        l(gold,-9,23,-16,26,-22,26);
        for(let j=0;j<3;j++)p(orange,-12-j*4,19+j*2,-17-j*4,17+j*2,-15-j*4,22+j*2);
        spark(-30,t,armored?5:4);
      });
      // Far wing folds behind the head, the near one fans out to the left.
      const a=-8+flap;
      b(ember,-6,14,-2,a+7,6,a,16,a-2,12,a+5,19,a+4,16,9,8,16);
      p(fire,-4,11,1,a+5,7,a+1,14,a-1,10,a+7,16,a+6,12,10);
      l(orange,-3,10,2,a+6,7,a+2,13,a);
      l(brown,6,a+3,5,7);
      if(elite)l(sun,-2,7,3,a+4,8,a+1,14,a);
      for(let s of [1,-1])at(s*8-4,24+wave*s,()=>{
        b(ember,-4,-6,4,-2,2,2,7,3,5,6,2,5,2,7,-3,6,-5,1);
        p(fire,-3,-3,2,-1,-1,3,4,4,-2,5);
        r(orange,-1,3,5);l(milk,4,4,5,5);l(milk,0,4,1,6);
        if(armored)l(gold,-4,1,2,2);
      });
      d(ember,-2,17,14,10);o(fire,-2,16,13,8);
      o(orange,6,17,9,8);o(gold,6,19,7,7);o(sun,7,18,6,5);
      l(orange,2,20,7,22,11,21);l(orange,1,23,5,25,9,24);
      b(dark,0,11,11,14,10,19,3,20,-4,17);
      l(flag,-3,14,2,17,8,17,10,16);l(bright,0,15,5,16,9,16);gem(7,18,1);
      at(-5,16,()=>{
        // The elbow leads the stroke. The outer membrane lags behind.
        let e=-24+flap, t=-22+bend;
        b(ember,1,1,-4,-10,-8,e+3,-14,e,-29,t+2,-24,t+5,-31,t+13,-24,t+11,-27,t+19,-19,t+15,-19,t+23,-12,t+17,-6,-2);
        p(fire,-2,-4,-10,e+3,-14,e+1,-26,t+3,-20,t+5,-28,t+11,-21,t+9,-25,t+16,-17,t+12,-18,t+20,-12,t+15);
        p(orange,-4,-6,-11,e+4,-16,t+7,-18,t+17,-13,t+11);
        p(orange,-14,e+3,-24,t+4,-18,t+6,-26,t+10);
        l(brown,-13,e+3,-20,t+8,-24,t+16);l(brown,-13,e+3,-14,t+12,-18,t+20);
        l(orange,0,0,-8,e+7,-13,e+1,-26,t+3);
        l(gold,-3,-6,-10,e+4,-14,e+2,-22,t+3);
        if(armored) {
          b(dark,0,1,-5,-3,-12,e+7,-11,e+1,-7,e+5,-2,-8);
          p(flag,-2,-2,-6,-8,-10,e+5,-8,e+6,-3,-7);
          l(bright,-4,-7,-9,e+4,-11,e+3);
          l(gold,-12,e+4,-14,e+1,-25,t+3);
          diamond(sun,-12,e+2,2,4);
          if(!elite){
            b(gold,-11,e+1,-18,e-5,-15,e+2,-21,e+4,-13,e+5);
            l(milk,-17,e-3,-14,e+1,-18,e+3);gem(-12,e+3,1);
          }
        }
        if(elite) {
          b(gold,-5,-7,-15,e+9,-20,e-3,-14,e,-10,e-6,-7,e+6,-3,-8);
          p(sun,-7,-11,-13,e+9,-18,e,-14,e+2,-10,e-4,-9,e+5);
          l(milk,-10,e-3,-14,e+3,-9,e+10);gem(-12,e+5,2);
          p(gold,-25,t+2,-33,t-2,-30,t+4,-25,t+4);
          p(milk,-30,t+1,-27,t+3,-30,t+3);
          l(gold,-29,t+12,-24,t+10,-23,t+11,-25,t+16);
          if(hero)shine(-15,e+3);
        }
      });
      at(12+h,10+(attack?wave:0),()=>{
        for(let a of [0,8]) {
          b(sun,a-6,-3,a-11,-12,a-6,-10,a-2,-4);
          l(milk,a-9,-10,a-5,-6);
        }
        b(ember,-8,-4,-15,-7,-11,-1,-14,1,-10,3,-11,6,-4,5);
        p(orange,-9,-3,-13,-5,-9,0,-12,1,-6,3);
        d(ember,0,0,10,9);o(fire,0,-1,9,7);o(orange,1,-3,7,5);
        p(fire,-8,2,-10,-7,-6,-4,-5,-9,-1,-6,1,-8,4,-5,-1,-2);
        d(sun,2,1,4,4);r(ink,2,-1,3,5);r(snow,2,-1,2,2);
        l(brown,-3,-3,1,-2,5,-1);
        if(hurt)r(fire,-2,-1,8,2);
        let bite=attack&&f>0&&f<3;
        b(gold,1,4,10,5,13,bite?11:8,5,9,1,7);
        if(bite){p(ember,4,5,11,5,12,10,7,9);spark(16,8,f===2?4:2)}
        b(orange,5,2,10,1,14,3,13,6,5,6,3,4);
        r(ember,10,3,2);r(gold,7,2,3);p(milk,7,6,9,6,8,8);
        l(gold,-6,2,-5,4,-3,4);
        if(armored) {
          p(dark,-9,-3,-7,-6,-3,-6,-4,2,-7,6,-9,3);
          p(flag,-8,-3,-7,-5,-5,-5,-6,2,-7,4);
          l(bright,-8,-3,-7,-4,-5,-4);r(gold,-7,1,2,2);
        }
        if(elite) {
          b(gold,-8,-1,-13,-7,-8,-6,-9,-13,-4,-7,0,-10,7,-7,9,-2,4,-4,-2,-3,-4,1,-6,3);
          p(sun,-7,-2,-9,-5,-6,-4,-8,-10,-5,-6,0,-8,6,-6,7,-4,4,-5,-2,-4,-5,0);
          l(milk,-6,-5,-1,-7,5,-6,7,-4);gem(-3,-6,2);
        }
        if(hero)crown(0,-5,6);
      });
      b(armored?gold:fire,-5,19,-1,20,1+h,22,4+h,22,2+h,25,-2,25,-6,22);
      l(armored?sun:orange,-4,20,0,22,1+h,23);r(milk,2+h,22,2);
      b(dark,-7,18,-3,16,2,18,1,22,-3,23,-7,21);
      p(flag,-6,18,-3,17,1,18,0,21,-3,22,-6,20);l(bright,-6,18,-2,17,0,18);
      if(armored) {
        l(gold,-7,18,-3,16,1,17,2,19);
        l(sun,-6,19,-3,17,0,18);gem(-3,20,1);
      }
      if(elite)l(gold,-6,21,-3,23,1,22,2,20);
    });
  }

  // Architecture uses a taller grid. Both foundations end on row 71.
  function stone(x,y,w,h) {
    r(ink,x-1,y-1,w+2,h+2);r(metal,x,y,w,h);r(steel,x+1,y,w-4,h-1);
    r(0xc8c3dd,x+2,y,Math.ceil(w*.52),h-1);
    for(let j=0;j<h;j+=4){
      let dx=(j&4)?1:4;
      for(let a=dx;a<w-2;a+=7){
        r(a<w*.67?steel:metal,x+a,y+j,1,Math.min(4,h-j));
        if(a<w*.65)r(pearl,x+a+1,y+j,Math.min(w-a-1,4));
      }
      if(j+3<h)r(metal,x,y+j+3,w);
    }
    r(pearl,x,y,1,h-1);
  }
  function slab(x,y,w) {
    r(ink,x-1,y-1,w+2,5);r(metal,x,y,w,3);r(steel,x,y,w-3,2);
    r(pearl,x+1,y,w-5);r(0xb4badc,x+1,y+1,Math.floor(w*.5));
  }
  function banner(x,y,n) {
    at(x,y,()=>{
      b(dark,-4,0,4,0,4,n-3,0,n,-4,n-3);
      p(flag,-3,1,3,1,3,n-4,0,n-2,-3,n-4);
      l(bright,-2,2,-2,n-5,0,n-3);l(gold,-3,0,-3,n-4,0,n-1,3,n-4,3,0);
      diamond(sun,0,6,2,3);r(milk,0,4,1,3);
      r(brass,-5,-1,11,2);r(sun,-5,-1,10);
    });
  }
  function roof(x,y,w,h) {
    at(x,y,()=>{
      b(dark,0,-h,-w+3,-5,-w,0,w,0,w-3,-5);
      p(flag,0,-h+2,-w+4,-5,-w+2,-1,2,-1,1,-h+6);
      p(bright,-1,-h+5,-w+5,-5,-w+4,-3,-w+7,-4,-2,-h+10);
      for(let j=4;j<h-3;j+=4){
        let a=Math.round((h-j)*w/h)-1;
        r(dark,-a,-j,2*a+1);r(bright,-a+2,-j+1,Math.max(1,a-2));
      }
      r(brass,-w,-1,w*2+1);r(gold,-w+1,-2,w*2-1);r(milk,-w+2,-2,w-2);
      diamond(gold,0,-h+1,2,3);r(milk,-1,-h,2);
    });
  }
  function windowSlot(x,y){
    o(ink,x,y,2,2);r(ink,x-2,y,5,6);r(gold,x-1,y,3,4);r(milk,x-1,y,1,3);
    r(brass,x-3,y+5,7,2);r(sun,x-3,y+5,6);
  }
  function crystal(x,y,a,h){
    at(x,y,()=>{
      diamond(ink,0,0,a+1,h+1);diamond(dark,0,0,a,h);
      p(bright,0,1-h,-a+1,0,0,h-2,0,1-h);
      p(flag,0,1-h,a-1,0,0,2);
      p(glow,-a+1,0,0,1-h,0,-3);
      l(snow,-a+2,-1,0,2-h,1,-2);
      diamond(milk,0,0,1,3);r(glow,0,3,1,h-3);
    });
  }
  function home() {
    for(let s of [-1,1]){
      stone(14*s-5,33,11,28);roof(14*s,33,8,14);windowSlot(14*s,38);
    }
    stone(-10,29,21,29);slab(-12,29,25);roof(0,29,15,17);
    l(ink,0,13,0,1);l(gold,-1,12,-1,2);
    b(flag,0,2,-8,1,-16,3+wave,-12,5+wave,-16,10+wave,-9,8,0,9);
    l(bright,-1,3,-8,2,-14,3+wave);l(dark,-1,8,-8,7,-14,9+wave);
    diamond(milk,-6,5,2);diamond(sun,0,1,1);
    windowSlot(-7,36);windowSlot(7,36);
    diamond(brass,0,35,6,7);diamond(sun,0,34,5,6);crystal(0,34,3,4);
    stone(-24,47,49,22);slab(-26,64,53);slab(-28,68,57);
    for(let i=-2;i<=2;i++)stone(i*6-2,43,5,5);
    slab(-16,48,33);
    for(let s of [-1,1]){
      let x=s*21;
      stone(x-6,43,13,25);slab(x-7,44,15);roof(x,43,10,17);
      windowSlot(x,51);slab(x-7,60,15);slab(x-8,65,17);slab(x-9,68,19);
      banner(x-s*9,48,16);
    }
    o(metal,0,59,9,9);o(0xefdfcb,0,59,8,8);
    o(ink,0,59,7,7);r(ink,-7,59,15,11);
    o(brown,0,60,6,6);r(brown,-6,60,13,9);
    for(let i=-5;i<=5;i+=2)r(tan,i,56+Math.abs(i>>1),1,10);
    r(plum,0,55,1,14);r(ink,-6,61,13,2);r(ink,-6,66,13,2);
    r(brass,-6,61,13);r(brass,-6,66,13);gem(0,63,1);
    r(pearl,-8,69,17);r(steel,-9,70,19);r(metal,-10,71,21);
    diamond(brass,0,51,4);diamond(gold,0,50,3);shine(0,50);
  }
  function tower(){
    stone(-9,46,19,22);slab(-11,62,23);slab(-13,66,27);r(ink,-13,70,27,2);
    slab(-14,68,29);
    p(dark,-10,47,10,47,9,51,-9,51);r(flag,-9,48,17);r(gold,-10,50,20);
    windowSlot(-6,55);windowSlot(6,55);banner(0,50,15);
    slab(-12,44,25);r(brass,-12,45,25);r(sun,-10,44,20);
    for(let s of [-1,1]){
      b(brass,2*s,44,8*s,37,10*s,28,13*s,36,12*s,41,9*s,44);
      p(gold,4*s,43,9*s,38,10*s,31,11*s,40,8*s,43);
      l(milk,5*s,43,9*s,38,10*s,32);diamond(flag,10*s,39,1,2);
    }
    r(dark,-6,41,13,3);r(bright,-5,41,11);r(sun,-5,44,11);
    crystal(0,29+wave,6,10);
    shine(-2+wave,25+wave,glow);shine(8,21-wave,glow);
    if(f===2||f===3)shine(-11,25+wave,sun);
  }
  function crack(base){
    let x=base?20:6;
    at(x,0,()=>{
      l(plum,-1,68,1,64,-2,61,2,57,1,54,4,50);
      l(ink,-1,60,-4,59,-5,56);l(ink,0,63,-2,61,1,58);
      spark(0,54+wave,4);
    });
    if(base){spark(-20,45,5);spark(-14,47+wave,3);spark(4,28,4)}
    else spark(-9,49+wave,4);
  }

  const bodies=[guardian,ranger,healer,assassin,dragon];
  const heights=[[33,36,39,39],[33,36,39,39],[34,38,42,42],[34,34,39,39],[43,45,47,48]];
  const sheets=[], cache=[];
  function bake(type,team,rank,frame,pose,key) {
    [dark,flag,bright,glow]=teams[team];
    tier=rank;armored=tier>=3;elite=tier>=4;hero=tier===5;
    f=frame;wave=[0,-1,0,1][f];
    walk=pose===1;attack=pose===2;hurt=pose===3;
    stride=walk?[2,0,-2,0][f]:0;
    reach=attack?[0,-1,3,1][f]:hurt?[-2,-3,-1,0][f]:0;
    lift=walk?[0,-2,0,-2][f]:attack?[0,1,-1,0][f]:hurt?[0,-1,1,0][f]:[0,0,-1,0][f];
    const building=type>=6,base=type===7;
    W=type===4?96:80;H=building?80:type===4?68:56;X=W/2;Y=building?4:type===4?26:20;
    const baseline=Y+(building?72:32);
    pixels=new Uint32Array(W*H);
    if(building){if(base)home();else tower();if(rank)crack(base)}
    else bodies[type]();
    // Complete the ink silhouette, and reflect the enemy at native resolution.
    const sheetIndex=building?5:type;
    let sheet=sheets[sheetIndex];
    if(!sheet){
      const canvas=document.createElement('canvas');
      canvas.width=16*W; canvas.height=(building?2:8)*H;
      sheet=sheets[sheetIndex]=canvas.getContext('2d');
    }
    const img=sheet.createImageData(W,H),out=new Uint32Array(img.data.buffer);
    let left=W,right=0,top=H,bottom=0;
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++) {
      const i=y*W+x;
      let c=pixels[i];
      if(!c){
        if(!(pixels[i-1]||pixels[i+1]||pixels[i+W]||pixels[i-W]))continue;
        c=rgba(ink);
      }else if(hurt&&c!==rgba(ink)){
        const a=[.62,.48,.32,.16][f],b=1-a;
        c=0xff000000 | ((c&255)*b+255*a) | (((c>>>8&255)*b+170*a)<<8) | (((c>>>16&255)*b+160*a)<<16);
      }
      const u=team?W-1-x:x;
      out[y*W+u]=c;
      left=Math.min(left,u);right=Math.max(right,u);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    const sx=(key%16)*W,sy=((key%128)>>4)*H;
    sheet.putImageData(img,sx,sy);
    return cache[key]={img:sheet.canvas,sx:sx+left,sy:sy+top,w:right-left+1,h:bottom-top+1,
      ox:left-X,oy:top-baseline,height:building?(base?73:54):heights[type][tier-2]};
  }
  function paint(ctx,c,x,y,h) {
    const s=h/c.height, previous=ctx.imageSmoothingEnabled;
    if(previous)ctx.imageSmoothingEnabled=false;
    ctx.drawImage(c.img,c.sx,c.sy,c.w,c.h,Math.round(x+c.ox*s),Math.round(y+c.oy*s),Math.round(c.w*s),Math.round(c.h*s));
    if(previous)ctx.imageSmoothingEnabled=true;
  }
  function unit(ctx,type,team,tier,x,y,height,frame=0,pose='idle') {
    team=team?1:0;frame&=3;tier=Math.max(2,Math.min(5,tier|0));
    const action=pose==='walk'?1:pose==='attack'?2:pose==='hurt'?3:0;
    const key=type*128+team*64+(tier-2)*16+action*4+frame;
    paint(ctx,cache[key]||bake(type,team,tier,frame,action,key),x,y,height);
  }
  function structure(ctx,isBase,team,x,y,height,frame=0,damaged=false) {
    team=team?1:0;frame&=3;
    const key=640+(isBase?16:0)+team*8+(damaged?4:0)+frame;
    paint(ctx,cache[key]||bake(isBase?7:6,team,damaged?1:0,frame,0,key),x,y,height);
  }
  // Board and codex portraits use a tight, centered rectangle with no shadow.
  function fit(ctx,type,team,tier,x,y,maxWidth,maxHeight) {
    team=team?1:0;tier=Math.max(2,Math.min(5,tier|0));
    const key=type*128+team*64+(tier-2)*16;
    const c=cache[key]||bake(type,team,tier,0,0,key);
    const s=Math.min(maxWidth/c.w,maxHeight/c.h);
    paint(ctx,c,x-(c.ox+c.w/2)*s,y-(c.oy+c.h/2)*s,s*c.height);
  }
  globalThis.FaeArt={unit,structure,fit};
})();
