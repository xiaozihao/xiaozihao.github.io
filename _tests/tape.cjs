// Serve the site locally at port 4417 or supply CHECK_ORIGIN. Requires Chrome and Playwright.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
 const run=async(width,height,root)=>{
  const mobile=width<600
  const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,reducedMotion:width===320?'reduce':'no-preference'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4200)
  const w=ms=>p.waitForTimeout(ms)
  const l=s=>p.locator(s)
  const click=async s=>{await l(s).first().click();await w(240)}
  const noOverflow=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const close=()=>click('.close')
  try{
   await p.addInitScript(()=>Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'}))
   await p.goto((process.env.CHECK_ORIGIN||'http://127.0.0.1:4417')+'/'+root)
   await l('.play').waitFor()
   await noOverflow()
   await click('.play')
   await click('.do')
   await click('.do')
   await w(320)
   assert.equal(await l('.report b').innerText(),'117')
   await p.goBack()
   await l('dialog').waitFor({state:'hidden'})
   await p.goForward()
   await l('dialog').waitFor()
   await close()
   if(mobile){
    const c=await p.context().newCDPSession(p)
    const box=await l('.lid').boundingBox(),x=box.x+box.width*.78,y=box.y+box.height*.55
    const send=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',{x,y})
    for(let i=1;i<=5;i++)await send('touchMove',{x:x-i*24,y})
    await send('touchEnd')
    await w(440)
   }else await click('button[data-step="1"]')
   assert.equal(await l('[aria-current]').textContent(),'Tavi')
   await click('.play')
   await click('.wc-prompts button:nth-child(2)')
   await w(350)
   assert.match(await l('.wc-log').innerText(),/0.020 ETH/)
   await close()
   await p.keyboard.press('ArrowRight')
   await w(420)
   assert.equal(await l('[aria-current]').textContent(),'Xpense')
   await noOverflow()
   await click('.lid')
   await click('.pair button:last-child')
   assert.equal((await l('pre').innerText()).split('402').length,3)
   await p.keyboard.press('Escape')
   await w(350)
   await click('[data-track="0"]')
   await click('.ask')
   await click('.wc-prompts button:first-child')
   await w(550)
   assert((await l('.wc-log .wc-bubble').last().innerText()).length>16)
   await close()
   await l('select').selectOption(root==='ja/'?'/zh/':'/ja/')
   await p.waitForURL('**/?tape=x-agent')
   await l('.play').waitFor()
   await click('footer a[href$="#photos"]')
   await l('.top[data-id="photos"]').waitFor()
   assert.deepEqual(errors,[])
   console.log('PASS',width,root)
  }catch(e){console.log('FAIL',width,e.message.slice(0,260),p.url(),errors);process.exitCode=1}
  finally{await p.close()}
 }
 await Promise.all([[1440,900,'zh/'],[1280,720,''],[390,844,'zh/'],[320,568,'ja/'],[710,793,'']].map(a=>run(...a)))
}finally{await b.close()}
})()
