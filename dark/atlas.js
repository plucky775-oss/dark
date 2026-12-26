// The atlas previews a different map without replacing a battle in progress.
let touring=false,panorama,atlasClock=0,tourClock=0,slideshow=false,showRoad=null,still=false
const vistaCtx=$('vista').getContext('2d')
vistaCtx.setTransform(1.6,0,0,1.6,0,0)
vistaCtx.lineJoin=vistaCtx.lineCap='round'
const padded=n=>String(n).padStart(2,'0')
for(let j=0;j<12;j++){
 const w=waves[j*5]
 $('region').add(new Option(chapterName(j+1)+' · '+w.region,j))
}
function landList(j){
 $('region').value=j
 let rows=waves.slice(5*j,5*j+5).map(w=>{
  let row=button('',()=>visit(w.wave)),thumb=document.createElement('canvas'),copy=document.createElement('span')
  thumb.width=288;thumb.height=162
  let prev=c;c=thumb.getContext('2d')
  c.scale(.3,.3);c.imageSmoothingQuality='high';landscape(w.wave);c=prev
  copy.innerHTML='<b><i>'+padded(w.wave)+'</i>'+w.map+'</b><small>'+places[w.wave-1][0]+'</small>'
  row.append(thumb,copy)
  if(w.branches){
   const label=document.createElement('em')
   label.textContent=gateLabel(w)
   label.title=gateNotes(w)
   row.append(label)
  }
  row.dataset.wave=w.wave
  return row
 })
 $('places').replaceChildren(...rows)
}
function visit(n){
 n=((n-1+waves.length)%waves.length)+1
 let j=Math.floor((n-1)/5)
 if(panorama?.j!==j)landList(j)
 if(panorama?.n!==n){
  panorama=battleMap.wave===n?bg:buildLand(waves[n-1])
  atlasClock=battleMap.wave===n?fieldTime:0
 }
 tourClock=0
 let {w}=panorama
 for(let row of $('places').children){
  let here=Number(row.dataset.wave)===n
  row.classList.toggle('sel',here)
  row.setAttribute('aria-current',here?'true':'false')
 }
 $('worldName').textContent=w.map
 $('worldCount').title=w.branches?gateNotes(w):''
 atlasControls()
 $('worldCount').textContent=(w.branches?gateLabel(w)+'　':'전장　')+padded(n)+'  /  60'
 $('vista').setAttribute('aria-label',w.region+' · '+w.map+' · '+gateNotes(w)+' · '+places[n-1][0])
 const chapter=j+1,locked=chapter>unlockedChapter()
 const current=chapterOf(stage.wave)===chapter&&!complete()&&!run.endless
 const save=current?null:readStage(chapter)
 const continuing=current&&(run.resumed||state!=='ready'||allies.length)||save
 const label=continuing?'WAVE '+waveOf(current?stage.wave:save.wave)+' 계속':'스테이지 시작'
 $('switch').textContent=locked?'스테이지 잠김':label+'　▸'
 $('switch').disabled=!!locked
 $('chapterInfo').innerHTML='<div><b>'+chapterName(chapter)+' · '+w.region+'</b><span>★ '+chapterStars(chapter)+' / 15</span></div>'+
  '<div><strong>WAVE 5　'+waves[chapter*5-1].boss.name+'</strong><small>'+
  (locked?chapterName(chapter-1)+' 클리어 후 열립니다':continuing?'이어하기 · '+(current?battleMap.map:waves[save.map-1].map):'맵 5개 중 하나를 뽑아 보스까지 유닛과 골드 유지')+'</small></div>'
 viewLand(0)
}
function openAtlas(n){
 if(blastAim||handAim)stopBuilding()
 sound.stop()
 if(!stage)return
 active=false;touring=true;slideshow=false;mobile.view()
 $('battle').hidden=$('gallery').hidden=true;$('atlas').hidden=false
 $('world').classList.add('sel')
 for(let id of ['show','fight'])$(id).classList.remove('sel')
 atlasControls()
 visit(n)
}
function enterField(){
 const j=panorama.j+1
 if(j>unlockedChapter()){
  visit(chapterStart(unlockedChapter()))
  return
 }
 if(chapterOf(stage.wave)!==j||complete()||run.endless)startChapter(j)
 switchView(true)
}
function viewLand(dt){
 if(!still){
  atlasClock+=dt
  if(slideshow&&(tourClock+=dt)>=6){visit(panorama.n+1);return}
 }
 c=vistaCtx
 drawLand(panorama,atlasClock,roadVisible(),[])
}
const roadVisible=()=>showRoad??!!panorama?.w.branches
function atlasControls(){
 for(let [id,flag] of [['routeToggle',roadVisible()],['autoTour',slideshow],['still',still]]){
  $(id).classList.toggle('sel',flag);$(id).setAttribute('aria-pressed',String(flag))
 }
 $('still').textContent=still?'▶ 재생':'Ⅱ 정지'
 $('routeToggle').textContent=roadVisible()?'경로 숨기기':'경로 표시'
 $('autoTour').textContent=slideshow?'자동 넘김 끄기':'자동 넘김'
}
function atlasKeys(e){
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();visit(panorama.n+(e.key==='ArrowLeft'?-1:1))
 }
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('still').click()}
 if(e.key==='Escape'&&$('showcase').classList.contains('expand'))expandView()
}
function expandView(){
 let full=$('showcase').classList.toggle('expand')
 document.body.classList.toggle('wideView',full)
 $('enlarge').textContent=full?'화면 축소':'전체 화면'
 $('enlarge').setAttribute('aria-label',$('enlarge').textContent)
 $('listPanel').inert=full;document.querySelector('header').inert=full
}
$('enlarge').onclick=expandView
$('world').onclick=()=>openAtlas(active?battleMap.wave:panorama?.n||1)
$('region').onchange=e=>{visit(+e.target.value*5+1);$('region').blur()}
$('priorGroup').onclick=()=>visit(5*panorama.j-4)
$('nextGroup').onclick=()=>visit(5*panorama.j+6)
$('west').onclick=()=>visit(panorama.n-1)
$('east').onclick=()=>visit(panorama.n+1)
$('routeToggle').onclick=()=>{showRoad=!roadVisible();atlasControls()}
$('autoTour').onclick=()=>{slideshow=!slideshow;tourClock=0;if(slideshow)still=false;atlasControls()}
$('still').onclick=()=>{still=!still;atlasControls()}
