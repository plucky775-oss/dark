// Cinematics use wall time. Drawing and pointer projection share one camera so
// a placement during the zoom still snaps to the road under the player's finger.
const lowMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
const reducedMotion=()=>lowMotion.matches
function beginCinematic(u,target){
 const shot={x:u.x,y:u.y-38,tx:target.x,ty:target.y-24,id:u.id,t:0}
 if(run.film)run.films.push(shot)
 else startFilm(shot)
}
function startFilm(shot){
 run.film=shot
 sound.invocation(shot.id,shot.tx)
}
function advanceFilm(dt){
 const shot=run.film
 if(!shot)return
 shot.t+=dt
 if(shot.t>=1.95){
  run.film=null
  if(run.films.length)startFilm(run.films.shift())
 }
}
function viewCamera(){
 const f=run.film
 if(!f||reducedMotion())return {dx:0,dy:0,scale:1}
 const pan=sat((f.t-.28)/.84),ease=pan*pan*(3-2*pan)
 const extra=.34*sin(PI*sat(f.t/1.95))**2
 const x=f.x+(f.tx-f.x)*ease,y=f.y+(f.ty-f.y)*ease
 return {dx:-extra*x,dy:-extra*y,scale:1+extra}
}
function drawFilm(){
 const f=run.film
 if(!f)return
 const {id,t}=f,k=heroIndex(id),color=hcols[k]
 const opacity=sat(t*7)*sat((1.95-t)*4)
 begin()
 c.globalAlpha=opacity
 const y=f.y>240?25:423
 const shift=reducedMotion()?0:-500*(1-sat(t*4))**3
 c.translate(shift,y)
 const gradient=c.createLinearGradient(0,0,670,0)
 gradient.addColorStop(0,'#090d1efc');gradient.addColorStop(.5,'#151322ee');gradient.addColorStop(1,'#100d1900')
 c.fillStyle=gradient;c.fillRect(0,0,680,94)
 poly(color+'38',0,0,220,0,132,94,0,94)
 poly(color+'b3',0,0,490,0,331,2,0,2)
 poly(color,0,93,295,93,501,95,0,95)
 c.save()
 c.beginPath();c.moveTo(0,0);c.lineTo(184,0);c.lineTo(109,94);c.lineTo(0,94);c.closePath();c.clip()
 halo(70,50,98,color,.85)
 const img=sheets[id===99?'aurel':'heroes']
 const cell=id===99?img.naturalHeight:512
 const left=id===99?(img.naturalWidth-cell)/2:k%3*512,top=id===99?0:Math.floor(k/3)*512
 c.drawImage(img,left,top,cell,cell,-36,-9,220,220)
 c.restore()
 ln(color,2,185,0,110,94)
 c.fillStyle=color;c.font='bold 18px sans-serif';c.fillText(heroes[k][0]+'   /   '+heroes[k][1]+'의 궁극기',192,31)
 c.fillStyle='#fff4d7';c.font='900 34px sans-serif';c.fillText(ultimates[k][0],166,72)
 for(let j=0;j<12;j++)star(396+(j*49+(reducedMotion()?0:t*62))%210,12+(j*79)%73,2+j%4,color,t+j)
 end()
}
function forgeArt(u,front){
 const t=fieldTime*2,color=designs[u.design][2]
 begin(u.x,u.y)
 if(!front){
  halo(0,-34,60,color,.38);sigil(37,t*.36,color,8)
  for(const s of [-1,1]){
   begin(0,-34,s*.07*sin(t),s,1)
   for(let i=0;i<3;i++){
    begin(16,-2+i*8,i*.26)
    path('M0 4L10 -11L27 -18L17 -3L8 3Z','#453049',gold,1.4)
    poly(color,4,1,12,-9,23,-14,14,-3);end()
   }
   end()
  }
 }else{
  const x=30*cos(t),y=-55+10*sin(t)
  el(0,-55,30,10,null,color+'b0',1)
  halo(x,y,20,color,.85)
  begin(x,y,t);el(0,0,10,10,'#29192e',gold,1.6)
  for(let j=0;j<4;j++){c.rotate(PI/2);gem(0,10,2,gold,2)}
  gem(0,0,7,tcols[u.core.id-79],1.14);end()
  star(0,-72+sin(t)*2,6,color,t)
 }
 end()
}
function ascendedArt(e,t,age){
 const [,,color]=forms[e.id-61],j=e.id-61
 begin(e.x,e.y,0,e.boss?bossMagnification:1)
 halo(0,-51,84,color,.55);sigil(48,t,color,5+j%4)
 begin(0,-57,t*(j%2?-1:1)*.5)
 const n=6+j%6
 el(0,0,60,60,null,color+'ab',1.3)
 for(let k=0;k<n;k++){
  c.rotate(TAU/n)
  gem(0,60+3*sin(t*4+k),4+j%3,color,2.5)
  ln(cream,1,-4,54,0,49,4,54)
 }
 end()
 for(const s of [-1,1]){
  begin(0,-40,.07*sin(t*3),s,1)
  for(let k=0;k<3;k++){
   begin(19,-10+10*k,.31*k)
   const reach=40+(j%3)*5
   poly('#20162f',0,16,13,-19,reach,-43,38,-4,25,10)
   poly(color,6,8,15,-17,reach,-43,29,-8)
   ln(cream,1.1,6,8,15,-17,reach,-43)
   end()
  }
  end()
 }
 begin(0,-53)
 const ornament=j%4
 for(const s of [-1,1]){
  begin(0,0,0,s,1)
  if(ornament===0){
   for(let k=0;k<3;k++){
    begin(40,k*12-8,cos(t*3)*.12+k*.32)
    path('M0 9Q8 -21 36 -27Q33 -10 8 12Z',color+'ac',gold,1)
    ln(cream,1.3,3,8,21,-10,35,-26);end()
   }
  }else if(ornament===1){
   begin(52,1,t*.67,1,.86)
   for(let k=0;k<8;k++){c.rotate(TAU/8);poly(gold,-3,12,-3,22,3,22,3,12)}
   el(0,0,16,16,'#311c36',gold,2);gem(0,0,11,color,1.32);end()
  }else if(ornament===2){
   for(let k=0;k<4;k++){
    const dx=46+k*7,dy=-30+13*k+sin(t*3+k)*4
    gem(dx,dy,7,color,1.4)
    if(k>0)shock(dx-7,dy-13,dx,dy,t,color)
   }
  }else{
   for(let k=0;k<3;k++){
    const x=54+k*8+cos(t*3+k)*6,y=-44+k*21
    c.beginPath();c.moveTo(30,14);c.bezierCurveTo(70,17,34,y-22,x,y)
    paint(null,color,4);star(x,y,6,color,t+k)
   }
  }
  end()
 }
 end()
 if(age<1.45){
  const p=age/1.45
  c.globalAlpha=1-p
  el(0,-55,140*p,140*p,null,color,5)
  for(let m=0;m<18;m++)star(cos(TAU*m/18)*128*p,sin(TAU*m/18)*108*p-55,7,color,t)
 }
 end()
}
function eventArt(u,front){
 begin(u.x,u.y)
 if(!front){
  const color=u.raid?'#fc513b':'#ffe546'
  halo(0,-18,40,color,.62);el(0,0,24,8,null,color,1.6)
  if(u.raid)for(let k=0;k<3;k++)ln('#ff825b',2,-17*u.face,-10-k*6,(-34-6*sin(u.t*11+k))*u.face,-7-k*6)
 }else if(u.treasure){
  begin(0,-59+sin(u.t*6)*3)
  el(0,0,10,10,'#c07726','#ffdf68',2)
  gem(0,0,6,'#ffe470',1.23);star(7,-5,3,cream,u.t);end()
 }
 end()
}
function goblinArt(u){
 const t=u.t,q=u.step,walk=sin(q)
 begin(u.x,u.y,0,u.face,1)
 shadow(0,1,21,.5)
 for(let s of [-1,1]){
  const x=s*walk*9,y=-max(0,s*cos(q))*6
  limb('#48682e',5,0,-14,x,y-2);el(x+2,y-2,6,3,'#41312d')
 }
 begin(0,-16-abs(walk)*3,.09*walk)
 el(-12,-5,10,14,'#9c4c26',gold,1.5);ln(gold,2,-18,-13,-6,-14);gem(-13,-6,6,'#ffbd2d',1.15)
 el(0,0,9,10,'#814536');ln(gold,2,-8,2,8,2)
 limb('#a1c452',4,3,-4,9-walk*6,1)
 begin(3,-15,.06*cos(q))
 for(let s of [-1,1]){
  begin(0,0,0,s,1)
  path('M6 -1L21 -9Q17 3 8 5Z','#9cc65c')
  poly('#da8760',10,0,18,-6,13,1);end()
 }
 el(0,0,12,11,'#86bb47')
 path('M-12 -2Q-11 -20 4 -16L12 -7L14 -3Q0 -10 -12 -2Z','#9f2838',gold,1.3)
 gem(1,-11,4,'#2ada9a',1.1)
 for(const x of [-4,6]){el(x,0,3,2.7,'#ffe65d',dark,1);el(x+1,0,1,1.8,dark,null)}
 ln(dark,1.7,-4,6,2,7,8,5);poly(cream,4,7,6,3,7,6)
 end();end();end()
}
function drawIncident(){
 const ev=run.events[0],t=fieldTime
 if(ev?.warn){
  const left=max(0,ev.at-clock)
  if(ev.i===2){
   const {x,y}=ev
   begin(x,y)
   el(0,0,99,99,'#ef481b29','#ff9675',2)
   el(0,0,99*left/6,99*left/6,null,'#ffcb70',2.5)
   for(let k=0;k<8;k++){c.rotate(PI/4);ln('#fff29d',3,83,0,102,0)}
   if(left<1.3){
    const h=left*218;halo(h*.55,-h,40,'#ff7827')
    for(let i=5;i>=0;i--)flame(h*.55+i*6,-h-i*11,t+i*.07,.9-.1*i)
    el(h*.55,-h,13,13,'#633447','#ffcc6a',3)
   }
   end()
  }else{
   const [x,y]=lanes[ev.lane].points[0],color=incidents[ev.i][2]
   begin(x,y-18)
   el(0,0,31+sin(t*6)*4,38+sin(t*6)*4,null,color,3)
   halo(0,0,38,color,.65)
   end()
  }
 }
 if(run.impact&&clock-run.impact.start<1){
  const p=clock-run.impact.start
  begin(run.impact.x,run.impact.y);c.globalAlpha=1-p
  halo(0,0,126,'#ffa14d');el(0,0,100*p,100*p,null,cream,4)
  for(let k=0;k<20;k++){c.rotate(PI/10);gem(22+p*110,0,4+k%4,'#ffb258',1.65)}
  end()
 }
}
function incidentLabel(){
 const ev=run.events[0],box=$('incident')
 box.hidden=complete()||!ev?.warn
 if(box.hidden)return
 const [name,desc,color]=incidents[ev.i]
 const side=ev.i===2?'':gateSide(lanes[ev.lane].points[0])+' '
 const msg=side+name+' · '+Math.ceil(ev.at-clock)+'초'
 if(box.firstChild.textContent!==msg){
  box.style.setProperty('--alert',color)
  box.firstChild.textContent=msg;box.lastChild.textContent=desc
 }
}
