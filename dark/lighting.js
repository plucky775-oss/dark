// All clocks and positions come from the current scene. Effects never advance
// the simulation, sample pixels on the CPU, or write to the campaign record.
const lighting=(()=>{
 const key='dark-defense-graphics-v1',levels=['low','medium','high']
 const hints=['반사와 추가 조명을 꺼서 기기 부담을 줄입니다.','바닥과 물에 모습이 비치고 마법이 주변을 밝힙니다.','반사와 조명을 강화하고 금속 광택과 열기를 더합니다.']
 let quality=matchMedia('(pointer: coarse), (max-width: 1024px)').matches?1:2
 try{
  const index=levels.indexOf(localStorage.getItem(key))
  if(index!==-1)quality=index
 }catch{}
 const buttons=[...$('graphics').querySelectorAll('button')]
 function sync(){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===quality))
  $('graphicsHint').textContent=hints[quality]
 }
 buttons.forEach((button,i)=>button.onclick=()=>{
  quality=i;sync()
  if(!i){cancelFades();actor=mirror=glow=lake=distant=null}
  try{localStorage.setItem(key,levels[i])}catch{}
 })
 sync()

 // Keep the outgoing frame separate from the live canvas and controls.
 // Cancel an unfinished dissolve when paging rapidly with the arrow keys.
 let stopFade=null
 function cancelFades(){
  stopFade?.()
 }
 lowMotion.addEventListener('change',()=>{if(reducedMotion())cancelFades()})
 function transition(canvas,previous=false){
  cancelFades()
  if(!canvas.animate||reducedMotion())return
  let old
  if(previous&&quality&&canvas.getClientRects().length){
   old=document.createElement('canvas')
   old.width=900;old.height=Math.round(900*canvas.height/canvas.width)
   old.className='outgoing';old.setAttribute('aria-hidden','true')
   old.getContext('2d').drawImage(canvas,0,0,old.width,old.height)
   canvas.after(old)
   old.animate([{opacity:1},{opacity:0}],{duration:215,easing:'ease-in',fill:'forwards'})
  }
  const fade=canvas.animate([{opacity:0},{opacity:1}],{duration:old?315:205,easing:'ease-out'})
  const clear=()=>{old?.remove();stopFade=null}
  stopFade=()=>{fade.onfinish=null;fade.cancel();clear()}
  fade.onfinish=clear
 }
 function buffer(w,h){
  const node=document.createElement('canvas')
  node.width=w;node.height=h
  const g=node.getContext('2d')
  g.lineCap=g.lineJoin='round'
  return g
 }
 // Bilinear downsampling also works in WebKit versions without canvas.filter.
 function soften(src,w,h){
  const g=buffer(w,h)
  g.imageSmoothingQuality='high'
  g.drawImage(src,0,0,w,h)
  return g.canvas
 }
 function pool(x,y,w,h,tint,power){
  if(power<=0)return
  begin(x,y,0,1,h/w)
  c.globalCompositeOperation='screen'
  halo(0,0,w,tint,power)
  end()
 }
 let distant,actor,mirror,glow
 function courtLight(king,t){
  const zoom=king?1.1:1
  if(!quality){c.drawImage(court,king?-50:0,0,1000*zoom,667*zoom);return}
  if(reducedMotion())t=0
  distant??=soften(court,300,200)
  const dx=quality===2?3.4*sin(.43*t):0
  begin(500,0,0,zoom);c.translate(-500,0)
  c.drawImage(court,0,0,1000,667)
  // The paving is the focal plane. Keep its engraved border sharp.
  begin()
  c.beginPath();c.rect(0,0,1000,667);c.ellipse(500,493,453,64,0,0,TAU)
  c.clip('evenodd')
  c.globalAlpha=.79;c.drawImage(distant,-5+dx,-2,1010,672);c.globalAlpha=1
  c.fillStyle=grad('#1319460a','#080e2559',0,486);c.fillRect(0,0,1000,667)
  pool(786+dx,49,106,122,'#a9cfff',.23)
  if(quality===2){
   begin(260+dx,-5,-.56+.012*sin(.4*t))
   const ray=grad('#cae8ff12','#86bdf800',0,585)
   for(const [x,w] of [[-42,5],[-30,22],[12,5],[28,11]]){
    for(const d of [0,4,9,18])poly(ray,x-d,-50,x+w+d,-50,x+w*2.9+2*d,580,x-35-2*d,580)
   }
   end()
  }
  end()
  for(const side of [-1,1]){
   const x=500+side*447,y=285
   const flicker=.87+.08*sin(8.1*t+side)+.05*cos(14*t+side*3)
   pool(x,y,147,184,'#ff6929',.48*flicker)
   pool(x,y-1,48,66,'#ffbb53',.72*flicker)
   pool(500+side*363,457,90,32,'#ff9942',.28*flicker)
   if(quality===2&&!reducedMotion())for(let j=0;j<7;j++){
    const p=(t*(.31+.09*(j%4))+j*.47+side+1)%1
    el(x+14*sin(j*6.4+3*p)+j-3,y-6-86*p,1,1.9,'rgba(255,207,113,'+sin(PI*p)*.92+')',null)
   }
  }
  end()
 }
 // A single transparent drawing supplies the pose, glint, soft bloom and
 // short inverted reflection. Clip the reflection to the polished stone.
 function exhibit(x,y,t,col,paint,metal=true){
  if(!quality)return paint()
  if(reducedMotion())t=0
  actor??=buffer(1500,1000)
  mirror??=buffer(750,88)
  glow??=buffer(112,75)
  const dest=c
  actor.save()
  try{
   c=actor;c.clearRect(0,0,1500,1000);c.setTransform(1.5,0,0,1.5,0,0)
   paint()
   if(metal&&quality===2&&!reducedMotion()){
    const p=(t+selected*.73)%5.8
    if(p<1.42){
     const u=x-470+p*580
     const g=c.createLinearGradient(u,230,u+78,260)
     g.addColorStop(0,'#ffe79800');g.addColorStop(.41,'#ffe99d2c')
     g.addColorStop(.5,'#fffbe89e');g.addColorStop(.54,'#fff5c466');g.addColorStop(1,'#ffcf7f00')
     c.globalCompositeOperation='source-atop'
     c.fillStyle=g;c.fillRect(0,0,1000,y-14)
    }
   }
  }finally{actor.restore();c=dest}
  const king=group===2&&selected===72,z=king?1.1:1
  const depth=max(26,min(106,560*z-y))
  pool(x,y,214,48,col,.25)
  mirror.save()
  mirror.clearRect(0,0,750,88)
  mirror.translate(0,88);mirror.scale(1,-1)
  // Slight foreshortening lets the reflected hem and weapons reach the rim.
  const height=depth/.32
  mirror.drawImage(actor.canvas,0,1.5*(y-height),1500,1.5*height,0,0,750,88)
  mirror.restore()
  const mask=mirror.createLinearGradient(0,0,0,88)
  mask.addColorStop(0,'#fff');mask.addColorStop(.61,'#ffffffa8');mask.addColorStop(1,'#ffffff00')
  mirror.save();mirror.globalCompositeOperation='destination-in'
  mirror.fillStyle=mask;mirror.fillRect(0,0,750,88);mirror.restore()
  begin()
  c.beginPath();c.ellipse(500,493*z,444*z,66*z,0,0,TAU);c.clip()
  c.globalAlpha*=quality===2?.68:.53
  c.drawImage(mirror.canvas,0,y,1000,depth)
  if(quality===2){
   for(let j=0;j<13;j++){
    const yy=y+depth*(.13+.056*j)
    const xx=x+145*sin(j*4.9+1.2)
    ln('#d9e9ff43',.9,xx,yy,xx+14+j%4*6,yy)
   }
  }
  end()
  glow.clearRect(0,0,112,75);glow.drawImage(actor.canvas,0,0,112,75)
  begin()
  c.globalCompositeOperation='screen';c.globalAlpha*=.29
  c.drawImage(glow.canvas,-8,-5,1016,677);end()
  c.drawImage(actor.canvas,0,0,1000,1000/1.5)
  begin()
  c.globalCompositeOperation='screen';c.globalAlpha*=quality===2?.14:.09
  c.drawImage(glow.canvas,0,0,1000,667);end()
 }
 // Water follows the same shoreline ellipses as the existing ripples.
 // Draw before roads so bridges and paving naturally occlude the mirror.
 let lake
 function water(map,t,battle){
  if(!quality||!map.water.length)return
  const still=reducedMotion()
  if(still)t=0
  lake??=buffer(720,405)
  const dest=c
  lake.save()
  try{
   c=lake;c.clearRect(0,0,720,405);c.scale(.75,.75)
   for(const [x,y,w,h] of map.water){
    const top=y-h
    const depth=min(top,h*.71)
    if(depth>0){
     begin(x,top,0,1,-1)
     for(let i=0;i<12;i++){
      const dh=depth/12,dy=-(i+1)*dh
      c.globalAlpha=.24*(1-i/12)**2
      c.drawImage(map.back,(x-w)*1.6,(top+dy)*1.6,w*3.2,dh*1.6,-w,dy,w*2,dh)
     }
     end()
    }
    const col=map.n===12?'#ffac45':map.accent
    pool(x,y-h*.3,w*.68,h*.71,col,.22)
   }
   if(battle){
    let budget=quality===2?14:6
    const reflect=u=>{
     if(budget<=0||u.veil>0||u.treasure||u.egg||u.ink>0)return
     const {x,y,id}=u
     if(!map.water.some(([a,b,w,h])=>((x-a)/(w+14))**2+((y+35-b)/(h+26))**2<1))return
     budget--
     const enemy=id<73,scale=enemy?enemyScale(u):isHero(id)?heroScale(u):turretSize(u)
     const motion=enemy?min(1,u.vel/20):u.dest?1:0
     const age=enemy&&id!==7?u.t+u.seed:u.t
     const frame=id===72?noxFrame(u):null
     const width=fieldArtScale(mobile.projection)
     begin(x,y+16,0,frame?.x??width,-.88*(frame?.y??width/mobile.projection))
     c.globalAlpha=.68
     unit(id,0,0,scale,age,u.step,motion,u.anim,u.face,u.ang,u.lvl,0,u)
     end()
    }
    for(const f of foes){if(!budget)break;reflect(f)}
    for(const a of allies){if(!budget)break;reflect(a)}
   }
  }finally{lake.restore();c=dest}
  begin()
  c.beginPath()
  let start=540,stop=0
  for(const [x,y,w,h] of map.water){
   c.moveTo(x+w,y);c.ellipse(x,y,w,h,0,0,TAU)
   start=min(start,y-h);stop=max(stop,y+h)
  }
  c.clip()
  const band=quality===2?4:8
  for(let y=max(0,start);y<stop;y+=band){
   const dx=still?0:1.9*sin(3*t+.28*y)+.7*cos(y*.59-t)
   c.drawImage(lake.canvas,0,.75*y,720,.75*band,dx,y,960,band)
  }
  end()
 }
 // Refract the scenery over hot vents. Never offset path markers or hit boxes.
 function atmosphere(map,t){
  if(!quality)return
  const {j,n}=map
  if(reducedMotion())t=0
  if(j===4||n===30||n===56){
   for(const [x,y,r] of map.lights){
    if(quality===2&&!reducedMotion()){
     begin()
     c.beginPath();c.ellipse(x,y-40,42,68,0,0,TAU);c.clip()
     for(let k=0;k<12;k++){
      const yy=y-7*k-11,dx=sin(t*4+x+k*.72)*2.8*sin(PI*k/12)
      c.drawImage(map.back,(x-46)*1.6,yy*1.6,147.2,11.2,x-46+dx,yy,92,7)
     }
     end()
    }
    pool(x,y,r*1.65,r*1.26,'#ff6515',.32+.08*sin(y+t*4))
   }
  }
  if(j===10){
   const drift=14*sin(.8*t)
   pool(220+drift,0,454,181,'#8ed7ff',.29)
   pool(736-drift,540,460,162,'#91dcff',.26)
   if(quality===2){
    for(let k=0;k<17;k++){
     const x=(k*231.87+t*(map.theme==='blizzard'?117:32))%1060-50
     const y=(k*37.21+t*(45+k%7))%590-25
     halo(x,y,4+k%5,'#e8faff',.36)
    }
   }
  }
  begin()
  const tint=['#74a457','#c9985a','#39b1c5','#4e70bd','#ff7130','#f9ba74','#667bff','#d4924c','#60dfaa','#ffb240','#88d7ff','#974ecb'][j]
  c.globalAlpha=.095;c.fillStyle=grad(tint,tint+'00',-40,410);c.fillRect(0,0,960,540)
  end()
 }
 function thunder(x,y,power){
  if(!quality||reducedMotion())return
  pool(x,y,421,296,'#99beff',power*.52)
  pool(x,y,135,106,'#d8faff',power*.68)
 }
 function focus(map,e,col,power){
  if(!quality||!power||reducedMotion())return
  map.soft??=soften(map.back,162,91)
  begin()
  c.globalAlpha=.84*power;c.drawImage(map.soft,0,0,960,540)
  const g=c.createRadialGradient(e.x,e.y,46,e.x,e.y,436)
  g.addColorStop(0,col+'21');g.addColorStop(.68,'#0a08238f');g.addColorStop(1,'#08051bc9')
  c.globalAlpha=power;c.fillStyle=g;c.fillRect(0,0,960,540)
  end()
  pool(e.x,e.y-44,190,169,col,.43*power)
 }
 function impact(x,y,col,power){
  if(!quality||reducedMotion())return
  pool(x,y,245,145,col,.54*power)
  pool(x,y,101,76,'#fff6cf',.39*power)
 }
 // Bounded lights, pooled by screen cell so a barrage cannot bleach the map.
 const lit=new Set()
 function battlefield(){
  if(!quality||reducedMotion())return
  lit.clear()
  const limit=quality===2?15:7
  const light=(x,y,size,col,power)=>{
   const cell=Math.floor(x/65)+32*Math.floor(y/53)
   if(!power||lit.has(cell))return
   lit.add(cell)
   pool(x,y,size,size*.78,col,power)
  }
  for(const b of bursts){
   if(lit.size>=limit)break
   const col=isHero(b.id)?hcols[heroIndex(b.id)]:isTower(b.id)?tcols[b.id-79]:soul(b.id)
   light(b.x,b.y-14,120,col,.41*sin(PI*sat(b.life/b.span)))
  }
  for(const s of shots){
   if(lit.size>=limit)break
   if(s.wait>0||!s.span)continue
   const p=sat(s.life/s.span)
   if(s.kind==='hit')light(s.x,s.y,91,tcols[s.id-79],.64*p*p)
   else if(s.to&&p>.54&&!s.from)light(s.x,s.y,74,s.color||tcols[s.id-79],(p-.54)*.86)
  }
  for(const f of foes){
   if(lit.size>=limit)break
   if(f.fire>0||f.id===44)light(f.x,f.y,67,'#ff6e12',.38+.09*sin(f.t*7))
   else if(f.freeze>0)light(f.x,f.y,63,'#59cdff',.31)
  }
 }
 // Motion samples follow the road's actual bends. The shadow, labels
 // and damage indicators remain exclusively on the current pose.
 function rush(e,size,t,moving){
  const r=e.rush
  if(quality!==2||!r||r.elapsed<=0||r.distance<42||reducedMotion()||e.veil>0)return
  const p=sat(r.elapsed/r.duration)
  for(const dt of [.09,.045]){
   const prev=sat((r.elapsed-dt)/r.duration)
   const lag=r.distance*(stepEase(p)-stepEase(prev))
   if(lag<4)continue
   const [x,y]=pos(e.d-lag,e.lane)
   begin();c.globalAlpha*=(dt>.05?.13:.28)*sin(PI*p)
   unit(e.id,x,y,size,t-dt,e.step,moving,e.anim,e.face,e.ang,e.lvl,0,e,0)
   end()
  }
 }
 return {transition,courtLight,exhibit,water,atmosphere,thunder,focus,impact,battlefield,pool,rush,
  get high(){return quality===2},get enabled(){return quality!==0}}
})()
