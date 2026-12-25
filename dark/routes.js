// A branch supplies only its own approach. From the junction onward it uses the
// main road's exact waypoints. Distances are measured along each complete road.
const gateCount=w=>1+(w.branches?.length||0)
function gateSide([x,y]){
 return x<=30?'서쪽':x>=930?'동쪽':y<=65?'북쪽':'남쪽'
}
const gateLabel=w=>gateCount(w)+'방향'
const gateNotes=w=>[w.route,...(w.branches||[]).map(b=>b.approach)].map(road=>gateSide(road[0])).join(' · ')
function roadsFor(w){
 const main=w.route
 const roads=[null,...(w.branches||[])].map((branch,index)=>{
  const points=branch?[...branch.approach,...main.slice(branch.join)]:main
  const dist=[0]
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1]
   dist.push(dist[i-1]+hypot(points[i][0]-x,points[i][1]-y))
  }
  const length=dist.at(-1)
  return {index,points,dist,length,join:points.length-1,shared:[]}
 })
 // Record each common tail once, including two side gates that meet each other first.
 for(const road of roads)for(const other of roads){
  const a=road.points,b=other.points
  let count=1
  while(count<min(a.length,b.length)&&a.at(-count-1).every((v,k)=>v===b.at(-count-1)[k]))count++
  const join=a.length-count
  if(other.index<road.index)road.join=min(road.join,join)
  road.shared.push(road.length-road.dist[join])
 }
 return roads
}
function rawPos(d,lane=0){
 const {length,dist,points}=lanes[lane]
 d=min(length,max(0,d));let j=1
 while(dist[j]<d)j++
 const f=(d-dist[j-1])/(dist[j]-dist[j-1])
 return points[j-1].map((v,k)=>v+(points[j][k]-v)*f)
}
function pos(d,lane=0){
 const p=rawPos(d,lane),u=rawPos(d-15,lane),v=rawPos(d+15,lane)
 return p.map((x,k)=>(x*2+u[k]+v[k])/4)
}
function groundAt(p,roads=lanes){
 let best=Infinity,point
 for(const road of roads){
  const {points,dist,index}=road
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y
   const f=sat(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy))
   const q={x:x+dx*f,y:y+dy*f,d:dist[i-1]+(dist[i]-dist[i-1])*f,lane:index}
   const delta=gap(p,q)
   if(delta<best){best=delta;point=q}
  }
 }
 return {point,distance:best}
}
const roadOf=p=>lanes[p.lane??0]
const remaining=p=>roadOf(p).length-p.d
// Two road positions can interact longitudinally only on a continuous path.
// Upstream points on different approaches have no direct path between them.
function alongRoad(a,b){
 const left=roadOf(a),right=roadOf(b)
 if(left===right)return true
 return min(remaining(a),remaining(b))<=left.shared[right.index]+1e-6
}
function roadDelta(a,b){
 return roadOf(a)===roadOf(b)?a.d-b.d:remaining(b)-remaining(a)
}
