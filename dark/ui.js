const $=id=>document.getElementById(id),ctx=$('scene').getContext('2d'),court=new Image(),sheets={}
const sparkIcon='<i class="spark" aria-hidden="true"></i>'
const waves=DATA.waves, heroes=[
 ['바론','땅','돌벽','지상 적을 붙잡는 돌벽을 4초 동안 세웁니다. 보스의 돌진 준비를 끊을 수 있습니다.',27],
 ['세라','물','밀물','반경 2칸 안의 적을 6초 동안 적셔 받는 피해를 20% 늘리고 이동 속도를 25% 낮춥니다.',21],
 ['이그나','불','불길','길 3칸을 5초간 태워 초당 64의 피해를 줍니다. 벗어난 뒤에도 2초간 화상이 지속됩니다.',24],
 ['렌','번개','낙뢰','대상과 주변 적을 최대 6명까지 번개로 공격합니다. 피해는 180이며 젖은 적은 1초간 기절합니다.',21],
 ['아린','바람','돌풍','반경 2.5칸의 일반 적을 약 세 칸 밀어내고 모든 방어장치의 정지·결빙·속박을 해제합니다.',30],
 ['설휘','냉기','얼음창','반경 2칸 안에 120의 피해를 주고 2.5초간 얼립니다. 젖은 적은 1초 더 얼어붙습니다.',27],
 ['아우렐','빛','광휘의 창','반경 2칸 안에 있는 적의 보호막을 깨고 160의 빛 피해를 줍니다.',22.5],
 ['볼타','번개','뇌전 파동','주변 적 최대 8명에게 130의 피해를 주고 1초간 기절시킵니다.',23],
 ['티크','시간','느린 시계','주변 적에게 80의 피해를 주고 6초간 둔화시킵니다.',22],
 ['실피르','바람','바람 발톱','주변 적에게 100의 피해를 주고 일반 적을 두 칸 밀어냅니다.',24],
 ['라온','빛','일광 포효','주변 적에게 140의 피해를 줍니다. 보호막이 있으면 먼저 깨뜨리고 피해가 220으로 늘어납니다.',25],
 ['니벨','냉기','서리꽃','주변 적에게 100의 피해를 주고 2초간 얼립니다. 이후에도 둔화가 남습니다.',25],
 ['오르목','땅','가시뿌리','주변 적에게 110의 피해를 주고 4초간 받는 피해를 18% 늘립니다.',26]
].map(([name,type,skill,text,cd])=>[name,type,skill,text,cd*2])
// Gallery captions follow the same hero order as the ultimate voice track.
const heroLines=[
 ['Hold!','Stone wall!','Let the earth decide!'],
 ['Flow!','Tide, rise!','Unleash the depths!'],
 ['Burn!','Blaze up.','Turn to ash!'],
 ['Too slow!','Lightning, strike!','Spear of thunder!'],
 ['Got you!','Gale, blow!','Ride the storm!'],
 ['Stay still!','Ice lance!','Winter never ends.'],
 ['Onward!','Lance of light!','Sun, heed my call!']
]
const groups=[['영웅',73,78],['몬스터',1,60],['보스',61,72],['방어장치',79,98],['합체']]
function groupIds(g){
 if(g===4)return designs.map((_,i)=>i)
 const [,lo,hi]=groups[g],list=Array.from({length:hi-lo+1},(_,i)=>lo+i)
 if(g===0)list.push(99,...guardians.map((_,i)=>100+i))
 return list
}
function info(id){
 if(isTower(id)){let [name,g,d,r,s,desc]=towers[id-79];return [name,g+' G','사거리 '+s+'칸',desc,r+'초마다 공격',tcols[id-79]]}
 if(id>72){let [name,type,sk,desc]=heroes[heroIndex(id)];return [name,type+' 속성',sk,desc,'',hcols[heroIndex(id)]]}
 if(id>60){let w=waves[(id-60)*5-1];return [w.boss.name,chapterName(chapterOf(w.wave))+' 보스',powerNames[id],w.boss.skill,'체력 '+bossHealth(id-60,run?.cycle||1),'#ffb881']}
 let e=waves[id-1].newEnemy;return [e.name,waveLabel(id)+' · '+e.role,powerNames[id],e.skill,'기본 보상 '+DATA.roles[e.role].gold+' G',shade(cols[id-1],104)]
}
let displayLevel=5,forgeTime=1,growing=false
const towerIcons=new Map()
function towerIcon(id){
 if(!towerIcons.has(id)){
  let el=document.createElement('canvas'),prev=c
  el.width=el.height=168
  c=el.getContext('2d');c.lineJoin=c.lineCap='round'
  begin(84,153,0,1.7);tower(id,.29,-.15,3,-1);end();c=prev
  towerIcons.set(id,el.toDataURL())
 }
 let wrap=document.createElement('i'),icon=document.createElement('img')
 wrap.className='pic turret';icon.alt='';icon.src=towerIcons.get(id)
 wrap.style.background='radial-gradient(ellipse at bottom,'+shade(tcols[id-79],-105)+',#11182b 89%)'
 wrap.append(icon);return wrap
}
// A cropped live portrait shows the same regalia as the unit on the field.
// The separate concept-art tab deliberately preserves the original painting.
const portraits=new Map()
function portrait(id){
 if(!portraits.has(id)){
  const prev=c,icon=document.createElement('canvas')
  icon.width=icon.height=200
  try{
   c=icon.getContext('2d');c.lineJoin=c.lineCap='round';c.imageSmoothingQuality='high'
   const guardian=guardianOf(id)
   const [x,y,size]=id===33?[101,198,2.5]:id===72?[97,435,3.42]:guardian?[94,196,2.55]:
    id===99?[96,379,3.36]:id===73?[95,350,3.62]:[94,372,3.52]
   unit(id,x,y,size,.3,0,0,-1,1,0,1)
  }finally{c=prev}
  portraits.set(id,icon.toDataURL())
 }
 return portraits.get(id)
}
function pic(id){
 if(isTower(id))return towerIcon(id)
 const el=document.createElement('i'),im=document.createElement('img')
 el.className='pic'+(guardianOf(id)?' guardianPortrait':'')
 const col=isHero(id)?hcols[heroIndex(id)]:cols[id-1]
 el.style.background='radial-gradient(ellipse at center bottom,'+shade(col,-54)+',#171833 78%)'
 im.alt=''
 if(isHero(id)||id===72||id===33){
  im.src=portrait(id)
  im.style.cssText='position:absolute;inset:0;width:100%;height:100%'
 }else{
  const [k,j]=parts[id],[x,y,w,h]=cell(k,j)
  im.src=sheets[k].src
  im.style.cssText='position:absolute;width:'+100*sheets[k].naturalWidth/w+'%;height:'+100*sheets[k].naturalHeight/h+'%;left:'+(-x*100/w)+'%;top:'+(-y*100/h)+'%'
 }
 el.append(im);return el
}
let selected=75,group=0,mode=0,active=false,paused=false,rate=1,time=0,walk=0,phase=0
const button=(text,fn,cls='')=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;b.className=cls;return b}
// Render a static, single-ink outline. Suppress translucent light / shadows,
// and never run a locked unit's animation, voice, original art or skill.
const silhouettes=new Map()
function silhouette(g,id){
 const key=g+'-'+id
 if(silhouettes.has(key))return silhouettes.get(key)
 const mask=document.createElement('canvas'),before=c
 mask.width=mask.height=500
 try{
  c=mask.getContext('2d',{willReadFrequently:true});c.lineJoin=c.lineCap='round'
  if(g===4){
   begin(250,422,0,4.12);fusionBook.outline(id);end()
  }else{
   const size=isTower(id)?4.1:id===72?3.14:id<73?monsterScale(id)*.85:id>=100?4.34:id===99?3.68:3.77
   unit(id,250,422,size,.24,0,0,-1,1,-.22,3)
  }
  const img=c.getImageData(0,0,500,500),d=img.data
  for(let k=0;k<d.length;k+=4){
   d[k]=9;d[k+1]=14;d[k+2]=29
   d[k+3]=min(255,max(0,(d[k+3]-196)*18))
  }
  c.putImageData(img,0,0)
 }finally{c=before}
 return mask
}
function lockedLabel(g,id){
 if(g===4){
  const [,,,a,b]=designs[id]
  return schools[a]+' + '+schools[b]+' 합체'
 }
 if(g===1)return waveLabel(id)+'에서 조우'
 if(g===2)return chapterName(id-60)+' 보스와 조우'
 return chapterName(needs.get(id))+' 보스전 승리'
}
function lockedCard(g,id){
 const icon=document.createElement('canvas')
 icon.width=icon.height=156;icon.className='pic silhouette'
 icon.getContext('2d').drawImage(silhouette(g,id),0,0,156,156)
 return icon
}
function unknownUnit(id){
 const goal=lockedLabel(group,id)
 $('scene').setAttribute('aria-label','미발견 '+groups[group][0]+' · '+goal)
 $('who').textContent='미발견'
 $('tag').textContent=goal
 $('tag').style.color='#c8def9'
 $('notes').innerHTML='<b>도감 등록 조건</b>'+goal
 const m=group===4&&masterForDesign(id)
 if(m)$('notes').innerHTML+='<div class="ultNote"><b>'+sparkIcon+'전설 조합 단서</b>'+masterClue(m)+'</div>'
 $('ranks').hidden=true
 $('controls').replaceChildren()
 const prev=c
 try{
  c=ctx;c.setTransform(1.5,0,0,1.5,0,0)
  c.fillStyle='#101729';c.fillRect(0,0,1000,667)
  halo(500,303,491,'#899ebd',.98)
  el(500,295,217,217,null,'#bfd6fa88',1.5)
  el(500,295,225,225,null,'#a6c5ed59',1)
  for(let i=0;i<12;i++)gem(500+225*cos(TAU*i/12),295+225*sin(TAU*i/12),i%3===0?8:4,'#dbcca7',1.4)
  shadow(500,537,177,.6)
  c.drawImage(silhouette(group,id),213,52,574,574)
 }finally{c=prev}
}
let galleryLocked=false
function choose(id){
 if(!active&&!touring&&stage)lighting.transition(ctx.canvas,!galleryLocked&&discovered(group,id))
 sound.stop()
 if(group!==3)growing=false
 if(growing)displayLevel=1
 if(mode===4&&guardianOf(id))mode=0
 selected=id;time=phase=walk=0;paused=false
 galleryLocked=!discovered(group,id)
 $('assembly').hidden=group!==4||galleryLocked
 $('controls').hidden=galleryLocked
 if(galleryLocked){mode=0;growing=false;unknownUnit(id)}
 else if(group===4)fusionBook.show(id)
 else showUnitNotes(id)
 const list=groupIds(group)
 $('counter').textContent=groups[group][0]+'　'+String(list.indexOf(id)+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0')
 const grid=$('roster')
 for(const node of grid.children)node.classList.toggle('sel',node.dataset.id==id)
 const tile=grid.querySelector('.sel')
 if(tile){const t=tile.getBoundingClientRect(),r=grid.getBoundingClientRect();grid.scrollTop+=min(0,t.top-r.top)+max(0,t.bottom-r.bottom)}
 if(!galleryLocked)controls()
}
// The first guardian is freed in the forest, but can only leave after
// the last victory. Reveal each oath when the matching hero is available.
const guardianStories={
 61:'정화된 오르목은 숲의 아이들을 위해 둑을 받쳤습니다. 녹스가 수문을 맡은 뒤 빛의 서약을 맺고 헤일로와 날개를 얻었습니다.',
 67:'공허에서 해방된 볼타는 왕관을 깨뜨릴 흰 벼락을 지켰습니다. 빛의 서약을 맺어 헤일로와 신성한 날개를 얻었습니다.',
 68:'시간 신단을 되찾은 티크는 아이들의 내일을 지키려 빛에 서약했습니다.',
 69:'공허에 잠식됐던 실피르는 빛의 영웅으로 거듭나 리아의 마지막 말을 녹스에게 전하려 합니다.',
 70:'태양 수호자 라온은 어둠의 왕명을 거역해 진실의 금판을 지켰습니다. 정화된 뒤 빛에 서약하고 합류했습니다.',
 71:'정화된 니벨은 빛의 서약을 맺고 진실이 담긴 금판을 공허왕에게 전합니다.'
}
function bossHistory(id){
 const j=id-60
 if(id===72)return clears[60]?
  '녹스는 리아가 지킨 세계를 깨닫고 공허의 왕관을 벗었습니다. 왕좌를 내놓고 숲의 둑과 수문을 지킵니다. 그 자리를 넘겨준 오르목이 빛의 영웅으로 합류했습니다.':
  '열두 수호자 중 가장 강했던 녹스는 누이 리아를 잃고 금단의 왕관에 손을 댔습니다. 빛을 빼앗은 공허왕이 되어 마지막 푸른 결정을 부수려 합니다.'
 if(!clears[j*5])return '공허왕의 왕관이 뻗은 붉은 가시에 잠식된 수호자입니다. 가시가 깨지면 본래의 빛과 의지를 되찾습니다.'
 if(id===61&&!available(105))return '오르목은 정화되었지만 숲의 아이들을 보호하려 둑을 받치고 있습니다. 수문을 맡을 이가 생기면 빛의 수비대에 합류하기로 약속했습니다.'
 return guardianStories[id]||[
  '토르가는 산의 신단에 빛을 되찾고 왕관의 기록을 렌에게 맡겼습니다.',
  '루벨은 정화된 뒤 리아의 뱃종을 돌려주고 바다의 신단을 지킵니다.',
  '모르카는 심연의 신단을 되찾고 난파선과 정박지를 지킵니다.',
  '바르칸은 화염 신단에 빛을 되돌리고 마을로 흐르는 용암을 막습니다.',
  '왕관을 벼린 브론은 정화된 뒤 공허의 왕관을 깨뜨릴 이음매의 위치를 알려 줍니다.'
 ][id-62]
}
function showUnitNotes(id){
 $('scene').setAttribute('aria-label',info(id)[0])
 let [name,tag,skill,desc,cd,color]=info(id)
 const ally=guardianOf(id)
 if(ally)tag+=' · 정화된 수호자'
 $('who').textContent=name;$('tag').textContent=tag;$('tag').style.color=color
 $('notes').innerHTML='<b>'+skill+(cd?'<small>'+cd+'</small>':'')+'</b>'+desc
 if(isHero(id))$('notes').innerHTML+='<div class="ultNote"><b>궁극기 · '+ultimates[heroIndex(id)][0]+'</b>'+ultimates[heroIndex(id)][1]+'<br>기본 공격 40 · 궁극기 충전 90초<br>최종 진화 후 반짝이는 영웅을 누르면 발동합니다.</div>'
 if(isHero(id))$('notes').innerHTML+='<div class="ultNote"><b>빛의 서약</b>금빛 헤일로와 날개는 마지막 빛을 지키겠다는 서약의 증표입니다.</div>'
 if(ally){
  const stage=chapterName(ally.boss-60),joined=chapterName(needs.get(id))
  const when=stage===joined?'정화 후 합류':joined+' 클리어 후 합류'
  $('notes').innerHTML+='<div class="ultNote"><b>'+stage+' 보스 · '+when+'</b>'+guardianStories[ally.boss]+'</div>'
 }
 if(id>=61&&id<=72){
  const guardian=guardians.findIndex(g=>g.boss===id)
  const hero=guardian<0?null:100+guardian
  const historyTitle=id===72?'빛에서 공허로':hero&&available(hero)?'수비대 합류 · '+info(hero)[0]:
   clears[(id-60)*5]?'정화된 수호자':'공허에 잠식된 수호자'
  $('notes').innerHTML+='<div class="ultNote"><b>'+historyTitle+'</b>'+bossHistory(id)+'</div>'
  if(id>=63){
   const [cast,threat]=omens[id-61]
   $('notes').innerHTML+='<div class="ultNote"><b>강공 · '+cast+'</b>'+threat+' · 금빛 약점을 누르거나 지휘 낙뢰로 차단하세요. 5초 동안 피해가 '+exposurePercent(id)+'% 늘어납니다.</div>'
  }
  const speed=marchRate[id-61]
  if(speed>1)$('notes').innerHTML+='<div class="ultNote"><b>진격 · 캠페인</b>경로의 절반까지 이동 속도 +'+Math.round(100*(speed-1))+'%</div>'
  const [title,move]=forms[id-61]
  $('notes').innerHTML+='<div class="ultNote"><b>2단계 · '+title+'<small>체력 50%</small></b>'+move+' · '+formDetails[id-61]+'</div>'
 }
 if(id>=61&&id<=72)$('notes').innerHTML+='<div class="ultNote">전설 장비 · '+relics[id-61][0]+' · '+relicEffect(id-61)+'</div>'
 $('ranks').hidden=!isTower(id)
 if(isTower(id)){
  let i=id-79
  $('tag').textContent=(i<10?'기계식':'마법')+' · '+schools[schoolOf(id)]+'　·　레벨 '+displayLevel
  $('tag').style.color=shade(tcols[i],50)
  $('notes').innerHTML='<b>'+name+'<small>설치 '+tag+'</small></b><div class="stats">'+statText(i,displayLevel)+'</div>'+desc
  if(displayLevel===5)$('notes').innerHTML+='<div class="ultNote"><b>결전탄 · 220 G</b>캠페인 3웨이브부터 15초간 사격 피해 +65% · 재사용 30초</div>'
  const b=payload({id,lvl:1})
  $('notes').innerHTML+='<div class="ultNote"><b>자폭 · '+b.name+'</b>'+b.detail+' · 설치 10초 후 사용 가능 · 보스 피해 50% · 환급 없음</div>'
  $('ranks').replaceChildren(...[1,2,3,4,5].map(l=>button('Lv. '+l,()=>{
    growing=false;displayLevel=l;choose(id);forgeTime=0
   },l===displayLevel?'sel':'')),button(growing?'강화 중지':'연속 강화',()=>{
    growing=!growing
    if(growing){mode=3;forgeTime=0}
    choose(id)
   },growing?'sel growth':'growth'))
 }
 if(needs.has(id))$('notes').innerHTML+='<div class="ultNote">'+(isHero(id)?affinityText(id)+'<br>':'')+(available(id)?'전투에서 사용 가능':rewardSource(needs.get(id))+' 격파 후 사용 가능')+'</div>'
}
function catalog(g,id){
 if(g!==group&&(mode>=4||g===4||group===4))mode=0
 group=g;$('gallery').classList.toggle('fused',group===4)
 $('assembly').hidden=group!==4
 let grid=$('roster');grid.dataset.group=g;grid.innerHTML='';grid.scrollTop=0;$('cats').replaceChildren(...groups.map(([n],i)=>button(n,()=>catalog(i),g==i?'sel':'')))
 for(let j of groupIds(g)){
 let b=button('',()=>choose(j),'card'),s=document.createElement('span');b.dataset.id=j
 if(!discovered(g,j)){
  b.classList.add('unknown')
  s.textContent='미발견';b.title=lockedLabel(g,j)
  b.setAttribute('aria-label',groups[g][0]+' 미발견 · '+b.title)
  b.append(lockedCard(g,j),s)
 }else if(g===4){
  const m=masterForDesign(j)
  if(mastered(m)){b.classList.add('masterCard');b.title='전설 합체 · '+m.name}
  s.textContent=designs[j][0];b.append(fusionBook.icon(j),s)
 }
 else {s.textContent=info(j)[0];b.append(pic(j),s)}
 grid.append(b)
 }
 choose(id??groupIds(g).find(j=>discovered(g,j))??groupIds(g)[0])
}
function controls(){
 function actionButton(label,index){
  return button(label,()=>{
   sound.stop();mode=index;time=0;paused=false
   if(growing){growing=false;choose(selected)}else controls()
  },mode===index?'sel':'')
 }
 let btns=[actionButton('자동',0),actionButton('대기',1),actionButton(group===3?'조준':'이동',2)]
 if(group===0)btns.push(actionButton('평타',6))
 btns.push(actionButton(group===3?'발사':group===0?'스킬':'고유 능력',3))
 if(group===0||group===2)btns.push(actionButton(group===0?'궁극기':'2단계 변신',5))
 if(group===0&&!guardianOf(selected))btns.push(actionButton('원화',4))
 if(group===4)btns=['완성 모습','합체 과정','연동 사격','증폭'].map(actionButton)
 if(mode===4){$('controls').replaceChildren(...btns);return}
 let sep=document.createElement('div');sep.className='sep'
 $('controls').replaceChildren(...btns,sep,button(rate+'×',()=>{rate=rate==1?.5:rate==.5?2:1;controls()}),button(paused?'▶ 재생':'Ⅱ 정지',()=>{if(!paused)sound.stop();paused=!paused;controls()}))
}
function cycle(d){
 const list=groupIds(group)
 choose(list[(list.indexOf(selected)+d+list.length)%list.length])
}
$('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1)
function switchView(val){
 if(blastAim||handAim)stopBuilding()
 sound.stop()
 if(!stage)return
 touring=false;$('switch').disabled=false;$('atlas').hidden=true;$('world').classList.remove('sel')
 if(!val)catalog(group,selected)
 lighting.transition(val?board:ctx.canvas)
 active=val;$('guideKey').hidden=!val;mobile.view();$('battle').hidden=!val;$('gallery').hidden=val;$('show').classList.toggle('sel',!val);$('fight').classList.toggle('sel',val);$('switch').hidden=val}
$('show').onclick=()=>switchView(false);$('fight').onclick=()=>switchView(true);$('switch').onclick=()=>switchView(true)
window.addEventListener('keydown',e=>{if($('story').open||$('archive').open||$('council').open||e.target.closest('#soundBox')||active||e.altKey||e.ctrlKey||!stage||e.target.tagName==='SELECT')return;if(touring)return atlasKeys(e);if(e.key=='ArrowRight')cycle(1);if(e.key=='ArrowLeft')cycle(-1);if(e.code=='Space'&&e.target.tagName!='BUTTON'){if(!paused)sound.stop();paused=!paused;controls();e.preventDefault()}})
function galleryLine(id,index){
 if(guardianOf(id))return
 c.save()
 c.textAlign='right';c.font='italic bold 33px Georgia, serif'
 c.shadowColor='#050917';c.shadowBlur=7
 c.lineWidth=5;c.strokeStyle='#090e1cdd';c.fillStyle=cream
 const line='“'+heroLines[heroIndex(id)][index]+'”'
 c.strokeText(line,950,608,550);c.fillText(line,950,608,550)
 c.restore()
}
function drawScene(dt){
 if(galleryLocked)return
 c=ctx;c.setTransform(1.5,0,0,1.5,0,0);c.lineCap=c.lineJoin='round'
 // Frame the taller king with his feet on the same point of the dais.
 lighting.courtLight(selected===72&&group===2,time)
 time+=dt;let id=selected,clock=time%(id===33?3.6+gargoylePreviewTime:6.6)
 if(group===4)return fusionBook.draw(time,dt,mode)
 if(isTower(id)){
  forgeTime+=dt
  if(growing&&time>=2.12){
   time-=2.12
   displayLevel=displayLevel%5+1;forgeTime=0
   $('tag').textContent=(id<89?'기계식':'마법')+'　·　레벨 '+displayLevel
   $('notes').querySelector('.stats').textContent=statText(id-79,displayLevel)
   for(let n=0;n<5;n++)$('ranks').children[n].classList.toggle('sel',n+1===displayLevel)
  }
  let i=id-79,m=mode||(clock<.6?1:clock<2.36?2:3)
  let fired=mode===3?time:clock-2.36
  let pos=m===3?1:mode===0?sat((clock-1.7)/.66):0
  if(!mode&&clock>6.25)pos=sat((6.6-clock)/.35)
  let x=497-129*pos
  for(let k=0;k<35;k++)el((167*k+12*sin(k+time))%1000,620-(122*k+25*time)%620,1.5,1.9,'#fada7980',null)
  lighting.exhibit(x,490,time,tcols[i],()=>{
   begin(x,490,0,4.35)
   shadow(0,1,32,lighting.enabled?.13:.53)
   demonstration(i,displayLevel,time,m,fired,106,dt)
   if(forgeTime<.62)levelBurst(0,0,forgeTime/.62,tcols[i])
   end()
  })
  return
 }
 if(mode===4&&isHero(id)&&sheets.heroes.naturalWidth){
  const n=id-73
  c.fillStyle='#0b0f21bb';c.fillRect(0,0,1000,667)
  if(id===99)c.drawImage(sheets.aurel,166.5,0,667,667)
  else c.drawImage(sheets.heroes,512*(n%3),512*(n/3|0),512,512,166.5,0,667,667)
  return
 }
 if(mode===5){
  const p=time%4.7
  if(isHero(id))return ultimateArt.gallery(id,p,dt)
  const [name,spell,color]=forms[id-61]
  const zoom=reducedMotion()?0:(id===72?.066:.12)*sin(PI*sat(p/2.6))**2
  const trigger=p<.6?p*.66:.4+(p-.6)*.61
  if(p>=.24&&p-dt<.24)sound.creature(id,480)
  const x=id===72?483:501,size=(id===72?4.12:monsterScale(id)*.93)*(1+zoom)
  begin(x,300)
  c.globalAlpha*=.7*(reducedMotion()?1:sat(p*3)*sat((4.7-p)*2))
  bossArt.seal(id,reducedMotion()?0:p,232+zoom*140,color);end()
  begin(x,id===72?564:508,0,id===72?size:3.73)
  ascendedArt({id,x:0,y:0},time,p);end()
  lighting.exhibit(x,id===72?564:516,time,color,()=>
   unit(id,x,id===72?564:516,size,time,phase,0,trigger,1,-.35,3,0,id===72?{phase:2}:null,lighting.enabled?.12:.58))
  if(p>.64&&p<2.56){
   const q=(p-.64)/1.92
   spellArt({id,scale:2.15,x,y:id===72?522:463,sx:x,sy:320,life:1-q,span:1,type:''},true)
  }
  begin(970,45);c.textAlign='right';c.fillStyle=color;c.font='bold 22px sans-serif'
  c.fillText('Ⅱ  '+spell,0,0)
  c.fillStyle=cream;c.font='bold 32px sans-serif';c.fillText(name,0,39);end()
  return
 }
 const basic=mode===6
 let motion=mode==0?(clock<1.1?1:clock<3.6?2:3):basic?3:mode
 const period=basic?1.9:id===33?gargoylePreviewTime:1.5
 let action=(mode===0?clock-3.6:time)%period
 let trigger=motion===3?(isHero(id)?action*1.3:action/(id===33?period:.97)):-1
 if(trigger>1)trigger=-1
 const gait=humanHero(id)?humanSteps[heroIndex(id)]:id===72?noxStep:marchSteps[id]
 walk+=((motion===2?1:0)-walk)*(1-exp(-dt*9))
 if(gait&&walk<.001)walk=0
 if(gait&&walk>.999)walk=1
 const tempo=gait?PI*gait.rate:(id<73?cadence(id):7.3)*(1+id%5*.035)
 phase+=dt*tempo*walk
 let x=(id==75||id==78?448:492)+(gait?0:walk*14*sin(time*1.75)),y=id===72?550:493
 let s=id>=73?(id===73?4.72:id===99?4.27:id>=100?5.1:4.31):monsterScale(id)
 for(let j=0;j<68;j++){
 let h=(j*239+time*(26+j%19))%639,px=(j*83+13*sin(time+j))%1000
 c.globalAlpha=.4+.37*sin(time*1.7+j);el(px,639-h,1.5,2.4,'#ffda8c',null)
 }c.globalAlpha=1
 let color=info(id)[5]
 halo(x,y-86,200,color,.16)
 lighting.exhibit(x,y,time,color,()=>
  unit(id,x,y,s,time,phase,walk,trigger,1,-.4+.38*walk*sin(time*3),3,0,null,lighting.enabled?.12:.58),id>=61||ids(id,3,8,19,26,27,28,34,35,36,37,38,39,40,47))
 if(basic&&isHero(id))heroArt.gallery(id,x,y,s,trigger,time)
 if(motion===3&&action>=.32&&action-dt<.32){
  if(basic)sound.previewAttack(id,Math.floor(time/period)%3)
  else if(id>=73)sound.skill(id,430,610)
  else sound.creature(id,480)
 }
 if(motion===3&&action>=.32&&isHero(id)){
  if(basic&&Math.floor(time/period)%3===2)galleryLine(id,0)
  if(!basic)galleryLine(id,1)
 }
 if(!basic&&motion===3&&action>.32&&action<1.42){
  let dx=id>=73?x+129:x
  let m=id>72?2.95:id>60?3.14:4
  spellArt({id,scale:m,x:dx,y:y-20,sx:x,sy:y-105,life:1.42-action,span:1.10,type:''},true)
 }

}
let last=0
function frame(now){let dt=min(.06,(now-last)/1000);last=now;if($('story').open)chronicle.frame(dt);else if(!$('archive').open){if(touring)viewLand(dt);else if(active)gameFrame(dt);else if(court.naturalWidth)drawScene(paused?0:dt*rate)}requestAnimationFrame(frame)}
function boot(){
 const requested=Number(/^#stage=(\d{1,2})$/.exec(window.location.hash)?.[1])
 const aurelPreview=window.location.hash==='#aurel',merges=window.location.hash==='#fusions'
 catalog(merges?4:0,merges?0:aurelPreview?99:75);resumeCampaign()
 if(merges||aurelPreview||window.location.hash==='#heroes')switchView(false)
 else if(waves[requested-1])openAtlas(requested)
 else switchView(true)
 $('loading').hidden=true
 if(active){
  chronicle.intro()
  if(!window.location.hash)fieldGuide.welcome()
 }
 requestAnimationFrame(frame)
}

// Limit simultaneous decodes on tablets. Resolve files relative to the Pages project.
const artwork='court troops beasts guards aerial thunderGargoyle flameSlime spirits titans plumes hides arsenal anatomy monsterLimbs noxRegalia noxRelics noxArmor heroes locks faces boots suits capes relics engines arcana bastions sanctums finials canopy garrison aurel sunKnight'.split(' ').concat(Array.from({length:15},(_,n)=>'lands/r'+n))
async function loadGame(){
 let next=0,done=0
 const retry=$('retry')
 retry.onclick=()=>location.reload()
 async function worker(){
  while(next<artwork.length){
   const path=artwork[next++],key=path.split('/').pop()
   const img=key==='court'?court:(sheets[key]=new Image())
   img.decoding='async'
   const src='./assets/'+path+'.webp'
   for(let pass=0;pass<3;pass++){
    try{
     await new Promise((resolve,reject)=>{
      img.onload=resolve;img.onerror=reject
      img.src=pass?src+'?retry='+pass:src
     })
     if(img.decode)await img.decode()
     break
    }catch(error){
     if(pass===2)throw Error('그림 로드 실패 '+key)
     await new Promise(resolve=>setTimeout(resolve,(pass+1)*550))
    }
   }
   img.onload=img.onerror=null
   $('barFill').style.width=(++done/artwork.length*100)+'%'
   $('loaded').textContent=done+' / '+artwork.length
  }
 }
 await Promise.all(Array.from({length:5},worker))
 document.querySelectorAll('header button').forEach(b=>b.disabled=false)
 boot()
}
window.addEventListener('DOMContentLoaded',()=>{
 loadGame().catch(e=>{
  console.error(e)
  $('loadNote').textContent='게임을 불러오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.'
  $('retry').hidden=false
 })
})
