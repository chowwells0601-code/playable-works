// Jelly Grove — a quiet 6/8 music box, under a separate bus of tactile effects.
window.JellySound=(()=>{
 'use strict';
 let ctx,master,mix,noise,music,echo,timer,on=false,playing=false,step=0,nextTime=0,releaseTime=0;
 const voices=new Set(),tones=new Set(),last=new Map();
 const gap={select:.052,swap:.065,invalid:.16,pop:.074,land:.105,collect:.13,create:.13,
  stripe:.105,bomb:.15,rainbow:.39,shuffle:.32,win:.84,lose:.84,tap:.054,ice:.18,hammer:.16,rocket:.18,combo:.11};
 const notes=[293.665,329.628,369.994,440,493.883];
 const pitch=i=>notes[i%5]*2**Math.floor(i/5);
 const hz=key=>440*2**((key-69)/12);

 // [bass, two soft harmony notes, six eighths of the melody]. The rests
 // are intentional. A second, sparser answer follows the first eight bars.
 const song=[
  [50,57,66,  74,0,78,81,0,0],
  [49,57,64,  0,76,0,73,0,0],
  [47,54,62,  71,0,74,78,0,76],
  [43,55,62,  74,0,0,0,0,0],
  [52,59,67,  0,71,0,76,0,78],
  [45,57,64,  76,0,0,73,0,69],
  [50,57,66,  74,0,0,0,69,0],
  [45,55,64,  0,0,0,0,0,0],
  [43,55,62,  71,0,74,0,81,0],
  [42,54,62,  0,0,0,78,0,0],
  [40,55,64,  79,0,0,76,0,71],
  [45,52,61,  73,0,0,0,0,0],
  [47,54,62,  74,0,78,0,0,81],
  [43,55,62,  83,0,0,79,0,0],
  [45,52,61,  76,0,0,0,73,0],
  [50,57,66,  74,0,0,0,0,0]
 ];
 const tick=60/(64*3);
 function init(){
  const API=window.AudioContext||window.webkitAudioContext;
  if(!API)return false;
  ctx=new API({latencyHint:'interactive'});
  master=ctx.createGain();master.gain.value=0;
  mix=ctx.createGain();mix.gain.value=1.12;
  const comp=ctx.createDynamicsCompressor();
  comp.threshold.value=-13;comp.knee.value=10;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.105;
  mix.connect(comp).connect(master).connect(ctx.destination);
  music=ctx.createGain();music.gain.value=0;music.connect(mix);
  // Single soft, low-passed reflection. No feedback, no endless tail.
  echo=ctx.createDelay(.6);echo.delayTime.value=tick*1.5;
  const shade=ctx.createBiquadFilter();shade.frequency.value=1800;
  const wet=ctx.createGain();wet.gain.value=.14;
  echo.connect(shade).connect(wet).connect(music);
  noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.75),ctx.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  return true
 }
 function sourceNode(src,set,start,end,offset=0){
  set.add(src);
  src.onended=()=>{set.delete(src);src.disconnect()};
  if(src.buffer)src.start(start,offset);else src.start(start);
  src.stop(end+.012)
 }
 function tone(start,f,length,gain,attack,pan,reflect=false){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.frequency.value=f;
  env.gain.setValueAtTime(0,start);
  env.gain.linearRampToValueAtTime(gain,start+attack);
  env.gain.exponentialRampToValueAtTime(gain*.32,start+attack+(length-attack)*.46);
  env.gain.exponentialRampToValueAtTime(.00003,start+length);
  osc.connect(env);
  let node=env;
  if(pan&&ctx.createStereoPanner){node=ctx.createStereoPanner();node.pan.value=pan;env.connect(node)}
  node.connect(music);if(reflect)node.connect(echo);
  sourceNode(osc,tones,start,start+length)
 }
 function score(i,t){
  const bar=Math.floor(i/6)%song.length,part=i%6,phrase=song[bar];
  const [low,a,b]=phrase;
  if(part===0){
   tone(t,hz(low),2.14,.027,.075,0);
   tone(t+.025,hz(a),2.24,.0135,.29,-.24);
   tone(t+.055,hz(b),2.09,.012,.26,.24);
  }
  if(part===3&&bar!==7&&bar!==15)tone(t+.012,hz(a+12),.82,.009,.024,-.24);
  let key=phrase[3+part];
  if(Math.floor(i/96)%2===1&&part===5&&bar%4===0)key=0;
  if(key){
   const f=hz(key),vol=part===0?.025:.019,pan=bar%2?.16:-.16;
   tone(t,f,1.21,vol,.014,pan,true);
   tone(t+.002,f*2.002,.36,vol*.21,.009,pan);
   tone(t+.004,f*3.007,.14,vol*.07,.007,pan)
  }
 }
 function schedule(){
  if(!playing||!on||document.hidden)return;
  const now=ctx.currentTime;
  if(nextTime<now-.07)nextTime=now+.025;
  while(nextTime<now+.38){score(step++,nextTime);nextTime+=tick}
 }
 function silence(){
  if(!ctx||!playing)return;
  playing=false;clearInterval(timer);
  const t=ctx.currentTime;
  master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.004);
  for(const group of [tones,voices]){
   for(const source of group)source.stop(t+.028);
   group.clear()
  }
  last.clear()
 }
 function start(){
  if(playing||!on||document.hidden)return;
  if(ctx.state!=='running'&&ctx.resume)Promise.resolve(ctx.resume()).catch(()=>{});
  const t=ctx.currentTime;
  playing=true;nextTime=t+.075;releaseTime=0;
  master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(.93,t,.003);
  music.gain.cancelScheduledValues(t);music.gain.setValueAtTime(0,t);music.gain.setTargetAtTime(1,t,.24);
  schedule();timer=window.setInterval(schedule,85)
 }
 function enable(value){
  if(!value){on=false;silence();return false}
  if(!ctx)try{if(!init())return false}catch(_){return false}
  on=true;start();return true
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else start()});
 window.addEventListener('pagehide',silence);
 window.addEventListener('pageshow',start);
 function dip(t,amount,duration){
  if(t+duration<=releaseTime)return;
  releaseTime=t+duration;
  const level=music.gain.value;
  music.gain.cancelScheduledValues(t);music.gain.setValueAtTime(level,t);
  music.gain.setTargetAtTime(amount,t,.026);
  music.gain.setTargetAtTime(1,releaseTime,.22)
 }
 function play(name,n=1,count=3){
  if(!on||!playing||document.hidden||!Object.prototype.hasOwnProperty.call(gap,name))return;
  const now=ctx.currentTime;
  const layer=Math.max(1,Math.min(10,n|0));
  const key=name==='pop'?'pop'+layer:name;
  if(last.has(key)&&now-last.get(key)<gap[name])return;
  if(voices.size>=18&&['tap','select','collect','land'].includes(name))return;
  if(voices.size>=42&&name!=='win'&&name!=='lose')return;
  last.set(key,now);
  const level=voices.size>19?.68:1;
  if(name==='win'||name==='lose')dip(now,.18,1.08);
  else if(['pop','stripe','rainbow','hammer','bomb','rocket','shuffle'].includes(name))dip(now,.49,.22);
  function note(t,from,to,duration,volume,attack=.004,type='sine'){
   const start=now+t,env=ctx.createGain(),fizz=type==='fizz';
   const source=fizz?ctx.createBufferSource():ctx.createOscillator();
   let freq;
   if(fizz){
    source.buffer=noise;
    const band=ctx.createBiquadFilter();band.type='bandpass';band.Q.value=1.12;
    freq=band.frequency;source.connect(band).connect(env)
   }else{source.type=type;freq=source.frequency;source.connect(env)}
   freq.setValueAtTime(from,start);
   freq.exponentialRampToValueAtTime(to,start+duration*(fizz?.72:.33));
   env.gain.setValueAtTime(0,start);
   env.gain.linearRampToValueAtTime(volume*level,start+attack);
   env.gain.exponentialRampToValueAtTime(.0001,start+duration);
   env.connect(mix);
   sourceNode(source,voices,start,start+duration,Math.random()*.15)
  }
  function drop(t,f,v,len=.168){
   note(t,.61*f,f,len,v,.006);
   note(t+.003,f*1.75,f*2.006,len*.58,v*.24);
  }
  function chime(t,i,v){
   const f=pitch(i);
   note(t,f,f,.34,v,.006);
   note(t+.001,f*2.011,f*2,.125,v*.2)
  }
  switch(name){
   case 'tap':drop(0,554,.084,.108);break;
   case 'select':
    drop(0,pitch(5+layer%3),.089,.115);
    note(0,284,170,.071,.057);
    break;
   case 'swap':
    note(0,430,184,.119,.112,.005);
    note(0,620,2810,.136,.088,.026,'fizz');
    drop(.059,622,.079,.088);break;
   case 'invalid':
    note(0,366,242,.119,.082,.009,'triangle');
    note(.081,296,174,.156,.098,.008);break;
   case 'pop':{
    const f=pitch(Math.min(8,layer-1));
    const j=Math.min(1,Math.max(0,count-3)/5);
    note(0,238,105,.12,.106+.035*j);
    note(0,2720,680,.067,.091,.002,'fizz');
    drop(0,f,.174,.2);drop(.036,f*1.5,.104,.152);
    drop(.078,f*2,.075+.02*j,.151);
    break;
   }
   case 'combo':{
    // The response to a clear climbs through the same scale as the music.
    // Every wave gets its own attack, including chain reactions off a power-up.
    const f=Math.min(10,layer+2);
    chime(.057,f,.086);chime(.124,f+2,.078);
    if(layer>=3)chime(.192,Math.min(13,f+3),.066);
    if(layer>=4)note(.056,pitch(f-4),pitch(f-4),.29,.074,.012,'triangle');
    break;
   }
   case 'land':
    note(0,238+Math.random()*30,151,.119,.082,.006);
    note(.027,290,374,.086,.04);
    break;
   case 'collect':
    chime(0,6+Math.min(2,layer-1),.046);break;
   case 'create':
    drop(.034,494,.099);chime(.092,7,.083);chime(.164,10,.061);break;
   case 'ice':
    note(0,5080,2140,.119,.086,.002,'fizz');
    [1479,1975,1175].forEach((f,i)=>note(.024*i,f,f*.994,.13,.04,.002));break;
   case 'stripe':
    note(0,420,3980,.32,.169,.04,'fizz');
    note(.01,306,1320,.237,.102,.015);
    drop(.085,740,.083,.138);drop(.134,988,.062,.114);break;
   case 'rocket':
    note(0,280,3110,.29,.148,.04,'fizz');
    note(0,220,1190,.264,.093,.035);break;
   case 'hammer':
    note(0,220,86,.199,.194,.003);
    note(.001,2820,820,.086,.112,.002,'fizz');drop(.03,443,.116);break;
   case 'bomb':
    note(0,234,62,.35,.249,.005);
    note(0,2140,195,.24,.247,.011,'fizz');
    drop(.052,370,.102);drop(.104,554,.071);break;
   case 'rainbow':
    note(0,540,4320,.457,.094,.155,'fizz');
    [2,3,5,7,8,10,12].forEach((i,j)=>chime(j*.048,i,.073));break;
   case 'shuffle':
    note(0,2460,440,.238,.125,.039,'fizz');
    [6,4,2,3,5].forEach((i,j)=>drop(j*.059,pitch(i),.088,.14));break;
   case 'win':
    [0,3,5,7,8,10].forEach((i,j)=>chime(j*.087,i,.118));
    [0,2,5].forEach(i=>note(.45,pitch(i),pitch(i)*1.001,.91,.085,.021));break;
   case 'lose':
    [5,3,1].forEach((i,j)=>chime(j*.132,i,.073));
    note(.39,294,220,.425,.105,.015);break
  }
 }
 return {enable,play}
})();

