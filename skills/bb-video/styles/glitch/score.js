// 120 BPM. A short packet of three high notes answers a half-time drum on each second bar.
export default {
  name:'Lost packets',key:'F minor',human:.2,swing:.5,sidechain:true,fill:false,swell:false,
  react:{cut:false},echo:{beats:.75,feedback:.28,mix:.34},space:{size:.34,damp:.45,mix:.14},
  chords:{hook:[['Fm',1],['Db',1]],build:[['Fm',1],['Eb',1]],drop:[['Db',1],['Fm',1]],space:[['Fm',1],['Db',1]],pulse:[['Fm',1],['Eb',1],['Db',1],['Ab',1]],drive:[['Db',1],['Eb',1],['Fm',1],['Ab',1]],resolve:[['Db',1],['Fm',1]]},
  motif:'C5:.25 r:.25 Ab4:.5 r:.75 C5:.25 Eb5:.5 r:.5 F5:.5 r:.5 | r:.5 Ab5:.25 G5:.25 F5:.5 r:1 C5:.5 r:1',
  parts:[
    {name:'wake',synth:'piano',play:'arp',pattern:'x..x..x.x.....x.',order:'updown',range:2,octave:4,len:3,gain:.034,echo:.35,in:['space','hook']},
    {name:'relay',synth:'kick',pattern:{build:'x.......x.....x.',drop:'x...x...x...x...',pulse:'x.....x...x.....',drive:['x...x...x...x...', 'x...x..xx...x.x.']},tune:44,gain:.34,in:['pulse','drive','build','drop']},
    {name:'rim',synth:'snare',pattern:{build:'........x.......',drop:'....x.......x...',pulse:'........x.......',drive:'....x.......x..x'},tone:.48,gain:.19,pan:.1,in:['pulse','drive','build','drop']},
    {name:'data',synth:'hat',pattern:{build:'..x...x...x...x.',drop:'x.xxx.x.x.xxx.x.',pulse:'..x...x...x..xx.',drive:['x.xxx.x.x.xxx.x.', 'x.x.x.x.xx..xxxx']},gain:.10,pan:-.27,in:['drive','pulse','build','drop']},
    {name:'sub',synth:'sub808',play:'bass',octave:1,pattern:'x.....x...x.....',gain:.27,in:['drive','pulse','build','drop']},
    {name:'body',synth:'bass',play:'bass',octave:2,pattern:'x..x..x...x..x..',cut:720,gain:.16,in:['drive','pulse','build','drop']},
    {name:'carrier',synth:'pad',play:'chord',pattern:'x',octave:3,attack:.22,width:1,cut:1350,gain:.2},
    {name:'orbit',synth:'pad',play:'chord',pattern:'x',octave:5,attack:.48,width:1,cut:3000,gain:.11,in:['space','resolve','drive','hook','drop']},
    {name:'bits',synth:'stab',play:'motif',gain:.135,pan:-.15,echo:.4,width:.6,in:['drive','pulse','resolve','drop','build']},
  ]
};
