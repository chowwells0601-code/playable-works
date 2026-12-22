'use strict';
// Indexed mesh pipeline, with assets generated in local coordinates once per load.
function meshStage(w,h,vertex,fragment,aa=true){
 const surface=document.createElement('canvas');
 surface.width=w;surface.height=h;
 const g=surface.getContext('webgl2',{alpha:true,antialias:aa,premultipliedAlpha:true,powerPreference:'low-power'});
 if(!g)return null;
 const program=g.createProgram();
 function shader(type,source){
  const s=g.createShader(type);g.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);
  g.compileShader(s);
  if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));
  g.attachShader(program,s);g.deleteShader(s)
 }
 shader(g.VERTEX_SHADER,vertex);shader(g.FRAGMENT_SHADER,fragment);
 g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(program));
 g.useProgram(program);
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(0,0,0,0);
 const uniforms={};
 function uniform(key){return uniforms[key]??(uniforms[key]=g.getUniformLocation(program,key))}
 function mesh(vertices,indices){
  const vao=g.createVertexArray();g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(vertices),g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),g.STATIC_DRAW);
  for(let i=0;i<2;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12)}
  const count=indices.length;
  return ()=>{g.bindVertexArray(vao);g.drawElements(g.TRIANGLES,count,g.UNSIGNED_SHORT,0)}
 }
 function grid(nx,ny,fn){
  const v=[],ind=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   v.push(...fn(i/nx,j/ny,i,j));
   if(i<nx&&j<ny){const a=j*(nx+1)+i,b=a+nx+1;ind.push(a,b,a+1,b,b+1,a+1)}
  }
  return mesh(v,ind)
 }
 function globe(nx,ny){
  return grid(nx,ny,(u,v)=>{
   const lon=Math.PI*2*u,lat=Math.PI*(v-.5),r=Math.cos(lat);
   const n=[r*Math.sin(lon),Math.sin(lat),r*Math.cos(lon)];return [...n,...n]
  })
 }
 function texture(source){
  const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
  g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,source);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.generateMipmap(g.TEXTURE_2D);return tex
 }
 function clear(){g.viewport(0,0,surface.width,surface.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)}
 return {g,surface,uniform,texture,mesh,grid,globe,clear}
}
// Each cell contains a separate lit 3D object. Batch them before compositing into
// the painted scene, so foreground sparks, the beak and aim indicators can interleave.
function makeJewels(){
 // The longest route fits two rings plus the three foreground props.
 const S=112,cols=7,rows=8;
 const stage=meshStage(S*cols,S*rows,`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 uniform vec2 cell;
 uniform vec3 roll;
 out vec3 N;
 out vec3 local;
 void main(){
  vec3 axis=vec3(roll.xy,0.);
  float t=roll.z;
  vec3 p=position*cos(t)+cross(axis,position)*sin(t)+axis*dot(axis,position)*(1.-cos(t));
  N=p; local=normal;
  gl_Position=vec4((cell+0.955*p.xy)/vec2(${cols}.,${rows}.),-p.z*.5,1.);
 }`,`
 in vec3 N;
 in vec3 local;
 uniform vec3 hue;
 uniform vec3 undertone;
 uniform sampler2D engraving;
 uniform vec3 style; // inlay, ambient occlusion at joins, reflected foliage
 out vec4 color;
 const float PI=3.14159265;
 float inlay(vec2 p){
  return texture(engraving,vec2((.5+p.x+style.x)*.25,.5-p.y)).r;
 }
 float spot(vec3 n,vec3 h,float k){return pow(max(0.,dot(n,normalize(h))),k);}
 void main(){
  vec3 n=normalize(N);
  vec3 q=normalize(local);
  vec3 l=normalize(vec3(-.58,.79,.52));
  float ndl=dot(n,l);
  float rim=1.-max(0.,n.z);
  float side=clamp(.48+.65*ndl,0.,1.);
  float veining=sin(13.*q.z+3.*sin(q.x*6.)+4.*q.y)*sin(21.*q.y+sin(q.z*12.));
  vec3 body=mix(undertone,hue,smoothstep(.05,.89,side));
  body*=.54+.46*side+.045*veining;
  // Internally reflected caustic opposite the canopy opening.
  float back=spot(n,vec3(.43,-.61,.48),7.);
  float edge=pow(rim,1.6);
  body+=back*(hue*.46+vec3(.104,.051,.007));
  body+=hue*.10*spot(n,vec3(-.2,.2,1.),5.);
  body*=1.-.53*smoothstep(.25,.94,rim);
  // Wrap the engraved bands on an actual turning globe, repeat every quarter-turn.
  vec2 uv=vec2(fract(atan(q.x,q.z)*2./PI+.5)-.5,asin(clamp(q.y,-1.,1.))*.52);
  uv.y=clamp(uv.y,-.485,.485);
  float mark=inlay(uv);
  float bevel=inlay(uv+vec2(-.012,.014))-inlay(uv+vec2(.012,-.014));
  vec3 enamel=mix(vec3(1.,.925,.65),vec3(.99,1.,.96),abs(style.x-2.)<.1?0.:.46);
  body=mix(body,enamel*(.28+.68*side)+hue*(.34+back*.32),mark*.73);
  body+=vec3(.23,.17,.11)*bevel;
  float occlusion=smoothstep(.62,.99,abs(n.x))*.10+smoothstep(.55,1.,-n.y)*.20;
  body*=1.-(style.y*.55+.45)*occlusion;
  body*=.72+.28*smoothstep(-.28,.51,ndl);
  // Two bands of reflected sky broken by foliage and a small hot sun.
  vec3 refl=reflect(vec3(0.,0.,-1.),n);
  float leaves=.66+.16*sin(34.*refl.y+sin(refl.x*9.))+.18*sin(20.*refl.x+refl.y*8.+style.z);
  float sky=smoothstep(.23,.72,refl.y-.19*refl.x);
  vec3 light=vec3(.87,1.,.96)*sky*leaves*(.095+.27*edge);
  light+=vec3(1.,.98,.82)*spot(n,vec3(-.39,.52,.78),22.)*.32;
  light+=vec3(1.,1.,.93)*spot(n,vec3(-.39,.52,.78),117.)*1.25;
  light+=vec3(.94,.98,1.)*spot(n,vec3(-.55,.32,.77),460.)*.78;
  light+=vec3(.80,.97,1.)*spot(n,vec3(.75,.26,.54),48.)*.23;
  light+=vec3(1.,.80,.37)*spot(n,vec3(.48,-.81,.24),98.)*.7;
  light+=edge*vec3(.24,.30,.25)*(.62+.38*leaves);
  color=vec4(body+light,1.);
 }`);
 if(!stage)return null;
 const {g,uniform,globe,texture,clear,surface}=stage;
 const sphere=globe(48,28);
 const tex=document.createElement('canvas');tex.width=1024;tex.height=256;
 const p=tex.getContext('2d');
 p.fillStyle='#000';p.fillRect(0,0,1024,256);
 const forms=[
  'M0 -71 C-4 -43 -51 -27 -53 5 Q-51 51 -11 60 Q-37 34 -6 10 L4 -8 Q36 21 17 57 C77 20 36 -26 0 -71 Z',
  'M0 -69 L56 0 0 69 -56 0 Z M0 -42 L-31 0 0 42 31 0Z M0 -23 L16 0 0 23 -16 0 Z',
  'M0 -72 Q7 -15 62 0 Q8 9 0 72 Q-12 10 -62 0 Q-8 -9 0 -72Z M36 -56 L42 -42 55 -37 42 -32 36 -18 31 -32 17 -37 31 -42 Z',
  'M-39 43 Q-74 -42 54 -61 Q59 43 -22 46 Q11 14 27 -24 Q-8 15 -49 66 L-59 58 Q-27 26 -2 -8 Z'
 ];
 for(let i=0;i<4;i++){
  p.save();p.translate(i*256+128,128);p.fillStyle='#fff';p.strokeStyle='#fff';p.lineWidth=9;
  p.fill(new Path2D(forms[i]),'evenodd');
  for(let sign of [-1,1]){
   p.save();p.scale(1,sign);
   p.stroke(new Path2D('M-128 49 Q-81 39 -61 73 C-43 97 -21 96 0 113 Q25 91 51 80 Q82 41 128 49'));
   p.lineWidth=5;p.stroke(new Path2D('M-128 68 Q-91 58 -76 83 Q-55 107 -29 114 M29 114 Q61 105 80 80 Q97 60 128 68'));
   p.fill(new Path2D('M-85 -3 L-65 15 -85 34 -104 15 Z M85 -3 L65 15 85 34 104 15 Z'));
   p.restore()
  }
  p.restore()
 }
 texture(tex);
 const tones=[
  [[1,.105,.08],[.36,.005,.07]],
  [[.085,.61,1],[.025,.10,.42]],
  [[1,.785,.026],[.57,.182,.002]],
  [[.038,.80,.365],[.002,.225,.135]]
 ];
 const atlas=document.createElement('canvas');atlas.width=surface.width;atlas.height=surface.height;
 const paint=atlas.getContext('2d');
 const shadow=document.createElement('canvas');shadow.width=shadow.height=160;
 const sc=shadow.getContext('2d'),sh=sc.createRadialGradient(80,80,0,80,80,80);
 for(let [d,col] of [[0,'#080506f9'],[.54,'#0a0404da'],[.7,'#140b08a8'],[1,'#0c070400']])sh.addColorStop(d,col);
 sc.fillStyle=sh;sc.fillRect(0,0,160,160);
 let list=[];
 function render(balls){
  list=balls;clear();
  for(let i=0;i<balls.length;i++){
   const b=balls[i],a=b.axis||0;
   g.uniform2f(uniform('cell'),2*(i%cols)-(cols-1),rows-1-2*Math.floor(i/cols));
   g.uniform3f(uniform('roll'),Math.cos(a),Math.sin(a),b.spin||0);
   g.uniform3fv(uniform('hue'),tones[b.h][0]);g.uniform3fv(uniform('undertone'),tones[b.h][1]);
   g.uniform3f(uniform('style'),b.h,b.onPath?1:0,b.x*.04+b.y*.023);
   sphere()
  }
  paint.globalCompositeOperation='copy';paint.drawImage(surface,0,0)
 }
 function ground(c,i){
  const {x,y,r}=list[i];
  c.drawImage(shadow,x-1.39*r,y-1.2*r,r*3.12,r*3.12)
 }
 function draw(c,i){
  const b=list[i],s=b.r/.955;
  c.drawImage(atlas,(i%cols)*S,Math.floor(i/cols)*S,S,S,b.x-s,b.y-s,2*s,2*s);
 }
 surface.addEventListener('webglcontextlost',e=>e.preventDefault());
 return {render,ground,draw,valid:()=>!g.isContextLost()}
}
