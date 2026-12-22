'use strict';
// World axes are X across, Y up, Z toward the camera. Matrices stored by column.
const SINE=Math.sin(50*Math.PI/180), COS=Math.cos(50*Math.PI/180);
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
  this.data=new Float32Array(6*32768);this.ix=new Uint32Array(131072);
  this.base=new Float64Array([1,0,0,0,1,0,0,0,1,0,0,0]);
  this.transforms=[this.base];this.clear();
 }
 clear(){this.i=this.n=this.depth=0;this.mat=this.base}
 reserve(n){
  if((this.n+n)*6>this.data.length){let a=new Float32Array(this.data.length*2);a.set(this.data);this.data=a}
  if(this.i+n*6>this.ix.length){let a=new Uint32Array(this.ix.length*2);a.set(this.ix);this.ix=a}
 }
 push(x,y,z,rx=0,ry=0,rz=0,scale=1){
  const p=this.mat,d=++this.depth,m=this.mat=this.transforms[d]??(this.transforms[d]=new Float64Array(12));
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
function createRenderer(surface,terrain,paint){
 const gl=surface.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'low-power'});
 if(!gl)return cpuView(surface,terrain,paint);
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
 vec3 fromSun(vec3 p){
   return vec3((p.x-.68*p.y-236.)/430.,(p.z+.38*p.y-630.)/720.,-p.y/220.);
 }`;
 const depth=program(base+'void main(){gl_Position=vec4(fromSun(pos),1.);}','void main(){}');
 const main=program(base+`
 out vec3 wp,albedo,lit;
 uniform vec2 offset;
 void main(){
  wp=pos;albedo=rgb;lit=fromSun(pos)*.5+.5;
  vec2 xy=vec2(pos.x,dot(pos.yz,vec2(-.642788,.766044)))+offset;
  gl_Position=vec4(xy.x/270.-1.,1.-xy.y/480.,(460.-dot(pos.yz,vec2(.766044,.642788)))/840.,1.);
 }`,`
 in vec3 wp,albedo,lit;
 uniform sampler2D field;
 uniform highp sampler2DShadow sm;
 out vec4 color;
 void main(){
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   vec3 l=normalize(vec3(.68,1.,-.38));
   float nl=dot(n,l);
   float bias=.0013+.0015*(1.-max(0.,nl));
   vec3 q=lit-vec3(0.,0.,bias);
   vec2 px=.65/vec2(textureSize(sm,0));
   float sun=.25*(texture(sm,q+vec3(-px,0.))+texture(sm,q+vec3(px,0.))
              +texture(sm,q+vec3(px.x,-px.y,0.))+texture(sm,q+vec3(-px.x,px.y,0.)));
   vec2 uv=wp.xz*vec2(1./540.,.766044/960.);
   vec3 base=albedo.x<-.5?texture(field,uv).rgb:albedo;
   vec3 ambient=mix(vec3(.47,.41,.46),vec3(.68,.77,.88),n.y*.5+.5);
   float diffuse=clamp(nl+.12,0.,1.);
   vec3 light=ambient*(.88+.12*sun)+vec3(.5,.39,.245)*diffuse*sun;
   float sheen=pow(max(dot(n,normalize(l+vec3(0.,.766044,.642788))),0.),18.)*sun;
   vec3 rgb=base*light+vec3(.14,.12,.07)*sheen;
   if(albedo.x>1.1)rgb=base-vec3(2.,0.,0.);
   float rim=dot(uv-.5,uv-.5);
   if(albedo.x<-.5)rgb*=vec3(.964,.961,.937);
   color=vec4(rgb*(1.022-.37*rim),1.);
 }`);
 const offset=gl.getUniformLocation(main,'offset');
 const size=Math.min(surface.width<900?1536:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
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
 texture(1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paint);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.uniform1i(gl.getUniformLocation(main,'field'),1);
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
 return {name:'WebGL2',replaceField(mesh,art){
   still.send(mesh);
   gl.activeTexture(gl.TEXTURE1);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
   gl.generateMipmap(gl.TEXTURE_2D);
  },render(m,x,y){
   live.send(m);
   gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,size,size);gl.useProgram(depth);
   gl.clear(gl.DEPTH_BUFFER_BIT);still.draw();live.draw();
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,surface.width,surface.height);
   gl.useProgram(main);gl.uniform2f(offset,x,y);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   still.draw();live.draw()
 }}
}
