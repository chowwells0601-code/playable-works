'use strict';
const SLOTS=[[-2.85,-2.82],[2.85,-2.82],[-2.85,1.74],[2.85,1.74]];
const FOODS=['pizza','juice'],SEA=['#ff5944','#28bead','#ff8739'];
function pierFloor(level){
 const m=new Batch(),rnd=rng(6214);
 m.box(0,-1.06,0,84,.34,92,[-1,0,0]);
 m.bevel(0,-.41,-.44,12.6,.64,19.95,.32,'#965230');
 for(let i=0;i<22;i++)m.box(0,-.093,-9.936+i*.89,12.51,.15,.873,['#d88042','#d88846','#e39049','#f3a352'][Math.floor(rnd()*4)]);
 m.bevel(0,-.07,-1.61,11.55,.18,11.59,.21,'#b77852');
 const tile=[['#d9bd94','#e3cfae'],['#a0cec8','#dddbc4'],['#dfaa80','#efc799']][level-1];
 for(let a=0;a<10;a++)for(let b=0;b<10;b++){
  m.box((a-4.5)*1.13,.025,-1.65+(b-4.5)*1.13,1.123,.038,1.123,tile[(a+b)%2])
 }
 m.box(0,-.19,12.15,6.44,.35,8.9,'#95492c');
 for(let i=0;i<20;i++){
  const axis=(i-9.5)*.91;
  if(i<=10)m.box(0,0,9.6+i*.79,6.44,.14,.77,i%2?'#e09456':'#f5aa67');
  for(let q of [-1,1])m.box(q*5.84,.02,axis-.52,.36,.14,.89,i%2?'#a66038':'#da8352')
 }
 for(let i of [-1,1])for(let j=0;j<4;j++){
  m.box(i*(1.76+j*.55),.037,8.03,.29,.018,4.2,'#e7a066');
 }
 return m
}
function pierDecor(level){
 const m=new Batch(),rand=rng(309),red=SEA[level-1],white='#fff8dd',oak='#9a5133',rim='#ffb558',ink='#284058',PI=Math.PI;
 function pot(x,z,s=1){
  m.push(x,.035,z,0,rand(),0,s);m.cyl(0,.38,0,.45,.33,.76,9,'#db5733');m.cyl(0,.71,0,.5,.49,.15,9,'#ff9853');m.cyl(0,.797,0,.43,.43,.026,9,'#734136');
  for(let i=0;i<8;i++){
   m.push(0,.78,0,0,i*2.4);
   const h=rand()*.48+.68;
   m.ball(.23,h*.46,0,.41,h*1.21,.35,['#689e28','#24a359','#a5ce27','#4abc46'][i%4],0,0,-.52);m.pop()
  }
  m.pop()
 }
 function umbrella(x,z,k){
   m.push(x,-.1,z);
   m.cyl(0,1.24,0,.058,.09,2.64,10,oak);
   for(let i=0;i<12;i++){
    const a=i*PI/6,b=a+PI/6,color=i%2?white:k;
    const edge=(a,y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r];
    m.tri([0,3.02,0],edge(a,2.36,1.82),edge(b,2.36,1.82),color);
    m.tri(edge(a,2.36,1.82),edge(b,2.36,1.82),edge((a+b)*.5,2.13,1.76),color);
   }
   m.cyl(0,3.03,0,.09,.17,.14,8,oak);m.pop()
 }
 function stool(x,z,a){
   m.push(x,0,z,0,a);
   m.cyl(0,.26,0,.14,.34,.47,8,ink);m.bevel(0,.55,0,.86,.18,.83,.19,white);m.bevel(0,.63,0,.81,.11,.8,.16,red);
   m.bevel(0,.96,.38,.86,.63,.16,.04,white);m.bevel(0,1.06,.38,.88,.36,.19,.04,red);m.pop()
 }
 function table(x,z){
   m.cyl(x,.46,z,.17,.41,.82,9,ink);m.cyl(x,.89,z,1.05,1.05,.18,12,oak);m.cyl(x,1,z,1.03,1.04,.12,12,white);
   for(let i of [-1,1])stool(x,z+1.36*i,i>0?0:PI);
   m.cyl(x-.26,1.19,z,.1,.12,.32,8,red);m.cyl(x-.26,1.39,z,.046,.09,.16,8,white);
   m.cyl(x+.04,1.19,z,.11,.12,.32,8,'#ffc738');m.cyl(x+.04,1.39,z,.036,.09,.16,8,white)
 }
 for(let side of [-1,1]){
   for(let i=0;i<9;i++){
    const z=-9.91+i*2.34;
    m.cyl(side*6.12,.14,z,.199,.215,1.92,8,oak);
    m.cyl(side*6.12,1.13,z,.22,.22,.14,8,rim);
    m.cyl(side*6.12,.73,z,.232,.232,.14,8,white);
    if(i<8)m.box(side*6.12,.74,z+1.17,.09,.105,2.36,white)
   }
   for(let z of [-4.56,2.7,-8.8])pot(side*5.44,z,.9);
   table(side*5.03,6.8);umbrella(side*6.22,7.18,side===-1?'#ff5446':'#16c3b0');
   for(let i=0;i<4;i++){
    m.cyl(side*3.08,.16,9.56+2*i,.19,.19,1.24,9,oak);
    m.cyl(side*3.08,.74,9.56+2*i,.228,.228,.15,8,white)
   }
   m.box(side*3.08,.53,12.62,.12,.14,6.0,white);
   for(let z of [-2.5,-.4,1.14]){m.box(side*5.77,.13,z,.32,.1,.25,white)}
 }
 // Raised back bar, a cloth awning in alternating canvas panels.
 m.box(0,.81,-8.07,11.46,1.67,.82,oak);
 m.box(0,1.72,-8.07,11.65,.2,1.1,rim);
 for(let x of [-5.54,-.44,.44,5.54]){
  m.box(x,1.54,-8.35,.18,3.25,.17,oak);
  m.box(x,2.92,-8.03,.14,.13,1.21,rim,.41)
 }
 for(let i=0;i<20;i++){
  const x=(i-9.5)*.578,col=i%2?white:red;
  m.box(x,2.995,-8.47,.579,.15,1.61,col,.36);
  m.box(x,2.59,-7.73,.579,.35,.13,col);
  m.cyl(x,2.427,-7.73,.291,.291,.138,10,col,PI/2)
 }
 for(let side of [-1,1])for(let j=0;j<6;j++){
   const x=side*(.69+j*.82);
   m.cyl(x,2.03,-8.14,.14,.168,.5,9,['#fab928','#368f7c','#e73a26'][j%3]);
   m.cyl(x,2.34,-8.14,.07,.1,.19,8,white)
 }
 for(let i=0;i<7;i++){m.box(0,.081,3.22+(i-3)*.19,1.4,.09,.178,i%2?red:white)}
 for(let i=0;i<SLOTS.length;i++){
  const [x,z]=SLOTS[i];
  m.bevel(x,.052,z,2.65,.026,1.37,.31,i%2?'#48bdb4':'#f68158');
  m.bevel(x,.068,z,2.49,.019,1.21,.27,i%2?'#8aded3':'#ffc68d');
  for(let a=-1;a<=1;a++)m.box(x+a*.64,.085,z,.08,.01,.5,white)
 }
 return m
}
function pierBoat(m,t,x,z,s){
 m.push(x,-.68+.06*Math.sin(t*1.6+x),z,.05*Math.cos(t*2),.52,.06*Math.sin(t*1.92),s);
 m.bevel(0,0,0,1.9,.53,3.8,.69,'#eb513e');m.bevel(0,.31,0,2,.22,3.9,.7,'#fff7d8');m.bevel(0,.44,0,1.62,.06,3.24,.6,'#df995a');
 m.cyl(0,1.88,0,.045,.08,3.05,8,'#98563a');
 m.tri([0,3.37,0],[0,.75,0],[0,.75,1.64],'#fff7d7');m.tri([0,3.15,0],[0,.78,0],[0,.78,-1.45],'#ffbd42');
 m.tri([0,3.68,0],[0,3.25,0],[0,3.31,-.74],'#e43c39');m.pop()
}
