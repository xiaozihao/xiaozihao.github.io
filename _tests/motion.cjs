// Browser regression for continuous zoom. Serve the site at :4398 or set CHECK_ORIGIN.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const origin = process.env.CHECK_ORIGIN || 'http://127.0.0.1:4398'

async function verify(browser, width, height, root) {
 const p = await browser.newPage({viewport:{width,height}, reducedMotion:'no-preference'})
 const errors = []
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(process.env.CHECK_ORIGIN ? 20000 : 4500)
 await p.addInitScript(()=>Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'}))
 const desk = p.locator('.desktop')
 const device = p.locator('.device')
 const reading = p.locator('.desktop:not([inert]) .sheet.top[data-id=about] .contents')
 const resting = ()=>p.waitForFunction(()=>{
  const screen=document.querySelector('.display').getBoundingClientRect()
  const desk=document.querySelector('.desktop').getBoundingClientRect()
  return !location.hash && screen.width>0 && Math.abs(screen.width-desk.width)<.1
 })
 const move = async amount=>{
  for(let i=0;i<6;i++)await p.mouse.wheel(0,amount/6)
  await p.waitForTimeout(400)
  return (await desk.boundingBox()).width
 }
 try{
  await p.goto(origin+root+'?from=motion')
  await device.waitFor()
  await resting()
  const start = (await desk.boundingBox()).width
  await p.mouse.move(width*.5,height*.55)
  const middle = await move(height*.46)
  assert(middle>start+20 && middle<width-10,'stop partway')
  const reversed = await move(-height*.18)
  assert(reversed<middle-10 && reversed>start+10,'reverse without restarting')
  assert.equal(new URL(p.url()).hash,'')
  await p.keyboard.press('Escape')
  await resting()
  await device.click()
  await p.waitForFunction(w=>document.querySelector('.desktop').getBoundingClientRect().width>w+20,start)
  await p.mouse.wheel(0,-240)
  await resting()
  assert.equal(await p.locator('.sheet.top').count(),0,'cancelled entry must not open About')
  await device.click()
  await reading.waitFor()
  await p.waitForTimeout(350)
  const offset = await reading.evaluate(el=>{el.scrollTop=43;return el.scrollTop})
  assert(offset>0)
  await p.locator('.to-desk').click()
  await resting()
  assert.equal(await p.locator('.desktop[inert] .sheet.top[data-id=about]').count(),1)
  await p.goForward()
  await reading.waitFor()
  assert.equal(await reading.evaluate(el=>el.scrollTop),offset)
  assert.equal(new URL(p.url()).search,'?from=motion')
  await p.goBack()
  await resting()
  await p.setViewportSize({width:width-5,height:height-55})
  await resting()
  assert.deepEqual(errors,[])
  console.log('PASS',width,'partial zoom, reversal, cancel, history, reading position, resize')
 } finally {await p.close()}
}

async function phone(browser) {
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 p.setDefaultTimeout(process.env.CHECK_ORIGIN ? 20000 : 4000)
 await p.addInitScript(()=>Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'}))
 const c=await p.context().newCDPSession(p)
 const send=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
 const icon=p.locator('.phone-home .grid:not(.base) .app').first()
 try {
  await p.goto(origin+'/ja/#desktop')
  await icon.waitFor()
  await p.waitForTimeout(750)
  const box=await icon.boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  await send('touchStart',{x,y})
  await p.waitForTimeout(220)
  await send('touchMove',{x:x+65,y:y+39})
  await p.waitForFunction(()=>document.querySelector('.app.lifting'))
  await send('touchEnd')
  await p.waitForTimeout(900)
  assert.equal(new URL(p.url()).hash,'#desktop')
  await send('touchStart',{x,y})
  for(let i=1;i<=5;i++)await send('touchMove',{x,y:y+i*30})
  await send('touchEnd')
  await p.waitForFunction(()=>!location.hash && !document.querySelector('.desk-stage').hidden)
  await p.locator('.device').tap()
  await p.locator('.desktop:not([inert]) .phone-home').waitFor()
  assert.equal(new URL(p.url()).hash,'#desktop')
  console.log('PASS phone icon drag, downward swipe and retained home')
 } finally {await p.close()}
}

;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{await Promise.all([phone(browser),verify(browser,710,793,'/'),verify(browser,1280,720,'/zh/')])}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
