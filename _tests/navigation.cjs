// Serve the site at 4417 or set CHECK_ORIGIN. Chrome + Playwright, no test framework.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
for(const url of fs.readFileSync(path.join(root,'sitemap.txt'),'utf8').trim().split(/\s+/)){
 const html=fs.readFileSync(path.join(root,new URL(url).pathname,'index.html'),'utf8')
 const optIn=html.indexOf('@view-transition{navigation:auto}')
 assert(optIn>0&&optIn<html.indexOf('rel="stylesheet"'),url+' needs early transition opt-in')
}
const origin=process.env.CHECK_ORIGIN || 'http://127.0.0.1:4417'
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function check(browser,lang,width,height,reduce=false){
 const touch=width<760
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,
  reducedMotion:reduce?'reduce':'no-preference'})
 const errors=[]
 const loc=s=>p.locator(s).first()
 const click=s=>touch?loc(s).tap():loc(s).click()
 const wait=s=>loc(s).waitFor()
 const path=origin+'/'+lang
 const vt=width>=901&&!reduce
 p.setDefaultTimeout(12000)
 p.on('pageerror',error=>errors.push(error.message))
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))errors.push(r.url())})
 await p.addInitScript(()=>{
  Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'})
  window.reveal='pending'
  addEventListener('pagereveal',async event=>{
   if(!event.viewTransition){window.reveal='off';return}
   // Do not suppress ViewTransition.ready rejection. The test must catch aborted transitions.
   await event.viewTransition.ready
   await event.viewTransition.finished
   window.reveal='finished'
  })
 })
 // A new context per locale, no HTTP cache. Make a late external opt-in fail deterministically.
 await p.route('**/*',async route=>{
  const u=new URL(route.request().url())
  if(u.origin!==origin)return route.abort()
  if(vt&&/(player|paper)\.css$/.test(u.pathname))await delay(500)
  return route.continue()
 })
 async function transition(){
  await p.waitForFunction(()=>window.reveal&&window.reveal!=='pending',null,{timeout:5000})
  assert.equal(await p.evaluate(()=>window.reveal),vt?'finished':'off',p.url())
 }
 try{
  await p.goto(path)
  await wait('#player .pocket')
  await click('.liner > a[href$="/work/xpense/"]')
  await p.waitForURL(path+'work/xpense/')
  await wait('.study')
  await transition()
  await p.goBack()
  await wait('#player .pocket')
  await transition()
  assert(await p.evaluate(()=>scrollY>0),'Back lost scroll position')
  await p.goForward()
  await wait('.study')
  await transition()
  await p.goBack()
  await wait('#player .pocket')
  await transition()
  await click('nav a[href$="/cv/"]')
  await wait('.opening')
  await transition()
  await p.goBack()
  await wait('.pocket')
  await transition()
  assert.deepEqual(errors,[])
  console.log('PASS Xpense and CV both directions',lang||'en',width,vt?'transition finished':'native navigation')
  await p.goto(path+'?ref=qa&tape=tavi')
  await click('footer a[href$="#lab"]')
  await click('.return-home')
  await wait('.pocket')
  assert.equal(p.url(),path+'?ref=qa&tape=tavi')
  assert.equal(await loc('[data-track][aria-current] strong').textContent(),'Tavi')
  await click('footer a[href$="#photos"]')
  await click('.film-zoom')
  await click('.film-tools [data-shift="1"]')
  await wait('.film-light[open] img[src$="scrap.webp"]')
  await p.goBack()
  await wait('.film-gate img[src$="scrap.webp"]')
  assert.equal(await p.locator('dialog[open]').count(),0)
  assert(p.url().endsWith('#photos/2'),p.url())
  await p.goForward()
  await wait('.film-light[open] img[src$="scrap.webp"]')
  await click('.film-close')
  await wait('.film-gate img[src$="scrap.webp"]')
  await click('.return-home')
  await wait('.pocket')
  await click('.cart-boot [data-act=a]')
  await wait('.listen[open]')
  await p.goBack()
  await loc('dialog.listen').waitFor({state:'hidden'})
  await click('[data-track="2"]')
  await wait('#player:not([aria-busy])')
  await p.goForward()
  await wait('.listen[open]')
  assert.match(await loc('#demo-heading').textContent(),/^Tavi/)
  await p.goBack()
  await wait('[data-track="2"][aria-current]')
  assert.equal(await p.locator('dialog[open]').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS history, project state, zoom',lang||'en',width)
 }catch(err){
  console.error('FAIL',width,p.url(),errors,err.message.slice(0,320))
  process.exitCode=1
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  await Promise.all([['',1280,800],['zh/',1440,900],['ja/',1024,740]].map(dim=>check(b,...dim)))
  await Promise.all([['zh/',390,844],['ja/',568,320],['',1280,720,true]].map(dim=>check(b,...dim)))
 }finally{await b.close()}
})()
