"use strict";
const $=id=>document.getElementById(id);

let demo=false;
const save={coins:0,bestDistance:0,sound:false};
// A sandboxed iframe can deny all storage. Keep sound opt-in on every visit.
try{
 const prior=JSON.parse(localStorage.getItem("skyhook-rush-v1")||"{}");
 for(const k of ["coins","bestDistance"])if(Number.isSafeInteger(prior[k])&&prior[k]>=0)save[k]=prior[k];
}catch{}
function persist(){try{localStorage.setItem("skyhook-rush-v1",JSON.stringify({coins:save.coins,bestDistance:save.bestDistance}))}catch{}}
let mode="menu",scene,held=false,finger=null,viewScale,ground,worldWidth,audioCtx,musicStep=0,nextMusicTime=0,lastHint="";
function audioOn(){if(!save.sound)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{})}catch{}}
function tone(f,d,type="sine",vol=.045,end=f,delay=0){if(!audioCtx||!save.sound)return;let at=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),a=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+d);a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(vol,at+.009);a.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(a);a.connect(audioCtx.destination);o.start(at);o.stop(at+d+.02);o.onended=()=>{o.disconnect();a.disconnect()};return o}
const musicVoices=new Set();
let drumNoise;
function stopMusic(){
 for(const voice of musicVoices){try{voice.stop()}catch{}}
 musicVoices.clear();nextMusicTime=0;musicStep=0;
}
function musicNote(f,d,type,volume,end,delay){
 const voice=tone(f,d,type,volume,end,delay);
 if(voice){musicVoices.add(voice);voice.addEventListener("ended",()=>musicVoices.delete(voice))}
}
function percussion(delay,snare){
 if(!drumNoise){
  drumNoise=audioCtx.createBuffer(1,audioCtx.sampleRate*.2,audioCtx.sampleRate);
  const data=drumNoise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 const source=audioCtx.createBufferSource(),gain=audioCtx.createGain(),filter=audioCtx.createBiquadFilter();
 source.buffer=drumNoise;filter.type="highpass";filter.frequency.value=snare?1500:7500;
 const at=audioCtx.currentTime+delay,duration=snare?.12:.035;
 gain.gain.setValueAtTime(snare?.045:.018,at);
 gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
 source.connect(filter);filter.connect(gain);gain.connect(audioCtx.destination);
 source.start(at);source.stop(at+duration);
 musicVoices.add(source);
 source.onended=()=>{musicVoices.delete(source);source.disconnect();filter.disconnect();gain.disconnect()};
}
function music(){
 if(!audioCtx||!save.sound||mode!=="play"||scene.ready)return;
 const now=audioCtx.currentTime;
 if(nextMusicTime<now-.1)nextMusicTime=now;
 const bpm=140+38*scene.difficulty,stepTime=60/bpm/4;
 while(nextMusicTime<now+.12){
  const step=musicStep%16,bar=Math.floor(musicStep/16),delay=Math.max(0,nextMusicTime-now);
  const root=[110,110,87.31,98][Math.floor(bar/2)%4];
  if(step%4===0)musicNote(140,.16,"sine",.13,38,delay);
  if(step===4||step===12)percussion(delay,true);
  if(step%2===0||scene.difficulty>.4)percussion(delay,false);
  if(step%2===0)musicNote(root*(step===10?2:1),.12,"sawtooth",.021,root,delay);
  const arp=[1,1.5,2,2.378,2,1.5,1.189,1.5];
  if(step%2===0||scene.difficulty>.6){
   const f=root*4*arp[step%8];
   musicNote(f,.085,"triangle",.034,f*.995,delay);
  }
  if(step===0)musicNote(root*2,.35,"triangle",.02,root*2,delay);
  musicStep++;nextMusicTime+=stepTime;
 }
}
function soundDisplay(){
 for(const button of document.querySelectorAll(".sound-toggle")){
  button.querySelector("use").setAttribute("href",save.sound?"#speaker":"#mute");
  button.setAttribute("aria-label",save.sound?"Mute sound":"Enable sound");
 }
}
function toggleSound(){
 save.sound=!save.sound;soundDisplay();
 if(save.sound){audioOn();tone(660,.15)}else stopMusic();
}
$("sound").onclick=toggleSound;$("hudSound").onclick=toggleSound;
function showRecord(){
 $("best").textContent=Math.floor(save.bestDistance||0)+" m";
 $("balance").textContent=save.coins;
}
function layout(){resizeArt();viewScale=Math.min(H/565,W/420);ground=(H/viewScale-565)*.47;worldWidth=W/viewScale}
function extendWorld(s){
 const ahead=s.p.x+Math.max(1500,worldWidth+600);
 while(s.nextX<ahead){
  const i=s.generated++,difficulty=s.nextX/(s.nextX+1800);
  const gap=i<2?220:250+48*difficulty+Math.sin(i*1.71)*15*difficulty;
  const x=s.nextX,y=167+Math.sin(i*1.67)*(12+40*difficulty);
  s.anchors.push({x,y,id:i});
  s.coins.push({x:x+46,y:y+166,taken:false,attracting:false});
  if(i===s.nextShieldAt){
   s.shields.push({x:x-48,y:y+187,taken:false});
   s.nextShieldAt+=4+Math.floor(Math.random()*5);
  }
  if(i>0&&(i%2===1||difficulty>.55)){
   s.platforms.push({x:x+90,y:480-67*difficulty+Math.sin(i*2)*14,w:70+36*difficulty});
  }
  if(i>3&&i%Math.max(2,5-Math.floor(difficulty*3))===0){
   s.saws.push({x:x+65,y:430-35*difficulty,phase:i});
  }
  if(i>=3&&i%3===0)s.birds.push({x:x+130,y:295+Math.sin(i*2.4)*48,phase:i});
  if(i>=5&&i%4===1)s.debris.push({x:x+150,y:-60,vy:0,warning:0,triggered:false,falling:false});
  s.nextX+=gap;
 }
 const cutoff=s.p.x-750;
 s.anchors=s.anchors.filter(a=>a.x>cutoff||a===s.anchor);
 s.coins=s.coins.filter(a=>a.x>cutoff);
 s.shields=s.shields.filter(a=>a.x>cutoff&&!a.taken);
 s.platforms=s.platforms.filter(a=>a.x+a.w>cutoff);
 s.saws=s.saws.filter(a=>a.x>cutoff);
 s.birds=s.birds.filter(a=>a.x>cutoff);
 s.debris=s.debris.filter(a=>a.x>cutoff&&a.y<650);
}
function newScene(){
 const s={p:{x:0,y:340,vx:0,vy:0},anchors:[],coins:[],platforms:[],saws:[],birds:[],debris:[],shields:[],shield:false,shieldGrace:0,shieldNotice:0,nextShieldAt:3+Math.floor(Math.random()*4),
  nextX:142,generated:0,difficulty:0,cam:0,time:0,hooks:0,earned:0,
  coinChain:0,coinWindow:0,coinPulse:0,coinPops:[],glints:[],tail:[],tailTick:0,anchor:null,last:-1,theta:0,omega:0,length:0,
  ready:true,grace:0,flash:0,activeTime:0,peak:0,combo:0,releaseAge:0};
 extendWorld(s);return s;
}
function start(){
 audioOn();stopMusic();scene=newScene();held=false;finger=null;mode="play";
 $("stage").classList.add("playing");$("menu").hidden=true;
 $("overlay").hidden=true;$("hud").hidden=false;
 lastHint="";$("hint").textContent="Hold anywhere to catch the first ring";
 tone(395,.12,"triangle",.05,610);
}
$("play").onclick=start;
function target(s){
 const p=s.p,reach=375-18*s.difficulty;
 return s.anchors.findIndex(a=>a.id>s.last&&a.x>p.x-38&&a.x<p.x+reach&&Math.hypot(a.x-p.x,a.y-p.y)<reach&&p.y>a.y+15);
}
function burst(x,y,c){for(let j=0;j<8;j++)scene.glints.push({x,y,dx:Math.cos(j*.785)*65,dy:Math.sin(j*.785)*65,life:.32,c})}
function collectCoin(coin){
 const s=scene;
 coin.taken=true;s.coinChain=s.coinWindow>0?s.coinChain+1:1;s.coinWindow=1.6;
 const multiplier=Math.min(3,1+Math.floor(s.coinChain/4));
 s.earned+=multiplier;s.coinPulse=.32;
 s.coinPops.push({x:coin.x,y:coin.y,life:.65,value:multiplier,chain:s.coinChain});
 if(s.coinPops.length>5)s.coinPops.shift();
 burst(coin.x,coin.y,gold);
 const notes=[784,880,988,1175,1319,1568,1760,1976];
 const pitch=notes[Math.min(s.coinChain-1,notes.length-1)];
 tone(pitch,.16,"sine",.085,pitch*1.015);
 tone(pitch*2,.07,"triangle",.025,pitch*2,.025);
 if(s.coinChain%4===0)tone(pitch*1.5,.22,"triangle",.05,pitch*1.5,.07);
}
function sweet(s){return s.theta>=.24&&s.theta<=.73}
function hook(){if(mode!=="play"||scene.anchor||scene.grace>0)return;let s=scene,p=s.p,index=target(s);if(index<0)return;let a=s.anchors[index],dx=p.x-a.x,dy=p.y-a.y;s.anchor=a;s.last=a.id;s.ready=false;s.theta=Math.atan2(dx,dy);s.length=Math.hypot(dx,dy);s.omega=Math.min(545,Math.max(s.hooks?195:230,(p.vx*Math.cos(s.theta)-p.vy*Math.sin(s.theta))*.96))/s.length;s.hooks++;s.combo=s.releaseAge<1.2?s.combo+1:1;s.peak=Math.max(s.peak,s.combo);s.activeTime=0;burst(a.x,a.y,gold);tone(240,.11,"triangle",.07,730);tone(880,.095,"sine",.032,950,.07)}
function release(){let s=scene;if(!s?.anchor)return;let p=s.p;const perfect=sweet(s);if(perfect){s.flash=.58;burst(p.x,p.y,cream);tone(1046,.12,"sine",.023,1397)}const boost=perfect?1.09:1;s.anchor=null;p.vx=Math.min(550,Math.max(p.vx*boost,245));p.vy=Math.max(-350,Math.min(p.vy*boost,-125));s.releaseAge=0;s.grace=.095;tone(620,.17,"sine",.035,175)}
function down(){if(mode!=="play"||held)return;audioOn();held=true;scene.waiting=false;hook()}
function up(){held=false;if(mode==="play")release()}
const stage=$("stage");
function preventNativeGesture(event){if(event.cancelable)event.preventDefault()}
for(const name of ["selectstart","contextmenu","dragstart"]){
 stage.addEventListener(name,preventNativeGesture,{capture:true});
}
function pressField(id){
 if(mode==="menu"&&window.playableDemo)start();
 if(finger!==null||mode!=="play")return false;
 finger=id;down();return true;
}
function releaseField(id){
 if(id!==finger)return;
 finger=null;up();
}
// Safari also needs a non-passive touch handler to suppress its long-press recognizer.
canvas.addEventListener("touchstart",event=>{
 preventNativeGesture(event);
 if(!window.PointerEvent&&event.changedTouches.length)pressField(event.changedTouches[0].identifier);
},{passive:false});
canvas.addEventListener("touchmove",preventNativeGesture,{passive:false});
if(window.PointerEvent){
 canvas.addEventListener("pointerdown",event=>{
  if(event.button!==0||!pressField(event.pointerId))return;
  preventNativeGesture(event);canvas.setPointerCapture(event.pointerId);
 });
 for(const name of ["pointerup","pointercancel","lostpointercapture"]){
  canvas.addEventListener(name,event=>releaseField(event.pointerId));
 }
}else{
 const endTouch=event=>{for(const touch of event.changedTouches)releaseField(touch.identifier)};
 canvas.addEventListener("touchend",endTouch);
 canvas.addEventListener("touchcancel",endTouch);
 canvas.addEventListener("mousedown",event=>{if(event.button===0)pressField("mouse")});
 window.addEventListener("mouseup",()=>releaseField("mouse"));
}
window.addEventListener("blur",()=>{if(finger!==null)releaseField(finger)});
window.addEventListener("keydown",e=>{if(e.code==="Space"&&mode==="play"){e.preventDefault();if(!e.repeat)down()}if(e.code==="Escape"&&mode==="play")pause();else if(e.code==="Escape"&&mode==="pause")resume()});window.addEventListener("keyup",e=>{if(e.code==="Space"&&mode==="play"){e.preventDefault();up()}});
function panel(label,title,desc,rows,primary,act,secondary,other){$("overlay").hidden=false;$("overlabel").textContent=label;$("overtitle").textContent=title;$("overdesc").textContent=desc;$("results").replaceChildren();for(let [k,v] of rows){let d=document.createElement("div"),b=document.createElement("b");d.className="stat";d.append(k);b.textContent=v;d.append(b);$("results").append(d)}$("primary").textContent=primary;$("primary").onclick=act;$("secondary").hidden=!secondary;$("secondary").textContent=secondary||"";$("secondary").onclick=other||null}
function pause(){if(mode!=="play")return;held=false;finger=null;mode="pause";stopMusic();panel("PIT STOP","PAUSED","Your run is waiting.",[],"RESUME",resume,"Restart run",start)}
function resume(){if(mode!=="pause")return;$("overlay").hidden=true;mode="play";scene.waiting=!scene.ready;audioOn()}
$("pause").onclick=pause;document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
function menu(){mode="menu";held=false;finger=null;scene=null;$("stage").classList.remove("playing");$("menu").hidden=false;$("hud").hidden=true;$("overlay").hidden=true;showRecord()}
$("home").onclick=menu;
function outcome(){
 if(demo){start();down();return}
 const s=scene,distance=Math.floor(s.p.x/10),record=distance>(save.bestDistance||0);
 mode="lost";held=false;finger=null;stopMusic();
 save.bestDistance=Math.max(save.bestDistance||0,distance);save.coins+=s.earned;persist();
 tone(195,.27,"triangle",.08,63);
 panel(record?"NEW DISTANCE RECORD":"RUN COMPLETE","ONE MORE RUN?",
  "Catch the next ring. Release on the upswing.",
  [["Distance",distance+" m"],["Best distance",save.bestDistance+" m"],["Best hook chain",s.peak+"×"],["Coins collected","+"+s.earned]],
  "TRY AGAIN",start,null);
}
function update(dt){const s=scene,p=s.p;if(s.ready||s.waiting)return;s.time+=dt;s.shieldGrace=Math.max(0,s.shieldGrace-dt);s.shieldNotice=Math.max(0,s.shieldNotice-dt);s.coinWindow=Math.max(0,s.coinWindow-dt);s.coinPulse=Math.max(0,s.coinPulse-dt);s.difficulty=p.x/(p.x+1800);extendWorld(s);s.flash=Math.max(0,s.flash-dt);s.grace=Math.max(0,s.grace-dt);s.releaseAge+=dt;
 for(const item of s.debris){
  if(!item.triggered&&item.x-p.x<360){
   item.triggered=true;item.warning=.65-.15*s.difficulty;
   item.vy=520+100*s.difficulty;
   const targetHeight=Math.max(180,Math.min(450,p.y+p.vy*.2));
   const fallTime=(-item.vy+Math.sqrt(item.vy*item.vy+1800*(targetHeight-item.y)))/900;
   const forwardSpeed=Math.max(240,Math.min(440,p.vx));
   // Lock the drop lane at warning time so changing the swing can evade it.
   item.x=p.x+forwardSpeed*(item.warning+fallTime);
   tone(880,.1,"square",.025,620);
  }
  if(item.warning>0){item.warning=Math.max(0,item.warning-dt);if(item.warning===0)item.falling=true}
  else if(item.falling){item.vy+=900*dt;item.y+=item.vy*dt}
 }
 if(held&&!s.anchor&&s.grace===0)hook();
 if(s.anchor){s.activeTime+=dt;const gravity=1180*(1+.5*s.difficulty);
 const drive=.56*(1+.5*s.difficulty);
 s.omega+=(-gravity/s.length*Math.sin(s.theta)+drive-.1*s.omega)*dt;s.omega=Math.min(s.omega,560/s.length);s.theta+=s.omega*dt;p.x=s.anchor.x+Math.sin(s.theta)*s.length;p.y=s.anchor.y+Math.cos(s.theta)*s.length;p.vx=Math.cos(s.theta)*s.length*s.omega;p.vy=-Math.sin(s.theta)*s.length*s.omega;if(s.theta>1.02||(s.theta>.35&&s.omega<.6)||s.activeTime>1.7){release();held=false}}
 else{p.vy+=(640+120*s.difficulty)*dt;p.vx=Math.max(220,p.vx-23*dt);p.x+=p.vx*dt;p.y+=p.vy*dt}
 s.cam+=(Math.max(0,p.x-worldWidth*.12)-s.cam)*(1-Math.exp(-8*dt));s.tailTick+=dt;if(s.tailTick>.026){s.tailTick=0;s.tail.push({x:p.x,y:p.y});if(s.tail.length>9)s.tail.shift()}
 for(const pickup of s.shields){
  if(!pickup.taken&&!s.shield&&Math.hypot(p.x-pickup.x,p.y-8-pickup.y)<42){
   pickup.taken=true;s.shield=true;burst(p.x,p.y-8,"#b6ffff");
   tone(523,.2,"triangle",.07,1046);tone(1319,.18,"sine",.04,1319,.1);
  }
 }
 for(const coin of s.coins){
  if(coin.taken)continue;
  const dx=p.x-coin.x,dy=p.y-8-coin.y,distance=Math.hypot(dx,dy);
  if(distance<82)coin.attracting=true;
  if(!coin.attracting)continue;
  if(distance<19){collectCoin(coin);continue}
  const travel=Math.min(distance,760*dt);
  coin.x+=dx/distance*travel;coin.y+=dy/distance*travel;
 }
 for(const pop of s.coinPops)pop.life-=dt;
 s.coinPops=s.coinPops.filter(pop=>pop.life>0);
 for(const q of s.glints){q.x+=q.dx*dt;q.y+=q.dy*dt;q.life-=dt}s.glints=s.glints.filter(q=>q.life>0);
 let hit=s.birds.some(b=>{const point=birdPosition(b,s.time);return Math.hypot(p.x-point.x,p.y-8-point.y)<25})||
 s.debris.some(d=>d.falling&&Math.abs(p.x-d.x)<25&&Math.abs(p.y-8-d.y)<26)||
 s.platforms.some(o=>p.x>o.x-5&&p.x<o.x+o.w+5&&p.y+12>o.y-14)||s.saws.some(o=>Math.hypot(p.x-o.x,p.y-(o.y+Math.sin(s.time*2+o.phase)*28))<30);
 if(p.y>550){outcome();return}
 if(hit&&s.shieldGrace===0){
  if(!s.shield){outcome();return}
  s.shield=false;s.shieldGrace=.95;s.shieldNotice=.95;
  burst(p.x,p.y-8,"#a6ffff");tone(980,.22,"triangle",.07,220);
 }
}

function birdPosition(b,t){
 return {x:b.x+Math.sin(t*1.7+b.phase)*55,y:b.y+Math.sin(t*2.4+b.phase)*32};
}
function drawBird(x,y,t){
 const flap=Math.sin(t*12)*16;
 g.save();g.translate(x,y);
 poly([[-16,3],[-25,-1],[-17,-3],[-9,-7],[7,-5],[15,0],[7,7],[-8,8]],"#f2ede0",ink,2);
 poly([[-7,0],[-23,-14-flap],[1,-4],[7,3]],"#385276",ink,2);
 poly([[12,-1],[23,3],[12,6]],"#ffb830",ink,1.5);
 circle(9,-1,1.7,ink);g.restore();
}
function drawShieldPickup(x,y,t){
 const bob=Math.sin(t*3+x)*3;
 g.save();g.translate(x,y+bob);
 circle(0,0,24,"rgba(112,245,255,.2)",null);
 circle(0,0,18,"#45d9e8",ink,2.3);
 poly([[0,-13],[11,-8],[9,4],[0,13],[-9,4],[-11,-8]],"#e2ffff",ink,1.7);
 line([[-4,0],[0,4],[6,-4]],"#169caf",2.5);g.restore();
}
function drawDebris(x,y){
 g.save();g.translate(x,y);
 line([[0,-44],[0,-23]],"#ffb14b",3);
 line([[-8,-34],[-8,-22]],"#fff4b1",2);
 poly([[-16,-15],[10,-18],[19,7],[7,20],[-17,12]],"#a6694d",ink,2.5);
 poly([[-12,-10],[8,-13],[2,3],[-13,6]],"#e4ab78",null);
 line([[2,4],[10,13]],"#633f43",2);g.restore();
}
function saw(x,y,t){g.save();g.translate(x,y);g.rotate(t*3);let pts=[];for(let i=0;i<20;i++){let r=i%2?17:24;pts.push([Math.cos(i*Math.PI/10)*r,Math.sin(i*Math.PI/10)*r])}poly(pts,coral,ink,2);circle(0,0,14,"#8caab9",ink,2);circle(0,0,5,"#395067",ink,2);g.restore()}
function drawGame(t){const s=scene,p=s.p;drawWorldBackground(p.x/10,s.cam*viewScale*.13);g.save();g.scale(viewScale,viewScale);let startPad=worldWidth*.22;g.translate(startPad-s.cam,ground);const left=s.cam-startPad,right=left+worldWidth;
 platform(-139,372,175,.56,false);
 for(let i=0;i<s.anchors.length;i++){let a=s.anchors[i];if(a.x<left-100||a.x>right+80)continue;beam(a.x-12,a.y-21,87,.65);ring(a.x,a.y,10,t,s.anchor?s.anchor===a:i===target(s))}
 for(let o of s.platforms){if(o.x>left-o.w&&o.x<right)platform(o.x,o.y,o.w,.67,true)}
 for(let o of s.saws){if(o.x>left-30&&o.x<right+30)saw(o.x,o.y+Math.sin(s.time*2+o.phase)*28,t)}
 for(const b of s.birds){
  const point=birdPosition(b,s.time);
  if(point.x>left-40&&point.x<right+40)drawBird(point.x,point.y,s.time+b.phase);
 }
 for(const d of s.debris){
  if(d.warning>0){
   const markerX=Math.max(left+26,Math.min(right-26,d.x));
   const markerY=Math.max(105,Math.min(280,p.y-95));
   g.save();g.globalAlpha=.78+.22*Math.sin(s.time*22);
   poly([[markerX,markerY-22],[markerX-21,markerY+16],[markerX+21,markerY+16]],"#ffb632",ink,2.5);
   g.font="900 26px system-ui";g.textAlign="center";g.fillStyle=ink;
   g.fillText("!",markerX,markerY+10);g.restore();
  }
  if(d.falling&&d.x>left-30&&d.x<right+30)drawDebris(d.x,d.y);
 }
 for(const pickup of s.shields){
  if(!pickup.taken&&pickup.x>left-30&&pickup.x<right+30)drawShieldPickup(pickup.x,pickup.y,t);
 }
 for(const c of s.coins){
  if(c.taken||c.x<left-20||c.x>right+20)continue;
  const y=c.y+(c.attracting?0:Math.sin(t*3+c.x)*2);
  circle(c.x,y,15,null,"rgba(255,243,155,.45)",3);
  g.save();g.translate(c.x,y);g.scale(.7+.3*Math.abs(Math.cos(t*3+c.x)),1);
  circle(0,0,10,"#ffcf24",ink,2);circle(-1,-1,7,null,"#fff29e",1.5);
  star(0,0,5,cream);g.restore();
 }
 for(const pop of s.coinPops){
  const age=.65-pop.life;
  g.save();g.globalAlpha=Math.min(1,pop.life*4);
  circle(pop.x,pop.y,11+age*43,null,gold,Math.max(.5,3-age*4));
  g.font="italic 900 17px system-ui";g.textAlign="center";g.strokeStyle=ink;g.lineWidth=3;
  g.fillStyle=cream;const text="+"+pop.value;
  g.strokeText(text,pop.x,pop.y-17-age*45);g.fillText(text,pop.x,pop.y-17-age*45);
  g.restore();
 }
 if(s.tail.length>1){
  const boost=Math.min(1,Math.hypot(p.vx,p.vy)/530);
  g.save();g.lineCap="round";
  for(let i=1;i<s.tail.length;i++){
   const a=s.tail[i-1],b=s.tail[i],k=i/s.tail.length;
   g.globalAlpha=k*.66;
   line([[a.x,a.y],[b.x,b.y]],s.flash>0?"#ffbe1b":"#37eaff",k*(10+boost*12));
   line([[a.x,a.y],[b.x,b.y]],"#fff",k*(3+boost*5))
  }
  g.restore()
 }
 let z=s.ready?-.08:s.anchor?-.18+Math.sin(s.theta)*.32:Math.max(-.6,Math.min(.5,p.vy*.0013));let size=.58;
 let hx=p.x+size*(29*Math.cos(z)+29*Math.sin(z)),hy=p.y+size*(29*Math.sin(z)-29*Math.cos(z));
 if(s.anchor){
  const a=s.anchor;
  const good=sweet(s);
  g.save();g.translate(a.x,a.y);
  const sweep=(start,end,width,color)=>{
   g.beginPath();g.arc(0,0,s.length,Math.PI/2-end,Math.PI/2-start);
   g.lineWidth=width;g.strokeStyle=color;g.lineCap="round";g.stroke()
  };
  if(s.theta<.73){
   sweep(.24,.73,8,"#09295790");
   sweep(.24,.73,good?5:3,good?"#fff361":"#83fff2");
   for(let angle of [.24,.73])circle(s.length*Math.sin(angle),s.length*Math.cos(angle),4,cream,ink,1.5)
  }
  g.restore();
  if(good)circle(p.x,p.y-5,33,null,"#fff990",2.5);

  line([[a.x,a.y],[hx,hy]],ink,3.6);
  line([[a.x,a.y],[hx,hy]],good?"#ffeb59":"#72faff",good?2:1);
  let f=(s.time*2.8)%1;star(hx+(a.x-hx)*f,hy+(a.y-hy)*f,4,"white")
 }
 if(s.ready){let a=s.anchors[0];g.setLineDash([5,8]);line([[hx,hy],[a.x,a.y]],"rgba(28,71,90,.45)",2);g.setLineDash([])}
 if(s.shield||s.shieldGrace>0){
  const radius=s.shield?34:34+(.95-s.shieldGrace)*24;
  g.save();g.globalAlpha=s.shield?.85:s.shieldGrace;
  circle(p.x,p.y-8,radius,"rgba(79,230,248,.13)","#b9ffff",2.5);
  circle(p.x,p.y-8,radius+4,null,"rgba(66,208,241,.55)",1.5);g.restore();
 }
 runner(p.x,p.y,size,s.ready?t:s.time,z,!s.anchor);if(s.flash>0){g.save();g.globalAlpha=Math.min(1,s.flash*4);g.fillStyle=cream;g.strokeStyle=ink;g.lineWidth=3;g.font="italic 900 13px system-ui";g.textAlign="center";let fy=p.y-41-(.58-s.flash)*12;g.strokeText("NICE RELEASE!",p.x,fy);g.fillText("NICE RELEASE!",p.x,fy);g.restore()}for(let q of s.glints){star(q.x,q.y,Math.max(0,q.life)*13,q.c)}g.restore();
 const shieldText=s.shield?"SHIELD READY":s.shieldNotice>0?"SHIELD SAVED YOU!":"";
 if($("shieldStatus").textContent!==shieldText)$("shieldStatus").textContent=shieldText;
 const coinCount=$("runCoins");
 if(coinCount.textContent!==String(s.earned))coinCount.textContent=s.earned;
 $("coinMeter").style.transform="scale("+(1+Math.sin(s.coinPulse/.32*Math.PI)*.13)+")";
 const chainText=s.coinWindow>0&&s.coinChain>1?s.coinChain+" COIN STREAK · ×"+Math.min(3,1+Math.floor(s.coinChain/4)):"";
 if($("coinChain").textContent!==chainText)$("coinChain").textContent=chainText;
 const distance=Math.floor(p.x/10);
 const intensity=s.difficulty<.18?"WARM UP":s.difficulty<.45?"PICKING UP":s.difficulty<.75?"HIGH VOLTAGE":"OVERDRIVE";
 $("timer").textContent=distance+" m";
 $("hudlevel").textContent=worldNames[Math.floor(distance/200)%4];
 $("hudname").textContent=intensity;
 $("progress").style.width=(10+s.difficulty*90)+"%";

 let hint=demo?"Hold to hook · Release to fly":s.waiting?"Hold to continue":s.ready?"Hold anywhere to catch the first ring":s.hooks<3?(s.anchor?(sweet(s)?"Release now!":s.theta>.73?"Release to fly":"Release on the glowing arc"):held?"Reaching for the next ring…":"Hold again for the next ring"):distance>=200&&distance%200<22?"ENTERING "+worldNames[Math.floor(distance/200)%4]:"";if(hint!==lastHint){$("hint").textContent=hint;lastHint=hint}}
let last=0,acc=0,previewTime=0;
function advanceRun(dt){
 acc+=Math.max(0,Math.min(.05,dt));
 while(acc>=1/120&&mode==="play"){
  // Time real presses and releases on the same fixed physics steps as a player.
  if(demo){
   if(scene.anchor&&scene.theta>=.63)up();
   else if(!scene.anchor&&!held&&scene.releaseAge>=.30)down();
  }
  update(1/120);acc-=1/120;
 }
}
function frame(ms){
 if(mode==="menu"){acc=0;drawMenu(ms/1000)}
 else{
  if(mode!=="play")acc=0;
  else if(!demo)advanceRun((ms-last)/1000);
  music();drawGame(mode==="play"?ms/1000:scene.time);
 }
 last=ms;requestAnimationFrame(frame);
}
if(window.playableDemo)atlas.decode().catch(()=>{}).then(()=>window.playableDemo({
 start(){
  if(mode!=="menu")return;
  demo=true;previewTime=0;acc=0;start();down();
 },
 step(seconds){
  if(demo&&mode==="play")advanceRun(seconds-previewTime);
  previewTime=seconds;
 },
 takeover(){
  // Preserve the rope and momentum. The trusted pointerdown now owns the hold.
  demo=false;held=false;finger=null;last=performance.now();
 }
}));
let resizeFrame;function scheduleLayout(){cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(layout)}
window.addEventListener("resize",scheduleLayout);if(window.ResizeObserver)new ResizeObserver(scheduleLayout).observe(stage);layout();showRecord();soundDisplay();requestAnimationFrame(frame);
