// Run with Playwright and Chrome against the site served at 127.0.0.1:4398 or set CHECK_ORIGIN.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const origin=process.env.CHECK_ORIGIN||'http://127.0.0.1:4398'
 const test=async (w,h,root,motion)=>{
 const mobile=w<700
 const p=await b.newPage({isMobile:mobile,hasTouch:mobile,viewport:{width:w,height:h},reducedMotion:motion})
 await p.addInitScript(()=>Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'}))
 p.setDefaultTimeout(process.env.CHECK_ORIGIN?24000:3500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const c=await p.context().newCDPSession(p)
 const swipe=async(x,y,dx,dy)=>{
 const action=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
 await action('touchStart',[{x,y}])
 for(let i=1;i<=6;i++)await action('touchMove',[{x:x+dx*i/6,y:y+dy*i/6}])
 await action('touchEnd',[])
 }
 const wait=async(sel)=>p.locator(sel).waitFor({state:'visible'})
 const about='.desktop:not([inert]) .top[data-id=about]',stage='.desk-stage',pane=about+' .contents'
 const wheel=async dy=>{await p.mouse.move(w*.47,h*.56);await p.mouse.wheel(0,dy)}
 const landing=async()=>{
  await wait(stage)
  await p.waitForFunction(()=>!location.hash&&Number(getComputedStyle(document.querySelector('.welcome')).opacity)>.99)
 }
 const back=()=>mobile?swipe(w*.45,h*.43,0,132):wheel(-100)
 try{
 await p.goto(origin+root+'?from=gesture');await wait(stage)
 if(mobile)await swipe(w*.5,h*.58,0,-145);else await wheel(115)
 await wait(about);await p.waitForTimeout(480)
 await back();await landing()
 assert.equal(new URL(p.url()).hash,'')
 assert.equal(new URL(p.url()).search,'?from=gesture')
 await p.waitForTimeout(520)
 await p.locator('.device').click();await wait(about);await p.waitForTimeout(460)
 const max=await p.locator(pane).evaluate(el=>{el.scrollTop=el.scrollHeight;return el.scrollTop})
 if(h<=793)assert(max>1,"short viewport needs a scrollable About panel")
 if(max>1){
 if(mobile)await swipe(w*.5,h*.36,1,h*.5);else await wheel(-1300)
 await p.waitForTimeout(550)
 assert(await p.locator(about).isVisible())
 assert(await p.locator(pane).evaluate(el=>el.scrollTop<=1),'should scroll content up first')
 }
 await p.locator('.headshot').click();await wait('.top[data-id=photos]');await p.waitForTimeout(450)
 if(mobile)await swipe(40,h*.38,160,0);else await back()
 await wait(about);await p.waitForTimeout(300)
 await back();await landing()
 await p.waitForTimeout(430)
 await p.goto(origin+root+'#about');await wait(about);await p.waitForTimeout(410)
 await back();await landing()
 assert.equal(new URL(p.url()).pathname,root)
 assert.deepEqual(errors,[])
 console.log('PASS',w,h,root,motion,'entry/reverse, content first, nested, direct')
 }catch(e){console.error(w,e.message.slice(0,220),p.url(),errors);process.exitCode=1}finally{await p.close()}
 }
 try{await Promise.all([test(710,793,'/','no-preference'),test(390,844,'/zh/','no-preference'),test(390,668,'/zh/','reduce'),test(320,568,'/ja/','reduce'),test(1440,900,'/ja/','reduce')])}finally{await b.close()}
})()
