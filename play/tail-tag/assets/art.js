const cv=document.querySelector('canvas'),g=cv.getContext('2d'),ink='#211918',cream='#fff5d9',gold='#ffd749'
const colors=['#ff782e','#9952e7','#b96943','#95d855','#46b8ed','#6bd99c']
function fill(c){g.fillStyle=c;g.fill()}
function oval(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,7);fill(c)}
function box(x,y,w,h,c,r=20){g.beginPath();g.roundRect(x,y,w,h,r);fill(c)}
function line(c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke()}
function shade(y,h,c,d){let a=g.createLinearGradient(0,y,0,y+h);a.addColorStop(0,c);a.addColorStop(1,d);return a}
function ball(x,y,w,h,c){
 let a=g.createRadialGradient(x-w*.32,y-h*.48,0,x,y,max(w,h)*1.13)
 a.addColorStop(0,'white');a.addColorStop(.001,c);a.addColorStop(.68,c);a.addColorStop(1,ink)
 oval(x,y,w,h,a);oval(x-w*.29,y-h*.59,w*.32,h*.14,'#ffffff32')
}
function label(s,x,y,n=24,c='white',shadow=0){
 g.font='1000 '+n+'px "Arial Black",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle'
 if(shadow){g.fillStyle=ink;g.fillText(s,x,y+shadow)}
 g.fillStyle=c;g.fillText(s,x,y)}
const map=new Image(),sheet=new Image()
map.src='assets/map.png';sheet.src='assets/sheet.png'
// Reference atlas silhouettes, in original pixel coordinates.
const sprites=[
[391,1216,'M354 1184L338 1158 359 1153 356 1121 397 1136 404 1116Q423 1114 433 1148L440 1165 447 1168Q446 1195 400 1198L411 1213 388 1218 379 1205 369 1219 346 1214 354 1200Z'],
[765,828,'M723 793L714 785 725 766 721 731 779 742 796 722 814 770 824 780Q810 810 770 809L783 825 759 830 746 816 732 830 710 820Z'],
[494,753,'M462 721L441 704 462 691Q454 640 491 667Q514 635 526 681L546 700Q538 728 511 730L522 744 505 756 486 739 475 754 455 744Z'],
[266,505,'M235 470Q200 463 226 438Q271 397 312 439Q328 462 300 469L301 483 291 494 296 502 275 506 267 498 252 508 235 501 239 492Z'],
[767,493,'M733 462L697 455 729 419 752 443 738 425 755 423 739 402 784 410 776 393 811 413 820 429 836 426 837 458 813 460 823 473 785 474 794 488 771 496 757 482 748 495 724 489Z'],
[545,1412,'M499 1389L477 1362 502 1353 486 1337 523 1337 503 1317 549 1325 537 1310 572 1323 571 1313 598 1357 611 1352 608 1385 570 1399 577 1410 553 1416 539 1402 530 1416 506 1410Z'],
[180,620,'M140 553L180 533 219 552Q218 608 180 623Q144 609 140 553'],
[663,616,'M620 577L651 542 704 525 676 568 704 570 627 618 644 580Z'],
[642,1205,'M610 1187Q592 1151 654 1126L678 1101Q704 1193 629 1193L625 1207 613 1207Z']
].map(([x,y,d])=>({x,y,path:new Path2D(d)}))
function sprite(i,x,y,z){
 let a=sprites[i];g.save();g.translate(x,y);g.scale(z,z);g.translate(-a.x,-a.y);g.clip(a.path);g.drawImage(sheet,0,0,941,1672);g.restore()}
function actor(i,x,y,z,beat=0,face=0,pin=false){
 oval(x,y,30*z,7*z,'#341b1166')
 g.save();g.translate(x,y-Math.abs(beat)*5);g.scale(C(face)<0?-1:1,pin?.84:1);g.rotate(beat*.11)
 sprite(i,0,0,z*.64);g.restore()}
function tail(a){
 let p=[{x:a.x,y:a.y-13},...a.tail.map(b=>({x:b.x,y:b.y-10}))]
 for(let [w,c,h] of [[17,'#45241245',12],[16,'#1a1011',0],[11,colors[a.i],0],[3,'#ffffff55',-3]]){
 g.beginPath();g.moveTo(p[0].x,p[0].y+h)
 for(let j=1;j<p.length;j++){
 let b=p[j],q=p[j+1]||b
 g.quadraticCurveTo(b.x,b.y+h,(b.x+q.x)/2,(b.y+q.y)/2+h)}
 line(c,w)}
 for(let j=1;j<p.length;j++){
 let b=p[j],q=p[j-1];g.save();g.translate((b.x+q.x)/2,(b.y+q.y)/2);g.rotate(Math.atan2(b.y-q.y,b.x-q.x));box(-4,-5,9,10,'#fff2bd99',1);g.restore()}
 let end=p.at(-1),pre=p.at(-2)
 g.save();g.translate(end.x,end.y);g.rotate(Math.atan2(end.y-pre.y,end.x-pre.x))
 g.beginPath();g.moveTo(-5,-6.5);g.quadraticCurveTo(11,-8,18,7);g.quadraticCurveTo(8,4,-5,6.5);line(ink,2.5);fill(colors[a.i]);g.restore()}
function ring(x,y,r,c,w){g.beginPath();g.arc(x,y,r,0,7);line(c,w)}
function arena(){
 paintWorld();g.save();g.scale(1.5,1.5);paintTerrain()
 for(let b of loot){
 g.save();g.shadowBlur=21;g.shadowColor=['#00caff','#ffbd00','#ff2580'][b.k]
 oval(b.x,b.y,25,7,'#fff5');line('white',2);sprite(6+b.k,b.x,b.y-4+3*S(t*.08),.6);g.restore()}
 for(let a of team)if(a!==me)tail(a)
 for(let a of [...team].sort((a,b)=>a.y-b.y)){
 if(a===me)continue
 drawUnit(a)}
 if(t<0)box(0,0,628,1115,'rgba(11,9,16,'+min(.47,-t/90)+')',0)
 let {x,y}=me,r=(t<0?63:44)+3*S(t*.13)
 g.save();g.translate(x,y-29);g.shadowColor='#ff9d00';g.shadowBlur=14
 if(t<0)box(-53,-340,106,360,shade(-340,360,'#ffef6200','#ffdb4377'),0)
 ring(0,0,r,gold,5);ring(0,0,r,'#fffac2',2);ring(0,0,r-7,gold,2)
 for(let j=0;j<4;j++){g.rotate(Math.PI/2+(j?0:.785));g.beginPath();g.moveTo(-9,-r-6);g.lineTo(9,-r-6);g.lineTo(0,-r+9);g.closePath();fill(gold);line('white',1)}
 g.restore();tail(me);drawUnit(me)
 let top=y-(me.pin?138:110)+3*S(t*.12)
 box(x-36,top-13,72,26,ink);label('YOU',x,top,20)
 label('▼',x,top+21,24,gold,3)
 effects();g.restore()}
function drawUnit(a){
 let {x,y}=a
 actor(a.i,x,y,a===me&&t<0?1.2:1,S(t*.32)*min(1,H(a.vx,a.vy)/3),a.face,a.pin)
 if(a.shield||a.safe)ring(x,y-29,37,a.shield?'#54e6ff':'white',3)
 if(a.pin){box(x-33,y-81,66,10,ink);box(x-32,y-80,64*a.pin.time/a.pin.duration,8,'#ff382d');label(a===me?'PULL / DASH':'!',x,y-96,18,'white',2)}
 else if(a.tail.length===1||a.fast||a.hold)label(a.fast?'»':a.hold?'HOLD':'SAFE',x,y-75,15,'white',2)}
function effects(){
 for(let f of fx){
 g.globalAlpha=min(1,f.life/12)
 if(f.burst){
 let r=9+(15-f.life)*1.8
 for(let j=0;j<6;j++){let u=j*Math.PI/3;g.beginPath();g.moveTo(f.x+r*C(u),f.y+r*S(u));g.lineTo(f.x+(r+7)*C(u),f.y+(r+7)*S(u));line('#fff2a1',3)}
 }else if(f.msg)label(f.msg,f.x,f.y-50+f.life,24,f.color,3)
 else{let b=f.owner.tail[f.index]||f,h=f.life/19;ball(b.x+(f.x-b.x)*h,b.y+(f.y-b.y)*h-38*S(h*3.14),10,10,colors[f.i])}
 g.globalAlpha=1}
}

