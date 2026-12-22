'use strict';
function makeTown(level){
 const random=rng(level*1234),m=new Batch(),items=[],shapes=new Map();
 const target=[[-11,-33],[33,-11],[-33,33]][level-1];
 const grass=['#8bce66','#a8c752','#58ba9f'][level-1];
 const asphalt=['#77859e','#686f8c','#566887'][level-1],PI=Math.PI;
 function add(kind,x,z,angle=0,k=Math.floor(random()*24),s=1){
  const [radius,height,need,score]={
   cone:[.35,1,0,2],crate:[.7,1.17,0,3],bench:[1,1,0,3],tree:[1.12,3.4,0,4],lamp:[.53,3.35,0,3],hydrant:[.4,1,0,2],bin:[.6,1.28,0,2],
   car:[1.5,1.44,0,6],van:[2.08,2.27,1,11],shop:[2.58,4.2,2,27],hotel:[3.47,8.3,3,47],tower:[4.42,12.6,4,80],boss:[5,15.6,level===1?5:6,150],boat:[2.25,2,1,16],time:[.75,1.4,0,4]
  }[kind];
  const id=kind+k;
  if(!shapes.has(id))shapes.set(id,doll(b=>{
   if(kind==='time'){
    b.cyl(0,0,0,.87,.87,.36,16,'#f58210',PI/2);
    b.cyl(0,0,0,.77,.77,.46,16,'#ffca16',PI/2);
    for(let a of [-1,1]){
     b.cyl(0,0,a*.24,.61,.61,.04,16,'#fff9db',PI/2);
     b.box(0,.22,a*.29,.12,.52,.08,'#482b4f');
     b.beam(0,0,a*.29,.29,-.17,a*.29,.12,.11,'#482b4f')
    }
    b.box(0,.91,0,.44,.3,.29,'#f09812')
   }else (need>=2?RiftBlocks:RiftProps)(b,kind,k,level)
  }));
  const y=kind==='boat'?-.26:kind==='time'?1.2:.09;
  const obj={kind,x,z,y,angle,k,mesh:shapes.get(id),r:radius*s,h:height*s,s,need,score,age:0,sy:1,index:items.length};
  items.push(obj);return obj
 }
 m.box(0,-.58,0,286,.25,286,[-1,0,0]);
 m.bevel(0,-.57,0,89,1,89,3,'#d0aa82');
 m.bevel(0,-.085,0,88,.17,88,2,asphalt);
 for(let a of [0,1]){
  m.push(0,0,0,0,a*PI*.5);
  for(let v=-22;v<=22;v+=22)for(let u=-33;u<=33;u+=22){
   for(let i=-2;i<=2;i++){
    m.box(v,.009,u+i*2.52,.11,.015,1.36,'#ffdd85');
   }
   for(let sign of [-1,1]){
    m.box(v+3.65*sign,.013,u,.1,.014,12.2,'#dae6ee');
    if(Math.abs(u)===33){
     const b=a?u:v+1.78*sign,d=a?-(v+1.78*sign):u;
     for(let p=-1;p<=1;p++){
      const o=add(random()<.25?'van':'car',b+(a?p*4.45:0),d+(a?0:p*4.45),PI*a/2+(sign===1?0:PI));
      if(p===0&&random()<.6)o.patrol={axis:a?'x':'z',center:u,speed:sign*1.5}
     }
    }
   }
   for(let p of [-1,1]){
    if(Math.abs(u+p*6.4)>37)continue;
    for(let k=-4;k<=4;k++)m.box(v+k*.78,.012,u+6.31*p,.35,.019,1.34,'#f8f4e9')
   }
  }
  for(let sign of [-1,1]){
   m.box(sign*42.2,.05,0,2.64,.15,82,'#edd7ad');
   for(let k=-39;k<=39;k+=3){
    m.box(sign*43.55,.12,k,.28,.3,2.96,k%2?'#ece8d6':'#fa6f54');
    if(k%6===0)add('crate',a?k:42.1*sign,a?-42.1*sign:k,random())
   }
   for(let k=-2;k<=2;k++){
    const x=sign*(46.6+random()*2);
    add('boat',a?k*16:x,a?-x:k*16,a*PI/2+random()*.38)
   }
  }
  m.pop()
 }
 for(let x of [-33,-11,11,33])for(let z of [-33,-11,11,33]){
  const inner=Math.abs(x)===11&&Math.abs(z)===11;
  const crown=x===target[0]&&z===target[1];
  m.bevel(x,.018,z,14.12,.105,14.12,.87,'#b4bbcc');
  m.bevel(x,.065,z,13.82,.055,13.82,.74,'#e7ded2');
  m.bevel(x,.093,z,11.54,.026,11.54,.76,grass);
  for(let s of [-1,1]){
   for(let k=-2;k<=2;k++){
    m.box(x+6.4*s,.096,z+k*2.34,1.08,.009,.038,'#c6c2c1');
    m.box(x+k*2.34,.096,z+6.4*s,.038,.009,1.08,'#c6c2c1')
   }
  }
  if(crown){m.cyl(x,.105,z,5.31,5.31,.03,20,'#ffd476');add('boss',x,z)}
  else if(inner||random()<[.35,.24,.11][level-1]){
   for(let i of [-1,1])for(let j of [-1,1]){
    const px=x+2.81*i,pz=z+2.81*j;
    if(inner&&(z<0&&j===1||z>0&&j===-1)&&i*x<0&&(level===1||x*z>0)){
     add('tree',px,pz,0,x<0?0:6,1.13);add('bench',px,pz+1.78,0);add('bin',px+1.6,pz+1.4);
     add('tree',px-1.67,pz-1.07,0,8,.75)
    }else if(i*x<0&&j*z>0&&!inner){
     add('crate',px,pz);add('tree',px-1.44,pz-1.7)
    }else add('shop',px,pz,x>0?-PI/2:0,inner&&i*x<0?(x<0?0:1):Math.floor(random()*15))
   }
  }else{
   const big=(Math.abs(x)===33&&Math.abs(z)===33)||random()<.33;
   add(big?'tower':'hotel',x,z,x>0?-PI/2:0);
   if(!big)add('bench',x,z+4.8)
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   const px=x+i*5.93,pz=z+j*5.93;
   add(i===j?'tree':'lamp',px,pz,-i*PI/2,Math.floor(random()*16),.86);
   add(i===j?'hydrant':'bin',x+i*6.34,z+j*2.38,0);
  }
  add('bench',x,z+6.27);add('crate',x+2,z-6.26,.13)
 }
 for(let a of [0,1])for(let v of [-22,0,22])for(let u of [-11,11]){
   const at=(kind,X,Z,ang=0,k)=>add(kind,a?Z:X,a?-X:Z,ang+a*PI/2,k);
   for(let i of [-1,1]){
    at((i*u>0&&v!==0)?'van':'car',v+i*1.83,u-2.5*i,i<0?PI:0,v===0?(a?1:0):undefined);
    if(v===0||i*u<0)at('car',v+i*1.83,u+2.45*i,i<0?PI:0,v===0?(a?4:1):undefined);
    if(i*u>0&&v===0)at('time',v+3.26*i,u-.3)
   }
 }
 for(let x of [-22,0,22])for(let z of [-22,0,22]){
   for(let a=0;a<4;a++){
    const r=a*PI/2;
    for(let i=-1;i<=1;i++)add(a%2?'cone':(i===1?'crate':'cone'),x+3.31*Math.cos(r)-i*1.25*Math.sin(r),z+3.31*Math.sin(r)+i*1.25*Math.cos(r),0);
   }
   if(x||z){add('car',x,z+1.12,PI*.5,Math.floor(random()*12));add('crate',x,z-1.09,.1)}
 }
 return {terrain:m,items,boss:items.find(o=>o.kind==='boss')}
}
