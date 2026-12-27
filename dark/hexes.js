// Flat screen coordinates in the same 960 × 540 space as the roads.
// Labels stay fixed even when a road removes cells from a row.
const hexPitch=90,hexRadius=hexPitch/Math.sqrt(3)
let buildCells=[],roadCells=[],hoverCell=null
const cellRadius=h=>h?.radius??hexRadius
function insideHex(p,h,r=cellRadius(h)){
 const x=abs(p.x-h.x),y=abs(p.y-h.y)
 return x<=r*Math.sqrt(3)/2+1e-6&&y+x/Math.sqrt(3)<=r+1e-6
}
// Fit extra cells between facing sections of road, including side entrances.
// Keep the original grid and its labels. Even a tight slot must fit the full
// 59px base and road shoulder, and leave a normal pitch to the next tower.
function fillRoadGaps(crystal){
 const segments=[]
 for(const {points,join} of lanes)for(let i=1;i<=join;i++){
  const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y
  segments.push({x,y,dx,dy,len2:dx*dx+dy*dy})
 }
 const room=p=>!nearBy(p,crystal,78)&&!buildCells.some(h=>nearBy(p,h,hexPitch-1e-6))
 const options=[]
 for(let y=70;y<=487;y+=3)for(let x=52;x<=910;x+=3){
  const p={x,y}
  if(!room(p))continue
  const sides=[]
  for(const s of segments){
   const a=x-s.x,b=y-s.y,f=sat((a*s.dx+b*s.dy)/s.len2)
   const u=a-f*s.dx,v=b-f*s.dy,d2=u*u+v*v
   if(d2<50*50){sides.length=0;break}
   if(d2<=115*115)sides.push({u,v,d:Math.sqrt(d2)})
  }
  if(sides.length<2)continue
  const distance=min(...sides.map(s=>s.d))
  let score=-Infinity
  for(let i=1;i<sides.length;i++)for(let j=0;j<i;j++){
   const a=sides[i],b=sides[j]
   const facing=-(a.u*b.u+a.v*b.v)/(a.d*b.d)
   if(facing<.35)continue
   // Favor the middle of each corridor and stay clear of its end walls.
   score=max(score,40*facing+min(distance,75)-abs(a.d-b.d))
  }
  if(score>-Infinity)options.push({x,y,score,distance})
 }
 // Resolve near ties from the start of a corridor so a short bend
 // cannot split an otherwise continuous line of neighboring cells.
 const extra=[]
 for(const p of options.sort((a,b)=>Math.round(b.score/4)-Math.round(a.score/4)||a.x-b.x||b.score-a.score)){
  if(!room(p))continue
  // For off-grid centers use the separating axes of the two hexagons.
  // Shrink only the new outline if a corner would cross an older tile.
  let radius=min(hexRadius,p.distance-19)
  for(const h of buildCells){
   const dx=abs(h.x-p.x)/Math.sqrt(3),dy=abs(h.y-p.y)
   radius=min(radius,max(dx*2,dx+dy)-cellRadius(h))
  }
  const cell={x:p.x,y:p.y,distance:p.distance,radius}
  buildCells.push(cell);extra.push(cell)
 }
 extra.sort((a,b)=>a.y-b.y||a.x-b.x).forEach((h,i)=>h.key='G'+(i+1))
}
function mapCells(){
 const [cx,cy]=battleMap.route.at(-1)
 const samples=lanes.flatMap(road=>{
  const n=Math.ceil(road.length/65)
  return Array.from({length:n-1},(_,k)=>pos(road.length*(k+1)/n,road.index))
 })
 // Shift the whole lattice to favor bends and coverage on every approach.
 // The board never depends on previously placed units.
 let best=-Infinity
 for(const parity of [0,1])for(const shift of [0,-14,14]){
  const tiles=[]
  for(let row=0;row<6;row++)for(let col=0;col<10;col++){
   const x=480+(col-4.75+(row+parity)%2*.5)*hexPitch
   const y=280+(row-2.5)*hexPitch*Math.sqrt(3)/2+shift
   const p={x,y,key:String.fromCharCode(65+row)+(col+1)}
   p.distance=groundAt(p).distance
   if(p.distance<59||p.distance>245||nearBy(p,{x:cx,y:cy},78))continue
   tiles.push(p)
  }
  let score=0
  for(const [x,y] of samples){
   const n=tiles.filter(h=>nearBy(h,{x,y},170)).length
   score+=n?min(n,4):-12
  }
  if(score>best){best=score;buildCells=tiles}
 }
 fillRoadGaps({x:cx,y:cy})
 roadCells=[];hoverCell=null
 for(const road of lanes){
  const count=Math.max(2,Math.round((road.length-120)/hexPitch))
  for(let j=0;j<count;j++){
   const d=60+(road.length-120)*(j+.5)/count
   const [x,y]=rawPos(d,road.index)
   const p={x,y,d,lane:road.index}
   if(roadCells.some(q=>nearBy(p,q,68)))continue
   p.key='길 '+(roadCells.length+1)
   roadCells.push(p)
  }
 }
 // A badge directly above a bend can sit on the next hero's feet. Reserve
 // a stable alternative beside the hero before any units are placed.
 const badges=[]
 for(const p of roadCells){
  const clear=b=>b.x>=25&&b.x<=935&&b.y>=18&&
   !roadCells.some(h=>nearBy(b,h,34))&&!buildCells.some(h=>nearBy(b,h,34))&&
   !badges.some(q=>nearBy(b,q,38))
  const choices=[[0,-86],[35,-61],[-35,-61],[40,-39],[-40,-39],[41,-17],[-41,-17]]
  p.badge=choices.map(([x,y])=>({x:p.x+x,y:p.y+y})).find(clear)||
   {x:p.x+(p.x>915?-38:38),y:max(18,p.y-42)}
  badges.push(p.badge)
 }
}
function cellAt(p){
 if(!p||!Number.isFinite(p.x+p.y)||p.x<0||p.y<0||p.x>960||p.y>540)return null
 return buildCells.find(h=>insideHex(p,h))||null
}
function heroCellAt(p){
 const road=nearest(roadCells,p)
 return road&&(nearBy(p,road,56)||nearBy(p,road,98)&&groundAt(p).distance<=24)?road:null
}
const onCell=h=>h&&allies.find(a=>isTower(a.id)&&a.cell===h.key)
const heroOn=(p,except)=>allies.some(a=>isHero(a.id)&&a!==except&&(nearBy(a,p,34)||a.dest&&nearBy(a.dest,p,34)))
function cellProblem(h){
 if(!h)return '표시된 육각 칸을 선택하세요.'
 if(onCell(h))return '이미 장치가 있는 칸입니다.'
 return ''
}
function blockedAt(p){return cellProblem(cellAt(p))}
function placementAt(id,p){
 if(isTower(id)){
  const h=cellAt(p)
  return {id,x:h?.x??p.x,y:h?.y??p.y,cell:h?.key,problem:cellProblem(h)}
 }
 const h=heroCellAt(p)
 if(!h)return {id,x:p.x,y:p.y,problem:'길 위의 푸른 칸을 선택하세요.'}
 const heroes=deployedHeroes()
 const problem=heroes.some(a=>a.id===id)?'이미 출격한 영웅입니다.':
  heroes.length>=heroLimit()?'이 전장에서는 영웅을 '+heroLimit()+'명까지 출격시킬 수 있어요.':
  heroOn(h)?'다른 영웅이 있는 칸입니다.':''
 return {id,...h,cell:h.key,problem}
}
