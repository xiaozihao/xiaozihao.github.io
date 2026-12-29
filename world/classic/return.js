// Route vertical movement to the reader first. Capture the boundary at gesture
// start so a single fling cannot both finish reading and leave the window.
export function installGestures(world, zoom, motion, canZoomOut, back) {
 const desk=world.querySelector('.desktop')
 let wheel=null,touch=null,release=0,quietUntil=0
 function context(target){
  if(document.querySelector('dialog[open]')||target.closest('input,textarea,select,video,[contenteditable=true]'))return
  if(!zoom.atDesk)return {top:true}
  const sheet=target.closest('.sheet')
  if(sheet&&!sheet.classList.contains('top'))return
  const active=desk.querySelector('.sheet.top')
  const pane=active?.querySelector('.wc-feed')||active?.querySelector('.contents')||desk.querySelector('.phone-home')
  return {pane,top:pane.scrollTop<=1}
 }
 function giveBack(){
  quietUntil=performance.now()+300
  back()
 }
 function settle(group){
  if(!group)return
  const p=zoom.value,dir=group.sign
  if(group.fromDesk){
   if(group.total<=-42)giveBack()
   return
  }
  if(motion.matches){
   if(Math.abs(group.total)>=16)zoom.travel(dir>0?1:0)
   return
  }
  // One firm wheel notch or a short intentional flick finishes the journey.
  // Fine trackpad movement can pause mid-zoom and then reverse in place.
  const strong=group.steps===1&&Math.abs(group.total)>=60
  const edge=dir>0?p>.76:p<.24
  if(strong||edge)zoom.travel(dir>0?1:0)
  else if(p<.1||p>.9)zoom.travel(Math.round(p))
 }
 function reset(){
  clearTimeout(release);wheel=null;touch=null
 }
 world.addEventListener('click',e=>{
  if(e.target.closest('[data-enter],[data-open],[data-act],[data-scene]'))reset()
 },true)
 window.addEventListener('keydown',e=>{
  if(['Enter',' ','ArrowDown','PageDown','Escape','ArrowUp','PageUp'].includes(e.key)&&
     !e.target.closest('button,a,select,input,textarea'))reset()
 },true)
 window.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.defaultPrevented||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
  const dy=e.deltaY*(e.deltaMode===1?22:e.deltaMode===2?innerHeight:1)
  const sign=Math.sign(dy)
  if(!wheel||e.timeStamp-wheel.time>145||sign!==wheel.sign){
   clearTimeout(release)
   const ctx=context(e.target)
   if(!ctx){wheel=null;return}
   const inside=zoom.atDesk
   const reading=inside&&(dy>0||!ctx.top)
   // Only start the exit animation after the gesture commits. A partial
   // zoom makes the desktop inert, including all keyboard controls.
   wheel={...ctx,reading,sign,steps:0,total:0,fromDesk:inside,time:e.timeStamp}
  }
  const g=wheel
  g.time=e.timeStamp
  if(performance.now()<quietUntil){e.preventDefault();return}
  if(g.reading){
   if(!g.pane.contains(e.target)&&g.pane.scrollHeight>g.pane.clientHeight){
    g.pane.scrollTop+=dy;e.preventDefault()
   }
   return
  }
  if(zoom.value===0&&dy<0&&!zoom.moving)return
  e.preventDefault()
  g.steps++;g.total+=dy
  if(!g.fromDesk){
   const range=Math.max(480,Math.min(1100,innerHeight*1.05))
   zoom.nudge(dy/range)
  }
  clearTimeout(release)
  release=setTimeout(()=>{if(wheel===g){wheel=null;settle(g)}},126)
 },{passive:false})
 window.addEventListener('touchstart',e=>{
  if(touch?.drag&&!touch.nested)zoom.travel(Math.round(touch.origin))
  if(wheel&&!wheel.reading)settle(wheel)
  reset()
  if(e.touches.length!==1)return
  const shortcut=e.target.closest('.grid:not(.base) .app')
  const ctx=context(e.target)
  if(!ctx)return
  const {clientX:x,clientY:y}=e.touches[0]
  touch={...ctx,x,y,shortcut,origin:zoom.value,inside:zoom.atDesk,
   time:e.timeStamp,side:x>=24&&x<=64&&!e.target.closest('.flow .prints')}
 },{passive:true})
 window.addEventListener('touchmove',e=>{
  const g=touch
  if(!g||e.touches.length!==1)return
  const dx=e.touches[0].clientX-g.x,dy=g.y-e.touches[0].clientY
  if(!g.drag){
   if(Math.max(Math.abs(dx),Math.abs(dy))<8)return
   if(g.shortcut?.classList.contains('lifting')){touch=null;return}
   if(Math.abs(dx)>.77*Math.abs(dy)){g.horizontal=true;return}
   if(g.horizontal||g.inside&&(!g.top||dy>0)||!g.origin&&dy<0)return
   g.drag=true
   g.nested=g.inside&&!canZoomOut()
  }
  if(!g.nested)zoom.scrub(g.origin+dy/(innerHeight*.58))
 },{passive:true})
 window.addEventListener('touchend',e=>{
  const g=touch
  touch=null
  if(!g||e.touches.length)return
  const dx=e.changedTouches[0].clientX-g.x,dy=g.y-e.changedTouches[0].clientY
  if(g.side&&g.inside&&dx>82&&dx>Math.abs(dy)*1.8){giveBack();return}
  if(!g.drag)return
  const travel=Math.abs(dy)
  const flick=travel>44&&travel/Math.max(1,e.timeStamp-g.time)>.25
  const commit=flick||travel>Math.min(100,innerHeight*.15)
  if(g.nested){if(commit&&dy<0)giveBack();return}
  zoom.travel(commit?(dy>0?1:0):Math.round(g.origin))
 },{passive:true})
 window.addEventListener('touchcancel',()=>{
  if(touch?.drag&&!touch.nested)zoom.travel(Math.round(touch.origin))
  touch=null
 },{passive:true})
 return reset
}
