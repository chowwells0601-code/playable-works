let waiting=true,demo=false,decoded=false
let audio,music=false,sound=false,actions=[],step=0
function finishGuide(){guide=3}
function tone(h,d=.13,end=h,bgm=false){
 if(demo||!audio||!(bgm?music:sound))return
 let o=audio.createOscillator(),v=audio.createGain(),s=audio.currentTime
 o.type='triangle';o.frequency.value=h;o.frequency.exponentialRampToValueAtTime(end,s+d)
 v.gain.value=bgm?.047:.14;v.gain.exponentialRampToValueAtTime(.0001,s+d)
 o.connect(v).connect(audio.destination);o.start();o.stop(s+d)}
function unlock(){if(!audio&&window.AudioContext)audio=new AudioContext();audio?.resume()}
setInterval(()=>{
 if(mode!=='play'||!music)return
 let h=[523,659,784,0,880,784,659,392,440,523,659,784,587,0,494,392][step++%16]
 if(h)tone(h,.29,h,true)
 if(step%4===1)tone(h/4,.5,h/4,true)},186)
function clearInput(){keys={};stick=button=null;axis=[0,0]}
function pause(){
 if(mode==='play'){mode='pause';team.forEach(a=>release(a));clearInput()}
 else if(mode==='pause')mode='play'}
function control(){
 let x=axis[0]+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),y=axis[1]+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0),d=max(1,H(x,y))
 me.dx=x/d;me.dy=y/d
 if(!guide&&H(x,y)>.15)guide++}
function boost(){if(mode==='play'&&t>=0){control();dash(me)}}
onkeydown=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return
 takeOver();keys[e.code]=1;if(e.repeat)return
 if(e.code==='Escape')pause()
 if(e.code==='Space')boost()
 if(e.code==='Enter'&&mode==='end')advance()}
onkeyup=e=>delete keys[e.code]
onblur=()=>{if(!waiting&&!demo&&mode==='play')pause();clearInput()}
document.onvisibilitychange=()=>{if(document.hidden)onblur()}
let anchor=[0,0]
oncontextmenu=()=>false
function point(e){
 let b=cv.getBoundingClientRect(),s=min(b.width/941,b.height/1672)
 return [(e.clientX-b.left-b.width/2)/s+470.5,(e.clientY-b.top-b.height/2)/s+836]}
cv.onpointermove=e=>{
 if(e.pointerId!==stick)return
 let [x,y]=point(e);x-=anchor[0];y-=anchor[1];let d=max(76,H(x,y));axis=[x/d,y/d];anchor[0]+=x-axis[0]*76;anchor[1]+=y-axis[1]*76}
cv.onpointerdown=e=>{
 takeOver();cv.setPointerCapture(e.pointerId)
 let [x,y]=point(e)
 for(let a of actions)if(Math.abs(x-a.x)<a.w/2&&Math.abs(y-a.y)<a.h/2){tone(470);a.fn();return}
 if(mode!=='play')return
 if(H(x-124,y-1540)<115){if(button===null){button=e.pointerId;boost()}return}
 if(stick===null){stick=e.pointerId;anchor=[x,y]}}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
 if(e.pointerId===stick){stick=null;axis=[0,0]}
 if(e.pointerId===button)button=null}
function btn(s,x,y,w,fn,bright=false,h=66){
 actions.push({x,y,w,h,fn})
 box(x-w/2,y-h/2+7,w,h,bright?'#cb6726':'#100d10',h/2)
 box(x-w/2,y-h/2,w,h,bright?shade(y-h/2,h,'#ffed78','#ffb51e'):shade(y-h/2,h,'#525963','#161c25'),h/2)
 label(s,x,y,bright?35:24,bright?ink:'white')}
function hud(){
 g.save();g.beginPath();g.roundRect(16,17,89,74,27);g.roundRect(113,17,813,72,37);g.roundRect(387,5,236,153,36);g.clip();g.drawImage(sheet,0,0,941,1672);g.restore()
 actions.push({x:60,y:53,w:110,h:106,fn:pause})
 let sec=Math.ceil((ROUND_TICKS-max(0,t))/60)
 for(let [x,y,w,h,s,n,c] of [[323,51,84,45,me.score,36,gold],[505,50,169,56,'00:'+String(sec).padStart(2,'0'),49,sec<=10?'#ff6040':'white'],[856,51,78,45,(ranks().indexOf(me)+1)+'/6',36,gold],[560,124,68,37,'×'+me.tail.length,29,gold]]){
 box(x-w/2,y-h/2,w,h,shade(y-h/2,h,'#26282a','#10141a'),7);label(s,x,y+1,n,c,3)}
 g.save();g.beginPath();g.arc(124,1540,97,0,7);g.clip();g.drawImage(sheet,0,0,941,1672)
 if(me.cd){box(20,1435,210,210,'#121324af',0);label((me.cd/60).toFixed(1),124,1530,52);g.beginPath();g.arc(124,1540,89,-1.57,4.71-me.cd/(perk(me,0)?126:180)*6.28);line(gold,11)}
 g.restore()}
function draw(){
 actions=[]
 arena();hud();if(demo){box(160,175,620,100,"#10111add",24);label("DEMO - TAP TO PLAY",470,225,35,gold)}else briefing()
 if(mode==='play')return
 box(0,0,941,1672,'#10111a99',0);actions=[]
 g.save();g.translate(470,836);g.scale(1.29,1.29);g.translate(-640,-360)
 box(325,49,630,626,ink,50)

 if(mode==='pick')pickScreen();else if(mode==='pause'){
 label('PAUSED',640,144,56,cream)
 btn('RESUME',640,254,400,pause,true)
 btn('RESTART',640,356,400,start)
 btn('Sound   '+(sound?'ON':'OFF'),640,462,400,()=>{sound=!sound;if(sound)unlock()})
 btn('Music   '+(music?'ON':'OFF'),640,564,400,()=>{music=!music;if(music)unlock()})
 }else{
 label(stage===2?'RUN COMPLETE':'STAGE CLEAR',640,112,44,gold)
 ranks().forEach((a,i)=>{
 let y=184+i*49
 box(391,y-22,498,44,a===me?'#397492':'#204367')
 label('#'+(i+1),442,y);actor(a.i,516,y+18,.56)
 label(a===me?'YOU':a.name,627,y,23,a===me?gold:'white');label(a.score,808,y)})
 label('Captures     '+me.hits+'      Longest tail     '+me.best,640,492)
 label('Best combo     x'+me.record,640,532)
 btn(stage===2?'NEW RUN':'NEXT STAGE',640,606,398,advance,true)}g.restore();for(let a of actions){a.x=470+(a.x-640)*1.29;a.y=836+(a.y-360)*1.29;a.w*=1.29;a.h*=1.29}}
let lastTime=0,acc=0
function frame(now){
 acc+=clamp(now-lastTime,0,100);lastTime=now
 while(acc>=1000/60){tick(demo);acc-=1000/60}
 draw()
 if(!demo)requestAnimationFrame(frame)
}
function begin(auto){
 waiting=false;demo=auto;t=-1;tick(auto)
}
function takeOver(){
 if(!waiting&&!demo)return
 // The first gesture belongs to the player. Keep the live round and score.
 if(waiting)begin(false)
 demo=false;clearInput();me.dx=me.dy=0
 lastTime=performance.now()
 if(decoded)requestAnimationFrame(frame)
}
start();guide=3
Promise.all([map,sheet,worlds,boosts,boots,swift].map(img=>img.decode())).then(()=>{
 decoded=true;draw()
 if(!waiting){lastTime=performance.now();requestAnimationFrame(frame);return}
 window.playableDemo?.({
  start(){if(waiting)begin(true)},
  step(seconds){if(demo)frame(seconds*1000)},
  takeover:takeOver
 })
})
