// Deterministic signal damage. All reads use the undamaged plate for this time.
(() => {
  const P = window.PROMO;
  const clamp = x => Math.min(1, Math.max(0,x));
  const burst = (t, hits) => hits.reduce((peak, item) => {
    const [at, amount=1] = Array.isArray(item) ? item : [item];
    const d=t-at;
    return Math.max(peak, amount * (d<0 ? clamp(1+d/.105) : clamp(1-d/.37)**2));
  },0);
  function surface(w,h) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h; return c.getContext('2d');
  }
  P.glitch = F => {
    const {W,H}=F;
    async function frame(key,index) {
      const img=new Image();
      img.src='assets/clips/'+key+'/'+String(index+1).padStart(4,'0')+'.jpg';
      await img.decode();
      return img;
    }
    function plate(draw,hits=[],parent=F.stage) {
      const master=surface(W,H), out=surface(W,H), strip=surface(W,128);
      const c=out.canvas;
      c.style.cssText='position:absolute;inset:0;width:100%;height:100%';
      parent.appendChild(c);
      let count=0;
      F.add(async t=>{
        const n=++count;
        master.save();
        await draw(master,t,W,H);
        master.restore();
        if (n!==count) return;
        const src=master.canvas, a=burst(t,hits), r=EV.rng(725+Math.floor(t*16));
        out.drawImage(src,0,0);
        if(a<.015) return;
        // Two complementary channel masks reassemble by addition, without a white flash.
        for(let j=0;j<10;j++){
          const h=Math.floor(2+r()**2*90*a), y=Math.floor(r()*(H-h));
          const dx=Math.round((r()-.5)*W*.27*a), sep=Math.round((3+r()*29)*a);
          out.fillStyle='#030913'; out.fillRect(0,y,W,h);
          if(j%3===0) { out.drawImage(src,0,y,W,h,dx,y,W,h); continue; }
          out.globalCompositeOperation='lighter';
          for(const sign of [-1,1]){
            strip.globalCompositeOperation='source-over';
            strip.drawImage(src,0,y,W,h,0,0,W,h);
            strip.globalCompositeOperation='multiply';
            strip.fillStyle=sign<0?'#ff0000':'#00ffff';
            strip.fillRect(0,0,W,h);
            out.drawImage(strip.canvas,0,0,W,h,dx+sign*sep,y,W,h);
          }
          out.globalCompositeOperation='source-over';
        }
        for(let i=0;i<52*a;i++){
          const x=Math.floor(r()*(W-180)/16)*16,y=Math.floor(r()*(H-36)/12)*12;
          const w=16*Math.ceil(r()*9),h=r()<.25?3:12;
          out.drawImage(src,x,y,w,h,x+Math.round((r()-.5)*350*a),y+12,w,h);
          out.fillStyle=i%2?'rgba(0,255,245,.22)':'rgba(255,25,68,.26)';
          out.fillRect(x,y,w,h);
        }
      });
      return c;
    }
    function label(layer,o) {
      const {at,until=F.duration,text,x=W/2,y=H/2,size=96,align='center',
        color='#f4faff',font='Arial,"PingFang SC","Noto Sans CJK SC",sans-serif',
        weight=700,tracking=-.04,split=1,kind='label'}=o;
      const e=P.el('div',`left:${x}px;top:${y}px;font:${weight} ${F.px(size)}px/1.1 ${font};letter-spacing:${tracking}em;color:${color};white-space:nowrap;width:max-content;transform-origin:${align} center`,layer);
      e.textContent=text;
      // Only reflected strips move after lock. Never move the reading line.
      const echoes = split && size>=90 ? [-1,1].map((side,i)=>{
        const copy=e.cloneNode(true);
        copy.style.color=i?'#18f5ff':'#ff1c4e';
        copy.style.clipPath=i?'inset(34% 0 61% 0)':'inset(67% 0 25% 0)';
        copy.setAttribute('aria-hidden','true');layer.append(copy);return copy;
      }):[];
      const fit=Math.min(1,(o.maxW??W*.9)/Math.max(1,e.offsetWidth));
      const shift=align==='left'?0:align==='right'?-100:-50;
      F.text(e,kind,text,at,until);
      F.add(t=>{
        const on=t>=at && t<until;
        e.style.display=on?'':'none';
        for(const copy of echoes)copy.style.display=e.style.display;
        if(!on) return;
        const k=clamp(1-(t-at)/.32)**3, tail=clamp(1-(until-t)/.18);
        const dx=split*(k+.45*tail)*size*.18;
        e.style.transform=`translate(${shift}%,-50%) translate(${-k*32}px,${k*13}px) scale(${fit*(1+.025*k)})`;
        e.style.opacity=1-.27*k-.6*tail;
        const echo=Math.max(k,tail,burst(t,o.pulses||[]));
        echoes.forEach((copy,i)=>{
          copy.style.opacity=.92*echo;
          copy.style.transform=e.style.transform+' translateX('+Math.round((i?1:-1)*(.1+.36*echo)*size)+'px)';
        });
        e.style.textShadow=dx>.3?`${dx}px 0 #ff2449,${-dx}px 0 #00eaff`:'none';
      });
      return {el:e,text:e};
    }
    return {plate,frame,label};
  };
})();
