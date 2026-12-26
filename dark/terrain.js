// Landscapes are painted as fifteen independent 2-by-2 environment sheets.
// The campaign is the sole source of geometry for the road.
const zones=[
 ['#d8b46d','#71521f','#b4f781','earth'],
 ['#bb9073','#533a37','#ffc270','rock'],
 ['#c38958','#472921','#84fcff','plank'],
 ['#9c7059','#301e2b','#53eddf','plank'],
 ['#86665b','#331e28','#ff7539','basalt'],
 ['#a09283','#372938','#ffb250','steel'],
 ['#8e90af','#282847','#56d5ff','rock'],
 ['#c39968','#553023','#ffd775','steel'],
 ['#b4b887','#35524a','#62ffc0','jade'],
 ['#eccfa1','#81572c','#fff198','jade'],
 ['#91b5d6','#20344d','#8beeff','ice'],
 ['#836e95','#241530','#f192ff','basalt']
]
function stream(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function fieldPiece(name,j,x,y,w,h=w,cx=.5,cy=.5){
 const im=sheets[name],sx=im.naturalWidth/4,sy=im.naturalHeight/3
 c.drawImage(im,sx*(j%4)+2,sy*(j>>2)+2,sx-4,sy-4,x-w*cx,y-h*cy,w,h)
}
function landscape(n){
 const sheet=sheets['r'+((n-1)>>2)],q=(n-1)%4
 const w=sheet.naturalWidth*.5,h=sheet.naturalHeight*.5
 c.drawImage(sheet,(q%2)*w+5,(q>>1)*h+6,w-10,h-12,0,0,960,540)
}
function roadCache(road){
 let points=road.points.slice(0,road.join+1).map(r=>[...r]),ds=[0]
 const gate=points[0].slice()
 const side=gateSide(gate)
 if(side==='서쪽')points[0][0]=-38
 else if(side==='동쪽')points[0][0]=998
 else if(side==='북쪽')points[0][1]=-38
 else points[0][1]=578
 const approach=hypot(gate[0]-points[0][0],gate[1]-points[0][1])
 for(let j=1;j<points.length;j++)ds[j]=ds[j-1]+hypot(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1])
 const len=ds.at(-1)
 function linear(d){
  let i=1
  while(d>ds[i]&&i<ds.length-1)i++
  let f=(d-ds[i-1])/(ds[i]-ds[i-1])
  return points[i].map((v,k)=>v*f+points[i-1][k]*(1-f))
 }
 function smooth(d){
  let v=linear(d),a=linear(d-14),b=linear(d+14)
  return v.map((z,j)=>(2*z+a[j]+b[j])/4)
 }
 function at(d,side=0){
  let [x,y]=smooth(d),[xx,yy]=smooth(d-10),[bx,by]=smooth(d+10)
  let angle=atan2(by-yy,bx-xx)
  return [x-sin(angle)*side,y+cos(angle)*side,angle]
 }
 return {len,at,approach,gate,end:points.at(-1),index:road.index}
}
function pave(w,line){
 const n=w.wave,{len,at}=line
 let [light,deep,accent,kind]=zones[(n-1)/5|0],rng=stream(521*n)
 if(n===4){light='#ac86be';deep='#392b53';kind='rock'}
 if(n===10||n===30||n===40||n===60)kind='steel'
 if(n===26||n===29||n===32)kind='plank'
 if(n===39||n===40)light='#937593'
 if(n===42||n===44||n===49)kind='plank'
 const wood=kind==='plank',metal=kind==='steel',dirt=kind==='earth',tile=kind==='jade'||kind==='ice'
 const r=wood?17:dirt?19:18
 let spine=new Path2D()
 for(let d=0;d<len;d+=3){let [x,y]=at(d);spine.lineTo(x,y)}
 spine.lineTo(...line.end)
 begin()
 c.lineJoin=c.lineCap='round'
 function stroke(width,color,shift=0){
  begin(0,shift);c.strokeStyle=color;c.lineWidth=width;c.stroke(spine);end()
 }
 c.shadowColor='#080810bb';c.shadowBlur=14;c.shadowOffsetY=5
 stroke(2*r+6,'#150f1c99',3);c.shadowColor='transparent'
 stroke(2*r+5,deep,2)
 stroke(2*r+3,wood?'#c69763':metal?'#e1af66':tile?'#d7caaa':shade(light,-25))
 stroke(2*r+1,deep)
 stroke(2*r-2,shade(light,-28))
 begin()
 for(let row=0;row<(wood?1:3);row++){
  let d=-row*9
  let offset=wood?0:(row-1)*10.8,hw=wood?r-1:5.45
  while(d<len){
   let L=wood?10+rng()*4:metal?27:dirt?10+rng()*14:tile?24:17+rng()*9
   let a=d+.35,b=d+L-.35
   let pts=[[a,offset-hw],[b,offset-hw],[b,offset+hw],[a,offset+hw]].map(([z,v])=>at(z,v+(!wood&&!tile&&!metal?(rng()-.5)*2:0)))
   let [a1,b1,a2,b2]=pts.map(([x,y])=>[x,y])
   let bright=Math.floor(rng()*30-10-row*2)
   let g=c.createLinearGradient(a1[0],a1[1],b2[0],b2[1]+.02)
   g.addColorStop(0,shade(light,bright+10));g.addColorStop(.27,shade(light,bright));g.addColorStop(1,shade(light,bright-(wood?42:17)))
   c.beginPath();for(let pt of pts)c.lineTo(pt[0],pt[1]);c.closePath()
   paint(g,deep+(dirt?'33':wood?'fa':'88'),wood?1.3:.74)
   ln('#fff8c975',.68,...b2,...a1,...b1)
   if(wood)for(let k=0;k<4;k++){
    let q=.1+.8*rng()
    let [x,y]=at(d+q*L,-12+rng()*14),[xx,yy]=at(d+q*L+rng(),11)
    ln('#4a241d68',.48,x,y,xx,yy)
   }
   if(metal||wood)for(let k of [-1,1]){
    let [x,y]=at(d+L*.34,offset+k*(hw-2.6))
    el(x,y,.95,.88,deep,null);el(x-.24,y-.21,.45,.4,'#ffd58c',null)
   }
   d+=L
  }
 }
 end()
 if(!dirt)for(let k of [-1,1]){
  let edge=new Path2D()
  for(let d=0;d<=len;d+=3){let [x,y]=at(d,k*(r-2.5));edge.lineTo(x,y)}
  c.lineWidth=1.45;c.strokeStyle=metal?'#ffc774':wood?'#ffe2b08c':'#fff5dc7a';c.stroke(edge)
 }
 for(let i=0;i<len*(dirt?2.1:.75);i++){
  let [x,y]=at(len*rng(),(rng()*2-1)*r)
  el(x,y,.3+rng(),.18+rng()*.67,rng()>.5?'#fff2c439':'#1d132d32',null)
 }
 for(let d=20;d<len-18;d+=wood?54:metal?56:20+rng()*12){
  for(let k of [-1,1]){
   let [x,y,angle]=at(d,k*(r+1.6))
   begin(x,y,angle)
   if(wood){
    el(0,2,3.15,4,'#603320','#27191c',.82)
    el(0,-1.4,3.4,2.9,'#ae7d4c','#3b1f16',.89);el(0,-1.4,1.3,1.2,'#68452d',gold,.4)
   }else if(metal){
    path('M-4 -1L0 -4 4 -1 0 4Z','#ad8257',deep,1);gem(0,0,2,accent)
   }else{
    for(let j=0;j<4;j++){
     let q=rng()*13-6,r1=rng()*2.5+.6
     el(q,k*(1+rng()*4),r1,r1*.78,shade(deep,Math.floor(rng()*50)),'#130e242e',1)
     if(dirt)leaf(q,k*(1+rng()*3),rng()*2-1,'#719339',.15+rng()*.15)
    }
   }
   end()
  }
 }
 end()
}
function surface(render){
 let out=document.createElement('canvas'),prev=c
 out.width=1536;out.height=864;c=out.getContext('2d')
 c.setTransform(1.6,0,0,1.6,0,0);c.lineJoin=c.lineCap='round'
 render();c=prev;return out
}
function buildLand(w){
 let n=w.wave,j=(n-1)/5|0,courses=roadsFor(w).map(roadCache),accent=zones[j][2]
 const back=surface(()=>{
  landscape(n)
  let g=c.createRadialGradient(480,270,107,480,270,570)
  g.addColorStop(0,'#1215270d');g.addColorStop(.76,'#0a102119');g.addColorStop(1,'#0306138c')
  c.fillStyle=g;c.fillRect(0,0,960,540)
 })
 let routeLayer
 let map={n,j,w,courses,back,accent}
 map.trail=()=>routeLayer??=surface(()=>{
  for(let i=courses.length-1;i>=0;i--)pave(w,courses[i])
  if(courses.length>1){
   // A brass compass marks a junction, not a buildable pad.
   const seen=new Set()
   for(const road of courses.slice(1)){
    const [x,y]=road.end
    if(seen.has(x+','+y)||x===w.route.at(-1)[0]&&y===w.route.at(-1)[1])continue
    seen.add(x+','+y)
    const [,,a]=road.at(road.len)
    begin(x,y,a)
    el(0,0,20,20,'#473120',gold,1.2)
    el(0,0,16,16,'#1a2433','#ca9657',1.6)
    for(let j=0;j<8;j++){
     c.rotate(PI/4);poly(j%2?'#d79642':'#ffefbe',-3,0,0,j%2?-10:-15,3,0)
    }
    el(0,0,4,4,'#86deff',cream,1.2);end()
   }
  }
  let [x,y]=w.route.at(-1)
  shadow(x,y+2,38,.65)
  fieldPiece('garrison',0,x,y,78,55)
  for(const {gate:[x,y]} of courses){
   fieldPiece('garrison',2,x||12,y+8,58,72,.48,.84)
  }
 })
 return populate(map)
}
function roadPulse(map,t,units){
 const {w,courses}=map,multi=courses.length>1
 c.drawImage(map.trail(),0,0,960,540)
 const battle=multi&&units===allies&&battleMap===w&&!complete()
 const next=battle?queue[spawned]:null
 for(const road of courses){
  const {len,approach,gate}=road
  const [gx,gy]=gate
  const period=multi?116:171
  const start=multi?approach+10:0
  for(let d=start+(t*32)%period;d<len-28;d+=period){
   let [x,y,angle]=road.at(d)
   begin(x,y,angle)
   c.globalAlpha=.95*min(1,(d-start)/18,(len-28-d)/24)
   for(let k of [-1,1]){
    ln('#382013cc',4,5*k-3,-5,5*k+2,0,5*k-3,5)
    ln(multi?'#fff8bd':'#fff4cf',2,5*k-3,-5,5*k+2,0,5*k-3,5)
   }
   end()
  }
  halo(gx||13,gy-16,35,'#ff3122',.62+.2*sin(t*5))
  if(!multi)continue
  // Pulses light up every gate in the next simultaneous group.
  let pending=null
  if(next)for(let j=spawned;j<queue.length&&queue[j].at===next.at;j++){
   if(queue[j].lane===road.index)pending=queue[j]
  }
  const soon=pending&&pending.at-clock<2.4
  const boss=battle&&run.incomingBoss?.lane===road.index&&run.incomingBoss.at>=clock&&run.incomingBoss.at-clock<=6
  const color=boss?'#ff86e2':soon?'#ffb661':'#fa6b50'
  begin(gx,gy-16)
  if(soon||boss){
   const p=t*1.25%1
   begin();c.globalAlpha=1-p
   el(0,0,14+17*p,17+17*p,null,color,3);end()
   halo(0,0,29,color,.48)
  }
  for(let j=0;j<4;j++){
   const a=t*1.5+j*PI*.5
   star(16*cos(a),19*sin(a),1.9+sin(t*3+j)*.7,color,t)
  }
  end()
 }
 let [x,y]=w.route.at(-1)
 let f=sin(t*2.6)
 halo(x,y-31,55,'#24d9ff',.57+.15*f)
 fieldPiece('garrison',1,x,y-32+3*f,68,76)
 star(x+4,y-53+3*f,3.2+1.3*f,'#83ffff',t)
}
