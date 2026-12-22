// One batched glass pass. The painted atlas carries refraction colour and the
// curved surface normal adds a moving specular lobe and rim as a piece rolls.
window.makeGlass = function(canvas,pets,ratio){
 const coords=[[94,15,364,552],[539,88,443,457],[1011,109,475,424],[20,620,483,335],[521,566,468,426],[1004,573,498,422]];
 const sizes=[[46,62],[55,57],[61,54],[59,44],[55,55],[61,51]];
 const g=canvas.getContext('webgl2',{alpha:true,depth:false,antialias:false,stencil:false,premultipliedAlpha:true});
 let list=[],batch=null;
 const cpu=()=>{
  const copy=canvas.cloneNode(false);
  canvas.replaceWith(copy);canvas=copy;
  const c=copy.getContext('2d');
  c.scale(ratio,ratio);c.imageSmoothingQuality='high';
  batch={name:'Canvas2D',flush(){
   c.clearRect(0,0,540,960);c.save();c.beginPath();c.rect(29,238,482,484);c.clip();
   for(const it of list){
    const [k,x,y,w,h,rot,op]=it,[a,b,u,v]=coords[k];
    c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=op;
    c.drawImage(pets,a/2,b/2,u/2,v/2,-w*.5,-h*.5,w,h);c.restore()
   }
   c.restore()
  }};
 };
 function init(){
  const pr=g.createProgram();
  const compile=(type,src)=>{
   const sh=g.createShader(type);
   g.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
   g.attachShader(pr,sh)
  };
  compile(g.VERTEX_SHADER,'layout(location=0) in vec2 pos;layout(location=1) in vec2 uv;layout(location=2) in vec2 xy;layout(location=3) in vec3 props;out vec2 tex;out vec2 q;out vec3 m;void main(){gl_Position=vec4(pos.x/270.-1.,1.-pos.y/480.,0.,1.);tex=uv;q=xy;m=props;}');
  compile(g.FRAGMENT_SHADER,[
   'uniform sampler2D atlas;uniform float tm; in vec2 tex;in vec2 q;in vec3 m;out vec4 outCol;',
   'void main(){',
   ' vec4 s=texture(atlas,tex,-.42); if(s.a<.01)discard;',
   ' vec2 p=(q-vec2(0.,.12))*.87;',
   ' vec3 n=normalize(vec3(p,sqrt(max(.035,1.-dot(p,p)))));',
   ' vec3 light=normalize(vec3(-.44+.045*sin(tm*.8+m.y)+m.z*.22,-.55,.88));',
   ' float sheen=pow(max(dot(n,light),0.),23.);',
   ' float edge=pow(1.-n.z,1.6);',
   ' vec3 col=mix(vec3(dot(s.rgb,vec3(.299,.587,.114))),s.rgb,1.14)*(.97-.12*edge);',
   ' float foot=(1.-texture(atlas,tex+vec2(0.,.040)).a)*texture(atlas,tex+vec2(0.,.013)).a*smoothstep(.26,.9,q.y);',
   ' col+=vec3(.86,.96,1.)*(sheen*(.085+.04*abs(m.z))+.14*foot);',
   ' float a=s.a*m.x;outCol=vec4(min(vec3(1.),col)*a,a);}'
  ].join('\n'));
  g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));
  g.useProgram(pr);g.bindTexture(g.TEXTURE_2D,g.createTexture());
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,pets);
  g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.enable(g.SCISSOR_TEST);g.scissor(29*ratio,238*ratio,482*ratio,484*ratio);
  const data=new Float32Array(96*6*9),angle=g.getUniformLocation(pr,'tm');
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,data.byteLength,g.DYNAMIC_DRAW);
  for(let j=0;j<4;j++){g.enableVertexAttribArray(j);g.vertexAttribPointer(j,j===3?3:2,g.FLOAT,false,36,j*8)}
  const corners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];
  batch={name:'WebGL2',flush(time){
   g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.uniform1f(angle,time);
   let p=0;
   for(const [k,x,y,w,h,rot,op,phase,tilt] of list){
    const [a,b,u,v]=coords[k],co=Math.cos(rot),si=Math.sin(rot);
    for(const [i,j] of corners){
     data[p++]=x+(i*w*co-j*h*si)*.5;data[p++]=y+(i*w*si+j*h*co)*.5;
     data[p++]=(a+(i+1)*u*.5)/1536;data[p++]=(b+(j+1)*v*.5)/1024;
     data[p++]=i;data[p++]=j;data[p++]=op;data[p++]=phase;data[p++]=tilt
    }
   }
   g.bufferSubData(g.ARRAY_BUFFER,0,data,0,p);g.drawArrays(g.TRIANGLES,0,p/9)
  }};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cpu()},{once:true})
 }
 if(g)try{init()}catch(e){cpu()}else cpu();
 return {coords,sizes,get name(){return batch.name},add(...v){list.push(v)},flush(t){batch.flush(t);list.length=0}}
};

