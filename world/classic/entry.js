import {t,names} from '../shared/copy.js'
import {icon} from '../shared/icons.js'

export function createScene({world,image,profileName,open,motion,mobile,desktop,selector}){
 const room=document.createElement('section')
 room.className='desk-stage'
 room.setAttribute('aria-label',names.desk)
 const objects=[['tavi','Tavi'],['photos',names.photos||t('Photos','相册','写真')],['work',names.work],['products',names.products]]
 room.innerHTML=`<div class="still">
 <button class="device" data-enter="about" aria-label="${names.about}">
  <span class="display">
   <span class="tiny-title"><img src="/assets/avatar.jpg" alt="">${profileName.toLowerCase()}</span>
   <span class="tiny-dock">${['about','photos','products','ask','notes','lab','contact','work'].map(image).join('')}</span>
  </span>
 </button>
 ${objects.map(([k,title])=>`<button class="at-${k} hit" aria-label="${title}" data-enter="${k}"><span>${title}</span></button>`).join('')}
 </div>
 <button class="hint" data-enter="about"><span>${t('click my laptop or scroll to explore','点开电脑，或向下滚动','パソコンをクリック、またはスクロール')}</span><span>${t('tap my phone or swipe up','轻点手机，或向上滑动','スマホをタップ、または上にスワイプ')}</span> ${icon('ArrowDown',17)}</button>
`
 const welcome=document.querySelector('.welcome')
 welcome.querySelector('.first-nav').insertAdjacentHTML('beforeend',selector)
 room.prepend(welcome)
 world.prepend(room)
 const screen=room.querySelector('.display'),desk=world.querySelector('.desktop')
 let ready=true,startY,animation,lastZoom=0
 function present(){
  for(const n of room.querySelectorAll('.welcome,.hint'))n.getAnimations?.().forEach(a=>a.cancel())
  animation?.cancel()
  desk.inert=true;room.hidden=false;room.inert=false;ready=true
  if(lastZoom)lastZoom=performance.now()
  if(!motion.matches&&room.animate)room.animate([{opacity:0,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:310,easing:'ease-out'})
 }
 function enter(id){
  if(!ready||room.hidden)return
  ready=false;room.inert=true
  const r=screen.getBoundingClientRect()
  const scale=Math.max(innerWidth/r.width,innerHeight/r.height)
  const dx=innerWidth/2-r.left-r.width/2,dy=innerHeight/2-r.top-r.height/2
  room.style.transformOrigin=`${r.left+r.width/2}px ${r.top+r.height/2}px`
  const finished=()=>{
   room.hidden=true;desk.inert=false;lastZoom=performance.now()
   if(id)open(id,true)
   else desktop()
   const w=world.querySelector('.sheet.top:not([hidden])')
   w?.focus({preventScroll:true})
  }
  if(motion.matches||!Number.isFinite(scale)||!room.animate){finished();return}
  room.querySelectorAll('.welcome,.hint').forEach(n=>n.animate([{opacity:1},{opacity:0}],{duration:210,fill:'forwards'}))
  animation=room.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${scale})`}],{duration:680,easing:'cubic-bezier(.66,.01,.2,1)'})
  animation.onfinish=()=>{
   finished()
   for(const el of room.querySelectorAll('.welcome,.hint'))el.getAnimations().forEach(a=>a.cancel())
  }
 }
 // Retain useful links until the window manager has initialized.
 for(const link of welcome.querySelectorAll('a[data-enter]')){
  link.setAttribute('href','#'+(link.dataset.enter==='products'?'media':link.dataset.enter))
 }
 room.onclick=e=>{
  const item=e.target.closest('[data-enter]')
  if(!item||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  enter(item.dataset.enter)
 }
 let dy=0,lastWheel=0
 room.addEventListener('wheel',e=>{
  if((lastZoom&&performance.now()-lastZoom<330)||e.ctrlKey||e.target.closest('select')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  if(e.timeStamp-lastWheel>180||e.deltaY<=0)dy=0
  lastWheel=e.timeStamp
  dy+=Math.max(e.deltaY,0)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  if(dy>=16){dy=0;enter('about')}
 },{passive:true})
 room.addEventListener('touchstart',e=>{startY=e.touches.length===1?e.touches[0].clientY:null},{passive:true})
 room.addEventListener('touchend',e=>{if(startY!=null&&startY-e.changedTouches[0].clientY>48)enter('about')},{passive:true})
 window.addEventListener('keydown',e=>{
  if(room.hidden||e.target.closest('button,a,select'))return
  if(['Enter',' ','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();enter('about')}
 })
 window.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&e.deltaY>0&&lastZoom&&performance.now()-lastZoom<130)e.preventDefault()
 },{capture:true,passive:false})
 return {present,hide(){animation?.cancel();room.hidden=true;desk.inert=false;for(const n of room.querySelectorAll('.welcome,.hint'))n.getAnimations?.().forEach(a=>a.cancel())}}
}
