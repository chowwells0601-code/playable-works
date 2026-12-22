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
// Alpine pass. Points are anchored to the run, and the entire world moves by -distance.
// Longitudinal ridges drop to a meandering lakeshore on both sides of the ice road.
function alpineValley(stage){
 const {g,grid,mesh,uniform}=stage, pi=Math.PI;
 function rng(n){let q=Math.sin(n*45.369+63.617)*68594.19;return q-Math.floor(q)}
 function coast(z,side){return 23.9+5*Math.sin(.11*z+side*1.84)+5.4*Math.cos(.037*z+side*2.72)+1.8*Math.cos(.21*z)}
 function relief(z,q,s){
  const a=z+s*32;
  const broken=Math.sin(a*.39+q*.3)+Math.cos(a*.21-q*.53)+.4*Math.sin(a*.95+q*.65);
  // First ledge, a broad glacial bench and the steep faces above it.
  const shelf=(3.15+1.55*Math.cos(a*.13)+.46*broken)*Math.min(1,q/3.4);
  const b=Math.max(0,q-6);
  const peak=.90+.21*Math.cos(.081*a)+.16*Math.sin(.12*a-.038*q);
  const fold=1-.20*Math.abs(Math.sin(.133*a+.075*q))-.135*Math.abs(Math.sin(.242*a-.087*q));
  return -1.72+shelf+Math.min(b,32)*(.65+.16*Math.sin(b*.24+a*.074))*peak*fold+Math.min(b*.17,3.2)*.46*broken
 }
 const shore=[];
 for(const s of [-1,1]){
  // Broken banks. Geometry is densest at the water's edge.
  shore.push(grid(33,286,(u,v,i,j)=>{
   const z=3+v*565+(rng(331*j+i*11)-.5)*1.15,q= i===0?-3:(i-1)*1.29;
   const x=s*(coast(z,s)+q),y=relief(z,q,s);
   return [x,y,z,0,1,0]
  }));
 }
 const peaks=[];
 // Rings of ridged summits. Each summit has its own asymmetry, snowline and spurs.
 function mountain(X,Z,H,R,seed){
  const facets=35;
  const shape=grid(facets,15,(u,v,i,j)=>{
   const a=u*2*pi,ri=i%facets;
   const rib=.66+.43*rng(ri+seed)+.11*Math.cos(a*5);
   const r=R*(v**.94)*rib*(.9+.16*rng(j*71+ri+seed));
   const shoulder=(v**.72)*Math.sin(a*3+seed)*.12*H;
   // Keep a deep saddle between the peaks, including their lowest skirts.
   const limit=Math.abs(X)-7;
   const drift=r*Math.cos(a)+v*R*.10*Math.sin(seed);
   const x=X+drift*Math.min(1,limit/(1.29*R));
   const z=Z+r*Math.sin(a)+v*R*.13*Math.cos(seed);
   const y=H*(1-Math.pow(v,.83))+shoulder+v*H*(rng(seed+ri*19+j*3)-.5)*.095-3;
   return [x,y,z,0,1,0]
  });
  peaks.push(shape)
 }
 for(const side of [-1,1]){
  for(let i=0;i<11;i++){
   const seed=i*15+side*9,z=118+i*58+18*side;
   const x=61+24*rng(seed);
   mountain(x*side,z,31+26*rng(seed+1),Math.min(50,x-21),seed)
  }
  for(let i=0;i<6;i++){
   const z=475+i*104+15*side;
   const x=84+100*rng(i*103+side*58);
   mountain(x*side,z,83+41*rng(i*34+side*6),x*.78,i*19+side*52)
  }
 }
 mountain(-67,1170,70,88,231);mountain(56,1280,60,80,97);mountain(127,1086,96,111,82);
 // Batch snow-dusted shoreline pines in a single static vertex buffer.
 const v=[],id=[];
 for(let s of [-1,1])for(let i=0;i<410;i++){
  const seed=i*11+s*7,z=12+409*rng(seed+15),q=.98+8.4*rng(seed+21);
  const X=s*(coast(z,s)+q),Y=relief(z,q,s)-.48,h=2+3.45*rng(seed+23);
  if(Math.cos(z*.37+s*8)>.54&&rng(seed+53)>.19)continue;
  for(let j=0;j<3;j++)for(let k=0;k<6;k++){
   const a=k*2*pi/6,r=h*(.27-j*.058),b=a+pi/3,y=Y+h*j*.285;
   const p=v.length/6;
   v.push(X+r*Math.cos(a),y,z+r*Math.sin(a),Math.cos(a),.28,Math.sin(a),
          X+r*Math.cos(b),y,z+r*Math.sin(b),Math.cos(b),.28,Math.sin(b),
          X,y+h*(.66-j*.056),z,0,1,0);
   id.push(p,p+1,p+2)
  }
 }
 const forest=mesh(v,id);
 const panel=grid(1,1,(u,v)=>[u*2-1,v*2-1,0,0,0,1]);
 const lake=grid(1,1,(u,v)=>[(u-.5)*2,0,v,0,1,0]);
 const road=grid(1,1,(u,v)=>[u*2-1,0,v,0,1,0]);
 // Real planar reflection, quarter area with view-space wave offsets on the lake.
 const fb=g.createFramebuffer(),depth=g.createRenderbuffer(),mirror=g.createTexture();
 const w=432,h=768;
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,mirror);
 g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
 for(const param of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,param,g.CLAMP_TO_EDGE);
 for(const param of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,param,g.LINEAR);
 g.bindRenderbuffer(g.RENDERBUFFER,depth);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT16,w,h);
 g.bindFramebuffer(g.FRAMEBUFFER,fb);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,mirror,0);
 g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,depth);
 if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Reflection buffer incomplete');
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.uniform1i(uniform('lakeView'),1);
 const flip=uniform('reflectPass'),clock=uniform('motion');
 function landscape(put,d){
  put(panel,10,1,1,1,0,0,0);
  for(const shape of peaks)put(shape,11,1,1,1,0,0,-d);
  for(const shape of shore)put(shape,14,1,1,1,0,0,-d);
  put(forest,15,1,1,1,0,0,-d)
 }
 return (put,d,t,nearby,W,seam)=>{
  g.uniform2f(clock,d,t);
  g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,null);
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,w,h);
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.uniform1f(flip,1);
  landscape(put,d);nearby();
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,mirror);
  g.activeTexture(g.TEXTURE0);g.uniform1f(flip,0);
  stage.clear();landscape(put,d);
  put(lake,12,1800,1,3400,0,-1.73,-6);
  // A continuous far strip reaches past the last discernible pixel, independent of the finish gate.
  put(road,13,W*.5,1,65536,0,-.03,seam);
 }
}

// Canvas fallback. The sky, shore, reflected peaks and ice all meet at the
// same horizon. Shore vertices are fixed in world space while the ball moves.
function drawFallbackValley(c,d,clock,sky,pt,W){
 const H=216,vanish=[270,H],water=-1.45;
 const noise=n=>{const x=Math.sin(n*128.31+7.3)*31337.38;return x-Math.floor(x)};
 const face=(col,...verts)=>{
  c.fillStyle=col;c.beginPath();c.moveTo(...verts[0]);
  for(let i=1;i<verts.length;i++)c.lineTo(...verts[i]);
  c.closePath();c.fill()
 };
 const fade=(a,b,...stops)=>{
  const g=c.createLinearGradient(0,a,0,b);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
  return g
 };
 c.save();
 // Keep the tall peaks in the distance and place their saddle at the horizon.
 // Only the water portion of the painting is stretched to the foot of the frame.
 const sw=sky.naturalWidth,sh=sky.naturalHeight;
 c.drawImage(sky,0,0,sw,.315*sh,0,-8,540,245);
 c.drawImage(sky,0,.314*sh,sw,.686*sh,0,236,540,729);
 c.fillStyle=fade(H,850,'#d4fbff22','#118de124','#0675bb65','#005dab80');
 c.fillRect(0,H,540,750);

 // A low, jagged band of snow-capped foothills between the painted peaks
 // and the ice. Working from the far end keeps nearby facets in front.
 for(const side of [-1,1]){
  const bank=i=>{
   const n=i+side*167,z=i*10-d;
   const shore=20+noise(n+121)*4+Math.sin(i*.63+side)*2;
   const p=(x,y,dz=0)=>pt(side*(shore+x),y,z+dz);
   const h=5.2+noise(n+1)*5.8+Math.cos(i*.93+side)*1.4;
   const cap=1.05+noise(n+11)*2.2;
   const q=noise(n+35)*4-2;
   return {
    z,p,base:p(0,water),lip:p(.4,cap-.55),snow:p(.45,cap),
    top:p(4,cap+.65),rock:p(8,h*.68,q),peak:p(12,h,q),
    reflected:p(9,2*water-h,q),cap,seed:n
   }
  };
  let far=bank(Math.floor((d+315)/10));
  for(let i=Math.floor((d+315)/10)-1;i>=(d+24)/10;i--){
   const near=bank(i),a=far,b=near;
   far=near;
   if(Math.min(Math.abs(a.base[0]-270),Math.abs(b.base[0]-270))>295)continue;
   const opacity=Math.min(1,(315-a.z)/122);
   const sun=(i+side)%3===0;
   // Desaturated underwater reflection and the glimmer of the sunlit cap.
   c.globalAlpha=.34*opacity;
   face(sun?'#ffd7cd':'#42699e',a.base,b.base,b.reflected,a.reflected);
   face('#beefff',a.base,b.base,b.p(2,2*water-b.cap),a.p(2,2*water-a.cap));
   c.globalAlpha=opacity;
   face('#87b4df',a.peak,b.peak,b.base,a.base);
   face(sun?'#f9fbff':'#bddeff',a.peak,b.peak,b.rock,a.rock);
   face(side>0?'#fff1ec':'#dff3ff',a.peak,a.rock,b.rock);
   face(sun?'#839ed1':'#668ec3',a.rock,b.rock,b.top,a.top);
   face('#a1bfe7',a.rock,a.top,b.top);
   face(sun?'#ffe7dc':'#e3f6ff',a.top,b.top,b.snow,a.snow);
   face(sun?'#b1b7d9':'#6388b5',a.lip,b.lip,b.base,a.base);
   face(side>0&&sun?'#ffc5b5':'#5276ac',a.lip,b.lip,b.base);
   face('#f9fdff',a.snow,b.snow,b.lip,a.lip);
   face('#b7fbff',a.p(0,water+.15),b.p(0,water+.15),b.p(-.35,water),a.p(-.35,water));
   // Snow-laden firs give the closer bank a clear size reference.
   if(noise(b.seed+47)>.45){
    const height=1.8+noise(b.seed+21)*2;
    for(let j=0;j<3;j++){
     const y=b.cap+.22+j*height*.23,r=height*(.31-.054*j);
     const crown=b.p(1.9,y+height*.54);
     face('#245a79',b.p(1.9-r,y),b.p(1.9+r,y),crown);
     face('#edfaff',b.p(1.9-r*.86,y+.11*height),b.p(1.9+r*.83,y+.11*height),crown)
    }
   }
  }
 }
 c.globalAlpha=1;
 // Narrow ripples break up the reflection. They move through the same
 // projection as the floes, with a small crosswind component.
 for(let j=0;j<235;j++){
  const z=(noise(j+175)*124+372-d)%124-2;
  const x=(j%2?1:-1)*(5+noise(j+67)*18)+.24*Math.sin(j+clock*1.7);
  const [u,v]=pt(x,water,z);
  if(u < -28 || u>568 || v>960)continue;
  const k=(v-H)/10.4,len=k*(.23+noise(j+91)*1.22);
  const sparkle=.5+.5*Math.sin(j*17.5+clock*2.2);
  c.fillStyle=j%7===0?'#fff8d997':j%3?'#bcffff68':'#007eb340';
  c.globalAlpha=.32+sparkle*.64;
  c.fillRect(u-len*.5,v,len,Math.max(.5,k*.044))
 }
 c.globalAlpha=1;
 // Leave the near tiles to the game. The distant strip overlaps the final
 // slab by a few units, even on frames where the last tile index changes.
 const r=W/2,z=53;
 const strip=(l,h,alt,paint)=>face(paint,vanish,pt(l,alt,z),pt(h,alt,z));
 face('#0d7db548',vanish,pt(-r+.35,water,-3),pt(r+1.1,water,-3));
 strip(-r,r,0,fade(H,322,'#d7f4ff','#fafcff','#d9f2ff'));
 for(const s of [-1,1]){
  strip(s*r,s*(r-.18),0,'#3a92c8');
  strip(s*(r-.35),s*(r-.59),0,'#83c7ec')
 }
 for(let i=Math.ceil((d+53)/4.7);i*4.7-d<150;i++){
  const near=i*4.7-d,far=near+4.7;
  if(i%2===0)face('#7ac5ef4a',pt(-r,0,near),pt(r,0,near),pt(r,0,far),pt(-r,0,far));
  face('#559fd07a',pt(-r,0,near),pt(r,0,near),pt(r,0,near+.47),pt(-r,0,near+.47))
 }
 c.restore()
}


// Local +Y is up, +Z points down the run. Pitch the camera without lateral yaw.
function makeSummit(rows,W,GAP,at,preferred,danger,reward){
 const tile=GAP/3;
 const stage=meshStage(864,1536,`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 uniform vec3 offset,extent;
 uniform vec2 turns,compression;
 uniform highp int mat;
 uniform float reflectPass;
 out vec3 V,N,P;
 mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 p=position*extent,n=normal/extent;
  if(mat==17){
   p.xz=rotate(.57*sin(turns.y*2.2))*p.xz;n.xz=rotate(.57*sin(turns.y*2.2))*n.xz;
  }
  p.yz=rotate(turns.x)*p.yz;n.yz=rotate(turns.x)*n.yz;
  p.xy=rotate(turns.y)*p.xy;n.xy=rotate(turns.y)*n.xy;
  if(mat==3&&extent.y>.6){
   // Rotate snow detail first, compress along the landing normal afterwards.
   vec3 axis=vec3(sin(compression.y),cos(compression.y),0.);
   float squash=1.-compression.x;
   float spread=inversesqrt(squash);
   p=p*spread+axis*dot(p,axis)*(squash-spread);
   n=n/spread+axis*dot(n,axis)*(1./squash-1./spread);
  }
  P=position;V=offset+p;N=normalize(n);
  if(mat==10){gl_Position=vec4(position.xy,1.,1.);return;}
  vec3 a=V-vec3(0.,8.95,-9.);
  if(reflectPass>.5)a.y=-3.46-V.y-8.95;
  float depth=-.362*a.y+.93218*a.z;
  float up=.93218*a.y+.362*a.z;
  gl_Position=vec4(a.x*680./270.,up*680./480.,depth-.78,depth);
 }`,`
 in vec3 V,N,P;
 uniform vec3 shade,extent,offset;
 uniform vec4 ball; // center x, height, radius, streak intensity
 uniform highp int mat;
 uniform float slot;
 uniform sampler2D lettering;
 uniform sampler2D lakeView;
 uniform vec2 motion;
 uniform float level;
 uniform float reflectPass;
 out vec4 color;
 float hash(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float noise3(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
 }
 vec3 ink(vec2 uv,vec3 base){
  vec2 index=vec2(mod(slot,8.),floor(slot/8.));
  vec4 decal=texture(lettering,(index+clamp(uv,vec2(.008),vec2(.992)))/8.);
  return mix(base,decal.rgb,decal.a);
 }
 void main(){
  if(mat==10){
   vec2 ray=vec2(P.x*.39706,P.y*.70588);
   float h=(.93218*ray.y-.362)*mix(1.,-1.,reflectPass);
   float height=clamp(h*3.5,0.,1.);
   vec3 sky=mix(vec3(1.,.901,.811),vec3(.35,.746,1.),smoothstep(-.03,.18,h));
   sky=mix(sky,vec3(.06,.48,.94),smoothstep(.12,.32,h));
   vec3 coord=vec3(ray.x*5.+motion.y*.008,h*14.,.61);
   float vapor=noise3(coord)*.56+noise3(coord*2.3)*.27+noise3(coord*4.4)*.13+.04*noise3(coord*9.);
   float cloud=smoothstep(.51,.62,vapor-.082*height);
   vec2 drift=vec2(ray.x+.315+.009*sin(motion.y*.086),h-.153);
   float bank=length(drift*vec2(2.22,6.5))-.49-.42*vapor;
   cloud=max(cloud,1.-smoothstep(.045,.24,bank));
   vec3 light=mix(vec3(.84,.767,.924),vec3(1.,.962,.878),smoothstep(.38,.64,vapor));
   sky=mix(sky,light,cloud*.86);
   sky+=vec3(.32,.135,.008)*exp(-length(vec2(ray.x+.291,h-.16))*5.);
   if(level==2.){
    vec2 sun=vec2(ray.x-.194,h-.146);
    float d=length(sun*vec2(1.,1.06));
    sky=mix(vec3(1.,.79,.38),vec3(.95,.32,.47),smoothstep(.018,.29,h));
    sky=mix(sky,vec3(.24,.144,.532),smoothstep(.16,.48,h));
    sky=mix(sky,vec3(1.,.71,.61),cloud*.59);
    sky+=vec3(.8,.55,.20)*exp(-d*14.);
    sky=mix(sky,vec3(1.,1.,.82),1.-smoothstep(.043,.045,d));
   }else if(level==3.){
    sky=mix(vec3(.34,.28,.65),vec3(.03,.076,.225),smoothstep(.005,.32,h));
    vec2 cell=vec2(ray.x,h)*89.;
    float star=step(.935,hash(vec3(floor(cell),13.)))*(1.-smoothstep(.026,.123,length(fract(cell)-.5)));
    sky+=star*(.62+.35*sin(motion.y*2.+cell.x));
    for(int k=0;k<2;k++){
     float f=float(k),u=ray.x*9.+motion.y*.26+f*3.47;
     float a=h-.15-.036*f-.047*sin(u)-.037*sin(u*1.93+.65);
     float band=smoothstep(-.025,.024,a)*exp(-max(0.,a)*11.);
     float streak=.8+.17*sin(u*41.)+.07*sin(u*83.);
     sky+=mix(vec3(.06,.85,.67),vec3(.43,.148,.69),f)*streak*band;
    }
   }
   color=vec4(sky,1.);return;
  }
  if(reflectPass>.5&&V.y< -1.73)discard;
  if(mat==11||mat==14||mat==15){
   // Light each facet from the same sun as the course, in world space.
   vec3 fn=normalize(cross(dFdx(V),dFdy(V)));
   if(fn.y<0.)fn=-fn;
   if(mat==15)fn=normalize(N);
   vec3 wp=V+vec3(0.,0.,motion.x);
   float dist=max(0.,V.z);
   float crag=noise3(wp*vec3(.30,.21,.30));
   float scatter=noise3(wp*vec3(.77,.48,.63));
   float sunlit=dot(fn,normalize(vec3(-.84,.7,-.31)));
   float ice=smoothstep(.36,.68,fn.y+.11*(crag-.5)+.16*(scatter-.55)+.19*smoothstep(18.,54.,V.y));
   float exposure=smoothstep(-.21,.96,sunlit);
   vec3 snow=mix(vec3(.41,.595,.923),vec3(1.,.942,.89),exposure);
   vec3 rock=mix(vec3(.18,.273,.49),vec3(.68,.54,.534),exposure);
   vec3 m=mix(rock,snow,ice);
   float alpenglow=smoothstep(14.,38.,V.y)*(.24+.76*exposure);
   m+=vec3(.22,.064,.009)*alpenglow;
   m*=.83+.17*smoothstep(-1.,10.,V.y)+.065*crag;
   if(mat==14){
    m=mix(m,vec3(.77,.9,1.),.18+.3*smoothstep(.5,.8,fn.y));
    m=mix(vec3(.33,.64,.76),m,smoothstep(-1.73,-.8,V.y));
   }
   if(mat==15){
    vec3 fir=mix(vec3(.028,.144,.214),vec3(.075,.36,.414),exposure);
    m=mix(fir,snow,smoothstep(.45,.54,N.y));
   }
   float air=1.-exp(-max(dist-32.,0.)*.00195);
   vec3 tint=mix(vec3(.55,.78,1.),vec3(.89,.923,1.),smoothstep(350.,1160.,dist));
   float mist=.24*(1.-smoothstep(0.,19.,V.y))*smoothstep(75.,275.,dist);
   m=mix(m,tint,min(.88,air+mist));
   if(level==2.)m=m*vec3(1.03,.76,.78)+vec3(.17,.053,.067)*exposure+vec3(.12,.01,.03)*mist;
   if(level==3.)m=m*vec3(.31,.45,.73)+vec3(.018,.155,.128)*exposure+.019;
   color=vec4(m,1.);return;
  }
  if(mat==12){
   // Sample the world mirrored across the water plane. Ripples stay registered
   // to the lake as the camera translates; highlights move independently.
   vec2 screen=gl_FragCoord.xy/vec2(864.,1536.);
   vec2 p=vec2(V.x,V.z+motion.x);
   float t=motion.y;
   float b=noise3(vec3(p*vec2(.26,1.46),t*.52));
   float a=noise3(vec3(p*vec2(.58,4.31)+vec2(.23*t,-.51*t),11.2));
   float wave=(a*.31+b*.69)-.5;
   float far=smoothstep(5.,115.,V.z);
   vec2 dUV=vec2(.017*(a-.5),.047*wave)*(1.-far*.77);
   vec3 mirror=texture(lakeView,screen+dUV).rgb;
   vec3 water=mix(vec3(.008,.49,.66),vec3(.035,.73,.808),smoothstep(1.,35.,V.z));
   if(level==2.)water=mix(vec3(.24,.28,.59),vec3(.51,.38,.68),b);
   if(level==3.)water=mix(vec3(.027,.08,.25),vec3(.02,.38,.52),b);
   water+=.063*wave;
   float bank=1.-smoothstep(4.25,5.65,abs(V.x));water*=1.-bank*.26;
   vec3 result=mix(water,mirror,.23+.55*far);
   float spec=smoothstep(.685,.83,.48*a+.52*b);
   result+=vec3(.25,.39,.43)*spec*(1.-far);
   float sunPath=exp(-abs(screen.x-(level==2.?.75:.182))*7.);
   result+=vec3(.53,.32,.162)*sunPath*smoothstep(.54,.926,b)*.70;
   result+=vec3(.38,.43,.53)*smoothstep(.902,.988,a)*(1.-far);
   if(level==2.)result+=vec3(.67,.32,.061)*sunPath*(.27+.85*b);
   if(level==3.)result+=vec3(.015,.11,.11)*sin(p.x*.77+wave*5.);
   color=vec4(result,1.);return;
  }
  if(mat==13||(mat==0&&V.z>59.)){
   // Continuous continuation to the perspective vanishing point.
   float z=V.z+motion.x;
   float edge=abs(P.x);
   float dx=fwidth(P.x);
   float stripe=smoothstep(.864-dx,.92+dx,edge);
   float inset=1.-smoothstep(.021,.037+dx,abs(.88-edge));
   float seam=abs(fract(z/${tile.toFixed(6)})-.5);
   float join=(1.-smoothstep(.006,.086,seam))*(1.-smoothstep(99.,211.,V.z));
   vec3 bed=mix(vec3(.66,.82,.931),vec3(.97,.997,1.),smoothstep(59.,248.,V.z));
   bed+=vec3(.09,.09,.069)*inset;
   bed=mix(bed,vec3(.13,.49,.75),stripe*(.42+.56*smoothstep(58.,142.,V.z)));
   bed*=1.-.17*join;
   color=vec4(bed,1.);return;
  }
  // Raised mint lane, visible against the ice in motion and at phone scale.
  if(mat==16){
   vec2 q=abs(P.xz)-vec2(.79,.86);
   float edge=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.);
   if(edge>.12)discard;
   vec3 green=mix(vec3(.00,.57,.32),vec3(.02,.86,.45),.45+.35*P.z);
   float tip=P.z+abs(P.x)*.56;
   float stripe=abs(fract((tip-.20)*1.55)-.5);
   float mark=(1.-smoothstep(.16,.20,stripe))*(1.-smoothstep(.59,.63,abs(P.x)));
   mark*=step(-.64,tip)*step(tip,.84);
   green=mix(green,vec3(.99,1.,.84),mark);
   green=mix(green,vec3(.78,1.,.80),smoothstep(-.024,.012,edge));
   green=mix(green,vec3(.00,.39,.32),smoothstep(.04,.07,edge));
   color=vec4(green,1.);return;
  }
  vec3 n=normalize(N);
  vec3 eye=normalize(vec3(0.,8.95,-9.)-V);
  vec3 sun=normalize(vec3(-.59,.89,.25));
  float light=dot(n,sun);
  float lit=smoothstep(-.35,.94,light);
  vec3 halfV=normalize(sun+eye);
  float shine=pow(max(0.,dot(n,halfV)),28.);
  float fres=pow(1.-max(0.,dot(n,eye)),3.);
  vec3 env=mix(vec3(.50,.63,.83),vec3(1.,.98,.93),.47+.46*n.y);
  vec3 base=shade*(env*.73+.48*lit)+shine*.16;
  float haze=mat==0?.16*smoothstep(18.,58.,V.z):smoothstep(18.,82.,V.z);
  vec3 warm=vec3(1.,.90,.79);
  if(mat==17){
   float f=abs(normalize(N).x);
   base=mix(vec3(.91,.30,.018),vec3(1.,.86,.08),.55+.44*light);
   if(abs(P.z)<.16)base=vec3(.82,.30,.005)*(.69+.38*lit);
   else if(abs(P.z)<.24)base=vec3(1.,.93,.45)*(.83+.30*lit);
   else base+=vec3(.3,.19,.036)*f;
   base+=vec3(.9,.83,.47)*pow(max(0.,dot(n,halfV)),10.);
   haze*=.45;
  }else if(mat==18){
   base=vec3(.11,.065,.155)*(.65+lit)+shine*.39+fres*.22;
   float band=smoothstep(.60,.72,abs(P.y));
   base=mix(base,vec3(.94,.036,.095)*(.54+.6*lit),band);
   float crosshair=abs(abs(P.x)-abs(P.y));
   if(P.z<-.65&&abs(P.x)<.39&&abs(P.y)<.39&&crosshair<.15)base=vec3(1.,.915,.75);
   if(abs(abs(P.y)-.49)<.067)base=vec3(1.,.04,.02)*(.9+.27*sin(motion.y*9.));
   haze*=.45;
  }else if(mat==19){
   base=vec3(.92,.027,.078)*(.63+.58*lit)+shine*.46;
  }else if(mat==0){
   // Snow-covered planks. Blue ice is exposed along the cut edges.
   float grain=hash(floor(P*vec3(700.,100.,340.)));
   float a=noise3(P*vec3(8.,3.,4.)+2.+slot);
   float b=noise3(P*vec3(18.,4.,9.)+3.+slot);
   float snow=smoothstep(.32,.82,n.y+.22*a-.14);
   vec3 ice=mix(vec3(.06,.35,.63),vec3(.43,.86,1.),.55+.25*light+.15*P.y);
   vec3 frost=mix(vec3(.41,.69,.89),vec3(.90,.975,1.),.50+.16*a+.19*b+.10*grain);
   frost-=vec3(.139,.084,.035)*smoothstep(.72,.78,b);
   frost+=smoothstep(.76,.85,a)*.14;
   frost*=.94+.06*P.z;
   frost+=.085*smoothstep(.62,.96,abs(P.x));
   float edge=smoothstep(.86,.99,max(abs(P.x),abs(P.z)));
   base=mix(ice,frost,snow)+.036*shine;
   base*=1.-edge*.065;
   if(n.y>.87){
    float iceLine=abs(abs(P.x)-.91);
    float s=sin(P.z*14.+iceLine*3.);
    base=mix(base,vec3(1.),(1.-smoothstep(.03,.04,iceLine))*.85);
    float arrow=abs(P.z-abs(P.x)*(-1.5)+.35);
    if(arrow<.095&&abs(P.x)<.145)base+=.11;
   }
   if(abs(P.x)>.881&&abs(P.x)<.925&&n.y>.62){
    base=mix(base,vec3(.23,.63,.86),.7+.24*sin(P.z*16.+abs(P.x)*15.));
   }
   float ridge=smoothstep(.63,.66,abs(P.x))*(1.-smoothstep(.66,.69,abs(P.x)));
   base+=.05*ridge;
  }else if(mat==1){
   // Candy clearcoat on the arithmetic gates, deep tinted bevel and a frost cap.
   float grit=noise3(P*vec3(6.,2.,5.));
   base=shade*(.54+.088*n.y+.20*lit+.105*P.y+.06*grit);
   base+=vec3(.04,.095,.14)*(.6+.4*P.y);
   base+=mix(vec3(.12,.13,.15),vec3(.29,.27,.28),grit)*smoothstep(.69,1.,n.y);
   base+=shine*.32+fres*.17;
   base+=.14*smoothstep(.67,.95,P.y);
   if(n.y<.7){
    base*=1.-.26*smoothstep(.28,.94,P.x);
    base+=.12*pow(max(0.,1.-abs(P.y-.48)),12.);
    base+=.08*pow(max(0.,1.-abs(P.y+.64)),9.);
   }
   if(n.y>.88&&slot>=0.)base=ink(vec2(.5+P.x*.62,.47-P.z*.615),base);
  }else if(mat==2){
   // Lacquered bumper with a recessed crown, side print and two concentric flanges.
   float stripe=pow(max(0.,dot(n,normalize(vec3(-.52,.04,-.85)))),31.);
   vec3 red=shade*mix(vec3(.49,.32,.45),vec3(1.16,1.19,1.14),clamp(.46+.45*light+.18*P.y,0.,1.));
   base=red+vec3(.31,.24,.20)*stripe+shine*.30+vec3(.20,.04,.045)*pow(max(0.,n.x),6.);
   if(P.y<-.7)base*=.70;
   if(P.y>.73&&n.y>.35){
    float a=length(P.xz);
    base=mix(shade,shade*vec3(.43,.2,.34),smoothstep(.38,.84,a)*.88);
    base*=.96-.31*P.z;
    base+=.127*(1.-smoothstep(.015,.04,abs(a-.5)));
   }
   base+=.12*pow(max(0.,dot(n,normalize(vec3(-.68,.045,-.76)))),160.);
   if(n.z<-.39&&abs(P.y)<.72&&slot>=0.){
    float longitude=atan(P.x,-P.z);
    base=ink(vec2(.5+longitude*.43,.5-(P.y-.045)*max(.59,extent.y*.58)),base);
   }
  }else if(mat==3){
   // Object-space packed snow. Coarse dimples and crystal roughness rotate with the ball.
   float cells=noise3(P*4.2);
   float cracks=noise3(P*13.+2.);
   float powder=noise3(P*51.);
   float grain=hash(floor(P*94.));
   float rough=(cells-.5)*.48+(cracks-.5)*.21+(powder-.5)*.17;
   float diffuse=smoothstep(-.37,1.02,light+rough*.82);
   vec3 ice=mix(vec3(.13,.31,.58),vec3(.83,.94,1.),.53+.53*n.y);
   base=mix(ice,vec3(1.,.995,.95),diffuse);
   base*=.952+rough*.25+.054*grain-.12*smoothstep(.66,.78,cells);
   base+=.067*smoothstep(.77,.95,powder);
   base+=.07*pow(max(0.,dot(n,normalize(vec3(-.37,.67,-.63)))),6.);
   base+=.11*shine+vec3(.29,.37,.45)*fres;
   base+=vec3(.22,.22,.25)*smoothstep(.87,.98,grain)*smoothstep(.2,.9,cracks);
   base*=.78+.22*smoothstep(-1.,-.55,n.y);
   if(extent.y>.6)base+=fres*vec3(.68,.36,.025)*ball.w;
   else base=mix(vec3(.30,.66,.89),base,smoothstep(.03,.25,dot(n,eye)));
  }else if(mat==4){
   // Projected contact and directional occlusion on the track only.
   if(abs(V.x)>4.23)discard;
   vec2 r=P.xz;
   float f=slot==1.?length(r):length(max(abs(r)-vec2(.64,.56),0.))/.4;
   float opacity=shade.r*(1.-smoothstep(.46,1.,f));
   color=vec4(vec3(.055,.18,.36)*opacity,opacity);return;
  }else if(mat==5){
   base=shade*(.69+.18*n.y+.33*lit)+warm*shine*.21;
   if(slot>=0.&&n.z<-.65)base=ink(vec2(.5+P.x*.46,.5-P.y*.46),base);
  }else if(mat==6){
   base=mix(vec3(.07,.19,.32),vec3(.77,.89,.98),smoothstep(-.1,1.,n.y));
   base+=vec3(.35,.34,.30)*lit+shine*.31;
  }else if(mat==8){
   // Icicles and faceted floes, cool below the waterline.
   base=mix(vec3(.075,.39,.71),vec3(.46,.87,.99),.35+.32*P.y+.35*lit);
   base+=.14*shine+.10*fres;
   if(n.y>.73)base=vec3(.81,.934,.998)+.12*light;
  }else if(mat==9){
   float wave=sin(atan(P.z,P.x)*5.)*.14;
   vec3 pine=mix(vec3(.03,.15,.23),vec3(.04,.45,.53),.28+.68*lit);
   vec3 snow=mix(vec3(.47,.71,.92),vec3(1.,1.,.97),.22+.78*lit);
   base=mix(pine,snow,smoothstep(-.22,.01,P.y+wave));
   base*=.89+.11*light+.085*P.y;
   base+=.11*shine;
  }else if(mat==7){
   base=shade*(.60+.49*lit+.12*n.y)+shine*.15;
  }
  if(mat==0)base=mix(base,vec3(.70,.855,.969),smoothstep(32.,62.,V.z)*.79);
  if(mat!=3&&ball.z>.01){
   vec3 diff=V-vec3(ball.x,ball.y,0.);
   vec3 ray=diff+sun*max(0.,-dot(diff,sun));
   float pen=.10+ball.y*.13;
   float shadow=1.-smoothstep(ball.z*.72,ball.z+pen,length(ray));
   float ao=1.-smoothstep(.89*ball.z,1.53*ball.z,length(diff));
   base*=vec3(1.)-vec3(.51,.40,.24)*shadow-vec3(.51,.44,.24)*ao;
  }
  color=vec4(mix(base,vec3(.65,.87,1.),haze*.91),1.);
 }`);
 if(!stage)return null;
 const {g,surface,grid,mesh,globe,texture,uniform,clear}=stage;
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1024;
 const labels=atlas.getContext('2d'),slots=new Map();
 function decal(v){
  if(slots.has(v))return slots.get(v);
  const id=slots.size;
  slots.set(v,id);labels.save();labels.translate(128+(id%8)*256,64+Math.floor(id/8)*128);
  let minus=v<0,wall=typeof v==='string'&&/^\d+$/.test(v),jump=v==='JUMP',times=v==='×2';
  const str=minus?'−'+Math.abs(v):wall||jump||times?v:'+'+v;
  labels.textAlign='center';labels.textBaseline='middle';labels.lineJoin='round';
  labels.font='1000 110px Arial';
  const ink=minus?'#ffffff':wall?'#fff8aa':jump?'#005857':times?'#8a3608':'#05377a';
  const line=minus?'#8c1027':wall?'#832133':'#ffffff';
  labels.scale((minus?222:210)/labels.measureText(str).width,minus?.84:jump?.88:1.04);
  labels.strokeStyle=line;labels.lineWidth=minus?9:11;labels.strokeText(str,0,4);
  labels.fillStyle=ink;labels.fillText(str,0,4);labels.restore();return id
 }
 rows.flat().forEach(decal);
 let wallText='200',wallSlot=decal(wallText);
 const atlasTexture=texture(atlas);
 function setWall(value){
  const next=String(value);
  if(next===wallText)return;
  // The last cell is reserved for the current wall, including on repeated runs.
  slots.delete(wallText);
  labels.clearRect(wallSlot%8*256,Math.floor(wallSlot/8)*128,256,128);
  wallText=next;wallSlot=decal(next);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,atlasTexture);
  g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,atlas);
  g.generateMipmap(g.TEXTURE_2D)
 }
 const U={};for(const name of ['offset','extent','turns','slot','mat','shade','ball'])U[name]=uniform(name);
 // Form a box from six gridded faces, projected onto a rounded inner hull.
 function bevelBox(dx,dy,dz,r){
  const h=[dx,dy,dz],v=[],idx=[];
  for(let a=0;a<3;a++)for(let sign of [-1,1]){
   const b=(a+1)%3,k=(a+2)%3;
   const steps=s=>[-s,-s+r*.18,-s+r*.48,-s+r,s-r,s-r*.48,s-r*.18,s];
   const A=steps(h[b]),B=steps(h[k]);
   for(let j=0;j<B.length;j++)for(let i=0;i<A.length;i++){
    const p=[];p[a]=sign*h[a];p[b]=A[i];p[k]=B[j];
    const center=p.map((x,t)=>Math.max(-h[t]+r,Math.min(h[t]-r,x)));
    const normal=p.map((x,t)=>x-center[t]),len=Math.hypot(...normal);
    const n=normal.map(x=>x/len),id=v.length/6;
    v.push(...center.map((x,t)=>(x+r*n[t])/h[t]),...n.map((x,t)=>x*h[t]));
    if(i>0&&j>0)idx.push(id-9,id-8,id,id-9,id,id-1)
   }
  }
  return mesh(v,idx)
 }
 function turn(points,sections=48){
  return grid(sections,points.length-1,(u,v,i,j)=>{
   const [r,y,nx,ny]=points[j],a=2*Math.PI*u,h=Math.sin(a),k=-Math.cos(a);
   return [h*r,y,k*r,h*nx,ny,k*nx]
  })
 }
 const bumper=turn([[0,-1,0,-1],[.84,-1,.1,-1],[.97,-.94,.84,-.37],[1,-.78,1,0],[.947,-.69,1,0],[.947,.65,1,0],[1,.76,1,0],[.99,.86,.74,.68],[.90,.91,.35,.9],[.8,.83,-.3,1],[.6,.80,0,1],[0,.80,0,1]]);
 const lip=turn([[.75,.84,-.85,.2],[.79,.98,-.52,.8],[.89,1,0,1],[.99,.966,.7,.67],[1.018,.874,1,0],[1,.793,.9,-.37],[.95,.752,.3,-.84]]);
 const rim=turn([[1,-1,1,0],[1,1,1,0]]);
 // Polygonal ice islands in world space. Side faces use separate normals.
 function floeShape(seed){
  const v=[],ix=[],q=[],n=8;
  for(let i=0;i<n;i++){
   const a=(i+seed*.1)*2*Math.PI/n,r=.9+.15*Math.sin(7*i+seed);
   q.push([r*Math.cos(a),r*Math.sin(a)])
  }
  for(let i=0;i<n;i++){
   const [x,z]=q[i],[u,w]=q[(i+1)%n],vp=v.length/6;
   v.push(0,1,0,0,1,0,x,1,z,0,1,0,u,1,w,0,1,0);
   ix.push(vp,vp+1,vp+2);
   const nx=w-z,nz=x-u;
   v.push(x,1,z,nx,.10,nz, u,1,w,nx,.10,nz,x*.91,-1,z*.91,nx,.10,nz,u*.91,-1,w*.91,nx,.10,nz);
   ix.push(vp+3,vp+4,vp+5,vp+4,vp+5,vp+6)
  }
  return mesh(v,ix)
 }
 const islands=[floeShape(3),floeShape(7),floeShape(10)];
 const fir=turn([[0,-.91,0,-1],[.85,-.95,.2,-.82],[1,-.69,.99,-.21],[.91,-.27,.91,.4],[.78,-.11,.9,.44],[.69,.11,.84,.42],[.055,1,.78,.52],[0,1,0,1]],12);
 const orb=globe(52,36),pickup=globe(20,12),cube=bevelBox(2.04,.48,1.66,.34),narrow=bevelBox(1.31,.48,1.66,.32);
 // Faceted enamel star and a separate crown of conical spikes around a mine core.
 function facets(build){
  const vertices=[],indices=[];
  build((a,b,c)=>{
   const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i]);
   const n=[y*w-z*v,z*u-x*w,x*v-y*u];
   const k=Math.sign(n[0]*a[0]+n[1]*a[1]+n[2]*a[2])/(Math.hypot(...n)||1);
   for(const p of [a,b,c]){indices.push(vertices.length/6);vertices.push(...p,...n.map(t=>t*k))}
  });
  return mesh(vertices,indices)
 }
 const starShape=facets(triangle=>{
  const ring=(i,r,z)=>{
   const a=i*Math.PI/5;r*=i%2?.51:1;
   return [r*Math.sin(a),r*Math.cos(a),z]
  };
  for(let i=0;i<10;i++){
   const j=i+1;
   for(let s of [-1,1]){
    const a=ring(i,.84,s*.24),b=ring(j,.84,s*.24),q=ring(i,1,s*.145),p=ring(j,1,s*.145);
    triangle([0,0,s*.475],a,b);triangle(a,b,p);triangle(p,q,a);
   }
   const a=ring(i,1,.145),b=ring(j,1,.145),q=ring(i,1,-.145),p=ring(j,1,-.145);
   triangle(a,b,p);triangle(a,p,q)
  }
 });
 const spikes=facets(triangle=>{
  for(let i=0;i<10;i++){
   const t=i*Math.PI/5,u=Math.cos(t),v=Math.sin(t);
   const base=a=>[.81*u-.24*v*Math.cos(a),.81*v+.24*u*Math.cos(a),.24*Math.sin(a)];
   for(let j=0;j<8;j++)triangle(base(j*Math.PI/4),base((j+1)*Math.PI/4),[1.48*u,1.48*v,0])
  }
 });
 const block=bevelBox(4.3,.56,2.33,.245),brick=bevelBox(.7,.48,.41,.10);
 const plane=grid(1,1,(u,v)=>[2*u-1,0,2*v-1,0,1,0]);
 const cap=bevelBox(2.1,1.18,.17,.16);
 const flag=grid(1,1,(u,v)=>[2*u-1,2*v-1,0,0,0,-1]);
 const coil=grid(66,7,(t,v)=>{
  const a=t*Math.PI*6,b=v*Math.PI*2,r=.75+.24*Math.cos(b);
  return [Math.cos(a)*r,t*2-1+.13*Math.sin(b),Math.sin(a)*r,Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)]
 });
 const white=[.995,1,1],blue=[.05,.69,1],yellow=[1,.66,.005],mint=[.02,.88,.54],crimson=[.94,.093,.16],navy=[.08,.16,.29];
 function put(shape,kind,sx,sy,sz,xx,yy,zz,tint=white,slot=-1,roll=0,lean=0){
  g.uniform3f(U.offset,xx,yy,zz);g.uniform3f(U.extent,sx,sy,sz);
  g.uniform2f(U.turns,roll,lean);g.uniform3fv(U.shade,tint);
  g.uniform1i(U.mat,kind);g.uniform1f(U.slot,slot);shape()
 }
 function projector(x,y,z){
  const k=680/(.93218*(z+9)+.362*(8.95-y));
  return [270+x*k,480+((8.95-y)*.93218-.362*(z+9))*k,k]
 }
 const landscape=alpineValley(stage);
 const pos=(j,n)=>W*((j+.5)/n-.5);
 function render(s){
  const {d,x,rollR,hopY,index,taken,clock,mode,angle,tilt,pop,mass,boost,squeeze,bank,roundEnd,finish,goal,guide}=s;
  setWall(goal);
  const radius=rollR*(1+pop*.19);
  const centerY=hopY+radius*(1-squeeze);
  g.uniform2f(uniform('compression'),squeeze,bank);
  const nearby=()=>{
  for(let i=-1;i<16;i++){
   const k=Math.floor(d/4.4)+i,side=k%2===0?-1:1;
   const z=k*4.4+1.45-d,x=side*(7.45+1.05*Math.cos(k*2.33));
   if(z<-1.8||z>65)continue;
   const big=(k%5===2||k%5===0),w=big?1.68:.72+.39*Math.sin(k*17.8);
   const h=big?.47:.22;
   put(islands[Math.abs(k)%3],8,w,h,w*.91,x,-1.72,z);
   if(big){
    const size=.89+.17*Math.sin(k*37),base=-1.72+h;
    put(rim,7,.13,.41,.13,x,base+.4,z,[.24,.23,.30]);
    for(let j=0;j<3;j++){
     const r=size*(1.15-j*.22);
     put(fir,9,r,size*(.92-j*.061),r,x,base+size*(1.18+j*.71),z);
    }
    put(orb,7,.42,.21,.36,x+side*.53,base+.04,z-.49,[.86,.94,1]);
   }
  }
  };
  const lastSlab=Math.floor((d+116)/tile);
  g.uniform1f(uniform('level'),s.level);
  landscape(put,d-s.origin,clock,nearby,W,lastSlab*tile-d+1.94);
  nearby();
  g.uniform4f(U.ball,x,centerY,mass?radius:0,Math.min(1,boost*2));
  for(let i=lastSlab;i>=Math.floor((d-5)/tile);i--){
   put(block,0,W*.5,.56,tile/2-.165,0,-.56,i*tile-d,white,(i%8)*.592);
  }
  if(guide<roundEnd){
   const n=rows[guide].length;
   put(plane,16,n===2?1.58:1.26,1,2.1,pos(preferred(guide,mass),n),.035,at(guide)-d-3.39)
  }
  const gates=[];
  for(let i=Math.max(0,index-1);i<=Math.min(index+5,roundEnd-1);i++){
   const z=at(i)-d;
   if(z<-4.1)continue;
   const arr=rows[i],w=W/arr.length;
   arr.forEach((v,j)=>{
    if(taken[i]===j)return;
    gates.push({v,x:pos(j,arr.length),w,z,j,i})
   })
  }
  // Soft ground occlusion and the longer shadow of each gate top.
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
  for(const a of s.air)put(plane,4,1.12,1,.82,a.x,.06,a.z,[a.high?.19:.51,0,0],1);
  for(const item of gates){
   const {x,w,z,v}=item,red=v<0;
   put(plane,4,red?1.72:w*.59,1,red?1.66:2.06,x,.016,z,[.77,0,0],red?1:0);
   put(plane,4,red?1.58:w*.56,1,red?1.58:1.91,x+(red?1.0:.57),.017,z-(red?.65:.33),[.425,0,0],red?1:0);
  }
  g.depthMask(true);g.disable(g.BLEND);
  for(const item of gates){
   const {x,w,z,v,i}=item;
   if(v<0){
    const {tier,height}=danger(v),h=height/2;
    const tone=tier===1?[1,.73,.025]:tier===2?[1,.37,.025]:[1,.085,.13];
    put(bumper,2,1.26,h,1.26,x,h,z,tone,decal(v));
    put(lip,5,1.26,h,1.26,x,h,z,[.86,.93,.99]);
    for(let r=1;r<tier;r++)put(rim,5,1.207,.05,1.207,x,height*(.09+r*.07),z,[1,.92,.73]);
   }else{
    const jump=v==='JUMP',lift=jump?.55+.15*Math.sin(clock*7):0;
    if(jump)for(const side of [-1,1]){
     put(coil,6,.255,lift*.5,.255,x+side*1.29,lift*.5,z-1.06)
    }
    put(w>3?cube:narrow,1,w*.5-.09,.48,1.66,x,.48+lift,z,jump?mint:v==='×2'?yellow:blue,decal(v));
    if(!jump){
     const count=reward(v,i,mass),r=w>3?.435:.36;
     for(let j=0;j<count;j++){
      const px=x+(j-(count-1)*.5)*r*2.10;
      put(pickup,7,r*.92,.025,r*.83,px+.08,.961,z+1.17,[.18,.51,.69]);
      put(pickup,3,r,r,r,px,.96+r,z+1.23,white,-1,clock*.57,0)
     }
    }
   }
  }
  for(const a of s.air){
   if(a.kind==='star'){
    put(starShape,17,1.05,1.05,1.05,a.x,a.y,a.z,yellow,-1,.25,a.spin*.52)
   }else{
    put(pickup,18,.79,.79,.79,a.x,a.y,a.z,navy,-1,.21,Math.sin(a.spin)*.13);
    put(spikes,19,.79,.79,.79,a.x,a.y,a.z,crimson,-1,.21,a.spin*.54)
   }
  }
  const zz=finish-d;
  if(zz<55&&zz>-4){
   if(mode!=='finish'&&mode!=='win'){
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)put(brick,7,.706,.49,.41,(i-2.5)*1.425,.5+j*1.01,zz,crimson);
    put(cap,5,2.08,1.22,.17,0,1.54,zz-.46,[1,.71,.11]);
    put(cap,5,1.97,1.10,.17,0,1.54,zz-.50,[.68,.08,.16],wallSlot)
   }
   for(const side of [-1,1]){
    put(rim,6,.13,3,.13,side*4.14,3,zz);put(orb,7,.235,.235,.235,side*4.14,6,zz,yellow);
   }
   for(let i=0;i<18;i++)for(let j=0;j<2;j++)put(flag,7,.232,.233,1,(i-8.5)*.460,5.46-j*.463,zz,(i+j)%2?navy:white)
  }
  if(mass>0)put(orb,3,radius,radius,radius,x,centerY,0,white,-1,angle,-tilt*.33);
  const [u,v,k]=projector(x,centerY,0);
  return {u,v,r:k*radius,surface}
 }
 return {render,projector,valid:()=>!g.isContextLost()}
}
