// Additive, pitched air pulses. The harmonic weights follow moving vowel formants.
function vowel(p,r,{midi=69,dur=.29,LIB}) {
  const sr=LIB.SR, hz=440*2**((midi-69)/12), len=Math.round(sr*(dur+.39));
  const out=new Float32Array(len), tau=2*Math.PI;
  let phase=0, air=0, slowAir=0;
  const formant=(k,c,w)=>Math.exp(-.5*((k*hz-c)/w)**2);
  const amps=Array.from({length:11},(_,i)=>{
    const k=i+1;
    return ((k===1?1:.09/k)+.44*formant(k,p.open,180)+.27*formant(k,p.bright,155)+.056*formant(k,2690,226))/Math.sqrt(k);
  });
  for(let n=0;n<len;n++){
    const t=n/sr, attack=(1-Math.exp(-t*66))**2;
    const release=Math.exp(-Math.max(0,t-dur*.43)*19-t*2.6);
    phase+=tau*hz/sr*(1-.084*Math.exp(-61*t)+.007*Math.sin(t*32)-.044*Math.max(0,t-.08));
    let v=0;
    for(let i=0;i<amps.length;i++)v+=amps[i]*Math.sin((i+1)*phase+.42*i);
    air=.67*air+.33*(2*r()-1);
    slowAir=.91*slowAir+.09*air;
    const breath=(air-slowAir)*(.051+.45*Math.exp(-42*t));
    out[n]=(.38*v*attack+breath*Math.sqrt(attack))*release;
  }
  return out;
}
export default {
  name:'Breath on glass',vary:0,hit:null,rise:null,logo:null,space:{size:.66,mix:.46},
  sounds:{
    vowel:{variants:[{use:vowel,open:835,bright:1220},{use:vowel,open:680,bright:1130},{use:vowel,open:790,bright:1450}]},
    lift:{use:'swish',from:190,to:2900,color:'air',shape:'up',gain:.54},
    resolve:{layers:[{use:'glass',note:'D5',gain:.31,dur:1.8},{use:'thud',freq:73,decay:9,gain:.92},{use:'glass',note:'A5',delay:.12,dur:1.6,gain:.17}]}
  }
};
