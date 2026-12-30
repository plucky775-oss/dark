const SCORE_SRC={"awaken": "./assets/music/awaken.mp3?v=17dc689c8495", "bed0": "./assets/music/bed0.mp3?v=4e1278a4405e", "bed1": "./assets/music/bed1.mp3?v=0b519e0e490d", "bed2": "./assets/music/bed2.mp3?v=41c96522456c", "bed3": "./assets/music/bed3.mp3?v=2a008038d00e", "bed4": "./assets/music/bed4.mp3?v=239530a655d0", "bg0": "./assets/music/bg0.mp3?v=717bf06bcb66", "bg1": "./assets/music/bg1.mp3?v=7fc63da58007", "bg10": "./assets/music/bg10.mp3?v=1b3164de56a9", "bg11": "./assets/music/bg11.mp3?v=908f40af5c2c", "bg12": "./assets/music/bg12.mp3?v=0894a9563ae8", "bg2": "./assets/music/bg2.mp3?v=b2d93831982e", "bg3": "./assets/music/bg3.mp3?v=e160965c20fe", "bg4": "./assets/music/bg4.mp3?v=701bd0846932", "bg5": "./assets/music/bg5.mp3?v=495058ba4727", "bg6": "./assets/music/bg6.mp3?v=90b43c8403a0", "bg7": "./assets/music/bg7.mp3?v=8519ce1d1399", "bg8": "./assets/music/bg8.mp3?v=a6ababf231f0", "bg9": "./assets/music/bg9.mp3?v=7778f2fe7e25", "broken": "./assets/music/broken.mp3?v=93785676aa67", "clear": "./assets/music/clear.mp3?v=4676a82bcde9", "defeat": "./assets/music/defeat.mp3?v=0e9e02f89a5c", "unlock": "./assets/music/unlock.mp3?v=9e7bd3c589b8", "invocation": "./assets/invocation.mp3?v=99feb1f1b1b9", "detonation": "./assets/detonation.mp3?v=4821a066ef40", "announcer": "./assets/announcer.mp3?v=2c3bf6e43199"}
const AUDIO_SRC='./assets/combat.mp3?v=6b2183242659',CUES={"s79":[0.1,0.21],"h79":[0.41,0.19],"s80":[0.7,0.8],"h80":[1.6,0.78],"s81":[2.48,0.42],"h81":[3.0,0.17],"s82":[3.27,0.58],"h82":[3.95,0.38],"s83":[4.43,0.1],"h83":[4.63,0.115],"s84":[4.845,0.4],"h84":[5.345,0.38],"s85":[5.825,0.58],"h85":[6.505,0.54],"s86":[7.145,0.58],"h86":[7.825,0.22],"s87":[8.145,0.7],"h87":[8.945,0.38],"s88":[9.425,0.67],"h88":[10.195,0.38],"s89":[10.675,0.78],"h89":[11.555,0.52],"s90":[12.175,0.58],"h90":[12.855,0.55],"s91":[13.505,0.73],"h91":[14.335,0.54],"s92":[14.975,0.58],"h92":[15.655,0.74],"s93":[16.495,0.57453],"h93":[17.16953,0.34884],"s94":[17.61838,0.58],"h94":[18.29838,0.38],"s95":[18.77838,0.72],"h95":[19.59838,0.56],"s96":[20.25838,0.88],"h96":[21.23838,0.52],"s97":[21.85837,0.88],"h97":[22.83837,0.85],"s98":[23.78837,0.74],"h98":[24.62837,0.95],"s73":[25.67837,0.33],"h73":[26.10837,0.38],"k73":[26.58837,1.19],"s74":[27.87837,0.33],"h74":[28.30838,0.38],"k74":[28.78837,1.19],"s75":[30.07838,0.33],"h75":[30.50838,0.38],"k75":[30.98838,1.19],"s76":[32.27837,0.33],"h76":[32.70837,0.34309],"k76":[33.15147,1.19],"s77":[34.44147,0.33],"h77":[34.87147,0.34394],"k77":[35.31541,1.19],"s78":[36.60541,0.33],"h78":[37.03541,0.38],"k78":[37.51541,1.19],"up":[38.80541,1.21],"coins":[40.11541,0.37],"loss":[40.58541,1.75],"growl":[42.43541,0.53],"roar":[43.06541,1.9],"shield":[45.06541,0.37],"alert":[45.53541,0.85],"rush":[46.48541,0.64],"build":[47.22541,0.44],"win":[47.76541,1.77794],"join":[49.64334,0.8],"start":[50.54334,0.6],"v730":[51.24334,0.47053],"v731":[51.81887,0.6],"v732":[52.52387,0.69194],"v733":[53.32081,1.37728],"v740":[54.80309,0.40153],"v741":[55.30962,0.39072],"v742":[55.80534,0.77316],"v743":[56.6835,1.48781],"v750":[58.27631,0.65634],"v751":[59.03766,0.53175],"v752":[59.67441,0.82812],"v753":[60.60753,1.37556],"v760":[62.08809,0.34606],"v761":[62.53916,0.59119],"v762":[63.23534,0.59944],"v763":[63.93978,1.29247],"v770":[65.33725,0.41375],"v771":[65.856,0.53244],"v772":[66.49344,0.65794],"v773":[67.25638,1.39397],"v780":[68.75534,0.31372],"v781":[69.17406,0.45059],"v782":[69.72966,0.78447],"v783":[70.61912,1.40116],"v990":[72.12528,0.44422],"v991":[72.6745,0.4775],"v992":[73.257,0.75797],"v993":[74.11997,1.30822]}

const ANNOUNCEMENTS={
  "clear": [
    0.15,
    1.43
  ],
  "defeat": [
    1.81,
    1.5
  ],
  "tower": [
    3.54,
    2.78
  ],
  "hero": [
    6.55,
    2.63
  ],
  "81-91": [
    9.41,
    3.8
  ],
  "82-74": [
    13.44,
    3.78
  ],
  "84-92": [
    17.45,
    4.52
  ],
  "83-76": [
    22.2,
    3.81
  ],
  "85-93": [
    26.24,
    3.57
  ],
  "86-73": [
    30.04,
    3.84
  ],
  "87-94": [
    34.11,
    3.68
  ],
  "88-77": [
    38.02,
    4.014
  ],
  "95": [
    42.264,
    2.19
  ],
  "96-78": [
    44.684,
    4.09
  ],
  "97": [
    49.004,
    2.48
  ],
  "98-99": [
    51.714,
    4.29
  ]
}

// Combat sounds and spoken announcements each have an MP3 bank. Each pair is [offset, duration]
// in seconds. Cooldowns use real time even if the simulation runs at 3x.
const sound=(()=>{
 const el=id=>document.getElementById(id)
 const button=el('soundButton'),panel=el('soundPanel'),note=el('soundNote')
 const key='dark-defense-sound',prefs={effects:72,voices:82,music:46,announcer:90,muted:false}
 const channels=['effects','voices','music','announcer']
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  for(const id of channels)if(saved?.[id]>=0&&saved[id]<=100&&Number.isFinite(saved[id]))prefs[id]=saved[id]
  // Preserve older saves that explicitly turned off all voice lines.
  if(saved?.announcer==null&&saved?.voices===0)prefs.announcer=0
  prefs.muted=saved?.muted===true
 }catch{}
 const Audio=window.AudioContext||window.webkitAudioContext
 const playing=new Set(),next=new Map(),variants=new Map()
 let ctx,master,effects,voices,announcer,duck,bed,bank,loading,encoded,voiceEnd=0,preview=0,priority=0,invocationSerial=0
 function refresh(){
  const silent=prefs.muted||!channels.some(id=>prefs[id])
  button.classList.toggle('silent',silent)
  button.title='화면 및 소리 설정'+(silent?' · 음소거':'')
  button.setAttribute('aria-label',button.title)
  el('mute').setAttribute('aria-pressed',prefs.muted)
  el('mute').textContent=prefs.muted?'음소거 해제':'전체 음소거'
  for(const id of channels){
   el(id).value=prefs[id]
   el(id+'Val').value=prefs[id]+'%'
  }
  if(ctx){
   const t=ctx.currentTime
   master.gain.setTargetAtTime(prefs.muted?0:.94,t,.012)
   effects.gain.setTargetAtTime(prefs.effects/100,t,.012)
   scoreBus.gain.setTargetAtTime(prefs.music/100,t,.015)
   voices.gain.setTargetAtTime(prefs.voices/100,t,.012)
   announcer.gain.setTargetAtTime(prefs.announcer/100,t,.012)
  }
 }
 function save(){
  refresh()
  readingChanged()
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
    scoreBus=ctx.createGain();scoreBus.connect(duck)
    bed=ctx.createGain()
    effects.connect(duck);duck.connect(bed);voices.connect(bed);bed.connect(compressor)
    announcer=ctx.createGain();announcer.connect(compressor)
    compressor.connect(master);master.connect(ctx.destination)
    refresh()
    for(const name of endings)loadTrack(name).catch(()=>{})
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
 // One voice at a time. A paused clip retains only its own buffer. Both fetch
 // and asynchronous decode may finish after a skip, even on the offline build.
 let reading=null
 function readingChanged(){document.dispatchEvent(new Event('readingchange'))}
 function cancelReading(){
  const r=reading
  if(!r)return
  reading=null
  r.request.abort()
  if(r.src){
   r.src.onended=null;r.src.stop();r.src.disconnect()
  }
  if(ctx)bed.gain.setTargetAtTime(1,ctx.currentTime,.07)
  readingChanged()
 }
 function playReading(r){
  if(reading!==r)return
  const src=ctx.createBufferSource()
  src.buffer=r.buffer;src.connect(announcer)
  src.onended=()=>{
   if(reading!==r||r.src!==src)return
   src.disconnect();r.src=null;r.status='ended'
   bed.gain.setTargetAtTime(1,ctx.currentTime,.07)
   readingChanged()
   if(!document.hidden)r.done?.()
  }
  invocationSerial++
  releaseHeroVoices(ctx.currentTime)
  bed.gain.setTargetAtTime(.24,ctx.currentTime,.035)
  r.src=src;r.status='playing';r.started=ctx.currentTime-r.offset
  src.start(0,r.offset)
  readingChanged()
 }
 async function read(id,done){
  if(document.hidden||prefs.muted||!prefs.announcer)return
  unlock()
  if(reading?.id===id){
   const r=reading
   if(r.status==='playing'){
    r.offset=ctx.currentTime-r.started
    r.src.onended=null;r.src.stop();r.src.disconnect();r.src=null
    r.status='paused';bed.gain.setTargetAtTime(1,ctx.currentTime,.07)
    readingChanged()
    return
   }
   if(r.status==='paused')return playReading(r)
   if(r.status==='loading')return cancelReading()
  }
  cancelReading()
  const r=reading={id,done,status:'loading',offset:0,request:new AbortController()}
  readingChanged()
  try{
   if(!ctx)throw Error('No audio context')
   const res=await fetch(NARRATION[id].src,{signal:r.request.signal})
   if(!res.ok)throw Error('Narration '+res.status)
   const data=await res.arrayBuffer()
   if(reading!==r)return
   r.buffer=await ctx.decodeAudioData(data)
   if(reading!==r)return
   if(ctx.state!=='running')await ctx.resume()
   playReading(r)
  }catch{
   if(reading!==r)return
   r.status='error';readingChanged()
  }
 }
 const narration={
  get muted(){return prefs.muted||!prefs.announcer},
  get id(){return reading?.id},
  get status(){return reading?.status},
  get current(){return reading?.src?ctx.currentTime-reading.started:reading?.offset||0},
  get duration(){return reading?.buffer?.duration||0},
  get playing(){return reading?.status==='loading'||reading?.status==='playing'},
  listen(id,done){
   if(this.muted){
    prefs.muted=false
    if(!prefs.announcer)prefs.announcer=90
    save()
   }
   read(id,done)
  },
  stop:cancelReading
 }
 // Each battlefield combines a regional orchestral theme with a local soundscape.
 // Only two source buffers and the special boss theme are needed at any time.
 const beds=['00130','44333','11111','13131','23222','42444','01313','44434','30003','00303','33133','33433']
 const scoreCache=new Map()
 const endings=['clear','unlock','awaken','broken','defeat','announcer','invocation','detonation']
 let scoreBus,scoreState='',layers=[],ticket=0
 function loadTrack(key){
  if(!scoreCache.has(key)){
   let job=fetch(SCORE_SRC[key]).then(r=>{
    if(!r.ok)throw Error('Track '+key)
    return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data)).catch(e=>{scoreCache.delete(key);throw e})
   scoreCache.set(key,job)
  }
  return scoreCache.get(key)
 }
 function silence(seconds=.27){
  ticket++;scoreState=''
  for(const {src,amp} of layers){
   const t=ctx.currentTime
   amp.gain.cancelScheduledValues(t);amp.gain.setTargetAtTime(0,t,seconds/5)
   src.stop(t+seconds)
  }
  layers=[]
 }
 function score(wave,boss){
  if(!ctx||!prefs.music||prefs.muted||document.hidden||!wave){
   if(scoreState)silence(.08)
   return
  }
  const key=boss?'boss':String(wave)
  if(scoreState===key)return
  const region=Math.floor((wave-1)/5),level=(wave-1)%5
  const names=boss?['bg12']:['bg'+region,'bed'+beds[region][level]]
  const stamp=++ticket
  scoreState=key
  if(!boss)for(const old of scoreCache.keys())if(!names.includes(old)&&old!=='bg12'&&!endings.includes(old))scoreCache.delete(old)
  if(wave%5===0&&!boss)loadTrack('bg12').catch(()=>{})
  Promise.allSettled(names.map(loadTrack)).then(tracks=>{
   if(stamp!==ticket||document.hidden||prefs.muted||!prefs.music)return
   if(tracks[0].status==='rejected'){
    note.textContent='배경음악 연결을 확인해 주세요.'
    return
   }
   silence(.75);scoreState=key
   const t=ctx.currentTime+.03
   tracks.forEach((track,i)=>{
    if(track.status!=='fulfilled')return
    const src=ctx.createBufferSource(),amp=ctx.createGain()
    src.buffer=track.value;src.loop=true
    // Change the entrance, orchestration brightness and pulse with each map.
    src.playbackRate.value=boss?1:i?.86+.07*level:[.96,1,1.03,.98,1.06][level]
    const filter=ctx.createBiquadFilter()
    filter.type='lowpass';filter.frequency.value=boss?14000:i?6700:[8400,11500,9700,7200,13800][level]
    src.connect(filter);filter.connect(amp);amp.connect(scoreBus)
    amp.gain.value=0; amp.gain.setTargetAtTime(i?.095:boss?.86:.68,t,.2)
    src.onended=()=>{src.disconnect();filter.disconnect();amp.disconnect()}
    src.start(t,boss?0:(level*.175+(i?.06:0))*src.buffer.duration)
    layers.push({src,amp})
   })
  })
 }

 // A reward clip names exactly the units that have just joined, even out of stage order.
 function announce(keys,delay){
  if(!ctx||!prefs.announcer||prefs.muted||document.hidden)return
  const request=preview,start=ctx.currentTime+delay
  loadTrack('announcer').then(buffer=>{
   if(request!==preview||!prefs.announcer||prefs.muted||document.hidden)return
   let at=Math.max(start,ctx.currentTime+.035)
   if(priority===4&&voiceEnd>ctx.currentTime)at=Math.max(at,voiceEnd+.14)
   else if(at<voiceEnd)return
   for(const key of keys){
    const [offset,duration]=ANNOUNCEMENTS[key]
    const src=ctx.createBufferSource(),amp=ctx.createGain(),track={src,amp}
    src.buffer=buffer
    src.connect(amp);amp.connect(announcer)
    amp.gain.setValueAtTime(0,at)
    amp.gain.linearRampToValueAtTime(1,at+.008)
    amp.gain.setValueAtTime(1,at+duration-.02)
    amp.gain.linearRampToValueAtTime(0,at+duration)
    playing.add(track)
    src.onended=()=>{playing.delete(track);src.disconnect();amp.disconnect()}
    src.start(at,offset,duration)
    voiceEnd=at+duration;priority=4
    // Keep the orchestral tail audible without masking names and final syllables.
    duck.gain.cancelScheduledValues(at-.02)
    duck.gain.setTargetAtTime(.46,at-.02,.025)
    duck.gain.setTargetAtTime(1,voiceEnd,.12)
    at=voiceEnd+.22
   }
  }).catch(()=>{
   if(request===preview)note.textContent='안내 음성을 불러오지 못했습니다. 안내 듣기를 다시 눌러 주세요.'
  })
 }
 // Endings have their own mix. Leaving the result dialog cancels pending starts.
 function rewardLines(ids){
  const key=ids.join('-')
  if(ANNOUNCEMENTS[key])return [key]
  const lines=[]
  if(ids.some(isHero))lines.push('hero')
  if(ids.some(isTower))lines.push('tower')
  return lines
 }
 function outcome(won,reward,finisher=false){
  stop()
  if(!ctx||prefs.muted||document.hidden)return
  const request=preview,when=ctx.currentTime+.035
  function once(key,bus,gain,delay){
   loadTrack(key).then(buffer=>{
    if(request!==preview||prefs.muted||document.hidden)return
    const src=ctx.createBufferSource(),amp=ctx.createGain(),track={src,amp}
    src.buffer=buffer;amp.gain.value=gain
    src.connect(amp);amp.connect(bus)
    playing.add(track)
    src.onended=()=>{playing.delete(track);src.disconnect();amp.disconnect()}
    src.start(Math.max(when+delay,ctx.currentTime))
   }).catch(()=>{if(request===preview)cue(won?'win':'loss')})
  }
  if(won){
   const lines=['clear',...rewardLines(reward)]
   if(finisher)lastStrike()
   announce(lines,finisher?2.40:.31)
   once('clear',scoreBus,1,0)
   cue('win',480,.42)
   if(reward.some(isTower))once('unlock',effects,.87,.86)
   if(reward.some(isHero))once('awaken',effects,.78,2.08)
  }else{
   announce(['defeat'],.64)
   once('broken',effects,.94,0)
   once('defeat',scoreBus,1,.34)
  }
 }
 function stop(){
  cancelReading()
  silence(.065)
  preview++;invocationSerial++;priority=0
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
  // A missing sample must never interrupt a simulation tick or animation frame.
  const sample=CUES[name]
  if(!Array.isArray(sample))return
  const [offset,duration]=sample
  if(!Number.isFinite(offset)||offset<0||!Number.isFinite(duration)||duration<=0)return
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
   priority=name.endsWith('3')?2:1
   voiceEnd=end
   duck.gain.cancelScheduledValues(t)
   duck.gain.setTargetAtTime(.56,t,.02)
   duck.gain.setTargetAtTime(1,end,.09)
  }
  const track={src,amp,voice}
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
 // One voice at a time. A skill can take over from an attack effort.
 // Casts on the same simulation step use adjacent slots in the audio clock.
 function releaseHeroVoices(now){
  for(const item of playing)if(item.voice){
   item.amp.gain.cancelScheduledValues(now)
   item.amp.gain.setTargetAtTime(0,now,.005)
   item.src.stop(now+.024)
  }
  duck.gain.cancelScheduledValues(now)
  duck.gain.setTargetAtTime(1,now,.06)
  voiceEnd=now
 }
 function call(id,x,skill){
  if(!ready()||!prefs.voices||narration.playing)return
  const now=ctx.currentTime
  if(skill){
   if(!limit('cast'+id,1.8))return
   let delay=0
   if(now<voiceEnd){
    if(priority>2)return
    if(priority===1){releaseHeroVoices(now);delay=.025}
    else delay=voiceEnd-now+.045
   }
   next.set('effort',now+delay+2.9)
   play('v'+id+'3',x,id===75?.84:.98,1,delay)
   return
  }
  if(now<voiceEnd+.16||!limit('effort'+id,4.1)||!limit('effort',2.9))return
  const index=((variants.get(id)??-1)+1)%3
  variants.set(id,index)
  play('v'+id+index,x,.72)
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
 // A short low transient sits underneath the existing contact samples.
 // One accent per volley, routed through the effects mute, level and stop bus.
 function accent(x,shatter,critical){
  if(!ready()||!prefs.effects||playing.size>=12||!limit('accent',.135))return
  if(shatter){play('shield',x,.45,1.3);return}
  const t=ctx.currentTime,src=ctx.createOscillator(),amp=ctx.createGain()
  src.frequency.setValueAtTime(critical?195:138,t)
  src.frequency.exponentialRampToValueAtTime(49,t+.083)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(critical?.27:.18,t+.004)
  amp.gain.exponentialRampToValueAtTime(.0001,t+.13)
  src.connect(amp);amp.connect(effects)
  const track={src,amp}
  playing.add(track)
  src.onended=()=>{playing.delete(track);src.disconnect();amp.disconnect()}
  src.start(t);src.stop(t+.14)
 }
 const shotId=id=>guardianOf(id)?.shot??(id===99?95:id)
 function fire(id,x,level=1){
  if(isHero(id)&&!guardianOf(id))call(id,x,false)
  combat('s'+shotId(id),x,level)
 }
 function hit(id,x,level=1){combat('h'+shotId(id),x,level)}
 // Audition all three efforts in the gallery without advancing the battle rotation.
 async function previewAttack(id,index){
  const stamp=preview
  if(loading)await loading
  if(stamp!==preview||!ready())return
  if(!guardianOf(id))play('v'+id+index,430,.82)
  combat('s'+shotId(id),430,1)
 }
 function skill(id,x,target=x){
  // The first gallery tap can coincide with decoding the combat bank.
  if(!bank&&loading){
   const stamp=preview
   loading.then(()=>{if(stamp===preview&&ready())skill(id,x,target)})
   return
  }
  if(guardianOf(id)){cue(guardianOf(id).cue,target,.79);return}
  call(id,x,true)
  if(id===99){cue('up',target,.7,1.25);cue('join',x,.5,.9);return}
  // Leave space for Ren's opening consonants and Igna's soft voice.
  cue('k'+id,target,prefs.voices?(id===76?.35:id===75?.45:.86):.86)
 }
 // Match the crash to the ultimate, through the existing effects channel.
 const impactLayers=[[4,.68],[3,.8],[1,.73],[2,1.08],[0,.91],[6,1.17],[6,.81],
  [2,.74],[0,.74],[3,1.22],[4,.95],[6,1.32],[5,.86]]
 function invocation(id,x){
  const [layer,pitch]=impactLayers[heroIndex(id)]
  blastLayer(layer,x,.55,pitch,.23)
  const g=guardianOf(id)
  if(g){creature(g.boss,x);cue(g.cue,x,.86,.83);return}
  cue(id===99?'up':'k'+id,x,.68)
  if(!ctx||prefs.muted||!prefs.voices||document.hidden||narration.playing)return
  if(priority===4&&ctx.currentTime<voiceEnd)return
  const stamp=++invocationSerial,now=ctx.currentTime
  releaseHeroVoices(now)
  voiceEnd=now+1.92;priority=3
  loadTrack('invocation').then(buffer=>{
   if(stamp!==invocationSerial||prefs.muted||!prefs.voices||document.hidden)return
   const at=ctx.currentTime+.02,src=ctx.createBufferSource(),amp=ctx.createGain()
   const track={src,amp,voice:true}
   src.buffer=buffer;src.connect(amp);amp.connect(voices)
   amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(.95,at+.01)
   amp.gain.setValueAtTime(.95,at+1.82);amp.gain.linearRampToValueAtTime(0,at+1.89)
   playing.add(track)
   src.onended=()=>{playing.delete(track);src.disconnect();amp.disconnect()}
   src.start(at,heroIndex(id)*2.5+.14,1.9)
   voiceEnd=at+1.9
   duck.gain.cancelScheduledValues(at)
   duck.gain.setTargetAtTime(.41,at,.02);duck.gain.setTargetAtTime(1,voiceEnd,.1)
  }).catch(()=>{
   if(stamp!==invocationSerial)return
   voiceEnd=priority=0
   note.textContent='궁극기 음성을 불러오지 못했습니다.'
  })
 }
 // The seven impact layers and one isolated call occupy separate 2.5s slots.
 function blastLayer(slot,x,vol,rate,delay,spoken=false){
  if(!ctx||prefs.muted||document.hidden||!(spoken?prefs.announcer&&!narration.playing:prefs.effects))return
  const stamp=preview,when=ctx.currentTime+delay
  loadTrack('detonation').then(buffer=>{
   if(preview!==stamp||prefs.muted||document.hidden)return
   const src=ctx.createBufferSource(),amp=ctx.createGain(),t=Math.max(when,ctx.currentTime+.003)
   const dur=[1.57,1.92,1.95,1.71,1.26,1.87,2,2.13][slot],end=t+dur/rate
   src.buffer=buffer;src.playbackRate.value=rate;src.connect(amp)
   let pan
   if(spoken)amp.connect(announcer)
   else if(ctx.createStereoPanner){
    pan=ctx.createStereoPanner();pan.pan.value=(x-480)/960
    amp.connect(pan);pan.connect(effects)
   }else amp.connect(effects)
   const track={src,amp}
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+.003)
   amp.gain.setValueAtTime(vol,end-.045);amp.gain.linearRampToValueAtTime(0,end)
   playing.add(track)
   src.onended=()=>{playing.delete(track);src.disconnect();amp.disconnect();pan?.disconnect()}
   src.start(t,slot*2.5+.064,dur)
  }).catch(()=>{if(stamp===preview)note.textContent='전투 효과음을 불러오지 못했습니다.'})
 }
 function hand(x,lossX){
  blastLayer(3,x,.39,1.20,0)
  blastLayer(4,x,.87,.81,.18)
  play('k76',x,.60,.78,.21)
  blastLayer(2,x,.40,.84,.31)
  if(lossX!==undefined)blastLayer(1,lossX,.55,1.16,.21)
 }
 function blast(b){
  if(b.charged)blastLayer(1,b.x,.48,.84,b.delay)
  const boost=1.04-.025*b.tier
  if(b.delay)play(b.recipe===6?'k78':'rush',b.x,.65,.86)
  for(const [i,m] of b.modes.entries()){
   const id=b.parts[i].id,when=i*.096+b.delay*.45
   play('s'+id,b.x,.48,m[4],when)
   play('h'+id,b.x,.58,boost,when+.13)
   blastLayer(m[3],b.x,b.parts.length===1?.86:.59,m[4]*boost,b.delay+i*.12)
   if(id===81||id===90)play(id===81?'k76':'k78',b.x,.72,boost,when+.025)
   if(id===83||id===85||id===84)play('h'+id,b.x,.35,.82,when+.31)
  }
  if(b.recipe>=0){
   const accent=[0,1,2,2,6,1,2,3,5,2,3,6,3,2,6][b.recipe]
   blastLayer(accent,b.x,.43,.79+b.recipe*.021,b.delay+.22)
  }
 }
 function lastStrike(){
  if(!ctx||prefs.muted||!prefs.announcer||document.hidden)return
  const now=ctx.currentTime
  const delay=priority===4&&voiceEnd>now?voiceEnd-now+.12:.22
  invocationSerial++
  if(delay===.22)releaseHeroVoices(now)
  priority=4;voiceEnd=now+delay+2.08
  duck.gain.setTargetAtTime(.53,now+.14,.045)
  duck.gain.setTargetAtTime(1,voiceEnd,.12)
  blastLayer(7,480,.66,1,delay,true)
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
 for(const id of channels){
  el(id).oninput=()=>{
   prefs[id]=Number(el(id).value)
   if(prefs[id]>0)prefs.muted=false
   if(!prefs.announcer)cancelReading()
   save();unlock()
  }
 }
 el('mute').onclick=()=>{
  prefs.muted=!prefs.muted
  if(prefs.muted)stop()
  else{
   if(!channels.some(id=>prefs[id]))Object.assign(prefs,{effects:72,voices:82,music:46,announcer:90})
   unlock()
  }
  save()
 }
 el('voiceTest').onclick=()=>{
  if(prefs.muted||!prefs.announcer){note.textContent='안내 음성의 음량을 높여 주세요.';return}
  if(!active||state!=='live')stop()
  note.textContent=''
  unlock()
  if(ctx)announce(['clear'],.08)
 }
 el('audition').onclick=async()=>{
  if(prefs.muted||!(prefs.effects||prefs.voices)){note.textContent='효과음이나 영웅 음성의 음량을 높여 주세요.';return}
  if(!active||state!=='live')stop()
  unlock()
  const request=preview
  if(loading){note.textContent='소리를 불러오고 있습니다…';await loading}
  if(request!==preview||!ctx||!bank)return
  if(ctx.state!=='running')await ctx.resume().catch(()=>{})
  if(!ready()||request!==preview)return
  note.textContent=''
  play('s79',280,.66);play('h79',610,.64,1,.18)
  if(ctx.currentTime>=voiceEnd)play('v772',420,.83,1,prefs.effects?.52:0)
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
 return {score,stop,outcome,hand,blast,lastStrike,cue,fire,hit,accent,skill,creature,invocation,previewAttack,narration,
  get guiding(){return reading?.id==='guide'&&reading.status!=='ended'}}
})()
