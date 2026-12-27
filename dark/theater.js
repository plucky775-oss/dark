const lowMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
const reducedMotion=()=>lowMotion.matches
// The ready signal uses elapsed display time, so even at 3× its pulse is gentle.
function readyAura(u){
 const t=glowTime,pulse=.5+.5*sin(t*4),col=hcols[heroIndex(u.id)]
 begin(u.x,u.y)
 halo(0,-32,62+8*pulse,'#ffbf38',.62+.27*pulse)
 halo(0,-44,44,col,.55)
 el(0,0,31,12,'#ffc04e36','#6f350b',5)
 el(0,0,31,12,null,'#fff2a8',2.8)
 for(let i=0;i<6;i++){
  const a=i*PI/3+t*.8
  star(31*cos(a),12*sin(a),3.5+pulse*2,gold,.1)
 }
 end()
}
// Draw the crest above combat effects, so a crowd cannot hide the tap target.
function readySparkles(u){
 const t=glowTime,pulse=.5+.5*sin(t*4),col=hcols[heroIndex(u.id)]
 const b=ultimateBadge(u)
 begin(u.x,u.y)
 for(let i=0;i<6;i++){
  const a=i*TAU/6+t*.84
  const size=3+6*(.5+.5*sin(i*8+t*4))
  star((30+3*sin(3*a))*cos(a),-32+30*sin(a),size,i%2?gold:col,t*.3+i)
 }
 halo(0,-30,34,'#fff1ae',.07+.23*pulse)
 end()
 begin(b.x,b.y)
 halo(0,0,28+5*pulse,gold,.78)
 for(const s of [-1,1]){
  begin(0,0,0,s,1)
  path('M10 -3 L25 -8 L20 1 L9 6 Z','#ffc24d','#36203b',2)
  ln(cream,1.7,12,-2,22,-5)
  end()
 }
 path('M0 -17 L15 0 L0 17 L-15 0 Z','#261931','#341a2f',3.5)
 path('M0 -16 L14 0 L0 16 L-14 0 Z','#261931','#ffdf79',2.3)
 star(0,0,9+3*pulse,'#ffbe42',0)
 end()
}
function forgeArt(u,front,seconds=fieldTime){
 const t=seconds*2,color=designs[u.design][2]
 const [,,,a,b]=designs[u.design],master=masterOf(u)
 begin(u.x,u.y)
 if(front&&master&&!u.hideCrown)drawCrown(master,reducedMotion()?0:t)
 if(!front){
  halo(0,-34,60,color,.38);sigil(37,t*.36,color,5+a)
  // Each wing carries the material and silhouette of one of the two schools.
  for(const s of [-1,1]){
   begin(0,-34,s*.07*sin(t),s,1)
   const family=s<0?a:b,accent=['#ffd36d','#ff9754','#98f8ff','#9dffb6','#dfadff'][family]
   for(let i=0;i<3;i++){
    begin(16,-2+i*8,i*.26)
    if(family===0){
     path('M0 4L10 -11L27 -18L17 -3L8 3Z','#453049',gold,1.4)
     poly(color,4,1,12,-9,23,-14,14,-3)
    }else if(family===1){
     flame(12,-2,t+i*.33,.75);gem(10,0,4,accent)
    }else if(family===2){
     begin(14,-8,.72);gem(0,0,7,accent,2.7);end()
    }else if(family===3){
     path('M0 3Q18 -20 31 -16Q22 -13 15 -2L22 -4Q10 6 0 3Z','#145853',accent,1.5)
     ln(cream,1,3,1,18,-10)
    }else{
     el(14,-6,8,8,'#442567',accent,1)
     gem(14,-6,5,color,1.6)
    }
    end()
   }
   end()
  }
 }else{
  const x=30*cos(t),y=-55+10*sin(t)
  el(0,-55,30,10,null,color+'b0',1)
  halo(x,y,20,color,.85)
  // The absorbed weapon rides the orbiting core, with the same emitter as its tower.
  const i=u.core.id-79,tint=tcols[i]
  begin(x,y)
  el(0,0,10,10,'#181731','#ffda86',1.05)
  el(0,0,8.9,8.9,'#221932',tint,.52)
  halo(0,0,12,tint,.66)
  begin(0,0,t)
  for(let j=0;j<4;j++){
   c.rotate(PI/2)
   path('M-2 9L0 14L2 9L0 8Z',grad(cream,gold,8,14),'#462a19',.45)
   gem(0,10,1.15,tint,1.72)
  }
  end()
  emitter(i,0,0,17,aimed(i)?-.2:.06*sin(t))
  star(-5,-6,1.7+.46*sin(t*2),cream,t)
  end()
  star(0,-72+sin(t)*2,6,color,t)
 }
 end()
}
function ascendedArt(e,t,age){
 if(e.id===72){
  begin(e.x,e.y,0,e.boss?bossArtScale(e):1)
  noxWings(t,age)
  end()
  return
 }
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
function drawSalvo(u){
 const left=max(u.salvoUntil||0,u.core?.salvoUntil||0)-clock
 const t=reducedMotion()?0:glowTime
 begin(u.x,u.y+1,0,1,.54)
 el(0,0,36,36,'#52f8ff28','#0b253a',6)
 c.beginPath();c.arc(0,0,36,-PI/2,TAU*sat(left/salvoTime)-PI/2)
 paint(null,'#95ffff',4)
 for(let i=0;i<3;i++){
  begin(0,0,t*2+i*TAU/3)
  gem(36,0,6,'#cffeff',1.45)
  end()
 }
 end()
}
function drawRift(gate){
 const ink='#de90ff',t=reducedMotion()?0:glowTime
 begin(gate.x,gate.y,0,1,.69)
 halo(0,0,72,'#d448ff',.9)
 el(0,0,34,34,'#180c31eb','#502372',7)
 el(0,0,33,33,null,ink,2)
 begin(0,0,t*1.8)
 for(let i=0;i<6;i++){
  c.rotate(PI/3)
  poly('#aa50ee',5,0,26,9,27,2,13,-6)
  ln('#fff1ff',2,27,2,13,-6,4,0)
  gem(40,0,5,ink,1.5)
 }
 end()
 if(!gate.open){
  c.beginPath();c.arc(0,0,46,-PI/2,TAU*sat((gate.at-clock)/riftWarning)-PI/2)
  paint(null,'#fff0af',4)
 }
 end()
}
function drawRiftBadge(){
 const gate=activeRift()
 if(!gate||gate.open)return
 const y=gate.y<82?59:-61
 begin(gate.x,gate.y+y,0,board.clientWidth<600?1.23:1)
 const color='#efb4ff'
 ln('#36134b',6,0,-y*.3,0,-y*.7)
 ln(color,2,0,-y*.3,0,-y*.7)
 outlineHex(0,0,22,'#230f3a',color,2)
 c.textAlign='center';c.fillStyle=white;c.font='bold 24px sans-serif'
 c.fillText(max(1,Math.ceil(gate.at-clock)),0,8)
 end()
}
function drawIncident(){
 const gate=activeRift()
 if(gate)drawRift(gate)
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
 const gate=activeRift()
 if(gate&&!gate.open){
  const title='균열 · '+max(1,Math.ceil(gate.at-clock))+'초'
  const desc='적 '+gate.count+'명 · '+((run.ops.handAt||0)>=gate.at?'후방에 장치를 배치하세요':'신의 손길로 봉인 · 아군 주의')
  box.hidden=false;box.style.setProperty('--alert','#edacff')
  if(box.firstChild.textContent!==title)box.firstChild.textContent=title
  if(box.lastChild.textContent!==desc)box.lastChild.textContent=desc
  return
 }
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

// Charge segments are separate from the level gems. The lightning sigil
// becomes a live tap target only when all five segments are lit.
function drawCoreCharge(u){
 const b=coreBadge(u),color=designs[u.design][2],ready=coreReady(u)
 const pulse=.5+.5*sin(glowTime*4)
 begin(b.x,b.y)
 if(ready){
  halo(0,0,32,color,.58+.35*pulse)
  outlineHex(0,0,17,'#0d122d',color,2.2)
  outlineHex(0,0,14,null,'#ffffd699',1)
  poly(cream,-1,-11,7,-11,1,-2,8,-2,-6,12,-2,2,-9,2)
  if(!reducedMotion())star(13,-7,2+pulse*3,color,glowTime)
 }else{
  for(let i=0;i<corePulses;i++){
   const x=(i-2)*8
   ln('#081024',6,x-2,-4,x+2,-4)
   ln(i<u.pulses?color:'#47516c',3,x-2,-4,x+2,-4)
  }
 }
 end()
}
