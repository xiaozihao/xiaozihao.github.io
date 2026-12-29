// A gesture that started inside scrolled content must never also navigate.
export function installReturnGestures(desktop, back) {
 const paneFor = target => {
  if (target.closest('input,textarea,select,video,[contenteditable=true]')) return
  const sheet = target.closest('.sheet')
  if (sheet && !sheet.classList.contains('top')) return
  const current = desktop.querySelector('.sheet.top')
  return current?.querySelector('.wc-feed') ||
    current?.querySelector('.contents') || desktop.querySelector('.phone-home')
 }
 let last = -Infinity, lastDirection = 0, distance = 0, armed = false
 desktop.addEventListener('wheel', e => {
  if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX)>=Math.abs(e.deltaY)) return
  const pane = paneFor(e.target)
  if (!pane) return
  const dy = e.deltaY * (e.deltaMode===1 ? 16 : e.deltaMode===2 ? pane.clientHeight : 1)
  if (dy>0 || e.timeStamp-last>160 || lastDirection>0) {
   distance=0
   armed=dy<0 && pane.scrollTop<=1
  }
  last=e.timeStamp
  lastDirection=dy
  if (dy<0 && armed && pane.scrollTop<=1) {
   distance-=dy
   e.preventDefault()
   if (distance>=38) {armed=false;back()}
   return
  }
  // A wheel over the wallpaper or title bar still scrolls the active window.
  if (!pane.contains(e.target) && pane.scrollHeight>pane.clientHeight) {
   pane.scrollTop+=dy
   e.preventDefault()
  }
 }, {passive:false})
 let start
 desktop.addEventListener('touchstart',e=>{
  start=null
  if(e.touches.length!==1||e.target.closest('.grid:not(.base) .app,.bar .lights'))return
  const pane=paneFor(e.target)
  if(!pane)return
  const {clientX:x,clientY:y}=e.touches[0]
  start={x,y,top:pane.scrollTop<=1,side:x>=24&&x<=64&&!e.target.closest('.flow .prints'),pane}
 },{passive:true})
 desktop.addEventListener('touchcancel',()=>{start=null},{passive:true})
 desktop.addEventListener('touchend',e=>{
  const from=start
  start=null
  if(!from||e.touches.length||paneFor(e.target)!==from.pane)return
  const dx=e.changedTouches[0].clientX-from.x,dy=e.changedTouches[0].clientY-from.y
  const down=from.top&&from.pane.scrollTop<=1&&dy>62&&dy>Math.abs(dx)*1.6
  const right=from.side&&dx>82&&dx>Math.abs(dy)*1.8
  if(down||right)back()
 },{passive:true})
}
