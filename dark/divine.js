// The landing circle and the damage calculation share the same world coordinates.
const handRadius=2.5*48,handCooldown=60
let handAim=null,handImpact=null
const handWait=()=>max(0,Math.ceil((run.ops.handAt||0)-clock-1e-7))
// Let repair and overload timers in older wave saves finish normally.
const overloadDuration=5,repairDuration=10
const repairing=u=>!!u&&u.integrity===0
const overloaded=u=>!!u&&!repairing(u)&&u.overloadUntil>clock+1e-7
const handPower=e=>e.boss ? .16 : e.elite ? 1 : 1.6
const inHand=(p,u)=>nearBy(p,u,handRadius)
const handAllies=p=>allies.filter(u=>inHand(p,u))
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
 // Roll once on release. A fusion occupies one spot in the deployed roster.
 const friends=handAllies(p)
 const victim=friends.length?friends[Math.floor(Math.random()*friends.length)]:null
 handAim=null
 run.ops.handAt=clock+handCooldown
 run.ops.hands=(run.ops.hands||0)+1
 // Remove the unit before kill rewards or a wave checkpoint can see it.
 if(victim)allies.splice(allies.indexOf(victim),1)
 handImpact={x:p.x,y:p.y,time:0,victim}
 const gate=activeRift()
 if(gate&&!gate.open&&clock<gate.at&&inHand(p,gate)){
  gate.sealed=true
  run.ops.seals=(run.ops.seals||0)+1
  effect(gate,'#7dffdd',88)
  message('균열 봉인! 적이 원래 입구로 돌아갑니다')
 }
 sound.hand(p.x,victim?.x)
 for(const v of targets){
  if(complete())break
  damage(v,v.max*handPower(v),0,p,{divine:true,direct:false})
 }
 if(!complete()){shop();hud()}
 return true
}
