// The dialog suspends simulation time without changing the player's pause setting.
const book=$('council')
const crestColors=['#87ef9d','#ffd685','#70eaff','#b79dff','#ff9672','#f5ba68','#b184ff','#ffd493','#75ffdd','#ffe79b','#9fdfff','#de8aff']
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
let displayedOffer,barKey=''
$('autoPerks').onclick=()=>{
 handsFree=!handsFree
 try{localStorage.setItem('dark-defense-auto-perks',handsFree?'1':'0')}catch{}
 if(handsFree&&run.draft)takePerk(run.draft,run.draft.auto)
 drawUpgradeBar()
}
function drawUpgradeBar(){
 const d=run.draft,box=$('livePicks')
 if(displayedOffer!==d){
  displayedOffer=d
  $('perkStatus').hidden=!!d;box.hidden=!d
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
   box.append(Object.assign(document.createElement('i'),{className:'pickTime'}))
  }
 }
 if(d){
  const text=Math.ceil(d.left)+'초 뒤 금색 강화 자동 적용'
  if($('pickClock').textContent!==text)$('pickClock').textContent=text
  box.lastChild.style.transform='scaleX('+sat(d.left/draftSeconds)+')'
  return
 }
 const key=[stage.wave,state,run.gift,run.options,run.round,run.lastPerk,handsFree,run.endless].join('/')
 if(key===barKey)return
 barKey=key
 const ready=state==='ready',i=run.lastPerk
 const chosen=run.gift<0?recommended(run.options,true):run.gift
 $('perkTitle').textContent=i!==null?perks[i][0]+' 적용':(run.gift<0?'시작 시 자동 선택 · ':'특수 능력 · ')+gifts[chosen][0]
 $('perkTip').textContent=i!==null?perks[i][1]:ready?(run.gift<0?'상단의 능력 선택에서 직접 고를 수 있어요':gifts[chosen][1]):stage.wave<=10?'푸른 보호막 뒤로 금빛 잔상을 남기는 돌격병이 따라옵니다':handsFree?'공세마다 추천 강화를 즉시 받습니다':'2차 공세부터 여기서 강화를 선택하세요'
 $('autoPerks').setAttribute('aria-pressed',String(handsFree))
 $('perkBar').hidden=complete()
}
function showForge(u,container){
 const ok=u.lvl>=2&&candidates(u).length>0
 const b=button('✦ 전설 합성　'+(ok?forgeCost+' G':'장치 두 대 Lv.2 이상'),()=>openCouncil('forge',u),'forgeShortcut')
 b.disabled=complete()
 container.append(b)
}
function pairLabel(u){
 return info(u.id)[0]+' Lv.'+u.lvl+' · '+(u.y<180?'북':u.y>360?'남':'')+(u.x<320?'서쪽':u.x>640?'동쪽':u.y>=180&&u.y<=360?'중앙':'쪽')
}
function towerCard(box,u,title,desc,action){
 const b=button('',action)
 const el=document.createElement('span')
 el.innerHTML='<strong>'+title+'</strong><small>'+desc+'</small>'
 b.append(pic(u.id),el);box.append(b)
 const preview=document.createElement('canvas')
 preview.width=180;preview.height=102
 const ctx=preview.getContext('2d')
 ctx.drawImage(board,0,0,180,102)
 ctx.beginPath();ctx.arc(u.x*180/960,u.y*102/540-4,6,0,TAU)
 ctx.lineWidth=3;ctx.strokeStyle='#fff080';ctx.stroke()
 b.append(preview)
 return b
}
function openCouncil(tab,start=false){
 const box=$('choices'),footer=$('after')
 box.replaceChildren();footer.replaceChildren()
 book.scrollTop=0
 box.className=tab
 function card(i,title,desc,status,callback,locked=false){
  let b=button('',callback)
  b.disabled=locked
  b.innerHTML=crest(i,crestColors[i])+'<span><strong>'+title+'</strong><small>'+desc+'</small></span><em>'+status+'</em>'
  box.append(b)
  return b
 }
 $('kicker').textContent=(run.endless?'∞ 무한 방어':String(stage.wave).padStart(2,'0')+'판')+'　·　'+stage.map
 if(tab==='bonuses'){
  $('cTitle').textContent='공세 강화'
  $('lead').textContent='2차 공세부터 전장 아래에서 하나를 고르세요. 8초가 지나면 금색으로 표시한 강화를 받습니다. 자동 강화를 켜면 즉시 받습니다.'
  const list=run.perks.length?run.perks:perks.map((_,i)=>i)
  box.className='codex'
  for(const i of list){
   const [title,detail,k]=perks[i],row=document.createElement('div')
   row.innerHTML=crest(k,crestColors[k])+'<span><strong>'+title+'</strong><small>'+detail+'</small></span>'
   box.append(row)
  }
  footer.textContent=run.perks.length?'이번 판에 선택한 강화입니다.':'선택할 수 있는 강화 목록입니다. 영웅을 배치하면 영웅 전용 강화도 등장합니다.'
 }else if(tab==='training'){
  const ready=state==='ready'
  $('cTitle').textContent='영구 특성　✦ '+freePoints()+'점'
  $('lead').textContent='전장별 최고 별 1개당 1점, 각 전장에서 2차 공세 이후 처음 패배하면 1점을 더 받습니다. 전투 전에 무료로 다시 배분할 수 있습니다.'
  for(let i=0;i<traits.length;i++){
   const [name,detail,step,k]=traits[i],n=training.levels[i],price=costAt(n),unit=i===4?' G':'%'
   const b=card(k,name+'　'+n+' / 5',detail+' +'+step*n+unit+(n<5?'  →  +'+step*(n+1)+unit:''),n>=5?'최고 단계':'✦ '+price+'점',()=>{
    if(study(i)){openCouncil('training');$('choices').children[i].focus()}
   },!ready||n>=5||freePoints()<price)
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
 }else if(tab==='forge'){
  const target=start&&isTower(start.id)&&!start.core&&start.lvl>=2?start:null
  $('cTitle').textContent=target?'두 번째 장치 선택':'전설 합성'
  const list=candidates(target)
  const valid=target?list.length:list.length>=2
  $('lead').textContent=(target?pairLabel(target)+' 자리에 합성합니다. ': '기준 장치를 고르세요. ')+
   '2레벨 이상 장치 두 대와 80 G가 필요합니다. 두 무기가 더 긴 사거리를 공유하고 각자 발사합니다.'
  if(valid){
   for(const u of list){
    const design=target?designs[forgeType(target,u)]:null
    towerCard(box,u,pairLabel(u),design?design[0]+' · '+design[1]:'이 위치를 유지합니다.',()=>{
     if(target)openCouncil('confirmForge',[target,u])
     else openCouncil('forge',u)
    })
   }
  }else{
   for(const [i,[name,desc,color]] of designs.entries()){
    const row=document.createElement('div')
    row.innerHTML=crest([5,7,10][i],color)+'<span><strong>'+name+'</strong><small>'+['기계식 + 기계식','기계식 + 마법','마법 + 마법'][i]+' · '+desc+'</small></span>'
    box.append(row)
   }
  }
  footer.textContent=valid?'보유 골드 · '+coins+' G　마지막 단계에서 결과를 확인할 수 있습니다.':'합성 가능한 장치가 부족합니다. 두 장치를 2레벨까지 강화한 뒤 다시 열어 주세요.'
 }else if(tab==='confirmForge'){
  const [a,b]=start,[name,desc,color]=designs[forgeType(a,b)]
  $('cTitle').textContent='전설 · '+name
  $('lead').textContent=desc+' 두 장치의 강화 단계가 유지됩니다. 합성한 장치는 다시 분리할 수 없습니다.'
  towerCard(box,a,pairLabel(a),'이 자리에 새 전설 장치가 생깁니다.',()=>openCouncil('forge'))
  towerCard(box,b,pairLabel(b),'기준 장치로 옮겨지고 이 자리는 비워집니다.',()=>openCouncil('forge',a))
  const ok=button(coins<forgeCost?(forgeCost-coins)+' G 부족':'합성 확정 · 80 G',()=>{
   if(fuse(a,b)){book.close();message(name+' 완성!')}
  },'prime')
  ok.disabled=complete()||coins<forgeCost
  ok.id='confirmForge'
  footer.append(button('다시 선택',()=>openCouncil('forge')),ok)
 }else if(tab==='events'){
  $('cTitle').textContent='돌발 사건과 보스 변신'
  $('lead').textContent='매 전투의 1·2·4차 공세에 사건이 한 번씩 일어납니다. 6초 전 경고를 보고 대비하세요.'
  for(const [i,[title,desc,color]] of incidents.entries()){
   const row=document.createElement('div')
   row.innerHTML=crest([6,9,4][i],color)+'<span><strong>'+title+'</strong><small>'+desc+'</small></span>'
   box.append(row)
  }
  footer.textContent=stage.wave===5?'체력이 절반이 되면 뿌리 결계가 펼쳐집니다. 꽃봉오리를 둘 다 누르면 결계가 깨지고 오르목이 기절합니다.':'보스는 체력이 절반으로 줄면 변신하고 9초마다 추가 기술을 사용합니다.'
  if(run.incomingBoss){
   const [title,spell]=forms[run.incomingBoss.id-61]
   footer.append(document.createElement('br'),title+' · '+spell+'　'+formDetails[run.incomingBoss.id-61])
  }
 }else if(tab==='gift'){
  $('cTitle').textContent=run.gift<0?'특수 능력을 하나 고르세요':'이번 전투의 특수 능력'
  $('lead').textContent=run.gift<0?'무작위로 뽑힌 세 가지 중 하나를 고르면 이번 판이 끝날 때까지 유지됩니다.':'새 전투를 준비할 때 다시 선택할 수 있습니다.'
  for(let i of run.gift<0?run.options:[run.gift]){
   const b=card([9,8,6,1,11,0,2,5,4][i],...gifts[i],run.gift<0?'선택':'적용 중',()=>{
    if(!chooseGift(i))return
    book.close();sound.cue('up');shop();hud()
   })
   if(run.gift>=0)b.onclick=()=>book.close()
  }
  $('after').textContent='출격한 영웅은 적을 처치할 때마다 경험치를 받습니다. 20과 55에서 진화하고 최종 진화 시 궁극기가 열립니다.'
 }else if(tab==='relic'){
  $('cTitle').textContent='전설 장비　'+collection.owned.length+' / 12'
  $('lead').textContent='보스 처치 시 영구 획득합니다. 전투 전에 하나를 장착할 수 있고, 같은 장비를 다시 얻으면 80 G를 받습니다.'
  for(let i=0;i<12;i++){
   const owned=collection.owned.includes(i),equipped=run.gear===i
   const b=card(i,...relics[i],!owned?(i+1)*5+'판 보스':equipped?'장착 중':'장착',()=>{
    if(state!=='ready'||!collection.owned.includes(i))return
    collection.gear=run.gear=equipped?-1:i
    persistLoot();sound.cue('shield');hud();openCouncil('relic')
   },!owned||state!=='ready')
   b.classList.toggle('chosen',equipped)
   b.classList.toggle('locked',!owned)
  }
  if(state!=='ready')footer.textContent='다음 전투를 준비할 때 장비를 바꿀 수 있습니다.'
 }else if(tab==='codex'){
  $('cTitle').textContent='장치 연계와 원소 조합'
  $('lead').textContent='두 장치가 같은 적을 4초 안에 맞히면 연계합니다. 대상마다 3초 후 다시 발동합니다. 원소 조합은 영웅과 장치가 함께 쓸 수 있고 재사용은 2.4초입니다.'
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
  footer.innerHTML='땅　지진 토템 · 성운 관측소　 /　물　해일 제단<br>불　용염포 · 태양 신전　 /　번개　전격탑<br>바람　질풍 칼날　 /　냉기　프로스트 스파이어'
  footer.innerHTML+='<div class="matchChart"><b>영웅 상성 · 보스는 비행 중에도 보스로 판정</b>'+[...needs.keys()].filter(isHero).map(id=>'<div><strong>'+info(id)[0]+' · '+heroes[heroIndex(id)][1]+'</strong> '+affinityText(id)+'</div>').join('')+'</div>'
 }else{
  $('cTitle').textContent=run.endless?'일반 전장으로 돌아가기':'무한 모드'
  $('lead').textContent=(run.endless?'60판 준비 화면으로 돌아갑니다.':'60판 전장에서 방어선을 유지하며 끝없이 싸웁니다. 다섯 공세마다 다른 보스가 등장합니다.')+(state==='live'||state==='pause'?' 진행 중인 전투는 종료됩니다.':'')
  footer.append(button(run.endless?'60판으로 돌아가기':'무한 모드 준비',()=>{book.close();setup(60,!run.endless)},'prime'))
 }
 if(!book.open){sound.stop();book.showModal();book.scrollTop=0}
}
$('training').onclick=()=>openCouncil('training')
$('bonuses').onclick=()=>openCouncil('bonuses')
$('forge').onclick=()=>openCouncil('forge')
$('eventBook').onclick=()=>openCouncil('events')
$('dismiss').onclick=()=>book.close()
$('blessing').onclick=()=>openCouncil('gift')
$('relic').onclick=()=>openCouncil('relic')
$('codex').onclick=()=>openCouncil('codex')
$('infinity').onclick=()=>{if(clears[60])openCouncil('infinite')}
function updateTime(){
 let t=clockText(clock)
 if($('elapsed').textContent!==t)$('elapsed').textContent=t
}
function battleInfo(){
 $('training').textContent='특성 ✦ '+freePoints()
 $('training').classList.toggle('bright',freePoints()>0&&state==='ready')
 $('bonuses').textContent='공세 강화 '+run.perks.length
 $('forge').disabled=complete()
 $('forge').classList.toggle('available',!complete()&&candidates(null).length>=2&&coins>=forgeCost)
 $('infinity').disabled=!clears[60]
 $('infinity').textContent=run.endless?'일반 전장으로':'∞ 무한 모드'
 $('record').textContent=clears[60]?'최고 기록　'+collection.best+'차 방어':'60판 승리 후 열립니다'
 $('blessing').textContent=run.gift<0?'✦ 능력 선택':gifts[run.gift][0]
 $('blessing').classList.toggle('bright',run.gift<0)
 $('relic').textContent=run.gear<0?'전설 장비 '+collection.owned.length:relics[run.gear][0]
 $('roundLabel').textContent=run.endless?'∞ '+run.round+'차':'공세 '+run.round+' / 5'
 $('waveTicks').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<=((run.round-1)%5)?'hot':'')+'"></i>').join('')
 updateTime()
 $('depth').title=run.endless?'무한 모드에서는 공세가 끝날 때마다 최고 기록을 저장합니다.':'60판을 방어하면 무한 모드에 도전할 수 있습니다.'
 const box=$('results'),ended=complete()
 box.hidden=!ended&&run.loot<0
 const loot=run.loot<0?'':(run.fresh?'전설 획득　':'중복 +80 G　')+relics[run.loot][0]
 box.innerHTML=(ended?'<b>'+(run.endless?'무한 '+run.done+'차 방어':state==='won'?stage.wave+'판 클리어':'패배 · 결정 파괴')+'</b><span>처치 '+run.kills+'　조합 '+run.combo+'　'+clockText(clock)+'</span>':'')+(loot?'<strong>'+loot+'</strong>':'')
}
function drawEvolved(u){
 let t=u.t,col=hcols[heroIndex(u.id)]
 begin(u.x,u.y)
 sigil(23+3*u.rank,t,col,6)
 if(u.rank===2){
  halo(0,-44,33,col,.43)
  for(let s of [-1,1])for(let k=0;k<3;k++){
   begin(0,-21,.035*sin(3*t),s,1)
   let h=sin(t*4+k*.45)*4
   poly(col+'b8',10,-9,41-k*3,-35+k*11+h,31-k*2,-17+8*k,16,-3+k*4)
   ln(cream,1,11,-7,40-k*3,-33+k*11+h)
   end()
  }
 }
 for(let j=0;j<u.rank+1;j++)gem((j-u.rank/2)*10,-72+sin(t*3+j)*2,3.5,col,1.5)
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
 box.className=won?'victory':'defeat'
 $('resultMap').textContent=(run.endless?'무한 모드 · '+run.round+'차 공세':stage.wave+'판')+'　/　'+stage.map
 $('verdict').textContent=won?'스테이지 클리어!':'패배'
 $('resultStars').innerHTML=won?'<span aria-label="별 '+stars+'개">'+'★'.repeat(stars)+'<i>'+'★'.repeat(3-stars)+'</i></span>':'수호 결정이 파괴되었습니다'
 $('report').textContent=(run.endless?run.done+'차 방어 성공':won?'내구도 '+hp+' / 10':run.round+'차 공세')+'　·　처치 '+run.kills+'　·　'+clockText(clock)
 const ops=run.ops,stats=ops.links.map((n,i)=>n?crossfire[i].name+' '+n+'회':'').filter(Boolean)
 stats.push('지휘 '+ops.casts.reduce((a,b)=>a+b,0)+'회')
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
  title.textContent=run.unlocked.some(isHero)?'축하합니다! 새 영웅과 방어장치가 합류했습니다.':'축하합니다! 새 방어장치를 사용할 수 있습니다.'
  prizes.append(title)
  for(const id of run.unlocked){
   const tile=document.createElement('div'),label=document.createElement('span')
   tile.className=isHero(id)?'heroPrize':''
   label.innerHTML='<small>'+(isHero(id)?info(id)[1]+' 영웅':id<89?'기계식 장치':'마법 장치')+'</small><b>'+info(id)[0]+'</b>'
   tile.append(pic(id),label);prizes.append(tile)
  }
 }
 $('growth').textContent=saveIssue||run.unsaved?'저장 설정을 확인하세요.':(run.earned?'특성 포인트 +'+run.earned+'　·　':'')+'사용 가능 ✦ '+freePoints()+'점'
 const count=clearCount()
 if(run.loot>=0){
  const loot=document.createElement('div')
  loot.textContent=relics[run.loot][0]+' · '+(run.fresh?'전설 장비 획득':'중복 보상 +80 G')
  $('report').append(loot)
 }
 $('pathAhead').textContent=run.unsaved?'기록을 저장하지 못했습니다. 브라우저 저장 설정을 확인하세요.':
  won?('전장 '+count+' / 60　·　'+nextUnlock(count)):run.endless?'최고 기록　'+collection.best+'차 방어':'적이 몰리는 굽이에 사거리가 겹치도록 배치해 보세요.'
 $('advance').textContent=won?stage.wave===60?'무한 모드 ▸':'다음 판 ▸':'재도전'
 box.showModal();box.scrollTop=0
}
$('inspect').onclick=()=>$('outcome').close()
$('outcome').onclose=()=>{if(complete())sound.stop()}
$('advance').onclick=()=>{$('outcome').close();$('go').click()}
