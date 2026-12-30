// Exercise only public UI and links. Ignore analytics via the site's DNT option.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4472'
async function verify(browser,locale,width,height){
 const touch=width<=700
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'})
 const base=origin+locale
 p.setDefaultTimeout(14000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.status()+' '+r.url())})
 await p.addInitScript(()=>Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'}))
 const tap=s=>touch?p.locator(s).first().tap():p.locator(s).first().click()
 const wait=s=>p.locator(s).first().waitFor()
 const shot=async id=>{
  if(!process.env.SHOTS)return
  await p.waitForTimeout(450)
  await p.screenshot({path:process.env.SHOTS+'/'+width+id+'.jpg',quality:86})
 }
 try{
  await p.goto(base)
  await wait('.welcome')
  assert.equal(await p.locator('#tape,.pocket').count(),0)
  await shot('welcome')
  await tap('.first-nav [data-enter=products]')
  await wait('.top[data-id=products]')
  for(const id of ['tavi','xpense','xerpaai','uxlink','x-agent']){
   await tap('.project-picker [data-project="'+id+'"]')
   await wait('.za-project[data-project-id="'+id+'"]:visible')
  }
  await shot('cases')
  await tap('[data-project=xpense]')
  await tap('.za-project[data-project-id=xpense] .za-actions a')
  await p.waitForURL(base+'work/xpense/')
  await wait('.study')
  await p.goBack()
  await wait('.za-project[data-project-id=xpense]:visible')
  if(!touch){
   const bar=p.locator('.top .bar').first()
   const r=await bar.boundingBox()
   await p.mouse.move(r.x+r.width*.7,r.y+14);await p.mouse.down()
   await p.mouse.move(r.x+r.width*.7+45,r.y+44,{steps:6});await p.mouse.up()
   assert(Math.abs((await bar.boundingBox()).x-r.x)>3)
   await tap('.top [data-act=max]')
   await wait('.sheet.expanded')
   await tap('.top [data-act=max]')
  }
  await tap(touch?'.top .back':'.top .lights [data-act=min]')
  const nav=touch?'.phone-home':'.dock'
  await wait(nav+' [data-open=products]')
  await shot('home')
  await tap(nav+' [data-open=about]')
  await wait('.top[data-id=about]')
  await tap('#credits summary')
  await wait('#credits[open] .credit-link a')
  await tap(touch?'.top .done':'.top .lights [data-act=close]')
  await tap(nav+' [data-open=products]')
  await wait('.top[data-id=products]')
  await p.goto(base+'?ref=old&tape=xpense')
  await wait('.za-project[data-project-id=xpense]:visible')
  assert.equal(new URL(p.url()).search,'?ref=old')
  await p.goto(base+'cv/');await wait('.paper-bar')
  await shot('cv')
  await tap('.paper-bar .brand');await wait('.welcome')
  await p.locator('.first-nav select').selectOption(locale==='/zh/'?'ja':'zh')
  await p.waitForURL(origin+(locale==='/zh/'?'/ja/':'/zh/'))
  await wait('.welcome')
  assert.deepEqual(errors,[])
  console.log('PASS',width,locale,'window controls, project picker, Xpense, return, CV and locale')
 }catch(e){console.error('FAIL',width,p.url(),errors,e.stack.slice(0,465));await shot('error');process.exitCode=1}
 finally{await p.close()}
}
;(async()=>{
 const b=process.env.WK?await webkit.launch():await chromium.launch({channel:'chrome'})
 try{
  await Promise.all([verify(b,'/zh/',1366,880),verify(b,'/',390,844),verify(b,'/ja/',320,568)])
  await Promise.all([verify(b,'/',1280,800),verify(b,'/zh/',393,852),verify(b,'/ja/',1100,760)])
 }finally{await b.close()}
})()
