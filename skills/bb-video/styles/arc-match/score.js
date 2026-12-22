// Leave the upper register to the short vowels in sound.js.
export default {
  name: 'Meridian', key: 'D major', level: .63, human: .16, swing: .5,
  chords: ['Dmaj7','Bm7','Gmaj7','D','Bm7','Gmaj7','Em7','A','Dmaj7','D'],
  motif: 'F#4:.5 A4:1 D5:.5 B4:.5 r:.5 A4:1 | G4:1 D5:.5 F#5:1 E5:.5 B4:1',
  react:{cut:false},swell:false,fill:false,sidechain:false,space:{size:.61,mix:.28,damp:.52},
  parts: [
    {name:'haze',synth:'pad',play:'chord',pattern:'x',octave:3,attack:.59,cut:1080,width:1,gain:.145},
    {name:'breath',synth:'strings',play:'chord',pattern:'x',octave:4,attack:.44,cut:1800,width:.91,gain:.10,in:[2,3]},
    {name:'keel',synth:'bass',play:'bass',pattern:'x..x....',octave:2,len:2.2,cut:560,gain:.081,in:[2,3]},
    {name:'thread',synth:'pluck',play:'arp',pattern:'x.x..x.x.x..x.x.',octave:4,range:2,order:'updown',gain:.099,in:[2,3]},
    {name:'wire',synth:'bell',play:'motif',gain:.092,in:[3]},
    {name:'shuttle',synth:'hat',pattern:'x.x.x.x.xx.xxxxx',gain:.072,in:[3]}
  ]
};
