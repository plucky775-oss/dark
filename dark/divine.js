// The landing circle and the damage calculation share the same world coordinates.
// Only the cooldown and the allies' condition belong to a wave checkpoint.
const handRadius=2.5*48,handCooldown=60,overloadDuration=5,repairDuration=10
let handAim=null,handImpact=null
const handWait=()=>max(0,Math.ceil((run.ops.handAt||0)-clock-1e-7))
const repairing=u=>!!u&&u.integrity===0
const overloaded=u=>!!u&&!repairing(u)&&u.overloadUntil>clock+1e-7
const handRisk=u=>isHero(u.id)?40:u.core?35:50
const handPower=e=>e.boss ? .08 : e.elite ? .50 : .80
const inHand=(p,u)=>nearBy(p,u,handRadius)
const handInBounds=p=>p&&p.x>=0&&p.y>=0&&p.x<=960&&p.y<=540
const canUseHand=()=>state==='live'&&!handWait()&&!$('council').open&&!$('pBook').open
function armHand(){
 if(handAim){stopBuilding();return false}
 if(!canUseHand())return false
 clearMode()
 handAim={point:null,pointer:null}
 focus=null;choice=79
 shop();message('')
 return true
}
function damageAlly(u){
 if(repairing(u))return
 u.integrity=max(0,(u.integrity??100)-handRisk(u))
 if(!u.integrity){
  u.repairUntil=clock+repairDuration
  u.overloadUntil=0
 }else if(isTower(u.id))u.overloadUntil=clock+overloadDuration
}
function repairAlly(u){
 if(!repairing(u)||u.repairUntil>clock+1e-7)return
 u.integrity=100
 delete u.repairUntil
 effect(u,'#7ffff0',40)
 if(focus===u)shop()
 if(isTower(u.id))updateDeck()
}
function castHand(p){
 if(!handAim||!canUseHand()||!handInBounds(p))return false
 const targets=foes.filter(v=>live(v)&&inHand(p,v)).sort((a,b)=>Number(a.boss)-Number(b.boss))
 const friends=allies.filter(u=>!repairing(u)&&inHand(p,u))
 // Resolve on release. Account for allies and the timer before any victory reward.
 handAim=null
 run.ops.handAt=clock+handCooldown
 run.ops.hands=(run.ops.hands||0)+1
 for(const u of friends)damageAlly(u)
 handImpact={x:p.x,y:p.y,time:0,hits:friends.map(u=>({x:u.x,y:u.y,loss:handRisk(u),down:repairing(u)}))}
 const gate=activeRift()
 if(gate&&!gate.open&&clock<gate.at&&inHand(p,gate)){
  gate.sealed=true
  run.ops.seals=(run.ops.seals||0)+1
  effect(gate,'#7dffdd',88)
  message('균열 봉인! 적이 원래 입구로 돌아갑니다')
 }
 sound.hand(p.x)
 for(const v of targets){
  if(complete())break
  damage(v,v.max*handPower(v),0,p,{divine:true,direct:false})
 }
 if(!complete()){shop();hud()}
 return true
}
