// The atlas previews a different map without replacing a battle in progress.
let touring=false,panorama,atlasClock=0,tourClock=0,slideshow=false,showRoad=null,still=false
const vistaCtx=$('vista').getContext('2d')
vistaCtx.setTransform(1.6,0,0,1.6,0,0)
vistaCtx.lineJoin=vistaCtx.lineCap='round'
const padded=n=>String(n).padStart(2,'0')
for(let j=0;j<12;j++){
 const w=waves[j*5]
 $('region').add(new Option(padded(j+1)+' · '+w.region,j))
}
// Project a posterized shadow of the landscape instead of showing the
// full painting. No weather, route overlay or original thumbnail while locked.
function shadedLand(n){
 const canvas=document.createElement('canvas'),prev=c
 canvas.width=320;canvas.height=180
 try{
  c=canvas.getContext('2d',{willReadFrequently:true})
  c.scale(1/3,1/3);landscape(n)
  const plane=c.getImageData(0,0,320,180),d=plane.data
  let avg=0
  for(let i=0;i<d.length;i+=4)avg+=(d[i]+2*d[i+1]+d[i+2])/4
  avg/=d.length/4
  for(let i=0;i<d.length;i+=4){
   const light=(d[i]+d[i+1]*2+d[i+2])/4
   const k=light>avg*1.28?2:light>avg*.86?1:0
   d[i]=11+k*11;d[i+1]=17+k*14;d[i+2]=33+k*18
  }
  c.putImageData(plane,0,0)
 }finally{c=prev}
 return canvas
}
function landList(j){
 $('region').value=j
 let rows=waves.slice(5*j,5*j+5).map(w=>{
  let row=button('',()=>visit(w.wave)),thumb=document.createElement('canvas'),copy=document.createElement('span')
  thumb.width=288;thumb.height=162
  let prev=c;c=thumb.getContext('2d')
  const known=discoveries.has('maps',w.wave)
  c.scale(.3,.3);c.imageSmoothingQuality='high'
  if(known)landscape(w.wave)
  else c.drawImage(shadedLand(w.wave),0,0,960,540)
  c=prev
  copy.innerHTML='<b><i>'+padded(w.wave)+'</i>'+w.map+'</b><small>'+places[w.wave-1][0]+'</small>'
  if(!known){
   row.classList.add('unknown')
   copy.innerHTML='<b><i>'+padded(w.wave)+'</i>미탐사</b><small>전투에서 방문하면 공개</small>'
  }
  row.append(thumb,copy)
  if(known&&w.branches){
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
 const known=discoveries.has('maps',n)
 if(panorama?.j!==j)landList(j)
 if(panorama?.n!==n){
  lighting.transition(vistaCtx.canvas,known&&!!panorama&&!panorama.shade)
  panorama=!known?{n,j,w:waves[n-1],shade:shadedLand(n)}:battleMap.wave===n?bg:buildLand(waves[n-1])
  atlasClock=battleMap.wave===n?fieldTime:0
 }
 tourClock=0
 let {w}=panorama
 for(let row of $('places').children){
  let here=Number(row.dataset.wave)===n
  row.classList.toggle('sel',here)
  row.setAttribute('aria-current',here?'true':'false')
 }
 $('worldName').textContent=known?w.map:'미탐사 전장'
 $('worldCount').title=known&&w.branches?gateNotes(w):''
 atlasControls()
 $('worldCount').textContent=(known&&w.branches?gateLabel(w)+' · 영웅 '+heroLimit(w)+'명　':'전장　')+padded(n)+'  /  60'
 $('vista').setAttribute('aria-label',!known?'미탐사 전장 '+padded(n):w.region+' · '+w.map+' · '+gateNotes(w)+' · '+places[n-1][0])
 const chapter=j+1
 $('switch').hidden=false
 $('switch').disabled=false
 $('chapterInfo').innerHTML='<div><b>'+chapterName(chapter)+' · '+w.region+'</b><span>★ '+chapterStars(chapter)+' / 15</span></div>'+
  '<div><strong>'+(known?'WAVE 5　'+(discoveries.has('enemies',60+chapter)?waves[chapter*5-1].boss.name:'미발견 보스'):'이 지역에 진입할 때마다 미탐사 전장 한 곳이 열립니다.')+'</strong></div>'
 $('chapterInfo').firstChild.append(button('전장 일지 · '+exploredCount()+' / 60',()=>{slideshow=false;atlasControls();openCouncil('journey')},'readRegion'))
 if(chronicle.accessible(chapter))$('chapterInfo').lastChild.append(button('이야기 다시 보기',()=>chronicle.archive(chapter),'readRegion'))
 viewLand(0)
}
function openAtlas(n){
 if(blastAim||handAim)stopBuilding()
 sound.stop()
 if(!stage)return
 active=false;$('guideKey').hidden=true;touring=true;slideshow=false;mobile.view()
 $('battle').hidden=$('gallery').hidden=true;$('atlas').hidden=false
 $('world').classList.add('sel')
 for(let id of ['show','fight'])$(id).classList.remove('sel')
 panorama=null
 visit(n)
}
function viewLand(dt){
 if(!still){
  atlasClock+=dt
  if(slideshow&&(tourClock+=dt)>=6){visit(panorama.n+1);return}
 }
 if(panorama.shade){
  if(dt)return
  c=vistaCtx;c.drawImage(panorama.shade,0,0,960,540)
  begin(480,266)
  halo(0,0,244,'#6986b8',.38)
  el(0,0,73,73,'#0b1328cc','#a2bcdfaa',2)
  for(let i=0;i<4;i++)gem(83*cos(i*PI/2),83*sin(i*PI/2),6,'#d4c299')
  path('M-16 -4 V-18 A16 16 0 0 1 16 -18 V-4',null,'#fde5ad',7)
  path('M-25 -4 H25 V30 H-25 Z','#efd09a')
  el(0,9,5,5,'#132342');ln('#132342',5,0,9,0,19)
  end()
  return
 }
 c=vistaCtx
 drawLand(panorama,atlasClock,roadVisible(),[])
}
const roadVisible=()=>!panorama?.shade&&(showRoad??!!panorama?.w.branches)
function atlasControls(){
 $('routeToggle').disabled=!!panorama?.shade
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
$('world').onclick=()=>openAtlas(active?battleMap.wave:panorama?.n||battleMap.wave)
$('region').onchange=e=>{visit(+e.target.value*5+1);$('region').blur()}
$('priorGroup').onclick=()=>visit(5*panorama.j-4)
$('nextGroup').onclick=()=>visit(5*panorama.j+6)
$('west').onclick=()=>visit(panorama.n-1)
$('east').onclick=()=>visit(panorama.n+1)
$('routeToggle').onclick=()=>{showRoad=!roadVisible();atlasControls()}
$('autoTour').onclick=()=>{slideshow=!slideshow;tourClock=0;if(slideshow)still=false;atlasControls()}
$('still').onclick=()=>{still=!still;atlasControls()}
