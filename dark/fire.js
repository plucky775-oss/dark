// Salvos use the same travel time and visual parts as the gallery.
const overdriveRate=u=>u.overdrive>clock?1.4:1
const followUpScale=i=>i===19?.52:1
const shotPower=u=>powerAt(u.id-79,u.lvl)*(u.salvoUntil>clock?1.65:1)
// The hammer applies on hit in damageBonus, not when the projectile fires.
const shownShotPower=u=>shotPower(u)*hammerFactor(u.id)
const shotInterval=i=>towers[i][3]/rapidRate()*(run.gift===2?.91:1)*(run.haste>0?.70:1)
function fireTower(u,target,near){
 const i=u.id-79,l=u.lvl,power=shotPower(u),d=towers[i][9],duration=animDuration(i)
 u.cd=shotInterval(i);u.anim=0
 const h=pivot(i,l)*turretSize(u),reach=muzzle(i,l)*turretSize(u)
 if(ids(i,14,17))u.beat=((u.beat||0)+1)%3
 let a=u.ang
 let x=u.x+reach*cos(a),y=u.y+h+reach*sin(a)
 if(u.satellite){x=u.x+30*cos(fieldTime*2);y=u.y-55+10*sin(fieldTime*2)}
 if(i===1){x-=3*Math.sign(cos(a));y-=7}
 function shot(to,k=0,coef=1,delay=0,from=null){
  const span=d
  shots.push({kind:'flight',id:u.id,origin:u,level:l,to,from,x,y,ox:to.x,oy:to.y,span,life:span,wait:duration*.3+delay,power:power*coef,lane:k,accent:u.beat===0})
 }
 if(i===2||i===7){
  const limit=i===2?(l>=3?5:3):(l>=4?4:3)
  let hit=[target];shot(target)
  for(let j=1;j<limit;j++){
   let prev=hit.at(-1),next=nearest(foes.filter(e=>!hit.includes(e)&&e.hp>0&&gap(prev,e)<(i===7?130:96)),prev)
   if(!next)break
   shot(next,j,i===2&&l<5?.75**j:1,j*d,prev);hit.push(next)
  }
  if(i===7)shots.push({kind:'return',id:u.id,level:l,from:hit.at(-1),to:u,x,y,wait:duration*.3+d*hit.length,span:.29,life:.29})
 }else if(i===3||i===14){
  let limit=i===3?(l>=3?2:1):(l>=3?5:3)
  let dx=target.x-u.x,dy=target.y-u.y,dist=max(1,hypot(dx,dy))
  let line=foes.filter(v=>v.hp>0&&nearBy(u,v,range(u))).filter(v=>v!==target&&((v.x-u.x)*dx+(v.y-u.y)*dy)>0&&abs((v.x-u.x)*dy-(v.y-u.y)*dx)/dist<(i===3?16:28))
  shot(target,0,i===3&&l===5&&target.boss?1.35:1)
  for(let [j,v] of line.slice(0,limit-1).entries())shot(v,j+1,i===3?.5:.86,j*.025)
 }else if(ids(i,4,5,6,19)){
  let list=[target,...near.filter(v=>v!==target&&(i===6||i===19||abs(atan2(sin(atan2(v.y-u.y,v.x-u.x)-a),cos(atan2(v.y-u.y,v.x-u.x)-a)))<.67))]
  let n=burstCount(i,l)
  for(let k=0;k<n;k++){
   shot(i===4||i===19?target:list[k%list.length],k+(i===5&&n===3?1:0),k?followUpScale(i):1,k*(i===4?.078:i===5?0:i===6?.13:.22))
  }
 }else if(i===17){
  let list=[target,...near.filter(e=>e!==target)]
  for(let [k,v] of list.slice(0,l===5?5:3).entries())shot(v,k,1,.038*k)
 }else if(i===16){
  u.rays=target===u.previous?min(3,(u.rays||0)+1):0
  u.previous=target;shot(target,0,1+.2*u.rays)
 }else shot(target)
}
function shotPoint(s){
 if(s.id===80||s.id===98)return [s.ox,s.oy]
 return [s.to.x,s.to.y]
}
function contact(s){
 const i=s.id-79,l=s.level,e=s.to,[x,y]=shotPoint(s)
 let radius=({1:l>=3?82:63,6:38,10:47,11:l===5?48:0,12:55,13:61,15:54,18:89,19:78})[i]||0
 let targets=radius?foes.filter(v=>v.hp>0&&gap({x,y},v)<=radius):[e]
 for(let v of targets){
  if(v.hp<=0)continue
  let amount=s.power,critical=i===9&&v.hp<=.3*v.max
  if(critical||i===4&&s.lane===burstCount(i,l)-1&&v.shield>0)amount*=2
  if(i===5&&(v.fire>0||v.ailments?.[10]))amount*=1.5
  if(i===0&&s.origin){
   const gun=s.origin
   gun.streak=gun.lastVictim===v.seq?(gun.streak+1)%4:1
   gun.lastVictim=v.seq
   if(!gun.streak){critical=true;amount*=2;emit(99,v,v,.52,'strike')}
  }
  if(!damage(v,amount,s.id,s.origin,{
    critical,direct:!radius&&!(s.from||ids(i,3,14)&&s.lane),chain:i===2&&!!s.from
  }))continue
  if(i===0&&l>=3)debuff(v,'slow',2)
  if(i===1&&nearBy({x,y},v,36)||i===19)v.cracked=i===1?3:4
  if(i===14&&s.accent)gust(v,60+l*7)
  if(i===17&&s.accent)debuff(v,'stun',.6)
  if(i===8){
   if(v.boss)debuff(v,'slow',3.2)
   else startRush(v,-min(v.d,14+l*6),.29)
  }
  if(i===10||i===15)applyDot(v,i,s.power,s.origin)
  if(i===11)frostHit(v)
  if(i===12)soak(v,4)
  if(i===13)debuff(v,'stun',.42)
  if(i===18){
   debuff(v,'slow',2)
   if(!v.boss&&v!==e){
    const delta=alongRoad(e,v)?roadDelta(e,v):groundAt(e,[roadOf(v)]).point.d-v.d
    startRush(v,max(-65,min(65,delta*.85)),.37)
   }
  }
  linkHit(v,s.id,l)
 }
 if(run.bossSlain)return
 shots.push({kind:'hit',id:s.id,x,y:y-(radius?7:aimHeight(e)),level:l,span:.39,life:.39})
}
function applyDot(v,i,power,origin){
 if(!live(v))return
 if(i===10)ignite(v)
 v.ailments??={}
 const prior=v.ailments[i],stacks=i===10?min(3,(prior?.stacks||0)+1):1
 // Refresh the duration, never postpone the next tick when several guns hit.
 v.ailments[i]={left:i===10?2:3,cd:prior?.cd??.5,stacks,power:max(power*(i===10?.25:.28),prior?prior.power/prior.stacks:0)*stacks,origin}
}
function frostHit(v){
 const wasCold=v.chill>0
 debuff(v,'slow',2.8)
 if(!v.slow)return
 v.chill=v.slow
 v.frostHits=wasCold?v.frostHits+1:1
 if(v.wet>0||v.frostHits>=3){
  v.frostHits=0
  if(!(v.thawAt>clock)){
   debuff(v,'freeze',v.wet>0?1.45:1)
   v.thawAt=clock+(v.boss?4:2.2)
  }
 }
}
function gust(v,distance){
 if(v.boss){debuff(v,'slow',3);return}
 if(v.gustAt>clock||v.d<12)return
 v.gustAt=clock+2.5
 startRush(v,-min(v.d,distance),.52)
 emit(77,v,v,.72)
}
function lingering(e,dt){
 if(!e.ailments)return
 for(let i of [10,15]){
  if(!live(e))return
  let dot=e.ailments[i]
  if(!dot)continue
  dot.left-=dt;dot.cd-=dt
  if(dot.cd<=.00001){damage(e,dot.power,79+i,dot.origin,{direct:false,dot:true,burn:i===10});dot.cd+=.5}
  if(dot.left<=.00001)delete e.ailments[i]
 }
}
function paintShot(s){
 let i=s.id-79,h=sat(1-s.life/s.span)
 if(s.kind==='hit'){detonation(i,s.x,s.y,h,s.level,clock);return}
 let x=s.from?.x??s.x,y=s.from?s.from.y-aimHeight(s.from):s.y
 let [tx,ty]=shotPoint(s)
 ty-=s.kind==='return'?-pivot(i,s.level)*turretSize(s.to):ids(i,1,19)?7:aimHeight(s.to)
 flight(i,x,y,tx,ty,h,clock,s.level,s.lane)
}
