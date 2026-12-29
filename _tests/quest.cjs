// Serve the static root locally and set CHECK_ORIGIN. No production requests.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const server=process.env.CHECK_ORIGIN||'http://127.0.0.1:4426'
const cases=[['zh/',1440,900],['',1280,720],['ja/',320,568],['zh/',390,844],['',844,390]]
async function check(browser,[lang,width,height]){
 const touch=width<900
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:width===320?'reduce':'no-preference'})
 const errors=[]
 const tap=s=>touch?p.locator(s).first().tap():p.locator(s).first().click()
 const key=k=>tap('[data-key="'+k+'"]')
 const track=i=>'[data-track="'+i+'"]'
 const mode=m=>p.waitForSelector('.pocket[data-mode="'+m+'"]',{state:'attached'})
 const idle=()=>p.waitForSelector('#player:not([aria-busy])',{state:'attached'})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.url().startsWith(server)&&r.status()>=400)errors.push(r.url())})
 p.setDefaultTimeout(4500)
 try{
  await p.goto(server+'/'+lang)
  await mode('title')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await tap('.sound')
  assert.equal(await p.locator('.sound').getAttribute('aria-pressed'),'true')
  if(!touch){
   await p.dragAndDrop(track(0),'.indicator')
  }else await tap(track(0))
  await mode('card')
  assert.equal(await p.locator('.cart-boot h2').innerText(),'X-Agent')
  for(let i=0;i<3;i++){
   if(i){await tap(track(i));await idle()}
   const name=['X-Agent','Tavi','Xpense'][i]
   assert.equal(await p.locator('.cart-boot h2').innerText(),name)
   assert.equal(await p.locator('.q-air').count(),0)
   await key('a')
   await p.waitForSelector('.listen[open]')
   assert((await p.locator('#demo-heading').textContent()).startsWith(name))
   await p.goBack()
   await p.locator('.listen').waitFor({state:'hidden'})
   assert.equal(await p.locator('.q-slot').getAttribute('data-name'),name)
   if(i===2){
    await p.goForward()
    await p.waitForSelector('.listen[open]')
    await tap('.listen .close')
    await p.waitForFunction(()=>!history.state?.listening)
   }
  }
  await key('b');await mode('title')
  await key('select');await mode('menu')
  await key('b');await mode('title')
  await key('start');await mode('run')
  if(!touch){
   await p.keyboard.down('ArrowRight')
   await p.waitForTimeout(1020)
   await p.keyboard.press('Space')
   await p.waitForSelector('.pocket[data-mode="station"]',{timeout:5500})
   await p.keyboard.up('ArrowRight')
   assert.equal(await p.locator('.game-box b').textContent(),'X-Agent')
   await key('a')
  }
  await key('start');await mode('paused')
  await tap('[data-act=a]');await mode('run')
  await key('select');await mode('menu')
  await tap('[data-item="4"]')
  await p.waitForSelector('.return-home')
  await tap('.return-home')
  await mode('paused')
  await tap('.cinema-link')
  await p.waitForSelector('.projector')
  await p.goBack()
  await p.waitForSelector('.pocket')
  assert.deepEqual(errors,[])
  console.log('PASS',lang||'en',width,'swaps, A/B, history, game, pause, menus')
 }catch(e){
  console.error('FAIL',lang,width,p.url(),errors,e.message.slice(0,300))
  process.exitCode=1
 }finally{await p.close()}
}
;(async()=>{
 const {step,newRun}=await import('../world/game/run.js')
 const s=newRun();s.mode='run'
 const hops=[220,440,718,962,1120,1234]
 for(let frame=0;frame<2200;frame++){
  if(s.x>=hops[0]){hops.shift();s.jump=.15}
  step(s,1/120,1,()=>{})
  if(s.mode==='station')s.mode='run'
  if(s.mode==='won')break
 }
 assert.equal(s.mode,'won')
 assert.equal(s.cleared,3);assert.equal(s.lives,3);assert(s.coins.size>=8)
 console.log('PASS three stages, eight coins, three hearts')
 const browser=await (process.env.WK?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
  await Promise.all(cases.slice(0,2).map(dim=>check(browser,dim)))
  await Promise.all(cases.slice(2).map(dim=>check(browser,dim)))
 }finally{await browser.close()}
})()
