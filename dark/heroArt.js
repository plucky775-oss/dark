// Release anchors in each rig's local coordinates at the end of the draw.
// Only the art uses these. Combat still resolves exactly once at shot expiry.
const heroArt=(()=>{
 const origins=[[53,-49],[45,-78],[68,-23],[54,-50],[54,-70],[84,-53],[92,-62],
  [33,-30],[26,-32],[40,-38],[38,-33],[32,-49],[33,-35]]
 function release(id,u){
  const k=heroIndex(id),[x,y]=origins[k],col=hcols[k]
  const power=accentBeat(u,.31,attackBeats[k][1],.64)
  if(!power)return
  begin(x,y)
  c.globalAlpha*=power
  halo(0,0,18,col,.68)
  if(id===73||id===99){
   begin(0,0,0,.42,1)
   const r=7+22*sat((u-.32)/.32)
   el(0,0,r,r,null,col,2.8);el(0,0,r*.84,r*.84,null,cream,.8)
   end()
  }else if(id===78||id===77){
   for(const y of [-4,4])trail(-42,y,0,0,1.5,col)
  }else if(id>=100){
   for(let j=0;j<4;j++){
    begin(0,0,j*PI/2+u*4);gem(0,-6-10*(1-power),3,col,1.5);end()
   }
  }
  star(0,0,6,col,u*2);end()
 }
 function bolt(id,x,y,tx,ty,h,t,s=1,z=1){
  const col=hcols[heroIndex(id)],dx=tx-x,dy=(ty-y)*z
  const span=hypot(dx,dy)/s,dist=span*h
  const bow=ids(id,74,101,102)?-min(18,span*.3):0
  const arc=bow*sin(PI*h)
  begin(x,y,0,s,s/z)
  begin(0,0,atan2(dy,dx))
  if(ids(id,76,100)&&!reducedMotion()){
   shock(0,0,dist,0,t,col)
   shock(dist*.33,0,dist,-3,t+.43,col)
  }
  begin(dist,arc,atan2(bow*PI*cos(PI*h),max(1,span)))
  const len=min(46,dist)
  if(len>1)trail(-len,0,0,0,id===77?2.4:5,col)
  halo(0,0,13,col,.78)
  switch(id){
   case 73:
    for(let j=0;j<3;j++){
     begin(-5*j,(j===1?-1:1)*j*3,h*5+j)
     gem(0,0,8-1.6*j,col);end()
    }
    break
   case 74:
    el(0,0,7,7,'#179adead',col,1.3)
    el(-2,-3,2.6,1.3,white,null)
    for(let j=0;j<4;j++)el(-len*(j+1)/5,5*sin(6*h+j*4),2,1.4,col,null)
    break
   case 75:case 102:
    if(id===75){begin(0,0,-PI/2);flame(0,0,t,.74,col);end()}
    for(let j=0;j<(id===75?1:3);j++){
     begin(-j*6,0,0,1,1-.23*j)
     path('M-9 -21Q21 0 -9 21Q10 0 -9 -21',col,null)
     path('M-7 -16Q14 0 -7 16Q9 0 -7 -16',cream,null);end()
    }
    break
   case 76:case 100:
    poly(col,-15,-4,0,-3,-4,-8,12,2,-1,1,2,5);star(1,0,6,col,h*3)
    break
   case 77:
    ln(cream,1.5,-21,0,5,0)
    poly(col,11,0,0,-4,2,0,0,4)
    for(const k of [-1,1])poly(col,-22,0,-27,5*k,-19,4*k,-15,0)
    break
   case 78:case 104:
    poly(col,-15,0,-4,-6,15,0,-4,6)
    poly(cream,-12,0,-4,-4,15,0)
    for(const k of [-1,1])gem(-11,7*k*sin(h*PI),3,col,1.5)
    break
   case 99:case 103:
    star(0,0,11,col,h*PI)
    poly(cream,-21,0,0,-2,15,0,0,2)
    break
   case 101:
    begin(0,0,TAU*h)
    el(0,0,9,9,'#302342',col,1.5)
    ln(cream,1.6,0,-7,0,0,4,2);end()
    break
   case 105:
    for(const k of [-1,1])leaf(-12,2*k,PI/2+k*.5,col,.7)
    poly(cream,-7,-2,11,0,-7,2)
  }
  end();end();end()
 }
 function shot(s,h){
  const [dx,dy]=origins[heroIndex(s.id)],z=mobile.projection
  const scale=heroScale(s.origin)*fieldArtScale(z)
  const tx=s.to.x,ty=s.to.y-(s.to.boss?aimHeight(s.to):17)
  // At point-blank range the blade can already reach past the enemy.
  // Let the cut land in place instead of sending a bolt backwards.
  const x=s.x+s.face*dx*scale,y=s.y+dy*scale/z
  if((tx-x)*s.face<0&&ids(s.id,73,75,76,78,99)){
   begin(tx,ty,0,s.face,1/z)
   c.globalAlpha*=sin(PI*h)
   begin(0,0,(s.id===75?.9:.13)+h*.45)
   trail(-18,0,14,0,6,s.color);star(h*18-9,0,7,s.color,.42)
   end();end()
  }else bolt(s.id,x,y,tx,ty,h,clock,1,z)
 }
 function gallery(id,x,y,scale,u,t){
  if(u<.42||u>=.76)return
  const [dx,dy]=origins[heroIndex(id)]
  bolt(id,x+dx*scale,y+dy*scale,1090,y+dy*scale,(u-.42)/.34,t,scale*.75)
 }
 return {shot,release,gallery}
})()
