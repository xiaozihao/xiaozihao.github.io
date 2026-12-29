// Set CHECK_ORIGIN to test a deployed build. Defaults to the local preview.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const server=process.env.CHECK_ORIGIN||'http://127.0.0.1:4426'
const cases=[['zh/',1440,900],['',1280,720],['ja/',320,568],['zh/',390,844],['',844,390],['ja/',1120,790],['',390,844]]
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
 p.setDefaultTimeout(15000)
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
   const slug=['x-agent','tavi','xpense'][i]
   assert((await p.locator('.cart-boot p').textContent()).length>20)
   assert.equal(await p.locator('.cart-boot a').getAttribute('href'),'/'+lang+'work/'+slug+'/')
   assert.equal(await p.locator('dialog[open]').count(),0)
   assert(await p.locator('.cart-boot').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1))
   if(i===0)await key('a')
   else await tap('.cart-boot [data-act=a]')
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
  await tap('.insert');await mode('card')
  assert.equal(await p.locator('.cart-boot h2').innerText(),'Xpense')
  await tap('.cart-boot a')
  await p.waitForURL(server+'/'+lang+'work/xpense/')
  await p.waitForSelector('.study')
  await p.goBack()
  await mode('card')
  assert.equal(await p.locator('.cart-boot h2').innerText(),'Xpense')
  await key('r');await idle()
  assert.equal(await p.locator('.cart-boot h2').innerText(),'X-Agent')
  await key('select');await mode('menu')
  await tap('[data-item="4"]')
  await p.waitForSelector('.return-home')
  await tap('.return-home')
  await mode('card')
  await tap('.cinema-link')
  await p.waitForSelector('.projector')
  await p.waitForSelector('.gallery-play')
  await p.goBack()
  await p.waitForSelector('.pocket')
  assert.deepEqual(errors,[])
  console.log('PASS',lang||'en',width,'project summaries, demos, case return, swaps, menus')
 }catch(e){
  console.error('FAIL',lang,width,p.url(),errors,e.message.slice(0,300))
  process.exitCode=1
 }finally{await p.close()}
}
;(async()=>{
 const browser=await (process.env.WK?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
  await Promise.all(cases.slice(0,2).map(dim=>check(browser,dim)))
  await Promise.all(cases.slice(2).map(dim=>check(browser,dim)))
 }finally{await browser.close()}
})()
