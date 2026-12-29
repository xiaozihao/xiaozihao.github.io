import {createZoom} from './zoom.js?v=motion1'
import {t,names} from '../shared/copy.js'
import {icon} from '../shared/icons.js'

export function createScene({world,open,motion,selector,leave,resume}){
 const room=document.createElement('section')
 room.className='desk-stage'
 room.setAttribute('aria-label',names.desk)
 const objects=[['tavi','Tavi'],['photos',names.photos||t('Photos','相册','写真')],['work',names.work],['products',names.products]]
 room.innerHTML=`<div class="camera"><div class="still">
 <button class="device" data-enter="about" aria-label="${names.about}">
  <span class="display"></span>
 </button>
 ${objects.map(([k,title])=>`<button class="at-${k} hit" aria-label="${title}" data-enter="${k}"><span>${title}</span></button>`).join('')}
 </div></div>
 <button class="hint" data-enter="about"><span>${t('click my laptop or scroll to explore','点开电脑，或向下滚动','パソコンをクリック、またはスクロール')}</span><span>${t('tap my phone or swipe up','轻点手机，或向上滑动','スマホをタップ、または上にスワイプ')}</span> ${icon('ArrowDown',17)}</button>
`
 const welcome=document.querySelector('.welcome')
 welcome.querySelector('.first-nav').insertAdjacentHTML('beforeend',selector)
 room.prepend(welcome)
 world.prepend(room)
 const desk=world.querySelector('.desktop')
 const zoom=createZoom(room,desk,motion,id=>{
  if(id)open(id)
  else resume()
 },leave)
 // Retain useful links until the window manager has initialized.
 for(const link of welcome.querySelectorAll('a[data-enter]')){
  link.setAttribute('href','#'+(link.dataset.enter==='products'?'media':link.dataset.enter))
 }
 room.onclick=e=>{
  const item=e.target.closest('[data-enter]')
  if(!item||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  zoom.travel(1,item.classList.contains('device')?null:item.dataset.enter)
 }
 window.addEventListener('keydown',e=>{
  if(room.hidden||e.target.closest('button,a,select,input,textarea'))return
  if(['Enter',' ','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();zoom.travel(1)}
  if(['Escape','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();zoom.travel(0)}
 })
 return {zoom,present(){zoom.travel(0)},hide(){zoom.snap(1)}}
}
