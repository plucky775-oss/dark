// Run in a fresh browser context against a local build or GitHub Pages.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function test() {
 const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH})
 const errors = []
 try {
  const p = await browser.newPage({locale:'ko-KR',isMobile:true,hasTouch:true,viewport:{width:390,height:800}})
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.addInitScript(()=>{
    const start = AudioBufferSourceNode.prototype.start
    window.hasSignal = false
    AudioBufferSourceNode.prototype.start = function(...args) {
      if(!this.loop && this.buffer.duration>10)window.hasSignal=this.buffer.getChannelData(0).some(x=>Math.abs(x)>.02)
      return start.apply(this,args)
    }
  })
  const tap = id=>p.locator('#'+id).tap({timeout:9000})
  const playing = id=>p.waitForFunction(id=>sound.narration.id===id&&sound.narration.status==='playing'&&sound.narration.current>.08&&window.hasSignal,id,{timeout:16000})
  const shot = async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg'})}
  const site = process.argv[2] || 'http://localhost:8000/'
  await p.goto(site,{timeout:95000,waitUntil:'domcontentloaded'})
  await p.waitForSelector('#story[open]',{timeout:95000})
  assert.equal(await p.locator('meta[name=version]').getAttribute('content'),'1.43.0')
  assert.equal(await p.textContent('#storyTitle'),'빛의 서약')
  await tap('listenStory');await playing('00-1')
  assert.equal(await p.textContent('#storyTitle'),'새벽을 세는 아이들')
  await shot('prologue')
  await tap('listenStory')
  const paused=await p.evaluate(()=>sound.narration.current)
  await p.waitForTimeout(250)
  assert.equal(await p.evaluate(()=>sound.narration.current),paused)
  await tap('listenStory');await playing('00-1')
  await p.waitForFunction(()=>$('storyLines').lastChild.classList.contains('spoken'),null,{timeout:17000})
  await playing('00-2')
  await tap('writtenStory')
  assert.equal(await p.textContent('#storyTitle'),'타락한 수호자')
  assert(!await p.evaluate(()=>sound.narration.id))
  await tap('listenStory');await tap('nextStory');await tap('nextStory');await playing('00-4')
  await tap('nextStory');await playing('guide')
  await p.waitForTimeout(200)
  assert(!await p.isVisible('#guide'))
  await shot('field')
  await tap('listenGuide')
  assert.equal(await p.evaluate(()=>sound.narration.status),'paused')
  await tap('listenGuide');await playing('guide')
  await tap('pMenu');assert(!await p.evaluate(()=>sound.narration.id))
  await tap('menuGuide');await playing('guide')
  await tap('soundButton');await tap('mute');assert(!await p.evaluate(()=>sound.narration.id))
  await tap('mute');await tap('soundClose')
  await tap('guideKey');await tap('guideAudio');await playing('guide')
  await tap('pMenu');await tap('chapterStory');await tap('listenStory');await playing('01-1')
  assert(await p.evaluate(()=>$('storyBook').options[2].disabled&&$('storySteps').querySelectorAll('.locked').length===2))
  await tap('skipStory')
  assert(!await p.evaluate(()=>sound.narration.id))
  console.log('Prologue, automatic advance, tutorial, playback controls, spoiler lock OK')
  await p.evaluate(()=>{clears=Object.fromEntries(waves.map(w=>[w.wave,3]));chronicle.archive(12)})
  assert.equal(await p.locator('#volumes button').count(),43)
  await p.locator('#volumes [data-region="12"] button').last().tap()
  await tap('listenStory');await playing('12-5')
  assert.equal(await p.textContent('#storyTitle'),'한 번 더')
  assert.equal(await p.locator('#storySteps i').count(),5)
  await tap('prevStory');await playing('12-4')
  assert.equal(await p.textContent('#storyTitle'),'열세 번째 종소리')
  await tap('writtenStory')
  assert.equal(await p.textContent('#storyTitle'),'열세 번째 종소리')
  assert.equal(await p.locator('#storySteps i').count(),6)
  await tap('nextStory')
  assert.equal(await p.textContent('#storyTitle'),'새로운 빛의 서약')
  await tap('skipStory');await tap('archiveClose')
  assert.equal(await p.evaluate(async()=>{
   const ctx=new AudioContext()
   try {
    const tracks=Object.values(NARRATION)
    for(let i=0;i<tracks.length;i+=4)await Promise.all(tracks.slice(i,i+4).map(async ({src,starts})=>{
     const r=await fetch(src)
     if(!r.ok)throw Error(src)
     const b=await ctx.decodeAudioData(await r.arrayBuffer())
     if(b.duration<starts.at(-1)||!b.getChannelData(0).some(v=>Math.abs(v)>.02))throw Error(src)
    }))
    return tracks.length
   }finally{await ctx.close()}
  }),43)
  assert.deepEqual(errors,[])
  console.log('Both endings and all 43 audio files OK')
 } finally {await browser.close()}
}
test().catch(e=>{console.error(e); process.exitCode=1})
