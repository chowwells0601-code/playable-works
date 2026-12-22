/* Jelly Grove. The same deterministic turn resolver feeds players, hints and the demo. */
(function(root){
'use strict';
const W=7, N=W*W, ids=Array.from({length:N},(_,i)=>i);
const col=i=>i%W,row=i=>Math.floor(i/W),kind=t=>t<0?-1:t===40?7:t%10,fx=t=>Math.floor(t/10);
const adjacent=(a,b)=>a>=0&&b>=0&&a<N&&b<N&&Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b))===1;
const stages=[
 {seed:491,kinds:5,moves:19,goals:[[0,12],[1,12],[2,12]]},
 {seed:37,kinds:6,moves:22,goals:[[3,12],[5,12],[6,12]]},
 {seed:49,kinds:6,moves:25,goals:[[4,14],[0,14],[6,24]]}
];
const lines=[];
for(let j=0;j<W;j++)for(const step of [1,W])lines.push(Array.from({length:W},(_,i)=>step===1?j*W+i:i*W+j));
function runs(c){
 const g=[];
 for(const line of lines){
  for(let s=0,e;s<W;s=e){
   const k=kind(c[line[s]]);
   e=s+1;
   while(e<W&&kind(c[line[e]])===k)e++;
   if(e-s<3||k<0||k>5)continue;
   const cells=line.slice(s,e),hit=g.filter(q=>cells.some(i=>q.cells.includes(i)));
   const q={cells,max:e-s,power:e-s>=5?4:e-s===4?(line[1]-line[0]===1?1:2):0};
   for(const other of hit){
    q.hub=cells.find(i=>other.cells.includes(i));
    q.cells=Array.from(new Set(q.cells.concat(other.cells)));
    q.max=Math.max(q.max,other.max);q.power=q.max>=5?4:3;
    g.splice(g.indexOf(other),1)
   }
   g.push(q)
  }
 }
 return g
}
function trade(c,a,b){const t=c[a];c[a]=c[b];c[b]=t}
const cut=(c,i,t)=>{
 if(t===1)return lines[row(i)*2];
 if(t===2)return lines[col(i)*2+1];
 if(t===3)return ids.filter(j=>Math.abs(col(i)-col(j))<=1&&Math.abs(row(i)-row(j))<=1);
 if(t===5)return ids.filter(j=>row(j)===row(i)||col(j)===col(i));
 return []
};
class Garden{
 constructor(level=1,seed,delta=0){
  this.level=level;
  const s=stages[level-1];
  this.rng=seed||s.seed;this.kinds=s.kinds;this.moves=s.moves+delta;this.goals=s.goals.map(a=>a.slice());
  this.tools=[1,1,1];this.score=0;this.turns=0;this.progress=0;this.bestChain=0;this.dry=0;
  this.ice=ids.map(i=>{
   if(level===1)return 0;
   const x=Math.abs(col(i)-3),y=Math.abs(row(i)-3);
   if(level===2)return +(x+y===3);
   return x+y===4?1:x+y===2?2:0
  });
  const frozen=this.goals.find(g=>g[0]===6);
  if(frozen)frozen[1]=this.ice.reduce((s,n)=>s+n,0);
  this.start=this.goals.map(g=>g.slice());
  do{
   this.cells=[];
   for(let i=0;i<N;i++){
    let t;
    do{t=this.roll()}while((col(i)>1&&this.cells[i-1]===t&&this.cells[i-2]===t)||(row(i)>1&&this.cells[i-W]===t&&this.cells[i-2*W]===t));
    this.cells.push(t)
   }
   this.choices=this.legal()
  }while(this.choices.length<5);
 }
 rnd(){this.rng=(Math.imul(this.rng,1664525)+1013904223)>>>0;return this.rng/4294967296}
 roll(){return Math.floor(this.rnd()*this.kinds)}
 // Bias only the pieces still above the board. An unassisted match always
 // wins, and every wave is detected, scored and animated by the normal rules.
 refillMatches(falls,depth,removed,boost){
  const c=this.cells,natural=runs(c);
  if(natural.length||depth>=5||this.won)return natural;
  const opening=this.turns===1&&!boost;
  const firstWave=(this.kinds===5 ? .36 : .46)+this.dry*.15+(boost ? .10 : 0);
  const odds=[0,opening ? 1 : firstWave,opening ? .64 : .24,.095,.035][depth];
  if(this.rnd()>=odds)return natural;
  const fresh=new Set(falls.filter(m=>m.from<0).map(m=>m.i));
  const choices=[];
  for(const line of lines)for(let start=0;start<=W-3;start++){
   const triplet=line.slice(start,start+3);
   const anchors=triplet.filter(i=>!fresh.has(i));
   if(!anchors.length||anchors.length===3)continue;
   const color=kind(c[anchors[0]]);
   if(color>=this.kinds||anchors.some(i=>kind(c[i])!==color))continue;
   const edit=triplet.filter(i=>fresh.has(i)&&c[i]!==color);
   if(!edit.length)continue;
   const overlap=triplet.filter(i=>removed.has(i)).length;
   if(overlap===3)continue;
   // Prefer completing an existing pair and let the chain travel across
   // the board rather than refilling the same three positions repeatedly.
   const weight=(edit.length===1?2.8:1)*(anchors.length===2?1.4:1)/(1+overlap);
   choices.push({edit,color,weight})
  }
  if(!choices.length)return natural;
  let pick=this.rnd()*choices.reduce((total,v)=>total+v.weight,0);
  const next=choices.find(v=>(pick-=v.weight)<=0)||choices[0];
  for(const i of next.edit)c[i]=next.color;
  return runs(c)
 }
 snapshot(){return {cells:this.cells.slice(),ice:this.ice.slice(),goals:this.goals.map(g=>g.slice()),tools:this.tools.slice(),score:this.score,moves:this.moves,progress:this.progress}}
 get won(){return this.goals.every(g=>g[1]===0)}
 legal(){
  const c=this.cells, list=[],weight=i=>1+3*(this.ice[i]>0)+2*this.goals.some(g=>g[0]===kind(c[i])&&g[1]>0);
  for(const a of ids){
   const type=fx(c[a]);
   if(type)list.push({a,b:a,rank:type===4?40:9+cut(c,a,type).reduce((v,i)=>v+weight(i),0),type});
   for(const b of [a+1,a+W]){
    if(!adjacent(a,b)||type||fx(c[b])||c[a]===c[b])continue;
    trade(c,a,b);
    const groups=runs(c);
    if(groups.length){
     let rank=0,power=0;
     for(const g of groups){
      rank+=g.cells.reduce((s,i)=>s+weight(i),0)+[0,13,13,18,30][g.power];
      power=Math.max(power,g.power)
     }
     const toB=groups[0].cells.includes(b);
     list.push({a:toB?a:b,b:toB?b:a,rank,power})
    }
    trade(c,a,b)
   }
  }
  return list.sort((a,b)=>b.rank-a.rank)
 }
 mix(frames){
  const before=this.snapshot(),start=this.cells.slice();
  for(let n=0;n<180;n++){
   const order=ids.slice();
   for(let i=N-1;i>0;i--)trade(order,i,Math.floor(this.rnd()*(i+1)));
   this.cells=order.map(i=>start[i]);
   if(runs(this.cells).length===0&&this.legal().length>1){
    frames.push({type:'mix',time:.46,before,order,after:this.snapshot()});return
   }
  }
  // Pathological colour distributions can make a permutation impossible.
  const fresh=new Garden(this.level,Math.floor(this.rnd()*1e7)+1);
  this.cells=fresh.cells.map((k,i)=>start[i]>=10?start[i]:k);
  if(runs(this.cells).length||!this.legal().length)this.cells=fresh.cells;
  frames.push({type:'mix',time:.46,before,order:ids,after:this.snapshot()})
 }
 turn(a,b,tool=-1){
  const frames=[], c=this.cells;
  if(this.won||this.moves<=0)return frames;
  const assisted=tool>=0;
  if(assisted){
   if(!this.tools[tool])return frames;
   if(tool!==1&&!(a>=0&&a<N))return frames;
   this.tools[tool]--;
   if(tool===1){this.mix(frames);this.choices=this.legal();return frames}
  }else{
   if(a===b){if(!(a>=0&&a<N&&fx(c[a])>0))return frames}
   else if(!adjacent(a,b))return frames;
  }
  const before=this.snapshot();
  const swap=!assisted&&a!==b;
  if(swap)trade(c,a,b);
  const action=assisted||fx(c[a])>0||fx(c[b])>0;
  let matched=runs(c);
  if(!action&&!matched.length){
   trade(c,a,b);return [{type:'bad',time:.245,a,b,before,after:before}]
  }
  if(!assisted){this.moves--;this.turns++}
  if(swap)frames.push({type:'swap',time:.142,before,after:this.snapshot(),a,b});
  if(assisted)frames.push({type:'tool',time:.21,before,after:this.snapshot(),a,tool});
  let depth=0;
  do{
   const snap=this.snapshot(),clear=new Set(),birth=[],blasts=[],triggers=[],processed=new Set();
   const mark=i=>{if(clear.has(i))return;clear.add(i);if(fx(c[i])>0)triggers.push(i)};
   const strike=(i,t,targets)=>{
    blasts.push({i,t,targets});targets.forEach(mark)
   };
   const aimColor=()=>{
    const weights=Array(this.kinds).fill(0);
    for(const i of ids)if(kind(c[i])<6)weights[kind(c[i])]+=1+2*(this.ice[i]>0);
    for(const [k,n] of this.goals)if(k!==6&&n>0)weights[k]+=Math.min(7,n);
    return weights.indexOf(Math.max(...weights))
   };
   if(!depth&&action){
    if(assisted){
     if(tool===0)mark(a);else strike(a,5,cut(c,a,5))
    }else{
     if(fx(c[a]))mark(a);
     if(fx(c[b]))mark(b);
     if(a!==b&&fx(c[a])&&fx(c[b])){
      if(c[a]===40&&c[b]===40)strike(b,4,ids);
      else strike(b,5,cut(c,b,5))
     }
    }
   }
   for(const g of matched){
    g.cells.forEach(mark);
    if(!g.power)continue;
    const i=[...(!depth?[b,a]:[]),g.hub,g.cells[Math.floor(g.cells.length/2)],...g.cells].find(j=>g.cells.includes(j)&&fx(c[j])===0);
    if(i!=null)birth.push({i,t:g.power===4?40:g.power*10+kind(c[i]),from:g.cells})
   }
   while(triggers.length){
    const i=triggers.shift(),t=fx(c[i]);if(processed.has(i))continue;processed.add(i);
    if(t===4){
     const other=!depth&&swap&&(i===a||i===b)?kind(c[i===a?b:a]):7;
     const k=other<6?other:aimColor();
     strike(i,4,ids.filter(j=>kind(c[j])===k))
    }else strike(i,t,cut(c,i,t))
   }
   const gathered=[],cracked=[];
   const collect=(k,i)=>{
    const slot=this.goals.findIndex(g=>g[0]===k&&g[1]>0);
    if(slot!==-1){this.goals[slot][1]--;gathered.push({i,k,slot})}
   };
   for(const i of clear){
    collect(kind(c[i]),i);
    c[i]=-1
   }
   for(const i of ids){
    if(!this.ice[i]||!(clear.has(i)||[i-1,i+1,i-W,i+W].some(j=>clear.has(j)&&adjacent(i,j))))continue;
    this.ice[i]--;cracked.push(i);collect(6,i)
   }
   for(const {i,t} of birth)c[i]=t;
   depth++;
   this.bestChain=Math.max(depth,this.bestChain);
   this.score+=clear.size*10*depth+birth.length*50+blasts.length*30;
   this.progress+=clear.size;
   const pace=1-Math.min(4,depth-1)*.055;
   frames.push({type:'pop',time:(blasts.length?.32:.21)*pace,before:snap,after:this.snapshot(),depth,clear:[...clear],gathered,cracked,birth,blasts});
   const preFall=this.snapshot(),falls=[];
   let longest=1;
   for(let x=0;x<W;x++){
    let dest=N-W+x;
    for(let i=dest;i>=0;i-=W){
     if(c[i]===-1)continue;
     if(dest!==i){c[dest]=c[i];c[i]=-1;falls.push({i:dest,from:i})}
     dest-=W
    }
    const n=row(dest)+1;
    longest=Math.max(longest,n);
    while(dest>=0){
     c[dest]=this.roll();
     falls.push({i:dest,from:dest-W*n});
     dest-=W
    }
   }
   matched=this.refillMatches(falls,depth,clear,action);
   frames.push({type:'fall',time:(.145+.053*Math.sqrt(longest))*pace,before:preFall,after:this.snapshot(),falls,depth});
  }while(matched.length);
  this.dry=depth===1?Math.min(3,this.dry+1):0;
  this.choices=this.legal();
  if(!this.won&&this.moves>0&&!this.choices.length){this.mix(frames);this.choices=this.legal()}
  return frames
 }
}
root.JellyLogic={Garden,kind,fx,ids,col,row,stages,runs,adjacent};
})(typeof window==='undefined'?globalThis:window);

