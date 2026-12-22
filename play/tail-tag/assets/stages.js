const worlds=new Image()
worlds.src='assets/worlds.webp'
const titles=['Forest Town','Candy Factory','Lava Ruins']
const perks=[['Quick Dash','30% less wait'],['Longer Tail','Start with +2 segments'],['Move Faster','+12% speed'],['Quick Stomp','Catch in 0.3s'],['More Points','+20% score'],['Auto Escape','First stomp each round']]
let stage=0,owned=[],offers=[],warnings=[],radius,free
const gates=[{x:108,y:442},{x:513,y:757}],jam=[{x:153,y:553},{x:476,y:670}]
const belt=b=>b.x>105&&b.x<525?Math.abs(b.y-414)<30?1:Math.abs(b.y-748)<30?-1:0:0
const sticky=b=>jam.some(j=>D(j,b)<53)
const perk=(a,n)=>a===me&&owned.includes(n)

function setup(){
 radius=500;warnings=[];free=owned.includes(5)
 posts=stage===0?forest.slice():stage===1?[{x:313,y:605,r:25,kind:'hub'},...[1,-1].map(sign=>({x:313+sign*81,y:605,r:23,sign})),...[206,418].flatMap(x=>[0,1,2].map(i=>({x,y:(x===206?648:475)+i*29,r:17,kind:'cookie'})))]:[]
}
function advance(){

 if(stage===2){stage=0;owned=[];return start()}
 let pool=perks.map((_,i)=>i).filter(i=>!owned.includes(i))
 offers=Array.from({length:3},()=>pool.splice(Math.floor(R()*pool.length),1)[0])
 mode='pick';actions=[]
}
function choose(i){if(mode!=='pick')return;owned.push(i);stage++;start()}
function hazard(){
 if(stage===1){
 for(let b of posts)if(b.sign){b.x=313+81*b.sign*C(t*.023);b.y=605+81*b.sign*S(t*.023)}
 return}
 if(stage!==2)return
 radius=500-333*clamp((t-(ROUND_TICKS-900))/900,0,1)
 if(t%210===60){
 for(let i=0;i<3;i++){
 let a=team[Math.floor(R()*6)],b={x:a.x+R()*110-55,y:a.y+R()*110-55,fire:t+120,rock:i===2}
 bound(b,36)
 if(gates.every(q=>D(q,b)>72)&&warnings.every(q=>D(q,b)>90))warnings.push(b)}
 tone(155)}
 posts=posts.filter(b=>b.until>t)
 for(let b of warnings)if(b.fire===t){
 if(b.rock){posts.push({...b,r:32,until:t+335});tone(96)}
 else for(let a of team)if(D(a,b)<72){
 release(a);if(a.hold)release(a.hold)
 if(a.tail.length>1)a.tail.pop()
 let u=Math.atan2(a.y-b.y,a.x-b.x);a.vx=20*C(u);a.vy=20*S(u);a.boost=0;pop(a,'LAVA','#ff9464')}}
 warnings=warnings.filter(b=>b.fire+24>t)
}
function terrain(a){
 if(stage===1){
 if(a.boost)posts=posts.filter(b=>{
 if(b.kind==='cookie'&&D(a,b)<43){pop(a,'CRUNCH!',gold);return false}return true})
 if(sticky(a))a.slow=32
 }else if(stage===2&&t>(a.warp||0)){
 for(let [i,b] of gates.entries())if(D(a,b)<29){
 release(a);if(a.hold)release(a.hold)
 let q=gates[1-i];a.x=q.x;a.y=q.y;a.warp=t+100
 bound(a,21);a.prev={x:a.x,y:a.y}
 for(let [j,p] of a.tail.entries()){
 p.x=a.x+(i?1:-1)*(j+1)*28;p.y=a.y;bound(p,10);p.ox=p.x;p.oy=p.y}
 a.safe=24;pop(a,'WARP');break}}
}
function tactics(a,b,h){
 if(stage===1)return belt(b)*C(h)*.55-(sticky(b)?.8:0)
 if(stage!==2)return 0
 return warnings.some(w=>w.fire>=t&&D(w,b)<90)?-2:0
}
function paintWorld(){
 if(!stage)return g.drawImage(map,0,0,941,1672)
 let w=worlds.width/2
 g.drawImage(worlds,(stage-1)*w,0,w,worlds.height,0,0,941,1672)
}
function paintTerrain(){
 if(stage===1){
 for(let [y,s] of [[414,1],[748,-1]]){
 box(100,y-34,430,68,'#622f39',15);box(105,y-30,420,60,'#544256',12)
 for(let j=0;j<8;j++)label(s===1?'»':'«',125+(j*49+s*max(0,t)*1.2%392+392)%392,y,36,'#ffdf84',2)}
 for(let b of jam){
 oval(b.x,b.y,54,47,'#af2254');oval(b.x,b.y-4,50,44,'#ed3973');oval(b.x-12,b.y-28,16,6,'#ffacc3')
 for(let j=0;j<6;j++)oval(b.x+27*C(j),b.y+22*S(j),2,4,'#ffd4ae')}
 for(let b of posts){
 if(b.kind==='cookie'){
 box(b.x-17,b.y-17,34,35,'#7f3a27',7);box(b.x-15,b.y-16,30,29,'#ffbc58',6)
 for(let n of [-7,7])for(let k of [-7,7])oval(b.x+n,b.y+k,2,2,'#a65529')
 }else{
 if(b.sign){g.beginPath();g.moveTo(313,605);g.lineTo(b.x,b.y);line('#773444',10);line(cream,6)}
 oval(b.x,b.y,25,25,'#fb4580');line('#80344b',3)
 g.beginPath();for(let u=0;u<13;u+=.2)g.lineTo(b.x+u*1.65*C(u+t*.04),b.y+u*1.65*S(u+t*.04));line(cream,5)}}
 }else if(stage===2){
 for(let b of gates){
 oval(b.x,b.y,35,35,'#151349');ring(b.x,b.y,33,'#47eaff',5)
 for(let i=0;i<3;i++){let u=i*2.094+t*.06;oval(b.x+27*C(u),b.y+27*S(u),6,6,'#fff')}}
 for(let b of warnings){
 let n=b.fire-t
 oval(b.x,b.y,b.rock?34:72,b.rock?34:72,n>0?'#ff28285a':'#ff9b17da')
 ring(b.x,b.y,b.rock?34:72,n>0?'#ff5757':'#fff378',4)
 label(n>0?(b.rock?'ROCK':(n/60).toFixed(1)):'!',b.x,b.y,20,'white',2)}
 for(let b of posts)ball(b.x,b.y,34,34,'#877792')
 if(t>=(ROUND_TICKS-900)){
 g.beginPath();g.rect(0,0,628,1116);g.arc(313,603,radius,0,-Math.PI*2,true);g.fillStyle='#fc390586';g.fill('evenodd')
 ring(313,603,radius,'#ffcf46',6)}
 }}
function briefing(){
 let intro=t<0;if(!intro)leaderboard();else{
 box(237,1541,653,79,'#15111ce6',34)
 label((stage+1)+'/3   '+titles[stage],563,1581,32,gold)
 }if(!intro){
 if(stage===2&&t>=(ROUND_TICKS-900))label('SHRINKING ARENA',470,203,34,gold,4)
 else if(t<300)label(['Step on tails to score','Ride the arrows • Avoid jam','Blue gates teleport you'][stage],470,201,32,cream,4)
 return}
 if(waiting)label('TAP TO PLAY',470,655,72,cream,6)
 else label(Math.ceil(-t/60),470,655,130,cream,8)
 box(92,739,757,171,'#171317ee',45)
 label(['Drag anywhere to move','Ride belts • Avoid sticky jam','Dodge red circles • Use portals'][stage],470,793,39)
 label(['Step on tails to score','Dash through cookie walls','Arena shrinks in the last 15s'][stage],470,859,34,gold)
 if(!stage){label('←             →',470,963,55,gold,3);oval(470+101*S(t*.065),963,22,22,'#ffffff66');line('white',5)}
 label('Tap DASH to sprint or escape',555,1487,34,cream,4)
}
const boosts=new Image()
boosts.src='assets/boosts.png'
function leaderboard(){
 const order=ranks()
 box(231,1454,693,204,'#100e19ef',35)
 box(235,1458,685,196,'#242333',31);line('#9f8d71',3)
 label((stage+1)+'/3   '+titles[stage],474,1486,27,cream)
 label('YOU  #'+(order.indexOf(me)+1),827,1486,28,gold)
 order.forEach((a,i)=>{
 let x=298+i*112,self=a===me
 box(x-52,1512,104,131,self?shade(1512,131,'#fff399','#ff9e24'):'#141520',20)
 if(self)line('#fff4ac',3)
 oval(x+4,1562,35,35,colors[a.i]+'55')
 sprite(a.i,x+5,1592,.65)
 oval(x-29,1535,19,19,['#ffc736','#d5e3ee','#eda16d'][i]||'#46465f')
 label(i+1,x-29,1536,24,i<3?ink:'white')
 label(a.score,x,1620,29,self?ink:'white')
 })
}
const boots=new Image(),swift=new Image()
boots.src='assets/boots.png';swift.src='assets/swift.png'
const tiles=[[boosts,106,669,729,163],[boosts,106,859,729,171],[boots,52,52,1343,299],[boots,52,388,1343,305],[boosts,106,1058,729,168],[boots,52,729,1343,305]]
function pickScreen(){
 box(325,49,630,626,'#221a17',50)
 label('STAGE CLEAR',640,117,46,'#ffda52',3)
 label('Pick a boost for '+titles[stage+1],640,179,25)
 offers.forEach((i,j)=>{
 const y=293+j*152
 actions.push({x:640,y,w:564,h:128,fn:()=>choose(i)})
 g.save();box(358,y-62,564,129,'#d5750d',38);g.clip()
 if(i===0){
 // Use the standalone tail on the left, preserving the label on the right.
 g.drawImage(swift,0,16,213,129,358,y-62,219,133)
 g.drawImage(boosts,386,669,449,163,575,y-62,347,129)
 }else g.drawImage(...tiles[i],358,y-62,564,129)
 if(i===3){
 // Replace the old baked-in timing using a clean slice of the card.
 g.drawImage(boots,1250,537,50,85,606,y+1,248,38)
 g.font='1000 27px Arial';g.fillStyle='#321301';g.textAlign='left';g.textBaseline='middle'
 g.fillText(perks[i][1],614,y+20)
 }
 g.restore()
 })
}


