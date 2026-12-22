'use strict';
// World axes are X across, Y up, Z toward the camera. Matrices stored by column.

const colors=new Map();
function pigment(key){
 if(typeof key!=='string')return key;
 let result=colors.get(key);
 if(!result){
  const v=parseInt(key.substring(1),16);
  result=[(v>>16)/255,((v>>8)&255)/255,(v&255)/255];
  colors.set(key,result);
 }
 return result;
}
const faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
const icosa=(()=>{
 const a=.26286556,b=.4253254;
 const v=[[-a,b,0],[a,b,0],[-a,-b,0],[a,-b,0],[0,-a,b],[0,a,b],[0,-a,-b],[0,a,-b],[b,0,-a],[b,0,a],[-b,0,-a],[-b,0,a]];
 const ind=[];
 for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
  const near=(i,j)=>v[i].reduce((d,x,h)=>d+(x-v[j][h])**2,0)<.29;
  if(near(i,j)&&near(i,k)&&near(k,j))ind.push(i,j,k);
 }
 return {v,ind};
})();
const circles={};
function circle(n){
 if(!circles[n])circles[n]=Array.from({length:n},(_,i)=>[Math.sin(i*Math.PI*2/n),Math.cos(i*Math.PI*2/n)]);
 return circles[n];
}
class Batch{
 constructor(){
  this.data=new Float32Array(6*1024);this.ix=new Uint32Array(8192);
  this.base=new Float64Array([1,0,0,0,1,0,0,0,1,0,0,0]);
  this.transforms=[this.base];this.clear();
 }
 clear(){this.i=this.n=this.depth=0;this.mat=this.base}
 reserve(n){
  if((this.n+n)*6>this.data.length){let a=new Float32Array(this.data.length*2);a.set(this.data);this.data=a}
  if(this.i+n*6>this.ix.length){let a=new Uint32Array(this.ix.length*2);a.set(this.ix);this.ix=a}
 }
 push(x,y,z,rx=0,ry=0,rz=0,scale=1){
  const p=this.mat,d=++this.depth,m=this.mat=this.transforms[d]||(this.transforms[d]=new Float64Array(12));
  const a=Math.sin(rx),b=Math.cos(rx),c=Math.sin(ry),e=Math.cos(ry),f=Math.sin(rz),g=Math.cos(rz);
  for(let k=0;k<3;k++){
   const X=p[k],Y=p[k+3],Z=p[k+6];
   m[9+k]=p[9+k]+X*x+Y*y+Z*z;
   const i=(X*e-Z*c)*scale,j=(X*c+Z*e)*scale,h=b*Y*scale+a*j;
   m[k]=g*i+f*h;m[3+k]=-f*i+g*h;m[6+k]=b*j-a*Y*scale;
  }
 }
 pop(){this.mat=this.transforms[--this.depth]}
 pt(x,y,z,c){
  const m=this.mat,b=this.data,k=this.n++*6;
  b[k]=m[0]*x+m[3]*y+m[6]*z+m[9];b[k+1]=m[1]*x+m[4]*y+m[7]*z+m[10];b[k+2]=m[2]*x+m[5]*y+m[8]*z+m[11];
  b[k+3]=c[0];b[k+4]=c[1];b[k+5]=c[2];
 }
 face(a,b,c){const t=this.ix,j=this.i; t[j]=a;t[j+1]=b;t[j+2]=c;this.i+=3}
 tri(a,b,c,key){
  const j=this.n,col=pigment(key);this.reserve(3);this.pt(a[0],a[1],a[2],col);this.pt(b[0],b[1],b[2],col);this.pt(c[0],c[1],c[2],col);this.face(j,j+1,j+2)
 }
 quad(a,b,c,d){this.face(a,b,c);this.face(a,c,d)}
 box(x,y,z,w,h,d,key,rx=0,ry=0,rz=0){
  const col=pigment(key),j=this.n,rot=rx||ry||rz;
  if(rot){this.push(x,y,z,rx,ry,rz);x=y=z=0}
  this.reserve(8);w*=.5;h*=.5;d*=.5;
  for(let k=-1;k<=1;k+=2){
   this.pt(x-w,y+k*h,z-d,col);this.pt(x+w,y+k*h,z-d,col);
   this.pt(x+w,y+k*h,z+d,col);this.pt(x-w,y+k*h,z+d,col)
  }
  for(const f of faces)this.quad(j+f[0],j+f[1],j+f[2],j+f[3]);
  if(rot)this.pop()
 }
 cyl(x,y,z,rt,rb,h,n,key,rx=0,ry=0,rz=0){
  const col=pigment(key),j=this.n,rot=rx||ry||rz,v=circle(n);
  if(rot){this.push(x,y,z,rx,ry,rz);x=y=z=0}
  this.reserve(2*n);
  for(let k=0;k<n;k++){
   const a=v[k][0],b=v[k][1];
   this.pt(x+rt*a,y+h*.5,z+rt*b,col);this.pt(x+rb*a,y-h*.5,z+rb*b,col);
   const i=j+2*k,l=j+2*((k+1)%n);
   this.quad(i,i+1,l+1,l);
   if(k>1){this.face(j,i-2,i);this.face(j+1,i-1,i+1)}
  }
  if(rot)this.pop()
 }
 ball(x,y,z,w,h,d,key,rx=0,ry=0,rz=0){
  const col=pigment(key),j=this.n,rot=rx||ry||rz;
  if(rot){this.push(x,y,z,rx,ry,rz);x=y=z=0}
  this.reserve(12);
  for(const p of icosa.v)this.pt(x+w*p[0],y+h*p[1],z+d*p[2],col);
  for(let k=0;k<icosa.ind.length;k++)this.ix[this.i++]=j+icosa.ind[k];
  if(rot)this.pop()
 }
 beam(x,y,z,u,v,w,W,D,c){
  const a=u-x,b=v-y,d=w-z;
  this.box((x+u)*.5,(y+v)*.5,(z+w)*.5,W,Math.hypot(a,b,d),D,c,Math.atan2(Math.hypot(a,d),b),Math.atan2(a,d));
 }
}
Batch.prototype.bevel=function(x,y,z,w,h,d,r,key){
 const color=pigment(key),j=this.n;
 r=Math.min(w*.49,d*.49,r);
 const X=w/2,Z=d/2;
 const loop=[[-X+r,-Z],[X-r,-Z],[X,-Z+r],[X,Z-r],[X-r,Z],[-X+r,Z],[-X,Z-r],[-X,-Z+r]];
 this.reserve(16);
 for(let k=0;k<8;k++){
  const [u,v]=loop[k],a=j+2*k,b=j+((2*k+2)%16);
  this.pt(x+u,y-h/2,z+v,color);this.pt(x+u,y+h/2,z+v,color);
  this.quad(a,b,b+1,a+1);
  if(k>1){this.face(j,a-2,a);this.face(j+1,a-1,a+1)}
 }
};
Batch.prototype.ring=function(x,y,z,outer,inner,drop,n,key,start=0,span=Math.PI*2){
 const color=pigment(key),j=this.n;
 this.reserve(2*n+2);
 for(let i=0;i<=n;i++){
  const a=start+i*span/n,s=Math.sin(a),c=Math.cos(a);
  this.pt(x+outer*s,y,z+outer*c,color);this.pt(x+inner*s,y-drop,z+inner*c,color);
  if(i){const k=j+2*i;this.quad(k-2,k-1,k+1,k)}
 }
};
Batch.prototype.stamp=function(mesh,sy=1,tag=0){
 const m=this.mat,s=mesh.data,data=this.n;
 this.reserve(mesh.n);
 if(this.i+mesh.i>this.ix.length){let u=new Uint32Array((this.i+mesh.i)*2);u.set(this.ix);this.ix=u}
 const t=this.data,it=this.ix;
 for(let i=0,k=data*6;i<mesh.n*6;i+=6,k+=6){
  const x=s[i],y=s[i+1]*sy,z=s[i+2];
  t[k]=m[0]*x+m[3]*y+m[6]*z+m[9];t[k+1]=m[1]*x+m[4]*y+m[7]*z+m[10];t[k+2]=m[2]*x+m[5]*y+m[8]*z+m[11];t[k+3]=s[i+3]+tag;t[k+4]=s[i+4];t[k+5]=s[i+5]
 }
 for(let k=0;k<mesh.i;k++)it[this.i++]=mesh.ix[k]+data;
 this.n+=mesh.n
};
function doll(fn){
 const m=new Batch();fn(m);
 return {n:m.n,i:m.i,data:m.data.slice(0,m.n*6),ix:m.ix.slice(0,m.i)}
}
function glow(hex){const q=pigment(hex);return [q[0]+2,q[1],q[2]]}
function camera(x,z,width,angle=.255,pitch=.898,cy=508){
 const c=Math.cos(angle),s=Math.sin(angle),up=Math.sin(pitch),f=Math.cos(pitch),px=540/width;
 const cam={x,z,c,s,px,up,f,cy,width,
  project(X,Y,Z){const a=X-this.x,b=Z-this.z;return [270+(c*a-s*b)*px,cy+((a*s+b*c)*up-f*Y)*px]},
  world(X,Y){const u=(X-270)/px,v=(Y-cy)/(px*up);return [this.x+c*u+s*v,this.z-s*u+c*v]}};
 return cam
}
function renderer(surface,terrain){
 const gl=surface.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'low-power'});
 if(!gl)return fallback(surface,terrain);
  const head='#version 300 es\nprecision highp float;\n';
 function program(v,f){
  const p=gl.createProgram();
  for(const [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const shader=gl.createShader(type);gl.shaderSource(shader,head+code);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(p,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p
 }

 const base=`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 rgb;
 uniform vec4 cam;
 uniform vec4 lens;
 uniform vec4 hole;
 vec3 sunspace(vec3 p){
  vec2 q=p.xz-cam.xy+vec2(.49,-.295)*p.y;
  return vec3(q/(cam.z*vec2(.91,1.65)),-p.y/38.);
 }
 vec2 proj(vec3 p){
   vec2 d=p.xz-cam.xy;
   return vec2(dot(d,vec2(lens.x,-lens.y)),dot(d,lens.yx)*lens.z-lens.w*p.y);
 }`;
 const depth=program(base+'void main(){gl_Position=vec4(sunspace(pos),1.);}','void main(){}');
 const main=program(base+`
 out vec3 wp,albedo,lit;out vec2 occlusion;
 void main(){
  wp=pos;albedo=rgb;occlusion=proj(pos)-proj(vec3(hole.x,0.,hole.y));occlusion.y/=lens.z;lit=sunspace(pos)*.5+.5;
  vec2 xy=proj(pos)*540./cam.z+vec2(270.,cam.w);
  float z=dot(pos.xz-cam.xy,lens.yx)*lens.w+pos.y*lens.z;
  gl_Position=vec4(xy.x/270.-1.,1.-xy.y/480.,-z/175.,1.);
 }`,`
 in vec3 wp,albedo,lit;in vec2 occlusion;
 uniform highp sampler2DShadow sm;
 uniform vec4 hole;
 uniform float t;
 uniform bool ground;
 out vec4 color;
 void main(){
   float dist=distance(hole.xy,wp.xz);
   if(ground&&dist<hole.z)discard;
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   vec3 l=normalize(vec3(-.49,1.,.295));
   float nl=dot(n,l);
   vec3 q=lit-vec3(0.,0.,.00042+.0013*(1.-max(0.,nl)));
   vec2 px=.72/vec2(textureSize(sm,0));
   float sun=.25*(texture(sm,q+vec3(-px,0.))+texture(sm,q+vec3(px,0.))+texture(sm,q+vec3(px.x,-px.y,0.))+texture(sm,q+vec3(-px.x,px.y,0.)));
   vec3 base=albedo;
   if(albedo.r>3.9){
    base.r-=4.;
    float l=length(occlusion)/hole.z;
    if(l<.99)discard;
    if(l<1.34&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>smoothstep(.95,1.34,l))discard;
   }
   vec3 ambient=mix(vec3(.49,.425,.49),vec3(.71,.80,.95),n.y*.5+.5);
   float diff=clamp(nl+.08,0.,1.);
   vec3 light=ambient*(.91+.09*sun)+vec3(.52,.383,.197)*diff*sun;
   vec3 rgb=base*light;
   if(!ground){
    rgb*=.85+.15*smoothstep(-.08,.72,wp.y);
    if(wp.y<-.01)rgb=mix(rgb,vec3(.04,.016,.13),smoothstep(0.,hole.z*1.22,-wp.y));
   }
   if(albedo.r>1.1&&albedo.r<3.9)rgb=albedo-vec3(2.,0.,0.);
   if(albedo.r<-.1){
    vec2 uv=wp.xz;
    float d=max(abs(uv.x),abs(uv.y));
    float p=sin(uv.y*3.6+sin(uv.x*1.9+t)+t*1.4)*sin(uv.x*.75-t*.75);
    rgb=mix(vec3(.19,.84,.86),vec3(.065,.58,.78),smoothstep(44.,64.,d+p*.33));
    rgb+=smoothstep(.81,.99,p)*.14+.018*sin(d*3.-t*2.);
   }
   if(ground && hole.z>.1)rgb+=vec3(.13,.26,.34)*exp(-abs(dist-hole.z)/(.09*hole.z));
   color=vec4(rgb,1.);
 }`);
  const size=Math.min(surface.width<900?1024:1536,gl.getParameter(gl.MAX_TEXTURE_SIZE));
 const target=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,target);
 function texture(slot){
  gl.activeTexture(gl.TEXTURE0+slot);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
 }
 const shadow=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadow);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow map unsupported');
 gl.useProgram(main);gl.uniform1i(gl.getUniformLocation(main,'sm'),0);
 
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 function buffer(fixed){
  const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ebo=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ebo);
  for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
  let length=0;
  function send(mesh){
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);length=mesh.i;
   gl.bufferData(gl.ARRAY_BUFFER,mesh.data.subarray(0,mesh.n*6),fixed?gl.STATIC_DRAW:gl.STREAM_DRAW);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.ix.subarray(0,length),fixed?gl.STATIC_DRAW:gl.STREAM_DRAW)
  }
  if(fixed)send(fixed);
  return {send,draw(){gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,length,gl.UNSIGNED_INT,0)}}
 }

 const still=buffer(terrain),live=buffer();
 const maps=[depth,main].map(p=>Object.fromEntries(['cam','lens','hole','t','ground'].map(s=>[s,gl.getUniformLocation(p,s)])));
 function setup(p,i,c){
   gl.useProgram(p);gl.uniform4f(maps[i].cam,c.x,c.z,c.width,c.cy);gl.uniform4f(maps[i].lens,c.c,c.s,c.up,c.f)
 }
 return {name:'WebGL2',replace(mesh){still.send(mesh)},render(m,c,t,hole=[0,0,-1,0]){
   live.send(m);
   gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,size,size);setup(depth,0,c);
   gl.clear(gl.DEPTH_BUFFER_BIT);live.draw();
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,surface.width,surface.height);
   setup(main,1,c);gl.uniform4fv(maps[1].hole,hole);gl.uniform1f(maps[1].t,t);
   gl.clearColor(.34,.76,.9,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform1i(maps[1].ground,1);still.draw();gl.uniform1i(maps[1].ground,0);live.draw()
 }}
}

function fallback(surface,terrain){
 const out=surface.getContext('2d',{alpha:false});
 const sheet=document.createElement('canvas');
 const scale=.8;
 const w=sheet.width=Math.round(540*scale),h=sheet.height=Math.round(960*scale);
 const layer=sheet.getContext('2d'),frame=layer.createImageData(w,h);
 const pixels=new Uint32Array(frame.data.buffer),depth=new Float32Array(w*h);
 let s,c,cam,H;
 const byte=n=>Math.min(255,Math.max(0,n*255+.5))|0;
 const light=1/Math.sqrt(1+.68*.68+.38*.38);
 let verts=new Float32Array(0);

 function draw(mesh,ground){
  if(verts.length<mesh.n*3)verts=new Float32Array(6*mesh.n);
  const v=verts,src=mesh.data,index=mesh.ix;
  for(let i=0,j=0;i<mesh.n*6;i+=6,j+=3){
   const y=src[i+1],a=src[i]-cam.x,b=src[i+2]-cam.z,z=cam.s*a+cam.c*b;
   v[j]=(270+(cam.c*a-cam.s*b)*cam.px)*scale-.5;
   v[j+1]=(cam.cy+(z*s-y*c)*cam.px)*scale-.5;
   v[j+2]=(y*s+z*c)*cam.px*scale;
  }
  for(let i=0;i<mesh.i;i+=3){
   const a=3*index[i],b=3*index[i+1],e=3*index[i+2];
   let red=src[2*a+3],green=src[2*a+4],blue=src[2*a+5];
   if(red<0){red=2.16;green=.75;blue=.9}
   const x=v[a],y=v[a+1],z=v[a+2];
   const left=Math.max(0,Math.ceil(Math.min(x,v[b],v[e]))),right=Math.min(w-1,Math.floor(Math.max(x,v[b],v[e])));
   const top=Math.max(0,Math.ceil(Math.min(y,v[b+1],v[e+1]))),bottom=Math.min(h-1,Math.floor(Math.max(y,v[b+1],v[e+1])));
   if(left>right||top>bottom)continue;
   const bx=v[b]-x,by=v[b+1]-y,bz=v[b+2]-z,ex=v[e]-x,ey=v[e+1]-y,ez=v[e+2]-z;
   const area=bx*ey-by*ex;
   if(Math.abs(area)<.001)continue;
   const ux=ey/area,uy=-ex/area,vx=-by/area,vy=bx/area;
   const dx=ux*bz+vx*ez,dy=uy*bz+vy*ez;
   const mask=red>3.9;if(mask)red-=4;if(red>1.1)red-=2;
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
     if((ground||mask)&&H[2]>0){
      const jx=(k%w-H[0])/scale,jy=(py-H[1])/(s*scale);
      if(jx*jx+jy*jy<H[2]*H[2])continue;
     }
     depth[k]=d;pixels[k]=rgb;
    }
   }
  }
 }
 return {name:'Canvas2D',replace(m){terrain=m},render(m,view,t,hole=[0,0,-1,0]){
  cam=view;s=cam.up;c=cam.f;const [x,y]=cam.project(hole[0],0,hole[1]);H=[x*scale,y*scale,hole[2]*cam.px];
  depth.fill(-Infinity);pixels.fill(0xff391209);
  draw(terrain,true);draw(m,false);layer.putImageData(frame,0,0);out.drawImage(sheet,0,0,surface.width,surface.height)
 }}
}
