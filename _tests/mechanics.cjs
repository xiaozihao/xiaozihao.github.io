// Run against the local preview with Chrome and Playwright.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
await Promise.all([[1440,900,'zh/'],[390,844,'zh/'],[320,568,'ja/'],[1280,720,'']].map(async ([width,height,locale])=>{
const mobile=width<600
const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:width===320?'reduce':'no-preference'})
p.setDefaultTimeout(4500)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
const l=s=>p.locator(s),w=ms=>p.waitForTimeout(ms)
const click=s=>l(s).first().click()
await p.addInitScript(()=>{
 Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'})
 window.events=[]
 const fn=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  events.push(this.buffer.duration)
  return fn.apply(this,args)
 }
})
const checkWidth=async name=>{
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+name)
}
try{
await p.goto((process.env.CHECK_ORIGIN||'http://127.0.0.1:4417')+'/'+locale)
await l('.play').waitFor()
await p.evaluate(()=>document.fonts.ready)
await checkWidth('home')
assert.equal(await p.evaluate(()=>events.length),0)
await click('.sound')
await click('[data-step="1"]')
await click('[data-step="1"]')
await click('.play')
await l('dialog[open]').waitFor()
assert((await l('#demo-heading').innerText()).startsWith('Xpense'))
await click('.close')
await w(300)
const audio=await p.evaluate(()=>events)
console.log('audio',width,audio.length)
assert(audio.length>=6)
await click('.sound')
await click('[data-track="0"]')
await l('#player:not([aria-busy])').waitFor()
assert.equal(await p.evaluate(()=>events.length),audio.length)
await click('.play')
if(width!==320){
 await p.keyboard.press('Escape')
 await w(540)
 assert.equal(await l('dialog[open]').count(),0)
 await click('.play')
}
await l('dialog[open]').waitFor()
await click('.close')
await w(230)
await click('.cinema-link')
await l('.film-start').waitFor()
await w(350)
await checkWidth('project')
await click('.film-start')
await l('.film-drive.rolling').waitFor()
await p.keyboard.press('ArrowRight')
await w(400)
assert(p.url().endsWith('#media/tavi'))
await checkWidth('tavi')
await p.goBack()
await l('.play').waitFor()
for(const key of ['contact','about','lab','hire']){
 await p.evaluate(h=>{location.hash=h},key)
 await l('.extra').waitFor()
 await w(300)
 await checkWidth(key)
 await click('.return-home')
 await l('.play').waitFor()
}
await click('.ask')
await l('.wc-prompt').first().click()
await w(570)
await click('.close')
await w(300)
assert.deepEqual(errors,[])
console.log('passes',width)
}catch(e){console.log('FAIL',width,p.url(),errors,e.message.slice(0,210));process.exitCode=1}
finally{await p.close()}
}))
}finally{await b.close()}
})()
