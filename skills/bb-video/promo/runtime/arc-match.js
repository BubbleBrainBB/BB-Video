// Arc match. Paint in tangent coordinates, then roll each plate around its own centre.
// One clock for the material changes, another (much slower) one for the words.
(function (P) {
  const { sin, cos, PI, sqrt, abs, min, max, floor, pow, exp } = Math;
  const TAU = 2 * PI;
  const clamp = x => min(1, max(0, x));
  const ease = x => (x = clamp(x), x * x * (3 - 2 * x));
  const serif = 'Baskerville,"Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC",serif';
  function surface(w, h, raster=false) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w); c.height = Math.ceil(h);
    return c.getContext('2d', { alpha: false, willReadFrequently: raster });
  }
  function stops(grad, colors) {
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    return grad;
  }
  function disc(g, x, y, r, color) {
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = color; g.fill();
  }
  function path(g, color, width, draw) {
    g.beginPath(); draw(g);
    if (width) { g.strokeStyle = color; g.lineWidth = width; g.stroke(); }
    else { g.fillStyle = color; g.fill(); }
  }
  // Shared continuous noise. Sample in object space, including when the lens moves.
  let field;
  function noise(x, y) {
    const a = floor(x), b = floor(y), i = a & 255, j = b & 255;
    const u = x - a, v = y - b, p = u*u*(3-2*u), q = v*v*(3-2*v);
    const n = j << 8, m = ((j+1)&255) << 8, k = (i+1)&255;
    return (1-q)*(field[n+i]*(1-p)+field[n+k]*p) + q*(field[m+i]*(1-p)+field[m+k]*p);
  }
  function stone(x, y) {
    return noise(x,y)*.46 + noise(-y*2.1,x*2.1)*.24 + noise(x*4.9,y*4.9)*.16
      + noise(-y*11,x*11)*.1 + noise(x*28,y*28)*.068 + noise(y*69,x*69)*.045;
  }
  function lut(colors) {
    const g = surface(1024,1);
    g.fillStyle = stops(g.createLinearGradient(0,0,1024,0), colors.split(' ').map(h => '#'+h));
    g.fillRect(0,0,1024,1);
    const pixels = new Uint32Array(g.getImageData(0,0,1024,1).data.buffer);
    return v => pixels[min(1023, max(0, v*1023|0))];
  }
  const light = '#f9efdf', dark = '#171615';
  // Colour tables follow the thickness of the material, rather than the frame.
  function mineral(name, a) {
    const {g, w, h, X, Y, edge, rng} = a;
    let sky, value, ramp;
    if (name === 'dawn' || name === 'afterglow' || name === 'azure') {
      ramp = lut(name === 'dawn' ? '101619 131b20 1d3647 3c6479 688c9c 989c9f d59c80 f6ba68 ee6436 b42b15 391e20 1d1a1b 141619'
        : name === 'azure' ? '080f16 0b1019 0f1621 0a1f45 0f3278 3b84af 96d4ea f7f3de c1b5ab 6f97a2 214262 141827 0d1016'
        : '1e161d 48212c 862634 bd3b28 e05834 eb7144 f89032 ffb756 eb4925 380c25 160917 0b0914');
      value = (x,d,y) => ramp((name==='azure'?.498:.735) + d/(name==='azure'?270:747) + .012*noise(x*.005,d*.034)+.012*noise(x*.012,d*.18));
    } else if (name === 'agate' || name === 'tide' || name === 'silk') {
      ramp = lut(name==='agate' ? '151427 362637 9d5641 d9a06a f2ddab 927361 462b21 c27035 f5c08d 96360f'
          : name==='tide' ? '020e1d 003250 08536f 187484 acc9b6 ecf2e4 559a9d 136781 08334d 191425'
          : '1a0b33 38186d ec7063 ffd6a9 8f59a6 3e3273 a195d1 f3516e f6d275');
      const outside=lut(name==='agate'?'100f1a 614149':name==='tide'?'f9e9cf dad5ab':'19102a 63317a');
      value = (x,d,y) => {
        const j = stone(x*.004+7,y*.009);
        if (d<j*30) return outside(.25+.24*j+.15*noise(.1*x,.2*y));
        const k = stone(.002*x+j*.6,.016*d+j*.8);
        const bands = d/26 + k*4 + j*4 + .7*noise(.013*x,.015*d);
        return ramp(.48+.16*sin(bands)+.09*sin(bands*3.32)+.08*cos(bands*9.7)+.34*k+.17*j+.024*noise(x*.56,y*.5));
      };
    } else if (name === 'sun' || name === 'dune' || name === 'cinder') {
      ramp = lut(name==='sun' ? '08080c 56111a c33619 ee6220 ec931f ffcd49 ffee94 fffae9'
        : name==='dune' ? '271326 381626 773325 9f4526 d08142 f1aa64 fed191 ffe7be'
        : '130910 2d1721 651a20 a92013 e53913 f78121 fffc9c');
      sky=lut(name==='dune'?'133250 7eb6d3 fef6c7':'060709 150e0d 5f2811 fa530e ffb129');
      value = (x,d,y) => {
        const dune=name==='dune';
        const z = dune ? stone(x*.002,d*.007) : stone(.006*x,d*.025);
        const r = d+(dune ? 69*z : 13*z+3*noise(x*.22,y*.50));
        if (r<0) return sky(dune?.77+r/765+z*.055:.08+exp(r/20)*.57+.035*z);
        const q = stone(x*.021+z, d*.11+z*1.2);
        return ramp(.41+.35*z+.19*q+.1*noise(x*.33,y*.69)+.27*exp(-r/60)+.10*sin(d*.012+x*.005+z*4));
      };
    } else if (name === 'leaf' || name === 'peony') {
      const red=name==='peony';
      sky=lut(red?'110817 260918':'d9c8a7 fff0ca');
      ramp=lut(red?'2c0a23 560929 ae1235 da2450 ea7183 ffe6b3':'142314 294619 596b12 94a239 c8bb4b e6d359 f7ebc0');
      value=(x,d,y)=>{
        const q=stone(x*.006,y*.008), r=d+q*24+noise(x*.036,1)*4;
        if (r<0) return sky(.4+q*.24);
        const u=x*.008 + y*.004 + q*.4;
        const v=y*.009 - x*.003 + .15*noise(x*.012,y*.012);
        const veins=abs(sin(PI*(u+.12*sin(6*v))));
        const line=abs(sin(PI*(v*3+u+.12*sin(12*u))));
        return ramp(.44+.29*q+.09*noise(.25*x,.25*y)+.38*exp(-veins*21)+.14*exp(-line*10)+.31*exp(-r/14)+.09*sin(4*u));
      };
    } else if (name === 'pearl' || name === 'film' || name==='smoke') {
      const warm=name==='film';
      ramp=lut(warm?'381642 ec7356 fadd65 8dded7 4351ab 55238e b73d73 f5aa92 fff4dd'
        :name==='smoke'?'07080c 292733 494b55 c5bfb4 f7f5ea e8e5db 999c98 292738 050914'
        :'160d29 213252 729aa8 a5dad2 fdeabc e69d92 b483bd 43547b 1d1c35');
      sky=lut('0e0d13 262631 f4c4ba fffff6');
      value=(x,d,y)=>{
        if(d<0) return sky(.09+exp(d/11)*.9);
        const u=x*.003, v=d*.007;
        const f=stone(u,v), k=stone(u+f*2.4,v+f*.55);
        const s=stone(u+.6*k+f,v+f*2+k*1.9);
        return ramp(.46+.32*k+.41*s+.15*sin(s*13+k*2+d*.015)+.4*exp(-d/42));
      };
    } else if (name === 'iris' || name === 'gills' || name==='shell') {
      const fan=name==='gills';
      sky=lut(name==='iris'?'071219 26292b':fan?'160f15 231414':'216168 64bfa6');
      ramp=lut(fan?'140e13 30111b 5e1e22 a63919 d55b2c f4a268 ffe3a6'
        :name==='iris'?'070c1c 0f242a 185052 517773 88aaa0 d6c98c d7ad58 eae6bf'
        :'481611 a02518 df6433 f7b765 fde5b3 fffee0');
      value=(x,d,y)=>{
        const u=x/(1-d/a.R*.75), q=stone(u*.014,d*.004);
        const f=u*(fan?.15:.41)+q*(fan?1.7:4)+noise(u*.1,d*.023)*.4;
        const r=d+q*(fan?46:12)+abs(sin(f))*(fan?11:2);
        if(r<0) return sky(.3+.3*q);
        const v = fan?pow(abs(sin(f)),6):.18*sin(f)+.11*sin(f*3.4)+.11*noise(u*.56,d*.012);
        return ramp((fan?.18:.4)+.34*q+v*(fan?.48:.91)+.4*exp(-r/24)+.09*noise(x*.44,d*.42)+.08*sin(d*.024));
      };
    } else return false;
    const pixels=g.createImageData(w,h), out=new Uint32Array(pixels.data.buffer);
    for(let i=0;i<w;i++){
      const x=i-X, e=edge(x);
      for(let j=0,k=i;j<h;j++,k+=w) out[k]=value(x,j-Y-e,j-Y);
    }
    g.putImageData(pixels,0,0);
    if (['dawn','azure','afterglow','sun','cinder'].includes(name)) {
      for(let i=0;i<5200;i++){
        const x=(rng()*2-1)*X, z=rng(), y=edge(x)-z*z*(name==='sun'||name==='cinder'?85:Y);
        disc(g,x,y,.3+pow(rng(),9)*1.8,'rgba(255,229,176,'+(.29*rng()*(1-z))+')');
      }
    }
    return true;
  }
  // Render a disk of liquid as a curved meniscus. Tiny caustics and lip shadows
  // belong to each bead. No full-frame photo texture is required.
  function drop(g,x,y,r,pal,v=1) {
    g.save(); g.translate(x,y); g.scale(1,v);
    const grd = stops(g.createRadialGradient(0,-r*.13,r*.05,0,0,r),pal);
    disc(g,0,0,r,grd);
    g.lineCap='round';
    path(g,'#fffac88e',max(.5,r*.032),p=>p.arc(0,0,.91*r,1.12*PI,1.46*PI));
    path(g,'#ffe596a0',r*.08,p=>p.arc(-.03*r,.03*r,.78*r,.25*PI,.55*PI));
    disc(g,-.42*r,-.62*r,r*.073,'#fffcdcc9');
    disc(g,.39*r,.56*r,r*.047,'#ffe399');
    g.restore();
  }
  function drawPlate(name,a) {
    const {g,X,Y,w,h,edge,rng,R}=a;
    const base = col => {g.fillStyle=col;g.fillRect(-X,-Y,w,h);};
    const paint = (col,s=0) => path(g,col,0,p=>{
      for(let x=-X;x<=X+2;x+=2)p.lineTo(x,edge(x)+s);
      p.lineTo(X,Y);p.lineTo(-X,Y);
    });
    const line = (col,s,thick=1,f=()=>0) => path(g,col,thick,p=>{
      for(let x=-X;x<=X+3;x+=3)p.lineTo(x,edge(x)+s+f(x));
    });
    const radial = (step,fn) => {
      for (let j=-Math.floor(X/step)-2;j<=Math.ceil(X/step)+2;j++){
        const x=j*step;
        if(abs(x)>=R)continue;
        g.save();g.translate(x,edge(x));g.rotate(Math.asin(x/R));fn(j);g.restore();
      }
    };
    const ink='#201a18', paper='#f3e1ba';
    if (typeof name==='function') return name(g,a);
    if (name==='nectar' || name==='wine' || name==='seafoam') {
      const gold=name==='nectar', red=name==='wine';
      base(stops(g.createLinearGradient(-X,-Y,X,0), gold?['#0b141a','#202524','#080a10']:['#090b0e','#18101b','#100e12']));
      const palette=gold?['#190f12','#593914','#c28a30','#fff4a1','#4b281c']:red?['#55001b','#8a0b25','#d33d36','#fb7866','#42030b']:['#0c363c','#306965','#abc0a3','#eae8b7','#162b32'];
      paint(stops(g.createRadialGradient(0,R,0,0,R,R),gold?['#f26408','#ffb405','#f88700','#ffd850','#ae7220','#f5c339','#3d1f0b']:red?['#571533','#6e0828','#9a093b','#e62a50','#ff9968']:['#08283e','#2b7e81','#75d1b7','#d4eae0']));
      for (let i=0;i<18500;i++){
        const x=(2*rng()-1)*X, d=(rng()-.15)*Y;
        disc(g,x,edge(x)+d,.1+pow(rng(),18)*2.1,d<0?'#e0d4b23d':'#ffe69238');
      }
      line('#f6e8b9aa',3,4); line('#f6d79655',gold?105:36,7,x=>8*sin(x*.01));
      let x=-X;
      while(x<X){
        const r=(red?28:17)+rng()*(red?77:61);
        x+=r;drop(g,x,edge(x)+(red?-.63*r:r*.83),r,palette,red?1.05:.84);
        x+=r+6+rng()*30;
      }
      for(let i=0;i<1300;i++){
        const x=(2*rng()-1)*X, z=pow(rng(),3);
        drop(g,x,edge(x)+z*Y,2+pow(rng(),12)*(red?8:17),palette,.9);
      }
      return;
    }
    if(mineral(name,a)) {
      if(name==='leaf'){
        for(let i=0;i<95;i++){
          let x=(2*rng()-1)*X, r=rng()**6*33+2;
          drop(g,x,edge(x)+r+10+rng()*380,r,['#58751e','#92ad32','#c3c854','#31370c'],.9);
        }
      }
      if(name==='sun'||name==='azure'||name==='dawn'){
        const dx=name==='sun'?-280:207, y=edge(dx)-5;
        g.save();g.globalCompositeOperation='screen';
        base(stops(g.createRadialGradient(dx,y,0,dx,y,290),['#ffab5d49','#ff612707','#ff4a0000']));
        g.translate(dx,y);g.scale(1,.2);
        disc(g,0,0,96,stops(g.createRadialGradient(0,0,0,0,0,96),['#fffeda','#ffd00030','#ffeb0000']));
        g.restore();
      }
      return;
    }
    if (name==='compass'||name==='plan'||name==='astrolabe') {
      const blue=name==='plan', black=name==='astrolabe';
      const p=blue?'#e3edf2':black?'#eddfbd':ink;
      base(blue?'#174971':black?'#110f0f':'#efe3c9');
      for(const d of [0,7,12,25,92,101,114,152,155,167,214,410,435,445,505,620])line(p,d,[0,114,152,410].includes(d)?4:1.3);
      radial(8,j=>{
        path(g,p,j%5?1.2:2.9,c=>{c.moveTo(0,25); c.lineTo(0,j%10?j%5?45:67:92);});
        if(j%10===0){
          disc(g,0,131,4,p);
          path(g,p,1.4,c=>{c.moveTo(0,168);c.lineTo(j%20?240:-240,410);});
        }
      });
      if (!black){
        g.save();
        if(!blue){
          g.beginPath();
          for(let x=-X;x<=X+2;x+=2)g.lineTo(x,edge(x));
          g.lineTo(X,Y); g.lineTo(-X,Y); g.clip();
        }
        g.translate(-X*.14,340);
        for(let i=0;i<32;i++){
          g.rotate(PI/32);
          path(g,i%3?p:blue?'#add6ea':'#c44b2b',i%4?1:3,c=>{c.moveTo(-3000,0); c.lineTo(3000,0);});
        }
        for(const r of [35,119,127,340,428,830,846])path(g,p,r===340?5:1.5,c=>c.arc(0,0,r,0,TAU));
        g.restore();
      }else{
        for(let i=0;i<4000;i++)disc(g,(rng()*2-1)*X, (rng()*2-1)*Y,rng()**7*2.4,p+'66');
        radial(265,()=>{disc(g,0,304,42,p);disc(g,13,297,37,'#121110');});
      }
      return;
    }
    if (name==='porcelain'||name==='kiln'||name==='loom'){
      const kil=name==='kiln', loom=name==='loom';
      const p=kil?'#3a211c':loom?'#e29c61':'#204974';
      base(kil?'#241e1e':loom?'#182443':'#a8c1c6');
      paint(kil?'#cb7347':loom?'#8f2831':'#eee8d7');
      for(const n of [13,26,35,121,129,145,340,349,403,434,635])line(p,n,n%2?5:2);
      radial(83,()=>{
        path(g,p,10,c=>{c.moveTo(-43,109);c.lineTo(-34,109);c.lineTo(-34,48);c.lineTo(31,48);c.lineTo(31,91);c.lineTo(-11,91);c.lineTo(-11,70);c.lineTo(12,70);});
      });
      radial(154,j=>{
        g.translate(0,242); g.rotate(sin(j*.5));
        for(let k=0;k<10;k++){
          g.rotate(PI/5);
          path(g,p,0,c=>{c.moveTo(0,16);c.bezierCurveTo(-43,49,-4,76,0,88);c.bezierCurveTo(28,57,24,40,0,16);});
          path(g,kil?'#e79a5c':loom?'#b14a39':paper,1.4,c=>{c.moveTo(0,21);c.quadraticCurveTo(8,54,0,75);});
        }
        disc(g,0,0,12,p);
      });
      for(let k=0;k<20;k++)line(p,k*25+440,4,x=>16*sin(x*.041+k*.6));
      if (loom) for(let x=-X;x<X;x+=4)path(g,'#eeb98647',1.5,c=>{c.moveTo(x,-Y);c.lineTo(x,Y);});
      return;
    }
    if (name==='atlas'||name==='marsh'||name==='hills'||name==='delta'){
      const blue=name==='marsh', terra=name==='delta', mono=name==='atlas';
      base(blue?'#e8cf9b':terra?'#e4ac45':mono?'#e6dfcb':'#dc8266');
      const inks=blue?['#7b9fa3','#38637f','#172f54','#0a1c33']:terra?['#85371c','#a74b2f','#1d403e','#202528']:mono?['#f9f2dc','#d9d3bf','#aba594','#484743']:['#47365c','#812f36','#af481e','#312943'];
      if(!mono){
        let dx=blue?-X*.34:X*.55;
        disc(g,dx,-Y*.21,Y*.126,blue?'#ba3825':'#fbe0aa');
        for(let k=0;k<13;k++) {
          const y=-rng()*Y*.67,x=(rng()*2-1)*X;
          for(let i=0;i<5;i++)path(g,'#ffefc65a',3,c=>{c.moveTo(x,y+i*6);c.lineTo(x+80+rng()*570,y+i*6);});
        }
      }
      for(let j=0;j<4;j++){
        const f=x=>stone(x*(.003+j*.0006),j+13)*(j===0?64:174);
        const y=j*132;
        path(g,inks[j],0,c=>{
          for(let x=-X;x<=X+2;x+=2)c.lineTo(x,edge(x)+f(x)+y);
          c.lineTo(X,Y);c.lineTo(-X,Y);
        });
        for(let k=1;k<70;k++)line(mono?ink:'#ffedbc60',y+k*4,mono?1.7:.82,x=>f(x)+sin(x*.013+k*.08)*k*.38);
      }
      return;
    }
    if (name==='cells' || name==='lace' || name==='bloom'){
      const lace=name==='lace',bloom=name==='bloom';
      base(lace?'#17161b':bloom?'#522357':'#ede4d7');
      paint(lace?'#15141c':bloom?'#eb989a':'#e6ebc4');
      const ink=lace?'#efdcc8':bloom?'#7d204c':'#174847';
      // Wobbly walls around glass cells, with a rosette every few rows.
      for(let j=0;j<Y/30;j++){
        for(let x=-X+(j%2)*17;x<X;x+=34){
          const y=edge(x)+j*29+11+7*noise(x*.02,j*.2);
          const r=19+4*noise(x*.04,j*.26);
          path(g,ink,1+rng()*2.5,c=>{
            for(let n=0;n<=6;n++)c.lineTo(x+sin(n*PI/3)*r,y+cos(n*PI/3)*r);
          });
          if(rng()<.55)disc(g,x,y,rng()*6,ink+'aa');
        }
      }
      radial(lace?225:170,j=>{
        g.translate(0,79+(j%2)*16); g.scale(1,.86); g.rotate(j);
        const cols=lace?[ink,'#17161b']:bloom?[ink,'#f6b167']:['#003e40','#acd5ab'];
        for(let k=0;k<15;k++){
          g.rotate(TAU/15);
          g.beginPath();g.ellipse(0,59,12,33,0,0,TAU);g.fillStyle=cols[1];g.fill();
          g.strokeStyle=cols[0];g.lineWidth=4;g.stroke();
          for(let n=0;n<12;n++)disc(g,0,35+4*n,1.5,cols[0]);
        }
        disc(g,0,0,46,cols[0]);disc(g,0,0,32,cols[1]);disc(g,0,0,18,cols[0]);
        disc(g,2,-2,8,bloom?'#cc2356':'#f3d063');
      });
      return;
    }
    if (name==='plume'||name==='pollen'||name==='thistle'){
      const cold=name==='plume', pink=name==='thistle';
      base(pink?'#23203e':'#111115');paint(cold?'#ccc3b8':pink?'#8c1838':'#aa4b04',cold?120:pink?93:25);
      const cols=cold?['#a1a0af','#f6ece5','#ece2cf','#f7fff1']:pink?['#77132e','#ed3084','#ff777e','#f9b792']:['#592406','#d4821d','#fad85b','#ffefe2'];
      for(let i=0;i<33000;i++){
        const x=(rng()*2-1)*X, y=edge(x)+(cold?127:pink?97:29)+rng()*Y;
        const len=(.5+rng())*(cold?91:pink?83:28), dx=len*(x/R+.58*rng()-.1);
        path(g,cols[floor(4*rng())]+'9a',.8+rng()*2.5,c=>{
          c.moveTo(x,y); c.quadraticCurveTo(x+dx*.64+9,y-len*.6,x+dx,y-len);
        });
        if(!cold && i%2===0) disc(g,x+dx,y-len,rng()*4.2,cols[3]+'b5');
      }
      for(let i=0;i<6100;i++){
        const x=(rng()*2-1)*X, k=rng()**4;
        disc(g,x,edge(x)-k*Y,rng()*1.8,cols[2]+'94');
      }
      return;
    }
    if (name==='vinyl'||name==='foil'){
      const foil=name==='foil';
      base(foil?'#413252':'#151014');
      paint(stops(g.createLinearGradient(-X,0,X,0),foil?
        ['#c05352','#3776ad','#9b7baa','#d6c684','#de7747','#bb3768','#573f85','#337d87','#efe259']:
        ['#100d13','#351f20','#d36b3d','#171211','#100914','#321327','#121018','#ffa151','#2f1318']));
      for(let i=2;i<Y;i+=3) line(i%4?'#12091986':'#fff0ba82',i,1+rng());
      line('#f5d691',4,5);
      if(!foil) for(let j=0;j<70000;j++){
        const x=(rng()*2-1)*X,y=edge(x)-rng()*Y;
        disc(g,x,y,pow(rng(),5)*1.9,'rgba(255,102,54,'+rng()*.82+')');
      }
      return;
    }
    throw new Error('Unknown arc-match material: '+name);
  }

  function birds(g,t,unit) {
    // A continuous flock crosses the print. Fast downstroke, slower recovery.
    const k=t*unit;
    for(let i=0;i<5;i++){
      g.save();
      const z=8*k+i*4;
      g.translate(-1280+1250*k+330*i,-145-72*abs(i-2)+26*sin(z));
      const s=i===2?1.04:.52;
      g.scale(s,s);g.rotate(-.09);
      const wing=(far)=>{
        const v=sin(z+.3*cos(z)+(far?.55:0)), dy=v*151;
        path(g,far?'#563421':'#241e1c',0,p=>{
          p.moveTo(-16,0);p.quadraticCurveTo(-44,dy*.7-36,-146,dy);
          p.quadraticCurveTo(-59,dy-15,42,0);
        });
      };
      wing(true);
      path(g,'#312521',0,p=>{
        p.moveTo(-102,15);p.lineTo(-128,-16);p.lineTo(-60,1);p.quadraticCurveTo(-28,-22,38,-11);
        p.lineTo(76,-27);p.lineTo(115,-24);p.lineTo(81,-18);p.quadraticCurveTo(27,28,-49,11);
      });
      disc(g,72,-23,7,'#b72c11');wing(false);
      g.restore();
    }
  }

  function plate(F,material,radius,seed) {
    const w=F.W, h=F.H, unit=max(w/1920,h/2100);
    const X=Math.ceil(w/unit/2)+94,Y=Math.ceil(h/unit*.55)+91;
    const R=max(X+24,radius);
    const g=surface(2*X,2*Y);
    const edge=x=>R-sqrt(max(0,R*R-x*x));
    const rng=EV.rng(seed);
    if(!field) {
      const r=EV.rng(32879);
      field=Float32Array.from({length:65536},()=>2*r()-1);
    }
    g.translate(X,Y);
    // A photo keeps its own curvature: the type, the roll and the zoom all follow the radius it returns.
    const own=drawPlate(material,{g,w:X*2,h:Y*2,X,Y,R,edge,rng});
    // A few elongated flecks belong to the stock and move with it.
    for(let i=0;i<370;i++){
      const x=(rng()*2-1)*X, y=(rng()*2-1)*Y;
      path(g,i%2?'#fce8c234':'#11061938',rng()*1.5+.2,p=>{p.moveTo(x,y);p.lineTo(x+rng()**9*18,y+4*rng());});
    }
    return {image:g.canvas,unit,R:own>0?own:R,X,Y};
  }
  // ---- Photographs whose own edge is the arc ----
  // Circle through three points, in image pixels.
  function circle([ax,ay],[bx,by],[cx,cy]) {
    const d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));
    if(abs(d)<1e-6)return null;
    const a=ax*ax+ay*ay,b=bx*bx+by*by,c=cx*cx+cy*cy;
    const x=(a*(by-cy)+b*(cy-ay)+c*(ay-by))/d, y=(a*(cx-bx)+b*(ax-cx)+c*(bx-ax))/d;
    return {x,y,r:sqrt((ax-x)**2+(ay-y)**2)};
  }
  // Three points read off a picture by eye are a percent or two out, which shows as a jump at the cut.
  // Slide each one along its radius until the circle through them lies on the strongest continuous edge nearby.
  function snapArc(image,pts,reach) {
    const iw=image.naturalWidth||image.width, ih=image.naturalHeight||image.height;
    const k=min(1,900/max(iw,ih)), W=max(8,Math.round(iw*k)), H=max(8,Math.round(ih*k));
    const g=surface(W,H,true);
    g.filter='blur(1.1px)';g.drawImage(image,0,0,W,H);
    const d=g.getImageData(0,0,W,H).data, c0=circle(...pts.map(([x,y])=>[x*W,y*H]));
    if(!c0)return pts;
    const at=(x,y,ch)=>d[(min(H-1,max(0,y|0))*W+min(W-1,max(0,x|0)))*4+ch];
    const ang=pts.map(([x,y])=>Math.atan2(y*H-c0.y,x*W-c0.x));
    const turn=a=>Math.atan2(sin(a),cos(a)), a0=ang[1], from=turn(ang[0]-a0), to=turn(ang[2]-a0);
    const score=c=>{
      let n=0,sum=[0,0,0],all=0;
      for(let i=0;i<=56;i++){
        const a=a0+from+(to-from)*i/56, x=cos(a), y=sin(a);
        const px=c.x+c.r*x, py=c.y+c.r*y;
        if(px<3||py<3||px>W-4||py>H-4)continue;
        n++;let top=0;
        for(let ch=0;ch<3;ch++){
          const e=max(-70,min(70,at(px+2*x,py+2*y,ch)-at(px-2*x,py-2*y,ch)));
          sum[ch]+=e;top=max(top,abs(e));
        }
        all+=top;
      }
      return n<20?-1:(.7*max(...sum.map(abs))+.3*all)/n;
    };
    const place=o=>circle(...ang.map((a,i)=>{
      const [x,y]=[pts[i][0]*W,pts[i][1]*H];return [x+cos(a)*o[i],y+sin(a)*o[i]];
    }));
    let best=[0,0,0], top=-1;
    const span=reach*max(W,H);
    for(const [range,step] of [[span,span/7],[span/7,span/28],[span/28,span/90]]){
      const mid=best;
      for(let a=-range;a<=range+1e-6;a+=step)for(let b=-range;b<=range+1e-6;b+=step)for(let c=-range;c<=range+1e-6;c+=step){
        const o=[mid[0]+a,mid[1]+b,mid[2]+c], q=place(o);
        if(!q)continue;
        const v=score(q)*(1-.12*max(...o.map(abs))/span);
        if(v>top){top=v;best=o;}
      }
    }
    return pts.map(([x,y],i)=>[x+cos(ang[i])*best[i]/W,y+sin(ang[i])*best[i]/H]);
  }
  /* A full-frame picture registered by an edge it already contains.
     arc: three [x,y] points in image fractions along that edge (start, crest, end). The crest goes to the top centre of
     the frame's arc and the picture turns so the object lies below it, so any stretch of a rim will do.
     radius multiplies the shared radius (a tighter or flatter object still shares crest and tangent).
     cut drops everything outside the edge and lays the object on `ground` (colour or list of gradient colours);
     ground alone fills whatever the picture does not reach. grade is a canvas filter; ramp maps lightness to a list of hexes. */
  function photo(image,{arc,snap=.03,radius=1,cut=false,inset=3,ground,grade,ramp,shade=0,ink}={}) {
    if(!(image?.naturalWidth||image?.width))throw Error('arc.photo needs a decoded image');
    if(arc?.length!==3||arc.flat().some(v=>!Number.isFinite(v)))throw Error('arc.photo needs arc:[[x,y],[x,y],[x,y]], three points on the edge in image fractions');
    if(cut&&!ground)throw Error('arc.photo: cut needs a ground colour');
    const iw=image.naturalWidth||image.width, ih=image.naturalHeight||image.height;
    const pts=snap?snapArc(image,arc,snap):arc;
    const c=circle(...pts.map(([x,y])=>[x*iw,y*ih]));
    if(!c)throw Error('arc.photo: the three points are on a straight line');
    const lean=Math.atan2(pts[1][1]*ih-c.y,pts[1][0]*iw-c.x)+PI/2;
    let toned=image;
    if(ramp){
      const g=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      g.canvas.width=iw;g.canvas.height=ih;g.drawImage(image,0,0);
      const d=g.getImageData(0,0,iw,ih), px=new Uint32Array(d.data.buffer), q=d.data, map=lut(ramp);
      for(let i=0;i<px.length;i++)if(q[i*4+3]>8)px[i]=map((.3*q[i*4]+.59*q[i*4+1]+.11*q[i*4+2])/255);
      g.putImageData(d,0,0);toned=g.canvas;
    }
    const fit=R=>({R:R*radius,s:R*radius/c.r});
    // A studio backdrop or clear sky that stops short carries on in its own colours: 16 averages along each side,
    // so noise does not smear, and dithered, because a slow 8-bit gradient this large shows as stripes.
    const LONG=960, DEEP=160;
    let sides;
    function backdrop(sx,sy,sw,sh,seed) {
      const flat=sh===3, n=flat?sw:sh, q=surface(sw,sh,true);
      q.drawImage(toned,sx,sy,sw,sh,0,0,sw,sh);
      const d=q.getImageData(0,0,sw,sh).data, mean=[];
      for(let c=0;c<16;c++){
        const a=floor(n*c/16), b=max(a+1,floor(n*(c+1)/16)), m=[0,0,0];
        for(let i=a;i<b;i++)for(let j=0;j<3;j++)for(let ch=0;ch<3;ch++)m[ch]+=d[4*(flat?j*sw+i:i*sw+j)+ch];
        mean.push(m.map(v=>v/(3*(b-a))));
      }
      const W=flat?LONG:DEEP, H=flat?DEEP:LONG, g=surface(W,H), o=g.createImageData(W,H), r=EV.rng(seed);
      for(let i=0;i<LONG;i++){
        const u=min(15,max(0,16*(i+.5)/LONG-.5)), k=min(14,floor(u)), f=u-k;
        const v=mean[k].map((a,ch)=>a+(mean[k+1][ch]-a)*f);
        for(let j=0;j<DEEP;j++){
          const at=4*(flat?j*W+i:i*W+j), e=2.4*(r()+r()-1);
          for(let ch=0;ch<3;ch++)o.data[at+ch]=v[ch]+e+r()-.5;
          o.data[at+3]=255;
        }
      }
      g.putImageData(o,0,0);
      return g.canvas;
    }
    function carryOn(g) {
      const far=max(iw,ih)*2, step=DEEP*max(iw,ih)/LONG;
      sides=sides||[backdrop(0,0,3,ih,11),backdrop(iw-3,0,3,ih,12),backdrop(0,0,iw,3,13),backdrop(0,ih-3,iw,3,14)];
      for(let d=0;d<far;d+=step){
        g.drawImage(sides[0],-d-step+2,0,step+2,ih);
        g.drawImage(sides[1],iw+d-2,0,step+2,ih);
      }
      for(let d=0;d<far;d+=step){
        g.drawImage(sides[2],0,-d-step+2,iw,step+2);
        g.drawImage(sides[3],0,ih+d-2,iw,step+2);
      }
    }
    const paint=(g,{X,Y,R})=>{
      const {R:own,s}=fit(R);
      const list=[].concat(ground||'#101619');
      g.fillStyle=list.length>1?stops(g.createLinearGradient(0,-Y*.6,0,60),list):list[0];
      g.fillRect(-X,-Y,2*X,2*Y);
      g.save();
      if(cut){g.beginPath();g.arc(0,own,own-inset,0,TAU);g.clip();}
      if(grade)g.filter=grade;
      g.imageSmoothingQuality='high';
      g.translate(0,own);g.rotate(-lean);g.scale(s,s);
      g.translate(-c.x,-c.y);
      if(!ground)carryOn(g);
      g.drawImage(toned,0,0);
      g.restore();
      if(shade){ // falls away from the rim, so a flat cut-out still has a body
        g.save();g.beginPath();g.arc(0,own,own-(cut?inset:0),0,TAU);g.clip();
        g.fillStyle=stops(g.createLinearGradient(0,0,0,Y),['rgba(0,0,0,0)','rgba(8,6,10,'+shade+')']);
        g.fillRect(-X,-Y,2*X,2*Y);g.restore();
      }
      return own;
    };
    // What a still cannot show by itself: empty corners and enlargement past the pixels that exist.
    paint.inspect=({R,w,h})=>{
      const {R:own,s}=fit(R), out=[];
      if(s>3)out.push('enlarged '+s.toFixed(1)+'×, will look soft: use a larger original or a smaller radius');
      const inside=(x,y)=>{
        const a=lean, dx=x/s, dy=(y-own)/s;
        const u=c.x+dx*cos(a)-dy*sin(a), v=c.y+dx*sin(a)+dy*cos(a);
        return u>=0&&v>=0&&u<=iw&&v<=ih;
      };
      let miss=0,n=0;
      for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
        const x=(i/24-.5)*w, y=h*(j/24-.49);
        if(cut&&x*x+(y-own)**2>own*own)continue;
        n++;if(!inside(x,y))miss++;
      }
      if(miss/n>(cut?0:.2))out.push(Math.round(100*miss/n)+'% of the frame lies outside the picture: raise radius, use another stretch of the edge, or cut it out onto a ground');
      return out;
    };
    paint.ink=ink;paint.arc=pts;
    return paint;
  }
  // A film grain tile changes independently of the surface. Avoid 2MP readbacks per frame.
  function stock() {
    const g=surface(512,512), d=g.createImageData(512,512), r=EV.rng(8153);
    for(let i=0;i<d.data.length;i+=4){
      const v=(r()+r()+r())*85;
      d.data[i]=v+22*r()-11;d.data[i+1]=v;d.data[i+2]=v+22*r()-11;d.data[i+3]=255;
    }
    g.putImageData(d,0,0);
    return g.canvas;
  }
  function finish(g,film,t,w,h) {
    const offset=EV.rng(92+floor(t*25)), dx=-floor(510*offset()),dy=-floor(510*offset());
    g.save();g.globalAlpha=.117;g.globalCompositeOperation='soft-light';
    g.translate(dx,dy); g.fillStyle=film;g.fillRect(0,0,w+520,h+520);
    g.restore();
    g.save();g.globalAlpha=.033;g.globalCompositeOperation='source-over';
    g.translate(dy,dx);g.fillStyle=film;g.fillRect(0,0,w+520,h+520);
    g.restore();
  }

  function curve(g,text,o) {
    const {x,y,radius,ink=light,font=serif,weight=600,track=.035,maxWidth=Infinity,size}=o;
    g.save();g.translate(x,y);
    g.fillStyle=ink;g.font=weight+' '+size+'px '+font;
    g.textAlign='center';g.textBaseline='alphabetic';
    const glyphs=Array.from(text);
    const widths=glyphs.map(l=>g.measureText(l).width+size*track);
    const total=widths.reduce((s,w)=>s+w,0), fit=min(1,maxWidth/total);
    let pos=-total*fit/2;
    glyphs.forEach((l,i)=>{
      const a=(pos+widths[i]*fit/2)/radius;
      g.save();g.translate(radius*sin(a),radius*(1-cos(a)));g.rotate(a);g.scale(fit,fit);
      g.fillText(l,0,0);g.restore();
      pos+=widths[i]*fit;
    });
    g.restore();
  }
  // Artwork for the "In the Round" study only. A new subject supplies its own sources.
  const plates=[
    [0,'dawn'],[2.5,'nectar'],[4.5,'sun'],[6.5,'agate'],[7.5,'shell'],[8,'pearl'],
    [8.5,'plan'],[9.5,'smoke'],[10.75,'leaf',dark],[11.75,'gills'],[13,'wine'],
    [14,'kiln'],[15,'porcelain',dark],[16,'marsh',dark],
    [17.5,'iris'],[18.25,'peony'],[19,'seafoam'],[19.75,'astrolabe'],[20.5,'azure'],
    [21.25,'dune',dark],[22,'hills',dark],[22.75,'loom'],[23.5,'film'],[24.25,'lace'],
    [25,'bloom'],[25.75,'tide',dark],[26.5,'atlas',dark],[27.25,'delta',dark],
    [27.75,'cells',dark],[28.25,'compass',dark],[28.75,'thistle'],[29.25,'foil'],
    [29.75,'silk'],[30.25,'vinyl'],[30.75,'pollen'],[31.25,'plume'],[31.75,'cinder']
  ];
  const pitch=[69,74,69,69,74,78,74,69,71,74,69,74,71,74,69,74,69,66,69,74,76,71,69,66,74,71,69,74,78,81,78,76,74,76,78,81,81];

  P.arcMatch = function(F) {
    const w=F.W,h=F.H,pt=F.portrait,unit=max(w/1920,h/2100);
    const cache=new Map(), grain=stock();
    function get(i,m,k) {
      const key=i+'/'+k;
      if(!cache.has(key)||cache.get(key).material!==m){
        const z=plate(F,m,k,3151+i*29);
        if(cache.size>=3)cache.delete(cache.keys().next().value);
        cache.set(key,{...z,material:m});
      }
      return cache.get(key);
    }
    function screen(layer,raster=false){
      const g=surface(w,h,raster);
      g.canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';
      layer.appendChild(g.canvas);
      return {g,film:g.createPattern(grain,'repeat')};
    }
    // Cropping in source fractions keeps the same point of interest on different aspects.
    // Never stretch a photo or introduce empty margins near a moving mask.
    function reel({ shots, crest=.47, radius=1.15, overlay, texture=true }={}) {
      const endBeat=(F.duration-F.offset)/F.B;
      if(!shots?.length || shots[0].beat!==0 || shots.some(({beat,draw},i)=>
        !Number.isFinite(beat) || beat>=endBeat || (i>0 && beat<=shots[i-1].beat) || typeof draw!=='function'))
        throw Error('arc.reel needs subject-specific shots with a draw function and ascending beats from 0.');
      // Use a software-backed surface when rotating several high-resolution stills.
      const {g,film}=screen(F.stage,true);
      shots.forEach(({beat},i)=>{
        const start=F.beat(beat);
        if(i) F.cut(start);
        F.info('shape',start,F.beat(shots[i+1]?.beat??endBeat));
      });
      function cover(image,{crop=[0,0,1,1],focus=[.5,.5],target=[.5,.5],zoom=1,box=[0,0,w,h]}={}){
        const [x,y,dw,dh]=box, [cx,cy,cw,ch]=crop;
        const iw=image.naturalWidth||image.width, ih=image.naturalHeight||image.height;
        if(!(iw>0&&ih>0&&cw>0&&ch>0&&dw>0&&dh>0))throw Error('Decode the image and supply a positive crop and box');
        const scale=max(dw/(iw*cw),dh/(ih*ch))*max(1,zoom);
        const sw=dw/scale, sh=dh/scale;
        const sx=iw*cx+max(0,min(iw*cw-sw,iw*cw*focus[0]-sw*target[0]));
        const sy=ih*cy+max(0,min(ih*ch-sh,ih*ch*focus[1]-sh*target[1]));
        g.drawImage(image,sx,sy,sw,sh,x,y,dw,dh);
      }
      F.add(t=>{
        const beat=(t-F.offset)/F.B;
        const i=max(0,shots.findLastIndex(s=>s.beat<=beat+1e-6));
        const shot=shots[i], next=shots[i+1]?.beat??endBeat;
        const u=clamp((beat-shot.beat)/(next-shot.beat));
        const sample=v=>typeof v==='function'?v({u,beat,i,t}):v;
        const y=h*sample(shot.crest??crest), r=w*max(.501,sample(shot.radius??radius));
        const edge=x=>y+r-sqrt(r*r-(x-w/2)**2);
        // Each layer receives a rectangular target that covers its entire side of the arc.
        function side(below,paint,offset=0){
          const a=Math.asin(w/(2*r));
          const y0=below?max(0,y+offset):0, y1=below?h:min(h,edge(0)+offset);
          if(y0>=y1)return;
          g.save();g.beginPath();
          g.arc(w/2,y+offset+r,r,-PI/2-a,-PI/2+a);
          g.lineTo(w,below?h:0);g.lineTo(0,below?h:0);g.closePath();g.clip();
          paint([0,y0,w,y1-y0]);g.restore();
        }
        const view={g,w,h,t,beat,i,u,y,r,edge,cover,
          above:(paint,offset)=>side(false,paint,offset),
          below:(paint,offset)=>side(true,paint,offset),
          type:(text,{offset=0,...opt})=>curve(g,text,{x:w/2,y:y+offset,radius:r,maxWidth:w*.84,...opt})};
        g.save();g.fillStyle='#101619';g.fillRect(0,0,w,h);
        shot.draw(view);g.restore();
        if(overlay){g.save();overlay(view);g.restore();}
        if(texture)finish(g,film,t,w,h);
      });
      return {el:g.canvas};
    }
    function frame(g,z,o) {
      const {Y,X,R,image}=z;
      g.save();
      g.fillStyle='#101619';g.fillRect(0,0,w,h);
      g.translate(w/2,o.top);g.scale(unit*o.zoom,unit*o.zoom);
      g.translate(0,R);g.rotate(o.roll);g.translate(0,-R);
      // The final pull-back can reveal more sky than a normal cut.
      if(z.material!=='dawn' && o.top>h*.58){
        if(typeof z.material==='function'){ // one stretched row of a photograph shows as stripes: mirror a band of its sky
          const band=min(160,image.height);
          for(let i=0;i*band<2*h;i++){
            g.save();g.translate(-X,-Y-i*band);if(i%2)g.translate(0,-band);else g.scale(1,-1);
            g.drawImage(image,0,0,image.width,band,0,-1,image.width,band+1);g.restore();
          }
        }else g.drawImage(image,0,0,image.width,1,-X,-Y-2*h,image.width,2*h+1);
      }
      g.drawImage(image,-X,-Y);
      if(o.light>0){
        // The sun and its flare share a point on the rolling plate.
        const x=207, y=R-sqrt(R*R-x*x)-5;
        g.save();
        g.translate(x,y); g.scale(1,.23);
        g.globalCompositeOperation='screen';
        g.globalAlpha=o.light;
        const r=130+250*o.light;
        disc(g,0,0,r,stops(g.createRadialGradient(0,0,0,0,0,r),['#fffbd9','#ffcb63a3','#ff511e3c','#ff390000']));
        g.restore();
      }
      if(o.flock!=null)birds(g,o.flock,1);
      g.restore();
    }
    function horizon(layer,{material='dawn',at=0,top=.68}={}){
      const {g,film}=screen(layer);
      F.add(t=>{
        if(!layer.getClientRects().length)return;
        const z=get(0,material,4100);
        frame(g,z,{top:h*top,roll:.003*sin(t-at),zoom:1.04+.027*cos(t-at)});
        finish(g,film,t,w,h);
      });
      return {el:g.canvas};
    }
    // Cuts, then an eight-beat release (32 + 8 in the 20-second study). The title can bridge a cut.
    // radius: [first, last] in 1920-wide units. Photographs hold up best around [3400,1500].
    function sequence({shots,phrases=[],title='',name='',url='',mark,notes=pitch,radius=[6080,1870],guide=false}={}){
      const C=Math.round(((F.duration-F.offset)/F.B-8)*4)/4;
      if(!(C>=8))throw Error('Arc match needs at least 16 beats: 8 or more of cuts and 8 for the release');
      if(!notes.length) throw Error('Arc match needs a pitched note for the first cut');
      if(!shots?.length || shots[0][0]!==0 || shots.some(([b],i)=>!Number.isFinite(b) || b>=C || (i&&b<=shots[i-1][0])))
        throw Error('Arc match needs ascending cut beats from 0 to <'+C);
      const {g,film}=screen(F.stage);
      const T=b=>F.beat(b), A=F.B;
      const scale=pt?.62:w===h?.74:1, lift=pt?.47:.488;
      const cuts=shots.map(([b,m,ink=m.ink??light],i)=>{
        const a=T(b),end=T(shots[i+1]?.[0]??C);
        const R=Math.round(scale*(radius[0]-(radius[0]-radius[1])*Math.pow(b/C,.87)));
        if(i)F.cut(a);
        F.info('shape',a,end);
        F.sfx(a,'vowel',b>C-6?.43:.63,{midi:notes[i%notes.length],dur:min(.38,(end-a)*.85),pan:.18*sin(i*2.1),cut:true});
        return {a,end,ink,m,R};
      });
      F.burst(T(0),T(C),4);
      F.cut(T(C)); F.cut(T(C+3));
      for(const [b,e,n] of [[0,1,'light'],[C/4,2,'life'],[C/2,2,'ink'],[C*3/4,3,'rush'],[C,1,'return']])
        F.section(T(b),e,{name:n});
      (F.lints??=[]).push(()=>cuts.flatMap((c,i)=>(c.m.inspect?.({R:c.R,w:w/unit,h:h/unit})||[])
        .map(msg=>({level:'warn',t:c.a,src:'',what:'arc shot '+(i+1),msg}))));
      for(const [b,s,txt] of phrases) F.fact(txt,T(b),T(s));
      if(title)F.fact(title,T(C),T(C+3));
      if(name)F.fact(name,T(C+3),T(C+7.15));
      if(url)F.fact(url,T(C+3),T(C+7.15));
      for(const [b,midi] of [[1.25,74],[C,74],[C+1.75,69],[C+5,69],[C+6.75,66]])
        F.sfx(T(b),'vowel',b===C?.6:.32,{midi,dur:b===C?.53:.28});
      F.sfx(T(C-5),'lift',.218,{dur:5*A});
      F.sfx(T(C+3),'resolve',.63);
      F.add(t=>{
        const b=(t-F.offset)/A;
        // Tiny epsilon pins boundary decisions to the time grid, even in an out-of-order seek.
        if(b<C-1e-6){
          const i=max(0,cuts.findLastIndex(s=>t>=s.a-1e-6));
          const {a,end,m,ink,R}=cuts[i];
          const z=get(i,m,R), u=clamp((t-a)/(end-a));
          const top=(lift+.017*sin(b*PI/17))*h;
          const zoom=1+(i===0?.091:.048)*u;
          const light=m==='dawn' ? sin(PI*u)**2 : 0;
          // A photo turns about its own centre: scale the roll to that, or an enlarged one swings its edge into frame.
          const turn=typeof m==='function'?z.R+z.Y/2:R;
          frame(g,z,{top,zoom,light,roll:(i%2?-1:1)*(i===0?u:u-.5)*72/turn,flock:m==='marsh'?u:null});
          for(const [start,stop,txt,size=88] of phrases) {
            if(b<start||b>=stop)continue;
            const grow=1+.21*(b-start)/(stop-start);
            curve(g,txt,{x:w/2,y:top-(m.lift??44)*unit,
              radius:z.R*unit*zoom,size:size*grow*(pt?1.19:1),maxWidth:w*.77,ink});
          }
          if(guide){g.strokeStyle='#00ffcc';g.lineWidth=3;g.beginPath();g.arc(w/2,top+R*unit*zoom,R*unit*zoom,PI,TAU);g.stroke();}
        }else{
          const back=ease((b-C-6.35)/1.65);
          // Keep the horizon moving below the name even before the loop accelerates.
          const drift=clamp((b-C)/6.35);
          const top=h*(lift+(.666-.098*drift)*(1-back));
          frame(g,get(0,shots[0][1],cuts[0].R),{top,zoom:1,roll:0});
          g.save();g.translate(w/2,h*.476-back*h*.37);
          g.globalAlpha=1-ease((b-C-6.55)/.6);
          g.textAlign='center';g.textBaseline='middle';g.fillStyle=light;
          if(b<C+3-1e-6){
            const size=pt?107:87;
            g.font='600 '+size+'px '+serif;g.fillText(title,0,0,w*.82);
          }else{
            const size=pt?123:112;
            g.font='500 '+size+'px '+serif;
            const width=min(g.measureText(name).width,w*.69),side=mark?size*.89:0, gap=mark?size*.21:0;
            const y=url?-size*.23:0;
            if(mark)g.drawImage(mark,-(width+side+gap)/2,y-side*.55,side,side);
            g.fillText(name,(side+gap)/2,y,w*.69);
            if(url){g.fillStyle='#dfdcd4';g.font='400 '+(pt?56:71)+'px '+serif;g.fillText(url,0,y+size*1.03,w*.78);}
          }
          g.restore();
        }
        finish(g,film,t,w,h);
      });
      return {el:g.canvas,cuts};
    }
    return {reel,sequence,horizon,curve,photo,plates};
  };
})(window.PROMO);
