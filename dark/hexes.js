// Flat screen coordinates in the same 960 × 540 space as the roads.
// Labels stay fixed even when a road removes cells from a row.
const towerLimit=6,heroLimit=2,hexPitch=90,hexRadius=hexPitch/Math.sqrt(3)
let buildCells=[],roadCells=[],hoverCell=null
function insideHex(p,h,r=hexRadius){
 const x=abs(p.x-h.x),y=abs(p.y-h.y)
 return x<=r*Math.sqrt(3)/2+1e-6&&y+x/Math.sqrt(3)<=r+1e-6
}
function mapCells(){
 const [cx,cy]=stage.route.at(-1)
 const samples=lanes.flatMap(road=>{
  const n=Math.ceil(road.length/65)
  return Array.from({length:n-1},(_,k)=>pos(road.length*(k+1)/n,road.index))
 })
 // Shift the whole lattice to favor bends and coverage on every approach.
 // Never shift individual cells or make the board depend on the current units.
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
 if(towerList().length>=towerLimit)return '장치 6칸 사용 중 · 합성하거나 판매하세요.'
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
 const heroes=allies.filter(a=>isHero(a.id))
 const problem=heroes.some(a=>a.id===id)?'이미 출격한 영웅입니다.':
  heroes.length>=heroLimit?'영웅은 최대 두 명까지 출격합니다.':
  heroOn(h)?'다른 영웅이 있는 칸입니다.':''
 return {id,...h,cell:h.key,problem}
}
