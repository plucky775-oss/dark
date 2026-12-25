const AUDIO_SRC='./assets/combat.mp3?v=753d6c6baf54',CUES={"s79":[0.1,0.21],"h79":[0.41,0.19],"s80":[0.7,0.8],"h80":[1.6,0.78],"s81":[2.48,0.42],"h81":[3.0,0.17],"s82":[3.27,0.58],"h82":[3.95,0.38],"s83":[4.43,0.1],"h83":[4.63,0.115],"s84":[4.845,0.4],"h84":[5.345,0.38],"s85":[5.825,0.58],"h85":[6.505,0.54],"s86":[7.145,0.58],"h86":[7.825,0.22],"s87":[8.145,0.7],"h87":[8.945,0.38],"s88":[9.425,0.67],"h88":[10.195,0.38],"s89":[10.675,0.78],"h89":[11.555,0.52],"s90":[12.175,0.58],"h90":[12.855,0.55],"s91":[13.505,0.73],"h91":[14.335,0.54],"s92":[14.975,0.58],"h92":[15.655,0.74],"s93":[16.495,0.57453],"h93":[17.16953,0.34884],"s94":[17.61838,0.58],"h94":[18.29838,0.38],"s95":[18.77838,0.72],"h95":[19.59838,0.56],"s96":[20.25838,0.88],"h96":[21.23838,0.52],"s97":[21.85837,0.88],"h97":[22.83837,0.85],"s98":[23.78837,0.74],"h98":[24.62837,0.95],"s73":[25.67837,0.33],"h73":[26.10837,0.38],"k73":[26.58837,1.19],"s74":[27.87837,0.33],"h74":[28.30838,0.38],"k74":[28.78837,1.19],"s75":[30.07838,0.33],"h75":[30.50838,0.38],"k75":[30.98838,1.19],"s76":[32.27837,0.33],"h76":[32.70837,0.34309],"k76":[33.15147,1.19],"s77":[34.44147,0.33],"h77":[34.87147,0.34394],"k77":[35.31541,1.19],"s78":[36.60541,0.33],"h78":[37.03541,0.38],"k78":[37.51541,1.19],"up":[38.80541,1.21],"coins":[40.11541,0.37],"loss":[40.58541,1.75],"growl":[42.43541,0.53],"roar":[43.06541,1.9],"shield":[45.06541,0.37],"alert":[45.53541,0.85],"rush":[46.48541,0.64],"build":[47.22541,0.44],"win":[47.76541,1.77794],"join":[49.64334,0.8],"start":[50.54334,0.6],"v730":[51.24334,0.31575],"v731":[51.65909,0.56747],"v732":[52.32656,0.48575],"v733":[52.91231,1.24775],"v740":[54.26006,0.49734],"v741":[54.85741,1.05688],"v742":[56.01428,1.04553],"v743":[57.15981,1.06928],"v750":[58.32909,0.81006],"v751":[59.23916,0.78681],"v752":[60.12597,1.05716],"v753":[61.28312,0.90194],"v760":[62.28506,0.19569],"v761":[62.58075,0.35741],"v762":[63.03816,0.33497],"v763":[63.47313,0.43],"v770":[64.00312,0.20366],"v771":[64.30678,0.31434],"v772":[64.72113,0.25912],"v773":[65.08025,0.81234],"v780":[65.99259,0.23847],"v781":[66.33106,0.35766],"v782":[66.78872,0.31391],"v783":[67.20262,1.26812]}

// A single MP3 holds short, separately mastered cues. Each pair is [offset, duration]
// in seconds. Cooldowns use real time even if the simulation runs at 3x.
const sound=(()=>{
 const el=id=>document.getElementById(id)
 const button=el('soundButton'),panel=el('soundPanel'),note=el('soundNote')
 const key='dark-defense-sound',prefs={effects:72,voices:82,muted:false}
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const id of ['effects','voices'])if(saved?.[id]>=0&&saved[id]<=100&&Number.isFinite(saved[id]))prefs[id]=saved[id]
  prefs.muted=saved?.muted===true
 }catch{}
 const Audio=window.AudioContext||window.webkitAudioContext
 const playing=new Set(),next=new Map(),variants=new Map()
 let ctx,master,effects,voices,duck,bank,loading,encoded,voiceEnd=0,preview=0
 function refresh(){
  const silent=prefs.muted||!(prefs.effects||prefs.voices)
  button.classList.toggle('silent',silent)
  button.title=silent?'소리 설정 · 음소거':'소리 설정'
  button.setAttribute('aria-label',button.title)
  el('mute').setAttribute('aria-pressed',prefs.muted)
  el('mute').textContent=prefs.muted?'음소거 해제':'전체 음소거'
  for(const id of ['effects','voices']){
   el(id).value=prefs[id]
   el(id+'Val').value=prefs[id]+'%'
  }
  if(ctx){
   const t=ctx.currentTime
   master.gain.setTargetAtTime(prefs.muted?0:.94,t,.012)
   effects.gain.setTargetAtTime(prefs.effects/100,t,.012)
   voices.gain.setTargetAtTime(prefs.voices/100,t,.012)
  }
 }
 function save(){
  refresh()
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
 }
 // Preload bytes without starting an audio session or delaying the artwork.
 function bytes(){
  if(!encoded)encoded=fetch(AUDIO_SRC).then(r=>{
   if(!r.ok)throw Error('Audio '+r.status)
   return r.arrayBuffer()
  }).catch(()=>{encoded=null;return null})
  return encoded
 }
 if(Audio&&!prefs.muted)bytes()
 function unlock(){
  if(!Audio){note.textContent='이 브라우저에서는 소리를 재생할 수 없습니다.';return}
  if(prefs.muted||document.hidden)return
  try{
   if(!ctx){
    ctx=new Audio({latencyHint:'interactive'})
    const compressor=ctx.createDynamicsCompressor()
    compressor.threshold.value=-13;compressor.knee.value=8;compressor.ratio.value=5
    compressor.attack.value=.004;compressor.release.value=.18
    master=ctx.createGain();effects=ctx.createGain();voices=ctx.createGain();duck=ctx.createGain()
    effects.connect(duck);duck.connect(compressor);voices.connect(compressor)
    compressor.connect(master);master.connect(ctx.destination)
    refresh()
    // iOS requires a start from the touch handler itself, before asynchronous decode.
    const pulse=ctx.createBufferSource()
    pulse.buffer=ctx.createBuffer(1,1,ctx.sampleRate);pulse.connect(master);pulse.start()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{note.textContent='소리 듣기를 다시 눌러 주세요.'})
   if(bank||loading)return
   loading=bytes().then(data=>{
    if(!data)throw Error('Audio unavailable')
    return ctx.decodeAudioData(data)
   }).then(buffer=>{
    bank=buffer;encoded=null;note.textContent=''
   }).catch(()=>{
    encoded=null;note.textContent='소리를 불러오지 못했습니다. 소리 듣기를 다시 눌러 주세요.'
   }).finally(()=>{loading=null})
  }catch{note.textContent='소리를 켜지 못했습니다. 브라우저에서 소리를 허용해 주세요.'}
 }
 function stop(){
  preview++
  if(!ctx)return
  const t=ctx.currentTime
  for(const {src,amp} of playing){
   amp.gain.cancelScheduledValues(t)
   amp.gain.setTargetAtTime(0,t,.005)
   src.stop(t+.025)
  }
  playing.clear();next.clear();voiceEnd=0
  duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(1,t)
 }
 function ready(){
  return bank&&!prefs.muted&&!document.hidden&&ctx.state==='running'
 }
 function play(name,x=480,vol=.6,pitch=1,delay=0){
  if(!ready())return
  const voice=name[0]==='v',t=ctx.currentTime+delay
  if(voice?!prefs.voices:!prefs.effects)return
  const [offset,duration]=CUES[name]
  const src=ctx.createBufferSource(),amp=ctx.createGain()
  src.buffer=bank;src.playbackRate.value=pitch
  const end=t+duration/pitch
  // Explicitly ramp at both edges to prevent clicks on rate changes or interruptions.
  const gain=amp.gain
  gain.setValueAtTime(0,t);gain.linearRampToValueAtTime(vol,t+.001)
  gain.setValueAtTime(vol,end-.015);gain.linearRampToValueAtTime(0,end)
  src.connect(amp)
  const bus=voice?voices:effects
  if(ctx.createStereoPanner&&Number.isFinite(x)&&x!==480){
   const pan=ctx.createStereoPanner()
   pan.pan.value=Math.min(1,Math.max(-1,(x-480)/480))*(voice?.21:.52)
   amp.connect(pan);pan.connect(bus)
  }else amp.connect(bus)
  if(voice){
   voiceEnd=end
   duck.gain.cancelScheduledValues(t)
   duck.gain.setTargetAtTime(.56,t,.02)
   duck.gain.setTargetAtTime(1,end,.09)
  }
  const track={src,amp}
  playing.add(track)
  src.onended=()=>{playing.delete(track);src.disconnect();amp.disconnect()}
  src.start(t,offset,duration)
 }
 // Keep simultaneous volleys punchy. Allow more room for voices, rewards and alerts.
 function limit(id,seconds){
  const t=ctx.currentTime
  if(t<next.get(id))return false
  next.set(id,t+seconds)
  return true
 }
 function cue(name,x,vol=.63,pitch=1){
  if(!ready()||!prefs.effects)return
  const wait={coins:.55,growl:1.9,shield:.16,rush:.6,alert:.44}[name]??.07
  if(limit(name,wait))play(name,x,vol,pitch)
 }
 function call(id,x,skill){
  if(!ready()||!prefs.voices||ctx.currentTime<voiceEnd+.16)return
  if(!skill&&(!limit('effort'+id,4.1)||!limit('effort',2.7)))return
  if(skill&&!limit('cast'+id,1.8))return
  next.set('effort',ctx.currentTime+2.9)
  let index=3
  if(!skill){
   index=((variants.get(id)??-1)+1)%3
   variants.set(id,index)
  }
  play('v'+id+index,x,skill?.96:.73)
 }
 function combat(key,x,lvl){
  if(!ready()||!prefs.effects||playing.size>=13)return
  const hit=key[0]==='h',rapid=key.slice(1)==='83'
  if(!limit(key,rapid?.058:.10))return
  const vol=(hit?.61:.52)/Math.sqrt(1+playing.size*.23)
  // Small performance variations independent of the simulation and its RNG.
  const rate=1-.023*(lvl-1)+.08*(Math.random()-.5)
  play(key,x,vol,rate)
 }
 function fire(id,x,level=1){
  if(id<79)call(id,x,false)
  combat('s'+id,x,level)
 }
 function hit(id,x,level=1){combat('h'+id,x,level)}
 function skill(id,x,target=x){
  call(id,x,true)
  cue('k'+id,target,.86)
 }
 function creature(id,x){
  if(id>60)cue('growl',x,.71,.55+(id%5)*.065)
  else cue('growl',x,.28,.95+(id%7)*.08)
 }
 function toggle(open){
  panel.hidden=!open;button.setAttribute('aria-expanded',open)
 }
 button.onclick=()=>toggle(panel.hidden)
 el('soundClose').onclick=()=>{toggle(false);button.focus()}
 window.addEventListener('pointerdown',e=>{if(!panel.hidden&&!el('soundBox').contains(e.target))toggle(false)})
 window.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'){
   toggle(false);button.focus();e.stopImmediatePropagation()
  }
 },true)
 for(const id of ['effects','voices']){
  el(id).oninput=()=>{
   prefs[id]=Number(el(id).value)
   if(prefs[id]>0)prefs.muted=false
   save();unlock()
  }
 }
 el('mute').onclick=()=>{
  prefs.muted=!prefs.muted
  if(prefs.muted)stop()
  else{
   if(!prefs.effects&&!prefs.voices){prefs.effects=72;prefs.voices=82}
   unlock()
  }
  save()
 }
 el('audition').onclick=async()=>{
  if(prefs.muted||!(prefs.effects||prefs.voices)){note.textContent='음소거를 해제하거나 음량을 높여 주세요.';return}
  stop();unlock()
  const request=preview
  if(loading){note.textContent='소리를 불러오고 있습니다…';await loading}
  if(request!==preview||!ctx||!bank)return
  if(ctx.state!=='running')await ctx.resume().catch(()=>{})
  if(!ready()||request!==preview)return
  note.textContent=''
  play('s79',280,.66);play('h79',610,.64,1,.18)
  play('v772',420,.83,1,prefs.effects?.52:0)
 }
 for(const event of ['pointerdown','touchend','keydown','click']){
  window.addEventListener(event,unlock,{capture:true,passive:true})
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stop()
  else if(ctx&&!prefs.muted&&ctx.state!=='running')unlock()
 })
 window.addEventListener('pagehide',stop)
 refresh()
 return {stop,cue,fire,hit,skill,creature}
})()
