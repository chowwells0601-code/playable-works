"use strict";
const canvas=document.getElementById("sky"),g=canvas.getContext("2d",{alpha:false});
const ink="#122942",cream="#fff9dd",gold="#ffcf32",coral="#ff5a48";
let W=1,H=1,back=document.createElement("canvas"),DP=1,portrait=true;
function line(points,c,w=2){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineJoin="round";g.lineCap="round";g.stroke()}
function poly(points,c,s=ink,w=3){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.lineJoin="round";g.stroke()}}
function circle(x,y,r,c,s=null,w=2){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function curve(c,w,fn,fill){g.beginPath();fn();if(fill){g.fillStyle=fill;g.fill()}if(c){g.strokeStyle=c;g.lineWidth=w;g.lineCap="round";g.lineJoin="round";g.stroke()}}
function star(x,y,r,c){poly([[x,y-r],[x+r*.26,y-r*.25],[x+r*.85,y],[x+r*.23,y+r*.26],[x,y+r],[x-r*.22,y+r*.25],[x-r*.85,y],[x-r*.24,y-r*.22]],c,null)}
function seeded(n){let k=Math.sin(n*343.23+718)*43253.17;return k-Math.floor(k)}
function cloud(x,y,s){g.save();g.translate(x,y);g.scale(s,s);curve(null,0,()=>{g.moveTo(-150,20);g.quadraticCurveTo(-145,4,-114,7);g.quadraticCurveTo(-111,-17,-83,-13);g.bezierCurveTo(-65,-74,-17,-70,-4,-36);g.bezierCurveTo(15,-53,49,-48,57,-24);g.quadraticCurveTo(91,-27,102,0);g.quadraticCurveTo(137,-1,149,15);g.lineTo(175,20);g.closePath()},"#f6ffeb");poly([[-145,20],[175,20],[146,14],[73,11],[57,6],[22,9],[4,13],[-112,15]],"#b3e8ed",null);g.restore()}
function skyline(y,h,unit,offset,base,win,seed){
 let start=Math.floor(offset/unit)-2;
 for(let j=start;j<start+Math.ceil(W/unit)+5;j++){let x=j*unit-offset, tall=h*(.2+.85*seeded(j+seed)),wide=unit*(.75+.34*seeded(j+seed+11)),top=y-tall;box(x,top,wide,tall+H,base);if(j%3===0)box(x+wide*.2,top-unit*.2,wide*.58,unit*.24,base);if(j%5===0){box(x+wide*.54,top-unit*.6,unit*.045,unit*.6,base);box(x+wide*.34,top-unit*.13,wide*.36,unit*.15,base)}
 for(let a=1;a<5;a++)for(let b=0;b<Math.min(14,tall/(unit*.22));b++){if(seeded(j*7+a*3+b+seed)>.35)box(x+a*wide*.18,top+unit*.15+b*unit*.23,wide*.07,unit*.11,win)}
 }}
function resizeArt(){const bounds=canvas.getBoundingClientRect();
W=414;H=Math.round(W*bounds.height/Math.max(1,bounds.width));portrait=true;
DP=Math.max(1,Math.min(2,(window.devicePixelRatio||1)*bounds.width/W));
canvas.width=Math.round(W*DP);canvas.height=Math.round(H*DP);g.setTransform(DP,0,0,DP,0,0);worldBacks.length=0;let sky=g.createLinearGradient(0,0,W*.2,H);sky.addColorStop(0,"#3eb1ea");sky.addColorStop(.5,"#81def4");sky.addColorStop(.78,"#d4f1e6");sky.addColorStop(1,"#8ed4eb");g.fillStyle=sky;g.fillRect(0,0,W,H);
 // Printed halftone on the sky, strongest at the upper corners.
 for(let y=1;y<H*.43;y+=8){for(let x=0;x<W;x+=8){let v=(1-y/(H*.43))*(.22+.78*Math.abs(2*x/W-1));circle(x+((y-1)%16?4:0),y,1.8*v,"rgba(26,101,159,.23)")}}
 let k=Math.max(.53,Math.min(W/940,H/620));g.globalAlpha=.88;cloud(W*.04,H*.36,k*.9);cloud(W*.42,H*.18,k*.65);cloud(W*.87,H*.27,k*1.05);cloud(W*.53,H*.55,k*.64);g.globalAlpha=1;skyline(H*.83,H*.23,Math.max(28,W*.042),0,"#94d8e3","#ace4e8",9);skyline(H*.94,H*.25,Math.max(35,W*.06),0,"#78bdd4","#96d2df",67);
 back.width=canvas.width;back.height=canvas.height;back.getContext("2d").drawImage(canvas,0,0)}
function skylineNear(offset){skyline(H*1.14,H*.37,Math.max(38,W*.047),offset,"#5499b7","#73b5c9",30)}
function crane(x,y,s){g.save();g.translate(x,y);g.scale(s,s);const c="#79bace";line([[-10,180],[-10,0],[0,-17],[8,0],[8,180]],c,4);line([[-91,0],[65,0],[27,-10],[-65,-10],[-91,0]],c,4);for(let i=-68;i<46;i+=18)line([[i,0],[i+9,-9],[i+18,0]],c,2);for(let i=0;i<175;i+=18)line([[-9,i],[7,i+9],[-9,i+18]],c,2);line([[-65,1],[-65,52]],c,1.5);circle(-65,55,3,null,c);g.restore()}
function ring(x,y,r,t,active=true){if(active){lockHalo(x,y,r,t);circle(x,y,r*1.66,null,"rgba(255,252,183,.72)",r*.13);for(let i=0;i<6;i++){let a=i*Math.PI/3+.08*Math.sin(t*2);line([[x+Math.cos(a)*r*1.8,y+Math.sin(a)*r*1.8],[x+Math.cos(a)*r*2.13,y+Math.sin(a)*r*2.13]],"#fffbc4",r*.14)}}circle(x,y,r,null,ink,r*.65);circle(x,y,r,null,"#efa11c",r*.38);g.beginPath();g.arc(x,y-r*.05,r,3.55,6.15);g.strokeStyle="#fff18a";g.lineWidth=r*.22;g.stroke()}
function platform(x,y,w,s,spikes=true){g.save();g.translate(x,y);g.scale(s,s);w/=s;
 poly([[11,28],[w-10,28],[w-25,53],[30,53]],"#324c67",ink,4);
 for(let px=30;px<w-6;px+=92){poly([[px,50],[px+18,50],[px+14,355],[px-1,355]],"#3e627b",ink,3);line([[px+11,103],[Math.min(w-16,px+89),54]],ink,8);line([[px+11,103],[Math.min(w-16,px+89),54]],"#7494a3",3)}
 poly([[0,0],[w,0],[w-3,25],[3,25]],"#f8ad39",ink,4);line([[4,4],[w-4,4]],"#ffe38b",4);
 for(let px=9;px+12<w;px+=24){poly([[px,22],[px+8,11],[px+17,11],[px+9,22]],"#3c5361",null)}for(let px=10;px<w;px+=80)circle(px,35,3,"#bdd4d2",ink,1.5);
 if(spikes)for(let px=8;px+20<w;px+=29){poly([[px,-2],[px+12,-25],[px+22,-2]],"#ff7655",ink,3);poly([[px+12,-22],[px+9,-3],[px+3,-3]],"#fff0b8",null)}g.restore()}
function beam(x,y,w,s){g.save();g.translate(x,y);g.scale(s,s);w/=s;
 poly([[8,-30],[w,-30],[w,4],[6,4]],"#355773",ink,4);
 for(let a=25;a<w-9;a+=44){line([[a,-25],[a+16,-1],[a+35,-25]],"#152c46",6);line([[a,-25],[a+16,-1]],"#7797a6",2)}
 poly([[-4,-42],[w,-42],[w,-25],[-4,-25]],"#ffad38",ink,4);line([[1,-38],[w,-38]],"#ffe484",3);poly([[9,4],[28,4],[26,21],[12,21]],"#7894a0",ink,3);g.restore()}
function runner(x,y,s,t,angle=0,flying=false){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
 // Long windswept scarf with two independently rippling tails.
 let f=Math.sin(t*6)*4;curve(ink,2.8,()=>{g.moveTo(-5,-9);g.bezierCurveTo(-30,-14,-41,-30+f,-62,-24+f);g.bezierCurveTo(-76,-22+f,-85,-26,-96,-33);g.quadraticCurveTo(-87,-17+f,-74,-13+f);g.lineTo(-84,-13+f);g.bezierCurveTo(-59,4+f,-43,-19+f,-27,-7);g.quadraticCurveTo(-15,0,-5,-2);g.closePath()},coral);curve("#ffac74",1.8,()=>{g.moveTo(-12,-9);g.bezierCurveTo(-39,-15,-42,-30+f,-64,-22+f)});
 curve(ink,2.4,()=>{g.moveTo(-10,-7);g.bezierCurveTo(-43,2,-52,14+f,-77,7+f);g.quadraticCurveTo(-54,27+f,-36,9+f);g.lineTo(-5,0);g.closePath()},"#e74843");
 let kick=Math.sin(t*7)*5+(flying?-8:0);line([[-6,12],[-24,29+kick],[-45,24+kick]],ink,10);line([[-41,25+kick],[-52,29+kick]],ink,10);line([[-2,10],[-7+kick*.6,37],[-28,55+kick]],ink,12);line([[-28,55+kick],[-39,56+kick]],ink,12);
 line([[-11,0],[-30,9],[-38,1-kick]],ink,8);circle(-39,-1-kick,5,cream,ink,3);line([[1,-7],[-7,15]],ink,17);line([[-5,4],[-8,12]],"#3a5970",5);poly([[-9,4],[3,7],[1,12],[-12,9]],"#ebb74b",ink,2);
 line([[3,-4],[16,-10],[29,-29]],ink,9);circle(29,-29,5.8,cream,ink,3);
 g.save();g.translate(1,-25);g.rotate(.15);curve(ink,3.8,()=>{g.moveTo(-20,1);g.bezierCurveTo(-23,-13,-12,-24,2,-23);g.bezierCurveTo(17,-24,24,-14,23,-1);g.bezierCurveTo(22,11,14,18,-1,17);g.bezierCurveTo(-13,17,-19,11,-20,1);g.closePath()},cream);curve(null,0,()=>{g.moveTo(-18,-6);g.bezierCurveTo(-24,13,-6,21,6,15);g.quadraticCurveTo(-10,15,-13,2);g.closePath()},"#beccd0");
 poly([[-18,-9],[-9,-10],[-7,-16],[4,-14],[-1,-6],[-15,-3]],"#43b6c7",null);
 curve(ink,2.6,()=>{g.moveTo(-10,-5);g.quadraticCurveTo(3,-7,23,-8);g.lineTo(22,0);g.quadraticCurveTo(20,8,11,5);g.lineTo(6,2);g.quadraticCurveTo(-3,10,-8,3);g.closePath()},visor());
 line([[1,-4],[-3,2]],"#fff5b6",2.5);line([[15,-6],[12,-2]],cream,2);line([[10,10],[15,9]],ink,1.8);circle(-17,0,4.5,"#6497a3",ink,2);g.restore();g.restore()}
function trail(x,y,s,t){g.save();g.translate(x,y);g.scale(s,s);for(let i=0;i<3;i++){let k=i*15;curve(null,0,()=>{g.moveTo(-30-k,34+k*.2);g.bezierCurveTo(-90-k,95+k,-190-k,117+k,-249-k,92+k);g.bezierCurveTo(-179-k,143+k,-84-k,92+k,-30-k,34+k);g.closePath()},i===0?"#f2ffed":"#d0f8f4")}for(let i=0;i<4;i++){let dx=(t*12+i*47)%170;line([[-85-dx,22+dx*.35+i*7],[-98-dx,26+dx*.35+i*7]],"#edfff4",2)}g.restore()}
function drawMenu(t){if(!panorama(0,t,true))g.drawImage(back,0,0,W,H);
 const s=portrait?Math.min(W/255,H/545):Math.min(W/710,H/465);
 let ax=portrait?W*.88:W*.864,ay=portrait?H*.366:H*.269;
 let a=-.88+.135*Math.sin(t*1.5),len=portrait?Math.min(W*.55,H*.265):Math.min(W*.21,H*.39);
 let hx=ax+Math.sin(a)*len,hy=ay+Math.cos(a)*len;let z=-.13+.07*Math.sin(t*1.5);
 let bx=hx-s*(29*Math.cos(z)+29*Math.sin(z)),by=hy-s*(29*Math.sin(z)-29*Math.cos(z));
 beam(ax-19*s,ay-29*s,W-ax+60*s,s);ring(ax,ay,9.8*s,t);trail(bx,by,s,t);
 line([[ax,ay],[hx,hy]],ink,3.6*s);line([[ax+1*s,ay+2*s],[hx+1*s,hy]],"#496778",.9*s);runner(bx,by,s,t,z);
 // Foreground rooftops frame the open flight path.
 if(portrait){platform(-65*s,H*.68,W*.19+65*s,s*.75);platform(W*.85,H*.61,W*.3,s*.79)}else{platform(-60,H*.94,W*.21,s*.86);platform(W*.84,H*.78,W*.23,s*.91);platform(W*.51,H*1.016,W*.17,s*.66)}
 for(const [dx,dy,r] of [[-.16,.09,6],[-.31,.13,4],[-.08,-.07,4]])star(bx+dx*len*2,by+dy*len*2,r*s,cream)}

const worldNames=["HARBOR CITY","SUNSET CANYON","FROZEN SUMMITS","MIDNIGHT CIRCUIT"];
const worldBacks=[];
const worldPalettes=[
 ["#3eb1ea","#d4f1e6","#5499b7","#73b5c9"],
 ["#a34e8e","#ffd494","#ae635b","#d88c65"],
 ["#506eb9","#d9fbff","#6d9fbd","#e5fcff"],
 ["#151b45","#634b8c","#253656","#55d8d4"]
];
function worldScenery(index,offset,near){
 const palette=worldPalettes[index];
 if(index===0||index===3){
  skyline(H*(near?1.14:.98),H*(near?.37:.26),near?42:32,offset,palette[2],palette[3],near?30:67);
  if(index===3){
   for(let j=-1;j<W/68+1;j++){
    const x=j*68-offset%68;
    line([[x,H*.8],[x,H]],j%2?"#7b68b9":"#386888",2);
   }
  }
 }else{
  const span=near?140:100,y=H*(near?.98:.82);
  for(let j=-2;j<W/span+2;j++){
   const x=j*span-offset%span,peak=y-H*(.1+.2*seeded(j+index*29));
   if(index===1){
    poly([[x-30,H],[x-30,y],[x,peak+35],[x+22,peak],[x+77,peak],[x+100,peak+40],[x+span+20,H]],palette[near?2:3],null);
    line([[x+22,peak+8],[x+76,peak+8]],"#f2b18a",3);
   }else{
    poly([[x-45,H],[x+span*.5,peak],[x+span+50,H]],palette[2],null);
    poly([[x+span*.5,peak],[x+span*.2,peak+H*.12],[x+span*.4,peak+H*.085],[x+span*.51,peak+H*.12],[x+span*.66,peak+H*.07]],"#efffff",null);
   }
  }
 }
}
function worldBackdrop(index){
 if(index===0)return back;
 if(worldBacks[index])return worldBacks[index];
 const palette=worldPalettes[index],sky=g.createLinearGradient(0,0,0,H);
 sky.addColorStop(0,palette[0]);sky.addColorStop(1,palette[1]);
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 if(index===3){
  for(let i=0;i<65;i++)circle(seeded(i)*W,seeded(i+65)*H*.7,.6+seeded(i+30),cream);
  circle(W*.78,H*.21,23,"#fff0bd");
  circle(W*.8,H*.2,22,palette[0]);
 }else{
  circle(W*.78,H*.23,index===1?42:27,index===1?"#ffdd98":"#f4ffff");
  g.globalAlpha=.38;cloud(W*.18,H*.3,.55);cloud(W*.8,H*.42,.48);g.globalAlpha=1;
 }
 worldScenery(index,0,false);
 const cached=document.createElement("canvas");cached.width=canvas.width;cached.height=canvas.height;
 cached.getContext("2d").drawImage(canvas,0,0);worldBacks[index]=cached;return cached;
}
function drawWorldBackground(distance,offset){
 const segment=Math.floor(distance/200),index=segment%4;

 const blend=segment?Math.min(1,(distance%200)/25):1;
 if(atlas.naturalWidth){
  if(blend<1){panorama((index+3)%4,offset);g.globalAlpha=blend}
  panorama(index,offset);g.globalAlpha=1;return
 }
 const current=worldBackdrop(index);
 if(blend<1){
  const previous=worldBackdrop((index+3)%4);
  g.drawImage(previous,0,0,W,H);worldScenery((index+3)%4,offset,true);
  g.globalAlpha=blend;
 }
 g.drawImage(current,0,0,W,H);worldScenery(index,offset,true);g.globalAlpha=1;
}

const atlas=new Image();
atlas.src="assets/worlds.png";
function panorama(i,offset,menu=false){
 if(!atlas.naturalWidth)return false;
 const w=atlas.naturalWidth/4;
 const drift=menu?.5+.28*Math.sin(offset*.22):.5+.48*Math.sin(offset*.004);
 g.drawImage(atlas,i*w+4+drift*w*.14,0,w*.86-8,atlas.naturalHeight,0,0,W,H);
 let shade=g.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,"#05277455");shade.addColorStop(.35,"#ffffff00");
 shade.addColorStop(.65,menu?"#88dfff12":"#92cfff50");shade.addColorStop(1,"#041746c9");
 g.fillStyle=shade;g.fillRect(0,0,W,H);
 for(let n=0;n<15;n++){
  let x=(seeded(n)*540-offset*(menu?12:1.6))%540;if(x<0)x+=540;
  let y=H*(.18+seeded(n+42)*.65);
  poly([[x-80,y],[x,y-1.3],[x+17,y]],"#ffffff55",null)
 }
 return true
}
function lockHalo(x,y,r,t){
 g.save();g.translate(x,y);g.rotate(t*1.8);
 let glow=g.createRadialGradient(0,0,r,0,0,r*3);
 glow.addColorStop(0,"#ffdf34c0");glow.addColorStop(1,"#ffda1700");circle(0,0,r*3,glow);
 for(let k=0;k<3;k++){
  g.rotate(Math.PI*2/3);g.beginPath();g.arc(0,0,r*(1.88+.12*Math.sin(5*t)),0,1.02);
  g.strokeStyle="#fffde8";g.lineWidth=2;g.stroke()
 }
 g.restore()
}

function visor(){let v=g.createLinearGradient(0,-8,0,7);["#fffacd","#ffbc11","#ff641e","#a22b3c"].forEach((c,i)=>v.addColorStop(i/3,c));return v}
