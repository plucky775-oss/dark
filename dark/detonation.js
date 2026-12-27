// Tactical demolition. All timers, including old checkpoint ages, use battle time.
const blastDelay=10
// Name, particle pattern, elemental properties, audio sample, pitch, damage multiplier.
const warheads=[
 ['강철 화살비','bolt','',0,1.21,1.10],
 ['철갑 유탄','shell','crack',4,.82,1.13],
 ['뇌전 폭발','arc','volt',2,1.14,.91],
 ['광선 관통','ray','pierce',0,1.04,1.12],
 ['태엽 파편','gear','break',0,1.33,1.04],
 ['홍련 산탄','pellet','fire',1,1.25,.85],
 ['유성 폭우','rocket','fire',1,.94,.94],
 ['톱날 난무','saw','wind',0,1.14,.94],
 ['사슬 폭풍','hook','pull',0,.85,.96],
 ['황혼의 탄환','sniper','execute',6,1.17,1.08],
 ['지옥불','flame','fire',1,.78,.88],
 ['절대영도','ice','ice',2,.91,.80],
 ['해일 붕괴','wave','wet wind',3,.80,.88],
 ['지각 붕괴','rock','crack stun',4,.69,.96],
 ['폭풍 붕괴','gust','wind',3,1.13,.91],
 ['맹독 확산','toxin','toxin',5,1.08,.78],
 ['태양 폭발','sun','fire break',1,1.04,.92],
 ['월광 공명','chord','stun',6,1.42,.97],
 ['중력 붕괴','void','pull',6,.77,1.03],
 ['성운 낙하','star','crack',4,1.07,1.12]
]
// Fusions always inherit both original payloads. Each recipe adds a signature finish.
const finishers=[
 ['쌍성 파쇄','crack'],['화룡의 낙인','fire crack'],['빙하 관통','ice pierce'],
 ['천뢰 연쇄','volt'],['공허 처형','execute'],['불사조의 재','fire'],
 ['서리불꽃 파쇄','ice fire break'],['화염 회오리','fire wind'],['잿빛 역병','fire toxin'],
 ['극광의 겨울','ice wet'],['눈보라 폭발','ice wind'],['겨울 감옥','pull ice'],
 ['폭풍의 눈','volt wind'],['뇌전 장막','volt stun'],['흑월 붕괴','pull toxin']
]
const payloadNames={crack:'장갑 파괴',break:'보호막 파괴',pierce:'장갑 관통',volt:'연쇄 감전',wind:'밀치기',ice:'빙결 4초',stun:'기절',fire:'불길 5초',toxin:'맹독 5초 · 회복 차단',pull:'흡인',wet:'젖음',execute:'빈사 추격'}
let blastAim=null
const blastWait=u=>max(0,Math.ceil(max(u.builtAt||0,u.core?.builtAt||0)+blastDelay-clock-1e-7))
function payload(u){
 const parts=u.core?[u,u.core].sort((a,b)=>a.id-b.id):[u]
 const modes=parts.map(p=>warheads[p.id-79]),recipe=u.core?u.design:-1
 const flags=new Set([...modes.map(m=>m[2]),finishers[recipe]?.[1]||''].join(' ').split(' ').filter(Boolean))
 const tier=parts.reduce((s,p)=>s+p.lvl,0)/parts.length
 // One L5 is worth about 6 L1 devices. Fixed region scaling never tracks boss HP.
 const region=chapterOf(stage?.wave||1)
 const raw=parts.reduce((v,p,i)=>v+[0,104,202,335,510,732][p.lvl]*modes[i][5]*(.70+towers[p.id-79][1]/470),0)
 const charged=overloaded(u),enhanced=charged&&!!u.core
 const power=(charged?2:1)*Math.round(raw*(1+.23*(region-1))*(u.core ? .89 : 1))
 const radius=(94+tier*15+(u.core?22:0))*(charged?1.3:1)
 const name=(charged?'과부하 · ':'')+(recipe<0?modes[0][0]:finishers[recipe][0])
 const colors=parts.map(p=>tcols[p.id-79])
 const tone=u.core?designs[recipe][2]:colors[0]
 const tags=[...flags].map(k=>enhanced?payloadNames[k].replace('5초','6초').replace('4초','5초'):payloadNames[k])
 if(charged)tags.unshift('피해 ×2 · 반경 +30%'+(enhanced?' · 합체 특수 효과 강화':''))
 return {x:u.x,y:u.y,charged,enhanced,parts,modes,flags,tier,radius,power,name,recipe,tone,colors,
  detail:tags.length?tags.join(' · '):'광역 파편',kills:0,age:0}
}
function canBlast(u){
 return state==='live'&&!!u&&!handAim&&!repairing(u)&&focus===u&&isTower(u.id)&&allies.includes(u)&&!blastWait(u)&&
  !anchor&&!fusion&&!castHero&&run.ops.armed<0&&!$('council').open&&!$('pBook').open
}
function armBlast(u){
 if(!canBlast(u)||blastAim)return false
 clearMode()
 blastAim={unit:u,...payload(u)}
 sound.cue('build',u.x,.43,.77)
 shop();hud()
 return true
}
function cancelOverload(){
 blastAim=null
 shop()
 message('과부하 종료 · 자폭을 다시 선택하세요.')
}
function commitBlast(u,preview){
 if(!preview||preview!==blastAim||preview.unit!==u||!canBlast(u))return false
 if(preview.charged!==overloaded(u)){
  cancelOverload()
  return false
 }
 // Commit once, before any on-kill reward, checkpoint or boss victory.
 const b=preview
 allies.splice(allies.indexOf(u),1)
 clearMode();focus=null;choice=79
 run.ops.blasts=(run.ops.blasts||0)+1
 b.delay=b.flags.has('pull')?.44:b.recipe===6?.32:0
 b.duration=b.flags.has('fire')||b.flags.has('toxin')?(b.enhanced?6:5):0
 b.next=.5
 run.blasts.push(b)
 shop();hud()
 sound.blast(b)
 if(b.delay)for(const v of foes){
  if(!live(v)||!nearBy(v,b,b.radius))continue
  if(b.recipe===6)debuff(v,'freeze',.8)
  if(b.flags.has('pull')&&!v.boss){
   const dest=groundAt(b,[roadOf(v)]).point
   const d=dest.d-v.d
   // Never drag a target around a distant hairpin or through the exit.
   if(abs(d)<b.radius*1.45){
    // The inward force must win over walking, even near the crystal.
    debuff(v,'stun',b.delay)
    startRush(v,d*.87,b.delay*.95);v.rush.blast=true
   }
  }
 }
 if(!b.delay)burstPayload(b)
 return true
}
function noteBlastKill(b){
 b.kills++
 run.ops.blastKills=(run.ops.blastKills||0)+1
 if(b.kills!==10)return
 run.ops.lastStrikes=(run.ops.lastStrikes||0)+1
 run.lastStrike={burst:b,life:2.3}
 sound.lastStrike()
}
function payloadHit(b,v,power,tick=false,burn=false){
 const f=b.flags
 // No basic attack procs: each victim receives one hit per burst or field tick.
 const id=f.has('pierce')?82:f.has('volt')?81:b.parts[0].id
 return damage(v,power*(v.boss ? .5 : 1),id,b,{direct:false,blast:b,dot:tick,burn})
}
function burstPayload(b){
 b.fired=true
 const f=b.flags,boost=b.enhanced?1.25:1
 const group=foes.filter(v=>live(v)&&nearBy(v,b,b.radius)).sort((a,z)=>Number(a.boss)-Number(z.boss)||gap(a,b)-gap(z,b))
 b.targets=[]
 // The arc travels between the nearest remaining targets inside the preview.
 if(f.has('volt')){
  const remaining=group.slice()
  let from=b
  while(remaining.length&&b.targets.length<14){
   const next=nearest(remaining,from)
   remaining.splice(remaining.indexOf(next),1)
   b.targets.push({x:next.x,y:next.y-16})
   from=next
  }
 }
 for(const v of group){
  if(!live(v)||complete())continue
  if(f.has('break'))v.shield=0
  if(f.has('crack')){v.armored=0;v.armor=0}
  const execute=f.has('execute')&&v.hp<=v.max*(b.enhanced?.45:.35)
  if(!payloadHit(b,v,b.power*(execute?1.65:1)))continue
  if(f.has('ice'))debuff(v,'freeze',4*boost)
  if(f.has('wet'))soak(v,5*boost)
  if(f.has('crack'))v.cracked=max(v.cracked||0,5*boost)
  if(f.has('volt')||f.has('stun'))debuff(v,'stun',boost*(f.has('volt')?1.6:1.25))
  if(f.has('wind')){
   if(v.boss)debuff(v,'slow',3*boost)
   else {startRush(v,-min(v.d,(99+b.tier*16)*boost),.56);v.rush.blast=true}
  }
 }
}
function blocksHealing(v){
 return v.eclipseUntil>clock||run.blasts.some(b=>b.fired&&b.flags.has('toxin')&&b.age-b.delay<b.duration&&nearBy(b,v,b.radius))
}
function stepBlasts(dt){
 if(!run.blasts.length)return
 for(const b of run.blasts){
  b.age+=dt
  const t=b.age-b.delay
  if(t<0)continue
  if(!b.fired)burstPayload(b)
  if(complete())return
  while(b.next<=b.duration&&b.next<=t+1e-7){
   b.next+=.5
   const fire=b.flags.has('fire'),toxin=b.flags.has('toxin')
   for(const v of foes){
    if(!live(v)||!nearBy(b,v,b.radius))continue
    const share=fire&&toxin ? .033 : .05
    if(fire)payloadHit(b,v,b.power*share,true,true)
    if(complete())return
    if(toxin&&live(v))payloadHit(b,v,b.power*share,true)
    if(complete())return
   }
  }
 }
 run.blasts=run.blasts.filter(b=>b.age-b.delay<max(b.duration,1.35))
}
