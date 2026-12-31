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
  await wait('html.ready .sky')
  assert.equal(await p.locator('#tape,.pocket').count(),0)
  await p.evaluate(()=>document.fonts.ready)
  await shot('home')
  if(process.env.SHOTS&&locale==='/zh/'){
   await p.locator('.biography img').evaluate(img=>{img.loading='eager';return img.decode()})
   await p.screenshot({path:process.env.SHOTS+'/'+width+'page.jpg',quality:88,fullPage:true})
  }
  await tap('.hero-links [href="#ask"]')
  await wait('dialog[open] textarea')
  await tap('dialog .close')
  await p.locator('dialog').waitFor({state:'hidden'})
  await tap('.mobile-work')
  await p.waitForURL(base+'#projects')
  await shot('projects')
  if(!touch){
   const bar=p.locator('.file .handle').first()
   const r=await bar.boundingBox()
   await p.mouse.move(r.x+r.width*.45,r.y+14);await p.mouse.down()
   await p.mouse.move(r.x+r.width*.45+45,r.y+44,{steps:6});await p.mouse.up()
   assert(Math.abs((await bar.boundingBox()).x-r.x)>3)
   await tap('[data-reset]')
   assert(Math.abs((await bar.boundingBox()).x-r.x)<2)
  }
  await tap('#x-agent .illustration')
  await wait('dialog[open] .za-project video')
  for(const id of ['tavi','xpense','xerpaai','uxlink','x-agent','xpense']){
   const selector='.picker a[href="#media/'+id+'"]'
   await tap(selector)
   await wait(selector+'[aria-current]')
   assert.equal((await p.locator('.za-project h2').innerText()).toLowerCase(),id)
  }
  await shot('cases')
  await tap('.za-project .za-actions a')
  await p.waitForURL(base+'work/xpense/')
  await wait('.study')
  await p.goBack()
  await wait('dialog[open] .payment-rule')
  await tap('dialog .close')
  await p.waitForURL(base+'#projects')
  await p.goto(base+'?ref=old&tape=xpense')
  await wait('dialog[open] .payment-rule')
  assert.equal(new URL(p.url()).search,'?ref=old')
  await p.goto(base+'blog/');await wait('.paper-bar')
  await shot('writing')
  await tap('.filters button:nth-child(2)')
  await tap('.reading:visible summary')
  await wait('.reading[open]')
  await p.goto(base+'cv/');await wait('.paper-bar')
  await shot('cv')
  await tap('.ask-entry:not(.ask-float)')
  await wait('.interview[open] .prompts button')
  await tap('.interview .chat-close')
  await tap('.paper-bar .brand');await wait('html.ready .sky')
  if(touch){
   await tap('.menu summary')
   await wait('.menu a[href="#projects"]')
   await tap('.menu summary')
  }
  await tap('.locale summary')
  const alt=locale==='/zh/'?'ja':'zh'
  const item='.locale a[hreflang^="'+alt+'"]'
  assert.equal(await p.locator(item).evaluate(a=>a.href),origin+'/'+alt+'/')
  await tap(item)
  await p.waitForURL(origin+'/'+alt+'/')
  await wait('html.ready .sky')
  if(locale==='/'){
   for(const path of ['archives/','archives/2015/','archives/2015/11/','2015/11/06/hello-world/']){
    await p.goto(base+path)
    await wait('.legacy .sky-nav')
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,path)
   }
   await tap('a.old')
   await p.waitForURL(base+'archives/')
  }
  assert.deepEqual(errors,[])
  console.log('PASS',width,locale,'navigation, project switch, Xpense, return, writing, CV, chat, locale')
 }catch(e){console.error('FAIL',width,p.url(),errors,e.stack.slice(0,465));await shot('error');process.exitCode=1}
 finally{await p.close()}
}
;(async()=>{
 const b=process.env.WK?await webkit.launch():await chromium.launch({channel:'chrome'})
 try{
  if(process.env.SHOTS){
   const p=await b.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'})
   await p.addInitScript(()=>Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'}))
   for(const [id,path] of Object.entries({'share':'/','zh-share':'/zh/','ja-share':'/ja/','en-xpense':'/work/xpense/','zh-xpense':'/zh/work/xpense/','ja-xpense':'/ja/work/xpense/'})){
    await p.goto(origin+path)
    await p.evaluate(()=>document.fonts.ready)
    // Share cards show the introduction without a partial next section.
    if(id.endsWith('share')) await p.addStyleTag({content:'.sky{min-height:630px}'})
    else await p.addStyleTag({content:'.study-intro{min-height:518px}'})
    await p.screenshot({path:process.env.SHOTS+'/'+id+'.jpg',quality:92})
   }
   await p.close()
  }
  await Promise.all([verify(b,'/zh/',1366,880),verify(b,'/',390,844),verify(b,'/ja/',320,568)])
  await Promise.all([verify(b,'/',1280,800),verify(b,'/zh/',393,852),verify(b,'/ja/',1100,760)])
 }finally{await b.close()}
})()
