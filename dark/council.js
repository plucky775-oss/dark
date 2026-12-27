// The dialog suspends simulation time without changing the player's pause setting.
const book=$('council')
const crestColors=['#87ef9d','#ffd685','#70eaff','#b79dff','#ff9672','#f5ba68','#b184ff','#ffd493','#75ffdd','#ffe79b','#9fdfff','#de8aff']
const giftIcons=[9,8,6,1,11,0,2,5,4]
function showGift(){
 const badge=$('prepareGift'),i=run.gift
 if(badge.dataset.gift===String(i))return
 badge.dataset.gift=i
 const k=i<0?9:giftIcons[i]
 const name=i<0?'능력 선택':gifts[i][0]
 badge.innerHTML=crest(k,crestColors[k])+'<span>'+name+'</span>'
 badge.title=i<0?'이번 스테이지의 특수 능력을 선택하세요':name+' · '+gifts[i][1]
 badge.setAttribute('aria-label',i<0?name:'특수 능력 · '+badge.title)
}
const clockText=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
function crest(k,col){
 const icons=[
  'M16 26V11M6 6Q20 4 16 17Q6 18 6 6ZM26 11Q26 22 16 22Q15 11 26 11Z',
  'M7 6L16 9L25 6V17L16 26L7 17ZM16 10V25M8 13L16 16L24 13',
  'M16 4Q10 13 8 16A8 8 0 1 0 24 16Q22 13 16 4ZM12 17Q11 21 15 22',
  'M16 4V26M8 16L16 25L24 16M9 11H23M13 7A3 3 0 1 1 19 7A3 3 0 0 1 13 7',
  'M16 4Q10 5 9 15L6 12Q4 26 16 26Q29 26 24 8L20 14Q20 8 16 4ZM16 16L12 22L16 26L20 22Z',
  'M6 8L12 3L25 16L20 21ZM15 12L5 24L8 27L19 16',
  'M20 3L6 18H14L12 29L26 12H18Z',
  'M7 5H25M9 5L16 16L23 5M16 16L9 27H23ZM7 27H25M13 10H19',
  'M5 26L22 8M8 23Q3 5 27 5Q27 27 8 23ZM11 20V12M14 17H21',
  'M11 16A5 5 0 1 1 21 16A5 5 0 0 1 11 16M16 3V8M16 24V29M3 16H8M24 16H29M7 7L10 10M22 22L25 25M7 25L10 22M22 10L25 7',
  'M16 3V29M5 10L27 22M5 22L27 10M12 6L16 10L20 6M12 26L16 22L20 26',
  'M5 9L11 14L16 5L21 14L27 9L24 23H8ZM9 26H23M16 15V19'
 ]
 return '<svg viewBox="0 0 44 44" aria-hidden="true" style="color:'+col+'"><path d="M22 1L41 12V32L22 43L3 32V12Z" fill="currentColor" opacity=".11"/><path d="M22 1L41 12V32L22 43L3 32V12Z" fill="none" stroke="currentColor" opacity=".62"/><path d="'+icons[k]+'" transform="translate(6 6)" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}
// Only rebuild the buttons when the offer changes so taps and focus survive frames.
const perkBrief=['장치 피해 +7%','영웅 피해 +18%','즉시 +75 G','내구도 +3','사거리 +7%','정예·보스 +14%','스킬 충전 +25%','둔화 적 등 +16%','장치 공속 +7%','결정 근처 +24%','봉쇄 시간 −35%','조합 +70% · 30 G']
let displayedOffer
function showAutoSetting(){
 $('pAuto').textContent='자동 강화 '+(handsFree?'켜짐':'꺼짐')
 $('pAuto').setAttribute('aria-pressed',String(handsFree))
 $('autoNote').textContent=handsFree?'매번 금색 추천을 바로 적용합니다.':
  run.draft?'켜면 남은 강화 '+(run.waiting+1)+'개도 금색 추천으로 바로 적용합니다.':'시간 제한 없이 직접 고릅니다.'
}
$('pAuto').onclick=()=>{
 handsFree=!handsFree
 try{localStorage.setItem('dark-defense-auto-perks',handsFree?'1':'0')}catch{}
 if(handsFree&&run.draft)takePerk(run.draft,run.draft.auto)
 showAutoSetting();drawUpgradeBar()
}
function drawUpgradeBar(){
 const d=state==='ready'?null:run.draft,box=$('livePicks')
 if(displayedOffer!==d){
  displayedOffer=d
  $('perkBar').hidden=box.hidden=!d
  box.replaceChildren()
  if(d){
   for(const i of d.offers){
    const [name,desc,k]=perks[i],best=i===d.auto
    const b=button('',()=>{if(takePerk(d,i))drawUpgradeBar()},best?'recommended':'')
    b.dataset.perk=i
    b.title=desc
    b.setAttribute('aria-label',name+' · '+desc+(best?' · 추천':''))
    b.innerHTML=crest(k,crestColors[k])+'<span><strong>'+name+'</strong><small>'+perkBrief[i]+'</small></span>'
    box.append(b)
   }
  }
 }
 if(d){
  const text=run.waiting?'직접 선택 · '+(run.waiting+1)+'회 남음':'직접 선택 · 시간 제한 없음'
  if($('pickClock').textContent!==text)$('pickClock').textContent=text
 }
}
// Preview just the roads. Browsing the picker never registers a discovery
// or replaces the live battlefield with a preview.
function routePreview(w){
 const roads=roadsFor(w),[x,y]=w.route.at(-1)
 return '<svg viewBox="-20 -18 1000 576" aria-hidden="true">'+
  roads.map(r=>'<polyline points="'+r.points.join(' ')+'" fill="none" stroke="#b9a687" stroke-width="26" stroke-linejoin="round"/>').join('')+
  roads.map(({points:[[a,b]]})=>'<circle cx="'+a+'" cy="'+b+'" r="38" fill="#ff8868"/>').join('')+
  '<path transform="translate('+x+' '+y+')" d="M0 -65 52 0 0 65 -52 0Z" fill="#7bebff"/></svg>'
}
function endlessPicker(box,footer,mapId){
 const unseen=w=>!discoveries.has('maps',w.wave),remaining=waves.filter(unseen)
 let selected=waves[mapId-1]||remaining[0]||battleMap
 $('kicker').textContent='무한 모드　·　최고 '+collection.best+'차 방어'
 $('cTitle').textContent='전장 선택'
 $('lead').textContent=(state==='live'||state==='pause'||state==='ready'&&allies.length?
  '입장하면 현재 전투를 떠나 1차 공세부터 시작합니다.':'미탐사 전장은 입장하면 도감에 등록됩니다.')+' 다섯 공세마다 결정이 기억하는 보스의 잔상이 등장합니다.'
 const tabs=document.createElement('nav'),list=document.createElement('section')
 const fresh=button('미탐사 '+remaining.length,()=>filter(true))
 const all=button('전체 '+waves.length,()=>filter(false))
 fresh.disabled=!remaining.length
 tabs.setAttribute('aria-label','전장 필터')
 tabs.append(fresh,all);box.append(tabs,list)
 function leaveAtlas(){
  if(!touring)return
  if($('showcase').classList.contains('expand'))expandView()
  switchView(true)
 }
 const enter=button('',()=>{
  if(setup(60,true,selected.wave))leaveAtlas()
 },'prime')
 if(run.endless)footer.append(button('일반 전장으로',()=>{
  resumeCampaign();leaveAtlas()
 }))
 footer.append(enter)
 function select(w){
  selected=w
  for(const b of list.children){
   const chosen=Number(b.dataset.map)===w.wave
   b.classList.toggle('chosen',chosen)
   b.setAttribute('aria-pressed',String(chosen))
  }
  enter.textContent=padded(w.wave)+' · '+w.map+' 입장'
 }
 function filter(onlyNew){
  for(const tab of [fresh,all])tab.setAttribute('aria-pressed',String(tab===(onlyNew?fresh:all)))
  const maps=onlyNew?remaining:waves
  list.replaceChildren(...maps.map(w=>{
   const b=button('',()=>select(w))
   b.dataset.map=w.wave
   b.innerHTML=routePreview(w)+'<span><strong>'+padded(w.wave)+' · '+w.map+'</strong><small>'+gateLabel(w)+' · 영웅 '+heroLimit(w)+'명'+(unseen(w)?' · <em>미탐사</em>':'')+'</small></span>'
   return b
  }))
  select(maps.includes(selected)?selected:maps[0])
  if(book.open)centerSelection()
 }
 function centerSelection(){
  const row=list.querySelector('.chosen')
  list.scrollTop=row.offsetTop-(list.clientHeight-row.offsetHeight)/2
 }
 filter(unseen(selected))
 return centerSelection
}
function hammerPanel(tab){
 const panel=document.createElement('section'),rank=hammerRank(),count=embers()
 const owned=collection.owned.includes(hammerId),progress=forgePoints()%emberPrice
 const status=!owned?'스테이지 6 보상':run.gear===hammerId?'장착 중':'장착 시 적용'
 panel.className='hammerPanel'
 panel.setAttribute('aria-live','polite')
 panel.innerHTML=crest(hammerId,crestColors[hammerId])+'<div><strong>용광로의 망치 · '+rank+'단계 <em>'+status+'</em></strong>'+
  '<small>기계식 장치 피해 +'+hammerDamage()+'% → +'+(hammerDamage()+10)+'%</small>'+
  '<small class="emberCount"><svg viewBox="0 0 18 22" aria-hidden="true"><path fill="#ff974d" d="M9 0Q18 7 17 15Q16 21 9 22Q-3 20 2 8L5 12Q9 8 9 0Z"/><path fill="#ffe696" d="M10 9L14 17 9 22 5 17Z"/></svg>'+
  '용광로의 불씨 '+count+'개 <progress aria-label="다음 불씨" max="'+emberPrice+'" value="'+progress+'"></progress> '+emberProgress()+'</small></div>'
 const upgrade=button('불씨 '+rank+(count<rank?'개 필요':'개로 강화'),()=>{
  if(strengthenHammer(rank)){
   openCouncil(tab)
   const updated=$('choices').querySelector('.hammerPanel')
   updated.tabIndex=-1;updated.focus({preventScroll:true})
  }else if(saveIssue)upgrade.textContent='저장 실패 · 재시도'
 })
 upgrade.disabled=state!=='ready'||!owned||count<rank
 upgrade.id='strengthenHammer'
 panel.append(upgrade)
 return panel
}
function openCouncil(tab,{mapId,batch=1}={}){
 if(tab==='infinite'&&!clears[60])return
 if(blastAim||handAim)stopBuilding()
 const box=$('choices'),footer=$('after')
 box.replaceChildren();footer.replaceChildren()
 book.scrollTop=0
 box.className=tab;footer.className=''
 let onShown
 function card(i,title,desc,status,callback,locked=false){
  let b=button('',callback)
  b.disabled=locked
  b.innerHTML=crest(i,crestColors[i])+'<span><strong>'+title+'</strong><small>'+desc+'</small></span><em>'+status+'</em>'
  box.append(b)
  return b
 }
 $('kicker').textContent=(run.endless?'∞ 무한 방어':waveLabel(stage.wave))+'　·　'+battleMap.map
 if(tab==='bonuses'){
  $('cTitle').textContent='공세 강화'
  $('lead').textContent=(run.endless?'2차 공세부터 매 공세마다': '첫 웨이브에서는 2~5차 공세에, 이후에는 3차 공세에')+' 강화 기회를 얻습니다. 자동 강화가 꺼져 있으면 시간 제한 없이 직접 고릅니다. 켜면 대기 중인 강화까지 금색 추천으로 즉시 적용합니다.'
  const list=run.perks.length?run.perks:perks.map((_,i)=>i)
  box.className='codex'
  for(const i of list){
   const [title,detail,k]=perks[i],row=document.createElement('div')
   row.innerHTML=crest(k,crestColors[k])+'<span><strong>'+title+'</strong><small>'+detail+'</small></span>'
   box.append(row)
  }
  footer.textContent=run.perks.length?'이번 스테이지에 선택한 강화입니다.':'선택할 수 있는 강화 목록입니다. 영웅을 배치하면 영웅 전용 강화도 등장합니다.'
 }else if(tab==='training'){
  const ready=state==='ready',limit=rankLimit(),balance=freePoints()
  $('cTitle').innerHTML='영구 특성 · 레벨 '+training.tier+' <span class="traitBalance">'+(allTrained()?'모두 완성':sparkIcon+balance+'점')+'</span>'
  $('lead').textContent=allTrained()?'다시 얻은 별과 무한 모드에서 막은 공세도 1점씩 쌓입니다. 50점마다 불씨 1개를 받습니다. 특성을 초기화해도 불씨와 망치 강화는 유지됩니다.':
   training.tier===2?'6단계부터 한 단계에 '+advancedPrice+'점입니다. 다시 얻은 별과 무한 모드에서 막은 공세도 1점씩 쌓입니다. 여섯 특성을 모두 30단계로 올리면 망치 강화가 열립니다.':
   '웨이브별 최고 별 1개당 1점, 2차 공세 이후 첫 패배에 1점을 더 받습니다. 여섯 특성을 모두 5단계로 올리면 레벨 2가 열려 각각 30단계까지 강화할 수 있습니다.'
  if(!allTrained()&&embers())$('lead').append(' 불씨 '+embers()+'개를 보관 중입니다.')
  if(ready&&training.tier===2&&!allTrained()){
   const bar=document.createElement('section')
   bar.className='traitSteps'
   bar.setAttribute('aria-label','한 번에 올릴 단계')
   for(const count of [1,5]){
    const b=button(count+'단계씩',()=>{
     openCouncil(tab,{batch:count})
     box.querySelector('.traitSteps .chosen').focus({preventScroll:true})
    },batch===count?'chosen':'')
    b.setAttribute('aria-pressed',String(batch===count))
    bar.append(b)
   }
   box.append(bar)
  }
  for(let i=0;i<traits.length;i++){
   const [name,detail,step,k]=traits[i],n=training.levels[i],unit=i===4?' G':'%'
   const count=min(batch,limit-n),price=costAt(n,count)
   const label=count?sparkIcon+price+'점':training.tier===1?'레벨 1 완료':'최고 단계'
   const b=card(k,name+'　'+n+' / '+limit,detail+' +'+step*n+unit+(count?'  →  +'+step*(n+count)+unit:''),label,()=>{
    const top=book.scrollTop,tier=training.tier
    if(!study(i,count))return
    openCouncil(tab,{batch})
    if(tier===training.tier&&!allTrained())book.scrollTop=top
    box.querySelector('[data-trait="'+i+'"]').focus({preventScroll:true})
   },!ready||!count||balance<price)
   b.dataset.trait=i
   b.classList.toggle('chosen',!!n)
  }
  if(saveIssue)footer.textContent='저장 공간을 확인하세요. 현재 특성을 저장하지 못했습니다.'
  else if(!ready)footer.textContent='다음 전투 준비 화면에서 특성을 변경할 수 있습니다.'
  else{
   const reset=button('특성 초기화 · 전액 반환',()=>{study(-1);openCouncil('training')})
   reset.disabled=!training.levels.some(Boolean)
   footer.append(reset)
  }
 }else if(tab==='events'){
  $('cTitle').textContent='돌발 사건과 보스 변신'
  $('lead').textContent='매 웨이브의 1·2·4차 공세에 사건이 한 번씩 일어납니다. 6초 전 경고를 보고 대비하세요.'
  for(const [i,[title,desc,color]] of incidents.entries()){
   const row=document.createElement('div')
   row.innerHTML=crest([6,9,4][i],color)+'<span><strong>'+title+'</strong><small>'+desc+'</small></span>'
   box.append(row)
  }
  if(!run.endless){
   const row=document.createElement('div')
   row.innerHTML=crest(7,'#edacff')+'<span><strong>균열 · 3~5웨이브</strong><small>3·5차 공세에 길 중간에서 적이 나옵니다. 열리기 8초 전부터 신의 손길로 봉인할 수 있습니다.</small></span>'
   box.append(row)
  }
  if(!run.endless){
   const row=document.createElement('div')
   row.innerHTML=crest(11,'#ffa178')+'<span><strong>전령 · 스테이지 3부터</strong><small>WAVE 2부터 깃발이나 전령 조준을 누르면 전령이 받는 피해가 35% 늘어납니다. 나팔을 불기 전에 잡으면 지휘력 0.5칸을 회복하고 주변 일반 적을 기절시킵니다. 놓치면 주변 적이 가속하거나 보호막을 얻습니다.</small></span>'
   box.append(row)
  }
  footer.textContent=chapterOf(stage.wave)===1?'체력이 절반이 되면 뿌리 결계가 펼쳐집니다. 꽃봉오리를 둘 다 누르면 결계가 깨지고 오르목이 기절합니다.':'보스는 체력이 절반으로 줄면 변신하고 9초마다 추가 기술을 사용합니다.'
  if(run.incomingBoss){
   const [title,spell]=forms[run.incomingBoss.id-61]
   footer.append(document.createElement('br'),title+' · '+spell+'　'+formDetails[run.incomingBoss.id-61])
  }
 }else if(tab==='gift'){
  $('cTitle').textContent=run.gift<0?'특수 능력을 하나 고르세요':'이번 스테이지의 특수 능력'
  $('lead').textContent=run.gift<0?'무작위로 뽑힌 세 가지 중 하나를 고르면 스테이지가 끝날 때까지 유지됩니다.':'새 전투를 준비할 때 다시 선택할 수 있습니다.'
  for(let i of run.gift<0?run.options:[run.gift]){
   const b=card(giftIcons[i],...gifts[i],run.gift<0?'선택':'적용 중',()=>{
    if(!chooseGift(i))return
    book.close();sound.cue('up');shop();hud()
   })
   if(run.gift>=0)b.onclick=()=>book.close()
  }
  $('after').textContent='출격한 영웅은 적을 처치할 때마다 경험치를 받습니다. 20과 55에서 진화하고 최종 진화 후 반짝이는 영웅을 누르면 궁극기가 발동합니다.'
 }else if(tab==='relic'){
  $('cTitle').textContent='전설 장비　'+collection.owned.length+' / 12'
  $('lead').textContent='보스전에서 승리하면 영구 획득합니다. 전투 전에 하나를 장착할 수 있고, 같은 장비를 다시 얻으면 80 G를 받습니다.'
  for(let i=0;i<12;i++){
   const owned=collection.owned.includes(i),equipped=run.gear===i
   const b=card(i,relics[i][0],relicEffect(i),!owned?chapterName(i+1)+' 보스':equipped?'장착 중':'장착',()=>{
    if(state!=='ready'||run.resumed||!collection.owned.includes(i))return
    collection.gear=run.gear=equipped?-1:i
    persistLoot();sound.cue('shield');hud();openCouncil('relic')
   },!owned||state!=='ready'||run.resumed)
   b.classList.toggle('chosen',equipped)
   b.classList.toggle('locked',!owned)
  }
  if(state!=='ready'||run.resumed)footer.textContent='새 스테이지를 준비할 때 장비를 바꿀 수 있습니다.'
 }else if(tab==='codex'){
  $('cTitle').textContent='합체 도감 · 15종'
  $('lead').textContent='남길 장치에서 합체 80 G를 누르고 빛나는 이웃 장치를 고르세요. 1레벨부터 가능하며 낮은 쪽부터 강화됩니다. 두 무기가 함께 사격하고 4초마다 합체 기술을 씁니다. 5회 충전되면 장치를 눌러 증폭하세요. 자폭은 두 장치 모두 설치 후 10초가 지나면 가능합니다.'
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">신의 손길 · 60초마다</h3><p>전장을 누른 채 조준하고 손을 떼세요. 반경 2.5칸 안의 일반 적에게 최대 체력의 160%, 정예에게 100%, 보스에게 16%만큼 피해를 줍니다. 보호막이 먼저 피해를 받습니다.</p><p>붉게 표시된 영웅과 장치 중 무작위로 1기가 폭발해 사라집니다. 합체 장치도 1기로 세며 골드는 돌려받지 못합니다. 범위 안에 아군이 없으면 적만 피해를 받습니다.</p>')
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">3웨이브부터 · 균열과 결전탄</h3><p>3차와 5차 공세에는 길 한가운데 보랏빛 균열이 열립니다. 8초 안에 신의 손길로 균열을 맞히면 적은 원래 입구에서 출발합니다. 아군 피해에 주의하세요.</p><p>최고 레벨 장치를 누르고 옆에 뜨는 결전탄 <span class="amount">220 G</span>를 누르세요. 15초 동안 사격 피해가 65% 증가합니다. 합체 장치는 두 무기가 모두 5레벨이면 함께 강화됩니다. 재사용은 장전 후 30초입니다.</p>')
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">지원 · WAVE 3부터</h3><p>지원에서 사거리 안에 적이 있는 최고 레벨 장치 최대 3대에 결전탄을 장전하세요. 조준 대상과 보스 순으로 해당 장치를 골라 칸과 총액을 표시합니다. 장치 한 대당 <span class="amount">220 G</span>입니다.</p><p>스테이지 3부터 서리 폭풍에 <span class="amount">260 G</span>를 쓸 수 있습니다. 지금 전장에 있는 적의 이동 속도가 8초간 45% 감소합니다. 보스와 보물 고블린은 제외되며 35초 뒤 다시 쓸 수 있습니다.</p>')
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">강공과 추격대 · 스테이지 3부터</h3><p>붉은 예고가 금빛으로 바뀌면 보스의 약점이나 체력바 옆 약점 타격을 누르세요. 지휘 낙뢰로도 차단할 수 있습니다. 성공하면 5초간 보스에게 주는 피해가 25% 증가합니다. 스테이지 10부터는 40% 증가합니다.</p><p>추격대 진입 12초 전에 전략을 고르세요. 감속은 각 적의 첫 12초 동안 속도를 40% 낮춥니다. 현상금을 고르면 적이 빨라지며 마지막 추격대원이 나온 뒤 12초 안에 모두 잡아야 골드를 받습니다. 선택하지 않으면 그대로 진입합니다.</p>')
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">'+sparkIcon+'전설 합체　'+masterworks.filter(mastered).length+' / 5</h3><p>특정 장치 두 대를 합치면 왕관이 생깁니다. 스테이지 3부터 직접 증폭하면 전설 기술이 최대 5명에게 발동합니다.</p>')
  for(const m of masterworks){
   const row=document.createElement('div')
   row.innerHTML=crest(11,mastered(m)?m.color:'#ac9f91')+'<span><strong class="masterHint">'+(mastered(m)?m.name:'미발견')+'</strong><small>'+masterClue(m)+'</small>'+(mastered(m)?'<small>'+m.detail+'</small>':'')+'</span>'
   box.append(row)
  }
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">계열별 합체　'+designs.filter((d,i)=>discovered(4,i)).length+' / 15</h3>')
  for(const [idx,[name,desc,color,a,b,,icon]] of designs.entries()){
   const row=button('',()=>{
    book.close();catalog(4,idx);switchView(false)
    $('gallery').scrollIntoView({block:'start'})
   })
   row.innerHTML=crest(icon,color)+'<span><strong style="color:'+color+'">'+name+'</strong>　'+schools[a]+' + '+schools[b]+'<small>'+desc+'</small><small class="blastBook">자폭 · '+finishers[idx][0]+'</small><small class="viewForm">합체 모습 보기 ›</small></span>'
   if(!discovered(4,idx)){
    row.innerHTML=crest(icon,'#8492ae')+'<span><strong>미발견 합체</strong>　'+schools[a]+' + '+schools[b]+'<small>두 계열을 합치면 모습과 기술이 공개됩니다.</small></span>'
   }
   box.append(row)
  }
  box.insertAdjacentHTML('beforeend','<h3 class="combineTitle">장치 연계와 원소 조합</h3>')
  for(const link of crossfire){
   const line=document.createElement('div')
   line.innerHTML=crest(5,gold)+'<span><strong>'+link.name+' · 장치 연계</strong><small>'+link.ids.map(id=>info(id)[0]).join(' + ')+' · '+link.text+'</small></span>'
   box.append(line)
  }
  for(let [name,pair,desc,a,b] of reactions){
   const line=document.createElement('div')
   line.innerHTML=crest([1,2,4,6,8,10][a-73],hcols[b-73])+'<span><strong>'+name+'</strong><small>'+pair+' · '+desc+'</small></span>'
   box.append(line)
  }
  footer.innerHTML='같은 적을 4초 안에 맞히면 연계합니다. 장치 연계는 3초, 원소 조합은 2.4초 후 다시 발동합니다.<br>땅　지진 토템 · 성운 관측소　 /　물　해일 제단<br>불　용염포 · 태양 신전　 /　번개　전격탑<br>바람　질풍 칼날　 /　냉기　프로스트 스파이어'
  footer.innerHTML+='<div class="matchChart"><b>영웅 상성 · 보스는 비행 중에도 보스로 판정</b>'+[...needs.keys()].filter(isHero).map(id=>'<div><strong>'+info(id)[0]+' · '+heroes[heroIndex(id)][1]+'</strong> '+affinityText(id)+'</div>').join('')+'</div>'
 }else if(tab==='infinite')onShown=endlessPicker(box,footer,mapId)
 if((tab==='training'||tab==='relic')&&allTrained())box.prepend(hammerPanel(tab))
 if(!book.open){sound.stop();book.showModal();book.scrollTop=0}
 onShown?.()
}
$('training').onclick=()=>openCouncil('training')
$('bonuses').onclick=()=>openCouncil('bonuses')
$('forge').onclick=toggleFusion
$('eventBook').onclick=()=>openCouncil('events')
$('dismiss').onclick=()=>book.close()
$('blessing').onclick=()=>openCouncil('gift')
$('relic').onclick=()=>openCouncil('relic')
$('codex').onclick=()=>openCouncil('codex')
$('infinity').onclick=()=>{if(clears[60])openCouncil('infinite')}
function updateTime(){
 let t=run.interlude>clock?'준비 '+Math.ceil(run.interlude-clock)+'초':clockText(clock)
 if($('elapsed').textContent!==t)$('elapsed').textContent=t
}
function battleInfo(){
 const unspent=freePoints(),hasEmbers=allTrained()&&embers()>=hammerRank()&&collection.owned.includes(hammerId)
 $('training').innerHTML=training.mastered&&!unspent?'특성 · 불씨 '+embers():'특성 '+sparkIcon+unspent
 $('training').classList.toggle('bright',state==='ready'&&(unspent>0||hasEmbers))
 $('bonuses').textContent='공세 강화 '+run.perks.length
 updateDeck()
 $('infinity').disabled=!clears[60]
 showGift()
 $('infinity').firstElementChild.textContent=run.endless?'∞ 전장 변경':'∞ 무한 모드'
 $('record').textContent=clears[60]?'최고 기록　'+collection.best+'차 방어':'스테이지 12 승리 후 개방'
 $('blessing').innerHTML=run.gift<0?sparkIcon+'능력 선택':'능력 · '+gifts[run.gift][0]
 $('blessing').classList.toggle('bright',run.gift<0)
 $('relic').textContent=run.gear<0?'전설 장비 '+collection.owned.length:'장비 · '+relics[run.gear][0]
 $('roundLabel').textContent=run.endless?'∞ '+run.round+'차 공세':'WAVE '+waveOf(stage.wave)+'/5 · '+run.round+'차 공세'
 $('waveTicks').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<=(run.endless?(run.round-1)%5:waveOf(stage.wave)-1)?'hot':'')+'"></i>').join('')
 updateTime()
 const box=$('results'),ended=complete()
 box.hidden=!ended&&run.loot<0
 const loot=run.loot<0?'':(run.fresh?'전설 획득　':'중복 +80 G　')+relics[run.loot][0]
 box.innerHTML=(ended?'<b>'+(run.endless?'무한 '+run.done+'차 방어':state==='won'?chapterName(chapterOf(stage.wave))+' 클리어':'패배 · 결정 파괴')+'</b><span>처치 '+run.kills+'　조합 '+run.combo+'　'+clockText(clock)+'</span>':'')+(loot?'<strong>'+loot+'</strong>':'')
}
function drawEvolved(u){
 let t=u.t,col=hcols[heroIndex(u.id)]
 begin(u.x,u.y)
 sigil(23+3*u.rank,t,col,6)
 if(u.rank===2&&u.id!==99){
  halo(0,-44,33,col,.43)
  for(let s of [-1,1])for(let k=0;k<3;k++){
   begin(0,-21,.035*sin(3*t),s,1)
   let h=sin(t*4+k*.45)*4
   poly(col+'b8',10,-9,41-k*3,-35+k*11+h,31-k*2,-17+8*k,16,-3+k*4)
   ln(cream,1,11,-7,40-k*3,-33+k*11+h)
   end()
  }
 }
 // Leave the eclipse visible, with rank diamonds on the front of the ground ring.
 if(!ultimateReady(u))for(let j=0;j<u.rank+1;j++)gem((j-u.rank/2)*10,(u.id===99?9:-72)+sin(t*3+j)*2,3.5,col,1.5)
 end()
}
function drawReactions(){
 for(const f of run.fx){
  let t=(clock-f.start)/1.28,col=hcols[heroIndex(f.a)],edge=hcols[heroIndex(f.b)],r=f.r*(1-(1-t)**4)
  begin(f.x,f.y-9)
  c.globalAlpha=sat((1-t)*2)
  el(0,0,r,r*.48,null,col,2.5)
  for(let k=0;k<14;k++){
   let a=TAU*k/14+t*1.8
   let x=r*cos(a),y=r*.48*sin(a)
   ln(k%2?edge:cream,1.6,x*.75,y*.75,x,y);gem(x,y,3,edge,1.6)
  }
  end()
  begin(min(870,max(90,f.x)),max(28,f.y-74-33*t))
  c.globalAlpha=sat((1-t)*2);c.font='bold 18px sans-serif';c.textAlign='center';c.lineWidth=5
  c.strokeStyle='#100d21';c.fillStyle=cream;c.strokeText(f.name,0,0);c.fillText(f.name,0,0)
  end()
 }
}

function presentResult(won,stars){
 const box=$('outcome'),seal=$('seal'),prizes=$('rewards')
 chronicle.result(won)
 box.className=won?'victory':'defeat'
 $('resultMap').textContent=(run.endless?'무한 모드 · '+run.round+'차 공세':waveLabel(stage.wave))+'　/　'+battleMap.map+(run.bossSlain?' · '+stage.boss.name+(stage.wave===60?' 저지':' 해방'):'')
 $('verdict').textContent=won?chapterName(chapterOf(stage.wave))+' 클리어!':'패배'
 $('resultStars').innerHTML=won?'<span aria-label="별 '+stars+'개">'+'★'.repeat(stars)+'<i>'+'★'.repeat(3-stars)+'</i></span>':'수호 결정이 파괴되었습니다'
 $('report').textContent=(run.endless?run.done+'차 방어 성공':won?'스테이지 최고 기록 ★ '+chapterStars(chapterOf(stage.wave))+' / 15':run.round+'차 공세')+'　·　처치 '+run.kills+'　·　'+clockText(clock)
 const ops=run.ops,stats=ops.links.map((n,i)=>n?crossfire[i].name+' '+n+'회':'').filter(Boolean)
 stats.push('지휘 '+ops.casts.reduce((a,b)=>a+b,0)+'회')
 if(ops.seals)stats.push('균열 봉인 '+ops.seals+'회')
 if(ops.salvos)stats.push('결전탄 '+ops.salvos+'회')
 if(ops.hands)stats.push('신의 손길 '+ops.hands+'회')
 if(ops.blasts)stats.push('자폭 '+ops.blasts+'회 · '+(ops.blastKills||0)+'명 처치')
 if(ops.lastStrikes)stats.push('최후의 일격! '+ops.lastStrikes+'회')
 if(ops.counters)stats.push('강공 차단 '+ops.counters+'회')
 if(ops.bounty)stats.push('현상금 +'+ops.bounty+' G')
 if(ops.masterCasts)stats.push('전설 증폭 '+ops.masterCasts+'회')
 if(ops.banners)stats.push('전령 격파 '+ops.banners+'회')
 if(ops.frostCasts)stats.push('서리 폭풍 '+ops.frostCasts+'회')
 if(ops.buds)stats.push('뿌리 절단 '+ops.buds+'회')
 if(ops.breaks)stats.push('차단 '+ops.breaks+'회')
 const record=document.createElement('small')
 record.className='battleStats';record.textContent=stats.join(' · ')
 $('report').append(record)
 // Separate crystal facets fall apart on defeat. The intact emblem is crowned on victory.
 const facets=['M50 17L31 48 45 45 53 51Z','M50 17L53 51 67 45Z','M30 54L45 51 51 87Z','M45 51L53 57 69 51 51 87Z']
 seal.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" stroke="currentColor" stroke-opacity=".38" fill="none" stroke-dasharray="48 5"/>'+
 (won?'<path fill="#e9ae53" d="M50 12L72 50 50 88 28 50Z"/><path fill="#ffffbc" d="M50 12V51L28 50Z"/><path fill="#fff29c" d="M72 50L50 88V51Z"/><path fill="#b97021" d="M50 51V88L28 50Z"/><path fill="#fff4bc" d="M27 45L1 31 12 49 26 56 8 51 22 65 32 67ZM73 45L99 31 88 49 74 56 92 51 78 65 68 67Z"/>':
 facets.map((d,i)=>'<path class="shard" fill="'+['#ffb39b','#d94749','#902238','#ef545d'][i]+'" style="--dx:'+(i%2?4:-4)+'px;--dy:'+(i<2?-2:4)+'px" d="'+d+'"/>').join(''))+'</svg>'
 for(let i=0;i<24;i++){
  const spark=document.createElement('i')
  spark.style.cssText='--a:'+(i*137.5)+'deg;--r:'+(50+i%6*13)+'px;--d:'+(i%8*.065)+'s'
  seal.append(spark)
 }
 prizes.replaceChildren();prizes.hidden=!run.unlocked.length
 if(run.unlocked.length){
  const title=document.createElement('h3')
  title.textContent='첫 승리 보상 · 다음 전투부터 사용 가능'
  prizes.append(title)
  for(const id of run.unlocked){
   const tile=document.createElement('div'),label=document.createElement('span')
   tile.className=isHero(id)?'heroPrize':''
   label.innerHTML='<small>'+(guardianOf(id)?'수호 영웅':isHero(id)?info(id)[1]+' 영웅':id<89?'기계식 장치':'마법 장치')+'</small><b>'+info(id)[0]+'</b>'
   tile.append(pic(id),label);prizes.append(tile)
  }
 }
 const growth=training.mastered?'용광로의 불씨 '+(run.emberReward?'+1개 획득':embers()+'개')+' · 다음 불씨 '+emberProgress():'특성 레벨 '+training.tier+' · 사용 가능 '+sparkIcon+freePoints()+'점'
 $('growth').innerHTML=saveIssue||run.unsaved?'저장 설정을 확인하세요.':(run.earned?'특성 포인트 +'+Number(run.earned)+'　·　':'')+growth
 if(run.loot>=0){
  const loot=document.createElement('div')
  loot.textContent=relics[run.loot][0]+' · '+(run.fresh?'전설 장비 획득':'중복 보상 +80 G')
  $('report').append(loot)
 }
 $('pathAhead').textContent=run.unsaved?'기록을 저장하지 못했습니다. 브라우저 저장 설정을 확인하세요.':
  won?nextUnlock():run.endless?'최고 기록　'+collection.best+'차 방어':checkpoint?'이 웨이브 시작 시점의 배치와 골드로 재도전합니다.':'길이 꺾이는 곳에 사거리가 겹치도록 배치해 보세요.'
 $('advance').textContent=won?stage.wave===60?'무한 모드 ▸':'다음 스테이지 ▸':checkpoint?'WAVE '+waveOf(stage.wave)+' 재도전':'재도전'
 box.showModal();box.scrollTop=0
}
$('inspect').onclick=()=>$('outcome').close()
$('outcome').onclose=()=>{if(complete())sound.stop()}
$('advance').onclick=()=>{$('outcome').close();$('go').click()}
