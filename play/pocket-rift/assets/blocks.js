// Pocket Rift • modular harbour architecture. All models rest on local y=0.
(() => {
 'use strict';
 const PI=Math.PI, chalk='#fff4dd', foam='#f6fcff', ink='#24385a', slate='#455775',
       glass='#246897', cyan='#62d6f1', sun='#ffc237', red='#ed4540', wine='#a82e39';
 function around(m,n,draw,phase=0) {
   for(let i=0;i<n;i++){
     m.push(0,0,0,0,phase+i*2*PI/n);
     draw(i);m.pop();
   }
 }
 function fan(m,x,y,z,s) {
   m.push(x,y,z,0,0,0,s);
   m.bevel(0,.26,0,1.2,.52,1.2,.1,'#d3e2e5');
   m.cyl(0,.53,0,.45,.45,.06,10,slate);
   m.cyl(0,.58,0,.16,.2,.08,8,'#bccbd5');
   m.pop();
 }
 // Roof mascots are dimensional objects, readable from above.
 function sign(m,t) {
   m.push(0,2.69,0,0,-.25);
   if(t===0){
     m.cyl(0,.07,0,1.04,.84,.15,14,'#ffda80');
     m.cyl(0,.57,0,.75,.54,.96,14,foam);
     m.cyl(0,1.05,0,.64,.64,.035,14,'#613324');
     m.ball(-.21,1.07,.16,.45,.04,.22,'#eca972',0,.62);
     m.ball(-.07,1.07,-.11,.44,.04,.2,'#eca972',0,.35);
     m.box(.89,.35,0,.59,.19,.23,chalk,0,0,.17);
     m.box(.9,.86,0,.59,.19,.23,foam,0,0,-.12);
     m.box(1.16,.61,0,.18,.5,.22,foam);
   }else if(t===1){
     m.push(0,.14,0,.16,0,-.18,.83);
     m.cyl(0,.15,0,.55,.3,.72,10,'#ed9537');
     m.cyl(0,.46,0,.59,.59,.16,10,'#ffd37d');
     m.ball(-.41,.69,0,1.1,1,1.07,'#ff76a0');
     m.ball(.37,.7,.04,1.08,.99,1.03,'#51e5bf');
     m.ball(-.05,.97,-.17,.94,.81,.94,chalk);
     m.ball(.1,1.35,-.14,.37,.37,.37,red);
     m.pop();
   }else{
     m.cyl(0,.05,0,.91,.97,.1,14,chalk);
     m.cyl(0,.17,0,.83,.82,.18,13,'#e68728');
     m.cyl(0,.31,0,.94,.87,.14,11,'#81c936');
     m.cyl(0,.46,0,.83,.86,.22,13,'#692e26');
     m.box(0,.57,0,1.45,.1,1.45,sun,0,.28);
     m.cyl(0,.76,0,.78,.92,.32,14,'#ffad33');
     m.cyl(0,.99,0,.46,.78,.16,14,'#ffbe4b');
     for(const [x,z] of [[.15,-.25],[.24,.17],[-.25,.07]])m.box(x,1.076,z,.07,.027,.16,chalk,0,3*x);
   }
   m.pop();
 }
 function shop(m,k){
   const t=k%5;
   const roof=['#098b91','#f55183','#f4513a','#e25b3c','#2b8dcc'][t];
   const wall=['#ffe2ae','#ffc6cf','#ffad53','#fff0c6','#fefaf2'][t];
   const cottage=t>=3;
   m.bevel(0,.14,0,4.46,.28,4.4,.28,chalk);
   m.bevel(0,.34,-.2,4.12,.23,3.87,.19,roof);
   m.bevel(0,1.36,-.2,4,1.96,3.76,.18,wall);
   for(const s of [-1,1]){
     for(const z of [-1,.6]){
       m.box(s*2,1.47,z,.07,1.17,1.03,glass);
       m.box(s*2,1.8,z,.09,.26,1.03,cyan);
       m.box(s*2,.87,z,.19,.14,1.22,chalk);
     }
     m.box(s*1.08,1.39,-2.09,1.12,1.15,.07,glass);
   }
   m.box(.94,1.13,1.7,.98,1.81,.13,ink);
   m.box(.94,1.29,1.78,.78,1.29,.08,glass);
   m.box(.66,1.12,1.85,.08,.36,.09,sun);
   m.box(-.92,1.41,1.71,1.56,1.23,.09,glass);
   m.box(-.92,1.76,1.77,1.48,.35,.04,cyan);
   m.box(-.92,1.41,1.81,.1,1.25,.08,chalk);
   m.box(-.92,.79,1.74,1.7,.13,.3,chalk);
   if(cottage){
     // Ridge parallel to the storefront. Stepped courses overlap at the eaves.
     const angle=.59;
     for(const s of [-1,1]){
       m.tri([2*s,2.32,-2.08],[2*s,2.32,1.68],[2*s,3.71,-.08],wall);
       m.push(0,3.72,-.08,s*angle);
       m.box(0,-.12,1.25*s,4.55,.22,2.52,wine);
       for(let i=0;i<3;i++)m.box(0,.03,s*(.45+i*.84),4.56,.14,.92,roof,s*-.1);
       m.pop();
     }
     m.box(0,3.82,-.08,4.6,.19,.27,t===3?'#ff8854':'#59c2f1');
     m.box(1.18,3.24,-.96,.54,1.16,.55,wall);
     m.box(1.18,3.87,-.96,.68,.2,.68,wine);
     m.box(1.18,3.98,-.96,.42,.04,.42,ink);
     m.box(.94,2.13,1.913,1.33,.13,.72,roof,.24);
     m.box(-.91,.8,1.98,1.36,.35,.4,'#bc6348');
     for(const x of [-1.38,-.87,-.38])m.ball(x,1.05,1.98,.62,.53,.59,'#77bb40');
   }else{
     m.bevel(0,2.39,-.19,4.35,.23,4.15,.22,chalk);
     m.bevel(0,2.56,-.19,4.44,.26,4.23,.32,roof);
     for(let i=-3;i<=3;i++){
       const col=i%2?roof:chalk;
       m.box(i*.57,2.13,1.9,.571,.14,.82,col,.32);
       m.box(i*.57,1.93,2.27,.57,.22,.1,col);
     }
     fan(m,-1.36,2.69,-1.42,.61);
     sign(m,t);
   }
 }
 function hotel(m,k){
   const h=5.8+k%3*.72;
   const accent=['#ed7364','#34b9c5','#ffad3a','#9e80cb'][k%4];
   const trim=k%2?chalk:foam;
   m.bevel(0,.18,0,6.56,.36,6.56,.53,trim);
   m.bevel(0,1.28,0,5.7,1.86,5.7,.48,glass);
   m.bevel(0,(h+2)/2,0,5.92,h-2,5.92,.58,accent);
   around(m,4,()=>{
     for(const x of [-2.23,2.23])m.box(x,1.27,2.9,.41,1.89,.4,trim);
     m.box(0,1.23,2.89,1.8,1.7,.1,ink);
     m.box(0,1.26,2.98,.11,1.76,.12,sun);
     for(let i=0;i<3;i++){
       const step=(h-2)/3,y=2+step*(i+.51);
       m.box(0,y,2.98,4.63,step*.69,.05,glass);
       m.box(0,y+step*.22,3.02,4.57,step*.13,.045,'#7ae0f5');
     }
     for(const x of [-.78,.78])m.box(x,(h+2)/2,3.05,.18,h-2,.15,trim);
   });
   for(let j=0;j<4;j++)m.bevel(0,2+(h-2)*j/3,0,6.54,.24,6.54,.62,trim);
   m.bevel(0,h+.16,0,6.09,.1,6.09,.49,'#e3c696');
   if(k%3===1){
     m.bevel(0,h+.49,0,4,.56,4,.22,trim);
     m.bevel(0,h+.81,0,3.5,.1,3.52,.14,slate);
     for(const x of [-.78,.78])fan(m,x,h+.86,.28,1.08);
   }else{
     m.bevel(-.9,h+.26,0,3.48,.16,4.92,.55,foam);
     m.bevel(-.9,h+.36,0,3.05,.09,4.5,.41,'#009dc4');
     m.bevel(-.9,h+.42,0,2.96,.055,4.26,.38,'#39e2eb');
     for(const z of [-1.23,1.23]){
       m.box(1.95,h+.34,z,1.08,.18,1.96,trim);
       m.box(1.95,h+.44,z,.91,.07,1.78,accent);
       m.box(1.95,h+.57,z-.73,1.06,.12,.61,trim,.43);
     }
     m.cyl(1.78,h+.86,-.65,.05,.05,1.3,6,slate);
     for(let i=0;i<10;i++){
         const pt=a=>[1.78+1.02*Math.sin(a),h+1.26,-.65+1.02*Math.cos(a)];
         m.tri([1.78,h+1.68,-.65],pt(i*PI/5),pt((i+1)*PI/5),i%2?trim:accent);
     }
   }
 }
 function tower(m,k){
   const tint=['#1689c9','#476dc0','#1da9bf'][k%3],h=10.4+(k%4)*.49;
   const steel=k%2?'#cbe5f1':foam;
   m.bevel(0,.32,0,8.59,.64,8.59,.82,steel);
   m.bevel(0,1.4,0,7.95,1.6,7.95,.78,ink);
   m.bevel(0,2.31,0,8.42,.39,8.42,.66,steel);
   m.bevel(0,(h+2.45)/2,0,7.58,h-2.44,7.58,.84,tint);
   for(let i=1;i<6;i++)m.bevel(0,2.45+(h-2.45)*i/6,0,7.67,.17,7.67,.86,glass);
   around(m,4,()=>{
     m.box(0,1.55,3.99,2.42,1.74,.08,cyan);
     m.box(0,1.55,4.08,.18,1.8,.12,slate);
     for(const s of [-1,1]){
       m.box(s*2.72,(h+2.26)/2,3.84,.42,h-2.25,.35,steel);
       m.box(s*1.2,(h+2.26)/2,3.8,.11,h-2.26,.17,cyan);
     }
   });
   m.bevel(0,h,0,8,.44,8,.94,steel);
   m.bevel(0,h+.26,0,7.32,.14,7.32,.87,slate);
   if(k%2){
     m.cyl(0,h+.4,0,3.31,3.31,.17,20,chalk);
     m.cyl(0,h+.5,0,3.1,3.1,.1,20,'#29777b');
     for(const x of [-1,1])m.box(x,h+.59,0,.66,.1,3.84,foam);
     m.box(0,h+.59,0,1.6,.1,.61,foam);
     for(const x of [-2.72,2.72])for(const z of [-2.72,2.72])m.ball(x,h+.46,z,.34,.4,.34,sun);
   }else{
     m.bevel(-.83,h+.83,-.85,4.5,1.2,4.5,.43,steel);
     m.bevel(-.83,h+1.51,-.85,4.13,.17,4.12,.39,tint);
     for(const z of [-2.1,0,2.1])fan(m,2.24,h+.33,z,1.47);
     for(const x of [-2.4,-.8,.8])fan(m,x,h+.33,2.35,.98);
     m.cyl(-1,h+1.97,-1,.1,.19,.78,7,ink);
     m.ball(-1,h+2.37,-1,.5,.46,.5,red);
   }
 }
 function lighthouse(m){
   m.cyl(0,.33,0,4.18,4.48,.66,16,slate);
   m.cyl(0,.8,0,4.02,4.2,.34,16,'#e0c39c');
   m.cyl(0,1.28,0,3.38,3.6,.63,16,ink);
   for(let i=0;i<5;i++)m.cyl(0,2.55+1.92*i,0,3-(i+1)*.26,3-i*.26,1.92,16,i%2?chalk:red);
   around(m,4,()=>{
     m.box(0,2.5,2.94,1.29,1.87,.26,ink);
     m.box(0,2.42,3.09,.98,1.6,.09,sun);
     for(const y of [4.48,8.31]){
       const z=3-.26*(y-1.59)/1.92;
       m.cyl(0,y,z,.51,.51,.27,10,'#da9024',PI/2);
       m.cyl(0,y,z+.14,.37,.37,.16,10,ink,PI/2);
     }
   });
   m.cyl(0,11.05,0,2.53,1.81,.58,16,ink);
   m.cyl(0,11.48,0,2.72,2.72,.32,16,chalk);
   around(m,12,()=>{
     m.box(0,12.1,2.48,.13,.97,.13,ink);
     m.push(0,0,0,0,PI/12);m.box(0,12.56,2.4,1.32,.15,.16,ink);m.pop();
   },PI/12);
   m.cyl(0,12.74,0,1.54,1.54,2.24,12,'#ffe64d');
   m.cyl(0,12.94,0,1.56,1.56,.84,12,'#fff7ad');
   around(m,6,()=>m.box(0,12.75,1.59,.2,2.28,.2,wine));
   m.cyl(0,13.93,0,2.06,2.04,.25,16,wine);
   m.cyl(0,14.58,0,.44,2.04,1.1,16,red);
   m.cyl(0,15.32,0,.19,.32,.46,8,ink);
   m.ball(0,15.56,0,.75,.75,.75,sun);
 }
 function clock(m){
   const brick='#da7140';
   for(const [y,w,h,c] of [[.29,8.95,.58,slate],[.83,8.23,.51,chalk],[3.97,6.41,5.8,brick],[6.9,7.52,.49,chalk],[7.2,7.13,.24,sun],[9.35,6.83,4.14,brick],[11.53,7.32,.35,chalk],[11.9,7.69,.46,ink]])m.bevel(0,y,0,w,h,w,.39,c);
   around(m,4,()=>{
     for(let i=-1;i<2;i++){
       m.box(1.56*i,3.91,3.21,.82,3.93,.22,ink);
       m.box(1.56*i,4.64,3.34,.47,2.36,.07,'#ffca57');
     }
     for(const x of [-2.68,2.68])m.box(x,3.91,3.32,.51,5.56,.45,'#ffc074');
     m.cyl(0,9.35,3.48,1.98,1.98,.24,20,ink,PI/2);
     m.cyl(0,9.35,3.62,1.78,1.78,.15,20,sun,PI/2);
     m.cyl(0,9.35,3.74,1.55,1.55,.14,20,chalk,PI/2);
     m.beam(0,9.35,3.86,.85,10.35,3.86,.22,.21,ink);
     m.beam(0,9.35,3.86,-.88,9.78,3.86,.24,.22,ink);
     m.cyl(0,9.35,3.98,.22,.22,.16,8,'#d24827',PI/2);
     m.tri([-3.75,12.1,3.75],[3.75,12.1,3.75],[0,15.33,0],'#1e998e');
     m.beam(-3.71,12.1,3.71,0,15.29,0,.21,.2,'#6aceb7');
   });
   m.ball(0,15.45,0,1.05,1.1,1.05,sun);
 }
 function rocket(m){
   m.bevel(0,.34,0,8.96,.68,8.96,.65,ink);
   m.bevel(0,.76,0,8.57,.22,8.57,.57,slate);
   m.cyl(0,.91,.54,3.69,3.69,.14,16,sun);
   m.cyl(0,1,.54,3.36,3.36,.12,16,ink);
   for(const x of [-1.15,1.15])m.box(x,6.11,-3.87,.46,10.72,.56,'#ff6332');
   for(let i=0;i<5;i++){
     m.box(0,1.13+i*2.49,-3.8,2.78,.32,1.04,slate);
     if(i<4)m.beam(i%2?1:-1,1.13+i*2.49,-3.84,i%2?-1:1,3.62+i*2.49,-3.84,.34,.3,red);
   }
   m.box(0,10.98,-2.76,1.93,.43,2.72,sun);
   m.box(0,11.6,-3.9,2.88,.32,.69,chalk);
   m.push(0,0,.58);
   for(const [y,rt,rb,h,c] of [[1.85,1.03,1.74,1.58,slate],[3,2,1.23,.85,red],[4,2.06,2,1.17,ink],[8.16,2.06,2.06,7.16,foam],[11.88,2,2.06,.37,red],[12.68,1.66,2,1.32,foam],[14.03,.94,1.66,1.43,red],[15.19,.09,.94,.96,red]])m.cyl(0,y,0,rt,rb,h,16,c);
   for(const s of [-1,1]){
     m.push(2.83*s,0,0);
     m.cyl(0,1.58,0,.47,.85,1.06,10,slate);
     m.cyl(0,4.82,0,.86,.86,5.53,10,'#ff932c');
     m.cyl(0,3,0,.89,.89,.48,10,red);
     m.cyl(0,8.19,0,.06,.85,1.23,10,chalk);
     m.pop();
   }
   for(const z of [-1,1]){
     m.box(0,3.92,z*2.13,.52,3.4,1.79,red,.27*z);
     m.cyl(0,9.31,z*2,1.32,1.32,.34,14,ink,PI/2);
     m.cyl(0,9.31,z*2.21,1,1,.18,14,'#2893de',PI/2);
     m.ball(.34,9.76,z*2.3,.64,.42,.1,foam);
   }
   m.pop();
 }
 window.RiftBlocks=function(m,kind,k,level){
   if(kind==='shop')shop(m,k);
   else if(kind==='hotel')hotel(m,k);
   else if(kind==='tower')tower(m,k);
   else if(kind==='boss')[lighthouse,clock,rocket][level-1](m);
 };
})();
