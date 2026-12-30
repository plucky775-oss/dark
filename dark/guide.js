// A single modal keeps input off the rest of the battlefield. Only the
// opt-in first battle has actions. Reference tours only inspect controls.
const fieldGuide=(()=>{
 const dialog=$('guide'),home=$('guideHome'),tip=$('guideTip'),spot=$('guideSpot')
 const topics=$('guideTopics'),next=$('guideNext'),back=$('guideBack')
 const menu=$('pBook'),seen='dark-defense-tutorial-v1'
 let lesson=null,spendingTip=false
 let steps=[],index=0,topic='',playing=false,returnY=0,layoutFrame=0
 function reset(){
  lesson=null;spendingTip=false
  $('quickUpgrade').classList.remove('guideGlow')
 }
 const firstBattle=()=>state==='ready'&&stage.wave===1&&run.cycle===1&&!allies.length&&coins>=priceOf(79)+priceOf(75)
 const find=selector=>document.querySelector(selector)
 function spotlight(target,title,body,action,apply){
  return {target,title,body,action,apply}
 }
 const device=()=>mobile.enabled?'#pModes [data-pane="build"]':'#devicesTab'
 const hero=()=>mobile.enabled?'#pModes [data-pane="party"]':'#heroesTab'
 const skill=()=>mobile.enabled?'#pModes [data-pane="cast"]':hero()
 const tower=()=>towerList().find(u=>u===focus)||towerList()[0]||device()
 const partner=()=>candidates(fusion?.keep).find(u=>u!==fusion?.keep)||'#forge'
 const control=id=>()=>$(id).offsetWidth?'#'+id:'#forge'
 const whenMerging=text=>()=>fusion&&!mobile.enabled?'합체를 취소하면 이 버튼 옆에 숨겨진 기능들이 다시 보여요.':text
 const cards=[
  ['배치와 전투','골드 · 설치 · 시작과 일시정지',[
   spotlight('#hp','파란 결정을 지켜요','녹스의 군대가 길 끝의 결정에 닿으면 하트가 줄어요. 하트를 하나 이상 남기고 보스를 막으면 승리해요.'),
   spotlight('#cash','골드는 어디에 쓸까요?','적을 처치하면 골드가 쌓여요. 새 유닛을 배치하거나 이미 세운 장치를 강화할 때 써요.'),
   spotlight(device,'장치는 길 옆에 설치해요','장치 탭에서 카드를 고르면 설치할 칸이 보여요. 길이 사거리 안에 많이 들어오는 육각 칸을 누르고 설치하세요.'),
   spotlight(control('gridMode'),'설치할 칸이 안 보일 때',whenMerging('전투가 시작되면 격자가 자동으로 숨고, 카드를 고르면 다시 보여요. 이 버튼을 누르면 직접 켜고 끌 수 있어요.')),
   spotlight('#go','전투 시작과 일시정지','유닛을 배치하고 시작하세요. 능력을 고르지 않으면 추천 능력이 적용돼요. 전투 중에 다시 누르면 잠시 멈춰요.'),
   spotlight('#soundButton','화면과 소리 설정','톱니바퀴에서 그래픽 품질과 음량을 조절해요. 설정을 열면 전투가 잠시 멈춰요. 화면이 끊기면 품질을 낮춰 보세요.'),
   spotlight('#speed','편한 속도로 조절해요','누를 때마다 1배, 2배, 3배로 바뀌어요. 적이 몰려올 때는 1배로 돌아와 천천히 지휘하세요.')
  ]],
  ['장치 강화와 합체','레벨 · 합체 순서 · 증폭',[
   spotlight(tower,'장치를 더 강하게','전장에 설치한 장치를 누르면 강화 비용이 보여요. 골드를 써서 5레벨까지 올릴 수 있어요.'),
   spotlight('#forge','이웃한 두 장치를 하나로','두 장치를 바로 옆 칸에 설치하고 80 G를 남겨 두세요. 합체를 누르고 남길 장치부터 고르세요.'),
   spotlight(partner,'먼저 누른 자리에 남아요','빛나는 이웃을 두 번째로 누르면 첫 장치 자리에서 두 무기가 함께 공격해요. 이 안내에서는 합체되지 않아요.'),
   spotlight(()=>towerList().find(u=>u.core)||'#forge','충전이 끝나면 증폭','합체 기술이 5번 발동하면 장치를 누르고 증폭을 쓸 수 있어요. 적이 사거리 안에 들어올 때가 기회예요.'),
   spotlight('#pMenu','전투 메뉴를 열어요','전투 준비 항목에서 조합표를 찾아보세요.'),
   spotlight('#codex','조합을 미리 확인해요','조합표에서 두 장치를 합치면 어떤 기술을 얻는지 살펴보세요. 유닛 도감의 합체 탭에서도 시험할 수 있어요.')
  ]],
  ['영웅과 스킬','출격 · 자동 시전 · 궁극기',[
   spotlight(hero,'영웅은 길 위에 배치해요',()=>'영웅을 골라 길 위의 푸른 칸을 누르세요. 한 명에 200 G예요. 이 전장은 '+gateLabel(battleMap)+'이라 최대 '+heroLimit()+'명까지 출격할 수 있어요.'),
   spotlight(skill,'처음엔 자동으로 두세요',()=>mobile.enabled?'스킬 탭에서 자동과 수동을 바꿀 수 있어요. 수동일 때는 스킬 이름을 누르고 목표를 지정해요.':'영웅 탭에서 출격 중인 영웅을 누르면 스킬 버튼이 나와요. 자동을 눌러 수동으로 바꿀 수 있어요.'),
   spotlight(()=>deployedHeroes()[0]||skill(),'궁극기는 직접 눌러요','최종 진화한 영웅이 반짝이면 그 영웅을 눌러 발동해요. 유닛 도감에서 영웅을 고르고 궁극기를 누르면 미리 볼 수 있어요.')
  ]],
  ['위기 대처','지휘 기술 · 신의 손길 · 지원',[
   spotlight('#energyCount','전장 아래에서 바로 지휘해요','지휘력 한 칸으로 기술을 써요. 32초마다 한 칸씩, 최대 두 칸까지 차요.'),
   spotlight('#commandKeys','무엇을 겨냥할까요?','버튼을 고른 뒤 전장을 누르세요. 낙뢰는 적 무리, 빙하는 길, 과충전은 장치를 겨냥해요. 같은 버튼을 다시 누르면 취소돼요.'),
   spotlight(control('godHand'),'아군이 없는 곳을 노리세요',whenMerging('길게 눌러 조준하고 손을 떼면 범위 안의 적 전체가 피해를 받아요. 붉게 표시된 아군이 있으면 그중 무작위로 1기가 폭발해 사라져요. 아군이 없으면 적만 맞아요.')),
   spotlight('#supportKey','세 번째 웨이브부터 지원','지원 버튼이 켜지면 결전탄을 장전할 수 있어요. 사용할 수 있는 장치와 필요한 골드를 먼저 확인하세요.')
  ]],
  ['전투 준비와 성장','특수 능력 · 장비 · 특성',[
   spotlight('#pMenu','전투 준비는 메뉴에서','능력과 장비, 특성은 전투 준비에 모여 있어요. 메뉴를 연 동안 전투가 멈춰요.'),
   spotlight('#blessing','이번 스테이지의 능력','세 가지 중 하나를 고르세요. 고르지 않고 시작하면 추천 능력이 적용돼요. 전장 아래 능력 이름을 누르면 효과를 다시 볼 수 있어요.'),
   spotlight('#relic','보스전에서 얻는 장비',()=>allTrained()?'용광로의 망치를 장착하면 기계식 장치가 강해져요. 불씨를 1개, 2개, 3개씩 써서 피해를 10%p씩 더 올릴 수 있어요.':'전투를 준비할 때 보유한 장비를 골라 장착하세요. 장비마다 다른 효과가 있어요.'),
   spotlight('#training','별로 특성을 올려요',()=>allTrained()?'특성을 모두 완성했어요. 50점마다 망치 강화에 쓰는 불씨를 받아요. 특성을 초기화해도 강화한 망치와 불씨는 남아요.':
    training.tier===2?'레벨 2에서는 다시 얻은 별도 점수가 돼요. 2회차부터는 웨이브 승리마다 5점을 더 받아요. 여섯 특성을 모두 30단계로 올리면 망치 강화가 열려요.':
    '별로 여섯 특성을 모두 5단계까지 올리면 레벨 2가 열려요. 이후 30단계까지 올릴 수 있고 전투 전에 무료로 다시 배분할 수 있어요.'),
   spotlight('#journey','다섯 회차로 60개 전장 정복','스테이지 12를 깨면 새 전장에서 스테이지 1로 돌아가요. 2회차부터 길에 나오는 큰 몬스터는 보스 체력의 3분의 1을 갖고 있어요.'),
   spotlight('#pAuto','정신없을 땐 자동 강화','끄면 시간 제한 없이 직접 골라요. 다음 공세가 와도 선택 기회가 쌓여요. 켜면 대기 중인 강화까지 금색 추천으로 바로 적용돼요. 장치 레벨은 직접 올려요.'),
   spotlight(()=>mobile.enabled?'#pMenu':'#shop .stageBrief summary','적 정보와 다음 보상',()=>mobile.enabled?'전투 메뉴 아래에서 적의 특징과 다음 보상을 확인해요. 새 게임도 전투 메뉴에 있어요.':'전장 정보를 펼치면 새로 등장하는 적의 특징과 다음 보상이 보여요. 새 게임은 전투 메뉴에서 시작해요.')
  ]]
 ]
 // Prefer a bend early on the route. Recompute for the randomly drawn map.
 function plan(){
  const lane=lanes[0],points=roadCells.filter(p=>!p.lane)
  const cover=h=>points.reduce((n,p)=>n+(gap(h,p)<164?1.45-p.d/lane.length:0),0)
  const choosePad=list=>list.reduce((a,b)=>cover(a)>cover(b)?a:b)
  const adjacent=h=>buildCells.filter(b=>b!==h&&gap(b,h)<=hexPitch*1.1)
  const pad=choosePad(buildCells.filter(h=>adjacent(h).length))
  const mortar=choosePad(adjacent(pad))
  const cost=p=>abs(p.d-lane.length*.37)+gap(p,pad)*.35
  const road=points.reduce((a,b)=>cost(a)<cost(b)?a:b)
  return {pad,road,mortar}
 }
 function practice(){
  playing=true
  const {pad,road,mortar}=plan()
  clearMode();choice=79;focus=null;mobile.reset();shop()
  // Both layouts select the first available card when opening the hero tab.
  const chooseHero=()=>find(hero()).click()
  const place=cell=>()=>deploy(cell.x,cell.y)
  const confirm=()=>confirmPlacement()
  start('첫 전투',[
   spotlight('#shop [data-id="79"]','먼저 연사 쇠뇌를 골라요','녹스의 군대로부터 파란 결정을 지켜요. 반짝이는 카드를 누르면 적을 자동으로 쏘는 쇠뇌를 선택해요.','쇠뇌 선택',()=>find('#shop [data-id="79"]').click()),
   spotlight(pad,'길 옆의 '+pad.key+' 칸을 눌러요','육각 칸에는 방어장치를 세워요. 길이 많이 보이는 자리를 골라 두었어요.','위치 선택',place(pad)),
   spotlight('#confirmPlace','원 안이 공격 범위예요','설치를 누르면 100 G를 쓰고 이 자리에 쇠뇌를 세워요. 일반 전투에서는 같은 칸을 한 번 더 눌러도 돼요.','설치 100 G',confirm),
   spotlight(hero,'이번에는 영웅이에요','영웅 탭을 눌러 첫 영웅을 선택해요. 영웅은 길 위에서 싸우고 스킬도 자동으로 써요.','영웅 선택',chooseHero),
   spotlight(road,'길 위의 푸른 칸을 눌러요','쇠뇌와 영웅이 같이 공격할 수 있도록 가까운 곳에 세워 볼게요.','위치 선택',place(road)),
   spotlight('#confirmPlace','출격을 확정해요','출격을 누르면 200 G를 사용해요. 적을 처치해서 모은 골드로 장치를 더 세울 수 있어요.','출격 200 G',confirm),
   spotlight('#go','이제 결정을 지켜요!','공격은 자동이에요. 급할 땐 이 버튼을 다시 눌러 멈추세요. 골드가 모이면 박격포 설치와 합체도 알려 드릴게요.','전투 시작',()=>{
    close();$('go').click()
    lesson={session:run,mortar,gun:onCell(pad)}
   })
  ])
 }
 // Two short follow-ups use gold earned from real kills. Never start one
 // over another action or after a restart, a sale or an independent build.
 function coach(){
  if(dialog.open)return
  // Also reach players who skipped the guided mortar placement or closed
  // the lesson. Never cover an aim preview or interrupt a purchase.
  if(!lesson||(!lesson.upgrade&&!lesson.cannon&&choice!==79)){
   if(spendingTip||stage.wave!==1||run.cycle>1||coins<priceOf(80)||clock<8||
      anchor||focus||fusion||blastAim||handAim||castHero||run.ops.armed>=0||
      !$('soundPanel').hidden||$('msg').textContent)return
   const towers=towerList()
   if(towers.length>1||towers[0]?.core)return
   spendingTip=true
   message('골드가 모였어요. 장치 탭에서 박격포('+priceOf(80)+' G)를 길 옆에 설치해 보세요.',false,6500)
   return
  }
  const {session,gun,mortar,cannon}=lesson
  if(lesson.upgrade){
   const key=$('quickUpgrade')
   if(run!==session||stage.wave!==1||quickTarget()!==gun||gun.lvl>1||gun.core.lvl>1){
    key.classList.remove('guideGlow');lesson=null
   }else if(!key.disabled&&!key.classList.contains('guideGlow')){
    key.classList.add('guideGlow')
    if(!$('msg').textContent)message('강화를 누르면 두 무기가 함께 강해져요.')
   }
   return
  }
  if(run!==session||stage.wave!==1||!allies.includes(gun)||gun.core||
     towerList().length!==(cannon?2:1)||onCell(mortar)!==cannon){lesson=null;return}
  if(coins<(cannon?forgeCost:priceOf(80))||choice!==(cannon?80:79)||anchor||focus||
     fusion||blastAim||handAim||castHero||run.ops.armed>=0||!$('soundPanel').hidden)return
  if(!cannon){
   const card=find('#shop [data-id="80"]')
   if(!card?.offsetWidth)return
   playing=true;open()
   start('두 번째 장치',[
    spotlight('#shop [data-id="80"]','박격포를 세울 골드가 모였어요','박격포는 여러 적을 한꺼번에 공격해요. 혼자 해 보고 싶다면 위의 닫기 버튼을 누르세요.','박격포 선택',()=>find('#shop [data-id="80"]').click()),
    spotlight(mortar,'쇠뇌 바로 옆에 놓아요','이렇게 이웃한 두 장치는 나중에 합체할 수 있어요. 반짝이는 칸을 눌러 보세요.','위치 선택',()=>deploy(mortar.x,mortar.y)),
    spotlight('#confirmPlace','박격포로 무리를 막아요','설치하면 전투가 이어져요. 다음에는 80 G를 모아 두 장치를 합쳐 볼게요.','설치 140 G',()=>{
     if(!confirmPlacement())return false
     close();lesson={session,gun,mortar,cannon:onCell(mortar)}
    })
   ])
  }else if(canFuse(gun)){
   playing=true;open()
   start('첫 합체',[
    spotlight('#forge','두 무기를 하나로','합체해도 두 무기가 모두 공격해요. 합체 기술까지 얻을 수 있어요.','합체 선택',()=>startFusion(null)),
    spotlight(gun,'남길 곳을 먼저 눌러요','쇠뇌가 있는 칸에 합체 장치를 만들게요. 아직 골드는 쓰지 않아요.','쇠뇌 선택',()=>tapFusion(gun)),
    spotlight(cannon,'박격포를 합쳐요','80 G를 쓰면 황금 쌍성이 완성돼요. 이후에는 장치를 눌러 강화하거나 빈 칸에 다른 장치를 세워 보세요.','합체 80 G',()=>{
     if(!tapFusion(cannon))return false
     close();lesson={session,gun,upgrade:true}
    })
   ])
  }
 }
 function open(){
  if(dialog.open)return
  returnY=window.scrollY
  sound.stop()
  if(!home.querySelector('.pic'))home.querySelector('.guideHero').append(pic(75))
  dialog.showModal()
 }
 function close(){
  if(playing){lesson=null;if(anchor||fusion)stopBuilding()}
  playing=false
  dialog.close()
  if(menu.open)menu.close()
  window.scrollTo(0,returnY)
 }
 function showHome(intro=false){
  if(playing){lesson=null;if(anchor||fusion)stopBuilding()}
  playing=false
  if(menu.open)menu.close()
  tip.hidden=spot.hidden=true;home.hidden=false
  topics.hidden=intro;$('guideIntro').hidden=!intro
  open()
  home.scrollTop=0
  if(intro){$('guideStart').focus();return}
  const hint=document.createElement('p')
  hint.textContent=(state==='live'?'전투를 잠시 멈췄어요. ':'')+'궁금한 기능을 고르면 버튼 위치를 알려 드려요.'
  topics.replaceChildren(hint)
  function link(title,desc,fn){
   const b=button('',fn)
   b.innerHTML='<b>'+String(topics.children.length).padStart(2,'0')+'</b><span>'+title+'<small>'+desc+'</small></span>'
   topics.append(b)
  }
  if(firstBattle())link('첫 전투 따라 하기','직접 설치하고 출격하기 · 300 G 사용',practice)
  for(const [name,desc,list] of cards)link(name,desc,()=>start(name,list))
  topics.querySelector('button').focus({preventScroll:true})
 }
 function start(name,list){
  topic=name;steps=list;index=0
  home.hidden=true;tip.hidden=spot.hidden=false
  render()
 }
 function target(){
  let t=steps[index].target
  if(typeof t==='function')t=t()
  return typeof t==='string'?find(t):t
 }
 function render(){
  const s=steps[index],node=target()
  if(!node)return showHome()
  const el=node instanceof Element?node:board
  // Preparation controls live in a modal. Keep the guide on top, and
  // return the controls to their original container on rotation.
  if(menu.contains(el)&&!menu.open){
   dialog.close();mobile.showMenu(true);dialog.showModal()
  }else if(menu.open&&!menu.contains(el))menu.close()
  $('guideCount').textContent=topic+'　'+(index+1)+' / '+steps.length
  tip.querySelector('h3').textContent=s.title
  tip.querySelector('p').textContent=typeof s.body==='function'?s.body():s.body
  $('guideTrack').innerHTML=steps.map((_,i)=>'<i class="'+(i<=index?'lit':'')+'"></i>').join('')
  next.textContent=s.action||(index===steps.length-1?'완료':'다음')
  back.hidden=playing||!index
  spot.setAttribute('aria-label',s.title+' · '+next.textContent)
  const r=el.getBoundingClientRect()
  if(menu.contains(el)||r.bottom>innerHeight-6||r.top<6)el.scrollIntoView({block:'center',behavior:'instant'})
  if(!el.offsetWidth)return showHome()
  layout()
  next.focus({preventScroll:true})
 }
 function layout(){
  if(!dialog.open||tip.hidden)return
  const node=target()
  if(!node)return
  const w=dialog.clientWidth,h=dialog.clientHeight,cell=!(node instanceof Element)
  const r=(cell?board:node).getBoundingClientRect()
  const cx=r.left+r.width*(cell?node.x/960:.5),cy=r.top+r.height*(cell?(node.y-(node.id?27:0))/540:.5)
  const width=cell?max(42,r.width*.086):r.width+6,height=cell?max(42,r.height*(node.id?.19:.152)):r.height+6
  const fit=(v,bound)=>max(5,min(v,bound-5))
  const x=fit(cx-width/2,w-width),y=fit(cy-height/2,h-height)
  spot.classList.toggle('cell',cell)
  Object.assign(spot.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'})
  tip.style.width=''
  let tw=tip.offsetWidth,th=tip.offsetHeight
  const gap=15
  let tx=fit(cx-tw/2,w-tw),ty
  if(h-y-height>th+gap+6)ty=y+height+gap
  else if(y>th+gap+6)ty=y-gap-th
  else{
   const left=x,right=w-x-width
   // A centered menu button on a short landscape phone leaves two narrow flanks.
   if(max(left,right)<tw+gap+5){
    tip.style.width=max(190,max(left,right)-gap-6)+'px'
    tw=tip.offsetWidth;th=tip.offsetHeight
   }
   tx=left>right?x-gap-tw:x+width+gap
   ty=cy-th/2
  }
  tip.style.left=fit(tx,w-tw)+'px';tip.style.top=fit(ty,h-th)+'px'
 }
 function advance(){
  const step=steps[index]
  if(step.apply&&step.apply()===false)return showHome()
  if(!dialog.open)return
  if(index===steps.length-1)return showHome()
  index++;render()
 }
 spot.onclick=next.onclick=advance
 back.onclick=()=>{if(index&&!playing){index--;render()}}
 $('guideKey').onclick=$('guideList').onclick=()=>showHome()
 $('guideAudio').onclick=()=>{close();sound.narration.listen('guide')}
 $('guideStart').onclick=practice
 dialog.querySelectorAll('.guideExit').forEach(b=>b.onclick=close)
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>{
  if(e.key==='Escape')e.stopPropagation()
  if(tip.hidden||playing)return
  if(e.key==='ArrowRight')advance()
  if(e.key==='ArrowLeft')back.click()
 }
 window.addEventListener('resize',()=>{
  if(!dialog.open||tip.hidden)return
  cancelAnimationFrame(layoutFrame)
  layoutFrame=requestAnimationFrame(()=>{if(dialog.open&&!tip.hidden)render()})
 })
 window.addEventListener('scroll',layout,true)
 function welcome(){
  if(!firstBattle()||clearCount()||run.continuing)return
  try{if(localStorage.getItem(seen))return}catch{}
  const offer=()=>{
   if(!active||!firstBattle())return
   try{localStorage.setItem(seen,'1')}catch{}
   if(!sound.guiding)showHome(true)
  }
  if($('story').open)$('story').addEventListener('close',offer,{once:true})
  else offer()
 }
 return {welcome,coach,reset}
})()
