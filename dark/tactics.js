// Purchases are local to a run. Never modify the campaign or the atlas cache.
const padCost=50
const complete=()=>state==='won'||state==='lost'
const sockets=()=>[...stage.slots.map(([x,y])=>({x,y})),...pads]
function groundAt(p){
 let best=Infinity,point
 for(let i=1;i<route.length;i++){
  let [x,y]=route[i-1],dx=route[i][0]-x,dy=route[i][1]-y
  let f=sat(((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy))
  let q={x:x+dx*f,y:y+dy*f,d:dist[i-1]+(dist[i]-dist[i-1])*f}
  let delta=gap(p,q)
  if(delta<best){best=delta;point=q}
 }
 return {point,distance:best}
}
function blockedAt(p){
 if(!p||!Number.isFinite(p.x+p.y)||p.x<33||p.x>927||p.y<65||p.y>514)return '전장 가장자리에서 조금 안쪽으로 옮기세요.'
 if(groundAt(p).distance<50)return '길에서 한 칸 이상 떨어진 곳을 선택하세요.'
 if(sockets().some(a=>nearBy(a,p,61)))return '다른 기초대와 너무 가깝습니다.'
 if(nearBy(p,{x:route.at(-1)[0],y:route.at(-1)[1]},70))return '결정에서 조금 더 떨어진 곳을 선택하세요.'
 return ''
}
function clearMode(){
 cursor=anchor=castHero=null
 if(choice===-2||choice===-1){choice=79;focus=null}
}
function stopBuilding(){
 clearMode();shop();message(state==='pause'?'일시정지':'',true)
}
function padStart(){
 if(complete())return
 if(choice===-2)return stopBuilding()
 clearMode();choice=-2;focus=null;shop()
}
function padSelect(p){
 const problem=blockedAt(p)
 cursor=p;anchor=problem?null:{x:p.x,y:p.y}
 $('confirmPad').disabled=!anchor||coins<padCost
 message(problem||(coins<padCost?'골드가 부족합니다. 위치를 예약했습니다.':''));return !problem
}
function padBuy(){
 if(choice!==-2||complete()||!anchor)return false
 const problem=blockedAt(anchor)
 if(problem){message(problem);return false}
 if(coins<padCost){message('골드가 부족합니다.');return false}
 let site={...anchor}
 coins-=padCost;pads.push(site);sound.cue('build',site.x,.79,.77)
 effect(site,gold,53);clearMode();choice=79;shop();hud()
 message('기초대 완성　·　장치를 고른 뒤 새 기초대를 누르세요.')
 return true
}
function castStart(u){
 if(complete()||state==='ready')return message('전투가 시작되면 사용할 수 있습니다.')
 if(castHero===u){castHero=null;cursor=null;shop();return}
 if(u.dest)return message('영웅이 이동 중입니다.')
 if(u.skill>0)return message(Math.ceil(u.skill)+'초 후에 다시 사용할 수 있습니다.')
 clearMode();u.auto=false;castHero=focus=u;choice=0;shop()
}
function castAt(p){
 let u=castHero
 if(!u||!allies.includes(u)||u.skill>0||u.dest||complete()||state==='ready')return
 let {point,distance}=groundAt(p)
 if(distance>62||!nearBy(point,u,range(u)+2))return message('영웅의 사거리 안에 있는 길을 선택하세요.')
 heroCast(u,point);castHero=cursor=null;shop();message('')
}
function priorities(u){
 let bar=document.createElement('div');bar.className='flex priority'
 for(let [j,title] of ['선두','체력 최대','지원 우선'].entries())
  bar.append(button(title,()=>{u.aim=j;shop()},u.aim===j?'sel':''))
 return bar
}
function refreshOrders(){
 $('base').classList.toggle('sel',choice===-2)
 $('base').textContent=choice===-2?'설치 취소':'기초대 50 G'
 $('base').disabled=complete()
 $('confirmPad').hidden=choice!==-2
 $('confirmPad').disabled=!anchor||coins<padCost
 let heroesInPlay=allies.filter(a=>a.id<79)
 $('orders').replaceChildren()
 for(let u of heroesInPlay){
  let i=u.id-73,[name,,spell]=heroes[i],row=document.createElement('div')
  row.className='casting';row.style.setProperty('--tone',hcols[i])
  let cast=button('',()=>castStart(u),castHero===u?'targeting':'')
  cast.id='spell'+u.id
  cast.innerHTML='<strong>'+name+' · '+spell+'</strong><small></small><i></i>'
  let flip=button(u.auto?'자동':'수동',()=>{
   if(complete())return
   u.auto=!u.auto;clearMode();focus=u;choice=0;shop()
  },u.auto?'sel':'')
  flip.title='자동 또는 수동 사용 전환'
  cast.disabled=flip.disabled=complete()
  let ult=button('',()=>{
   if(u.rank!==2)return message('출격 후 처치 경험치 55가 필요합니다.')
   if(!ultimate(u))message(state!=='live'?'전투 중에만 사용할 수 있습니다.':u.ult>0?'궁극기를 충전하고 있습니다.':'공격 가능한 적이 있어야 합니다.')
  },'ultimate')
  ult.id='ult'+u.id
  ult.title=ultimates[i].join(' · ')
  ult.innerHTML='<strong></strong><small></small><i></i>'
  ult.disabled=complete()
  row.append(cast,flip,ult);$('orders').append(row)
 }
 $('orders').hidden=heroesInPlay.length===0
 if(choice===-2)$('hint').textContent='원하는 빈 땅을 누른 뒤 설치를 확정하세요. 기초대 50 G와 장치 비용은 따로 듭니다. 길과 다른 기초대 근처는 비워 두세요.'
 if(castHero)$('hint').textContent=powerNames[castHero.id]+'　·　표시된 사거리 안에서 시전할 길을 누르세요. 다시 스킬을 누르면 취소됩니다.'
 updateMeters()
}
function bossLabel(e){
 if(e.cast){
  let name=e.cast.charge?'돌진 준비':powerNames[e.id]
  return name+'　'+max(0,e.cast.left).toFixed(1)+'초'
 }
 if(e.stun>0||e.freeze>0)return e.freeze>0?'빙결':'기절'
 if(e.rush?.charge)return '돌진'
 switch(e.id){
  case 62:return e.t%12<6?'장갑 75%':'약점 노출'
  case 63:if(e.armor)return '산호 방벽 '+e.armor+'회';break
  case 65:return '돌진 '+e.count+' / 2'
  case 66:if(e.healing>0)return '재생 중';break
  case 67:return e.t%13<5?'번개 흡수':'착지'
  case 68:return '시간 반전 '+e.count+' / 2'
  case 70:return e.t%12<4?'정면 방어':'방패 해제'
  case 72:return bossStates[e.phase]
 }
 return powerNames[e.id]+'　'+Math.ceil(max(0,e.cd))+'초'
}
function updateMeters(){
 updateTime()
 let boss=foes.find(e=>e.boss&&live(e))
 $('king').hidden=!boss
 if(boss){
  $('kingName').textContent=waves[(boss.id-60)*5-1].boss.name
  $('kingState').textContent=bossLabel(boss)
  $('kingHp').textContent=Math.ceil(boss.hp)+' / '+boss.max+(boss.shield>0?' +'+Math.ceil(boss.shield):'')
  $('kingBar').style.width=100*sat(boss.hp/boss.max)+'%'
 }
 let held=foes.reduce((s,f)=>s+f.bank,0)
 $('reserve').hidden=!held
 if(held)$('reserve').textContent='잠금 '+held+' G'
 $('marked').hidden=!mark
 if(mark)$('marked').textContent='조준　'+info(mark.id)[0]+'　×'
 for(let u of allies)if(u.id<79){
  let cast=$('spell'+u.id)
  if(!cast)continue
  cast.querySelector('small').textContent=castHero===u?'취소':u.skill>0?Math.ceil(u.skill)+'초':u.auto?'준비':'시전'
  cast.querySelector('i').style.width=100*sat(1-u.skill/(heroes[u.id-73][4]*(run.gear===8?.82:1)))+'%'
  let ult=$('ult'+u.id),evolved=u.rank===2,need=u.rank?55:20
  ult.classList.toggle('lit',evolved&&u.ult<=0)
  ult.querySelector('strong').textContent=evolved?ultimates[u.id-73][0]:u.rank?'최종 진화':'1차 진화'
  ult.querySelector('small').textContent=evolved?(u.ult>0?Math.ceil(u.ult/(run.gift===4?1.2:1))+'초':u.auto?'자동':'발동'):u.xp+' / '+need+' XP'
  ult.querySelector('i').style.width=100*sat(evolved?1-u.ult/45:u.xp/need)+'%'
 }
}
function screenPoint(e){
 let r=board.getBoundingClientRect()
 return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height}
}
$('base').onclick=padStart
$('confirmPad').onclick=padBuy
$('marked').onclick=()=>{mark=null;updateMeters()}
board.onpointermove=e=>{if(choice===-2||castHero)cursor=screenPoint(e)}
board.onpointerleave=()=>cursor=null
window.addEventListener('keydown',e=>{
 if(active&&e.key==='Escape'&&(choice<0||castHero))stopBuilding()
})
