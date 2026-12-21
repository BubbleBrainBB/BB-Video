// A pitched, sample-held error burst. No external samples.
function packet(p,r) {
  const d=p.dur??.155, a=new Float32Array(Math.ceil(44100*d));
  let v=0;
  for(let i=0;i<a.length;i++){
    const t=i/44100, q=t/d, k=Math.floor(7*q);
    if(i%9===0)v=r()*2-1;
    a[i]=(v*.24+.44*Math.sin(t*6.283*[698.46,1046.5,523.25,830.61][k%4]))*
      Math.min(1,t*280)*(1-q)**1.4*(k%3===1?.04:1);
  }
  return a;
}
export default {name:'Phase lock',space:{size:.15,mix:.08},vary:.025,sounds:{
  fault:{variants:[
    {use:packet},
    {layers:[{use:packet,gain:.52},{use:'click',freq:2180,noise:.55,decay:66,gain:.35}]},
    {layers:[{use:'blip',freq:'C6',to:'F5',wave:'sine',dur:.08,gain:.35},{use:packet,delay:.035,gain:.63}]}
  ]},
  sync:{layers:[{use:'impact',freq:44,body:.95,crack:.6,gain:.69},{use:packet,gain:.37},{use:'glass',note:'C6',dur:.7,gain:.16,delay:.07}]},
  trace:{use:'knock',notes:['F5','C6','Ab5','Eb6'],decay:55,gain:.48},
  lock:{layers:[{use:'thud',freq:62,decay:9},{use:'glass',note:'F5',dur:2,gain:.32},{use:'glass',note:'C6',delay:.15,dur:1.6,gain:.21}]}
}};
