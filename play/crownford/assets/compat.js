// Orthographic software fallback. Resolve depth per pixel, including where
// moving units pass behind the cached static meshes. No texture readback.
function cpuView(surface,terrain,paint){
 'use strict';
 const out=surface.getContext('2d',{alpha:false});
 const sheet=document.createElement('canvas');
 const scale=Math.min(1.5,surface.width/540);
 const w=sheet.width=Math.round(540*scale),h=sheet.height=Math.round(960*scale);
 const layer=sheet.getContext('2d'),frame=layer.createImageData(w,h);
 const pixels=new Uint32Array(frame.data.buffer),depth=new Float32Array(w*h);
 const s=.76604444,c=.64278761;
 const byte=n=>Math.min(255,Math.max(0,n*255+.5))|0;
 const light=1/Math.sqrt(1+.68*.68+.38*.38);
 let verts=new Float32Array(0);

 function draw(mesh){
  if(verts.length<mesh.n*3)verts=new Float32Array(6*mesh.n);
  const v=verts,src=mesh.data,index=mesh.ix;
  for(let i=0,j=0;i<mesh.n*6;i+=6,j+=3){
   const y=src[i+1],z=src[i+2];
   v[j]=src[i]*scale-.5;
   v[j+1]=(z*s-y*c)*scale-.5;
   v[j+2]=(y*s+z*c)*scale;
  }
  for(let i=0;i<mesh.i;i+=3){
   const a=3*index[i],b=3*index[i+1],e=3*index[i+2];
   let red=src[2*a+3],green=src[2*a+4],blue=src[2*a+5];
   if(red<0)continue;
   const x=v[a],y=v[a+1],z=v[a+2];
   const left=Math.max(0,Math.ceil(Math.min(x,v[b],v[e]))),right=Math.min(w-1,Math.floor(Math.max(x,v[b],v[e])));
   const top=Math.max(0,Math.ceil(Math.min(y,v[b+1],v[e+1]))),bottom=Math.min(h-1,Math.floor(Math.max(y,v[b+1],v[e+1])));
   if(left>right||top>bottom)continue;
   const bx=v[b]-x,by=v[b+1]-y,bz=v[b+2]-z,ex=v[e]-x,ey=v[e+1]-y,ez=v[e+2]-z;
   const area=bx*ey-by*ex;
   if(Math.abs(area)<.001)continue;
   const ux=ey/area,uy=-ex/area,vx=-by/area,vy=bx/area;
   const dx=ux*bz+vx*ez,dy=uy*bz+vy*ez;
   if(red>1.1)red-=2;
   else{
    // Reconstruct the eye-facing world normal from projected depth slopes.
    const inv=1/Math.sqrt(1+dx*dx+dy*dy);
    const ny=(s+c*dy)*inv,nz=(c-s*dy)*inv;
    const nl=(-.68*dx*inv+ny-.38*nz)*light;
    const sun=Math.max(0,Math.min(1,nl+.12));
    const sheen=Math.pow(Math.max(0,(nl+inv)*.60),18);
    red=red*(.575+.105*ny+.5*sun)+.14*sheen;
    green=green*(.59+.18*ny+.39*sun)+.12*sheen;
    blue=blue*(.67+.21*ny+.245*sun)+.07*sheen;
   }
   const rgb=0xff000000|byte(blue)<<16|byte(green)<<8|byte(red);
   for(let py=top;py<=bottom;py++){
    let u=(left-x)*ux+(py-y)*uy,t=(left-x)*vx+(py-y)*vy;
    let d=z+(left-x)*dx+(py-y)*dy;
    for(let k=py*w+left,end=py*w+right;k<=end;k++,u+=ux,t+=vx,d+=dx){
     if(u<-.000001||t<-.000001||u+t>1.000001||d<depth[k])continue;
     depth[k]=d;pixels[k]=rgb;
    }
   }
  }
 }
 depth.fill(-Infinity);
 draw(terrain);
 const fixed=pixels.slice(),fixedZ=depth.slice();
 return {name:'Canvas2D',render(m,x=0,y=0){
  pixels.set(fixed);depth.set(fixedZ);
  draw(m);
  layer.putImageData(frame,0,0);
  const k=surface.width/540;
  out.setTransform(k,0,0,k,x*k,y*k);
  if(x||y)out.clearRect(-x,-y,540,960);
  out.drawImage(paint,0,0,540,960);
  out.drawImage(sheet,0,0,540,960);
 }};
}
