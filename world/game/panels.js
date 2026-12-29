import {drawHero} from './hero.js'
import {paintLabel} from './label.js'
import {icon} from './reader-art.js?v=projects3'
import {names,t,base} from '../shared/copy.js'

const root=document.getElementById('tape')
const sections='.cinema-page,dialog.listen'
const labels=['X-Agent','Tavi','XerpaAI','UXLINK','Xpense']
const number=n=>String(n)
const shots=['/assets/portrait.webp','/world/classic/scrap.webp','/portfolio/studio.webp','/world/classic/film.webp','/world/classic/desk-scene.webp','/portfolio/models.webp','/portfolio/discover.webp','/portfolio/tavi.webp','/portfolio/morning.webp']
const carts=['x-agent','tavi','xpense']
function stamp(i){
 const image=document.createElement('canvas')
 image.width=96;image.height=56;image.setAttribute('aria-hidden','true')
 paintLabel(image,i)
 return image
}
function styleExtra(panel){
 const page=panel.querySelector('.extra')
 if(!page||page.dataset.styled)return
 page.dataset.styled='1'
 const head=page.querySelector('.za-head h2,.za-intro')
 if(head){
  head.classList.add('banner-head')
  if(!head.matches('.za-intro')){
   const sprite=document.createElement('canvas')
   sprite.width=38;sprite.height=36
   sprite.setAttribute('aria-hidden','true')
   drawHero(sprite.getContext('2d'),19,34,.5,'win')
   head.append(sprite)
  }
 }
 for(const title of page.querySelectorAll('h3'))title.prepend(icon(page.classList.contains('za-lab')?'bolt':'flag'))
 page.querySelector('.za-address a svg')?.replaceWith(icon('letter'))
}

// The gallery owns history, swipe handling and zoom. Its slide event updates
// the caption, so all selection controls follow one source of truth.
function gallery(panel){
 const mark=panel.querySelector('.film-mark')
 const photos=/^#(pins|photos)/.test(location.hash)
 const size=photos?9:labels.length
 if(!mark.dataset.ready){
  mark.dataset.ready='1'
  mark.replaceChildren(document.createTextNode(photos?'ALBUM':'SELECT'),document.createElement('strong'))
  const drive=panel.querySelector('.film-drive')
  drive.removeAttribute('aria-hidden')
  drive.classList.toggle('gallery-grid',photos)
  drive.replaceChildren()
  for(let i=0;i<size;i++){
   const key=document.createElement('button')
   key.type='button'
   if(photos){
    const img=new Image()
    img.alt='';img.src=shots[i];key.append(img)
    key.ariaLabel=t('Photo ','照片 ','写真 ')+number(i+1)
   }else{
    const pic=[0,1,-1,-1,2][i]
    key.append(pic<0?icon(i===2?'bolt':'shield'):stamp(pic),labels[i])
   }
   key.onclick=()=>{
    const distance=i-Number(drive.dataset.current)
    const direction=distance>0?1:-1
    const move=panel.querySelector('.film-keys [data-shift="'+direction+'"]')
    for(let n=0;n<Math.abs(distance);n++)move.click()
   }
   drive.append(key)
  }
  panel.querySelectorAll('[data-shift]').forEach(button=>{
   button.textContent=button.dataset.shift==='1'?'R':'L'
   button.title=button.ariaLabel
  })
  panel.querySelector('.film-close').textContent='B'
  const zoom=panel.querySelector('.film-zoom')
  zoom.textContent='A'
  zoom.insertAdjacentText('beforeend',' '+zoom.getAttribute('aria-label'))
 }
 const id=history.state?.slide||location.hash.split('/')[1]
 const caption=panel.querySelector('.film-caption h2').textContent
 const index=photos?(Number(id)>=1&&Number(id)<=size?Number(id)-1:0):labels.indexOf(caption)
 const drive=panel.querySelector('.film-drive')
 if(drive.dataset.current!==String(index)){
  drive.dataset.current=index
  mark.querySelector('strong').textContent=number(index+1)+' / '+number(size)
  Array.from(drive.children).forEach((key,i)=>key.setAttribute('aria-pressed',String(index===i)))
 }
 const idInRack=[0,1,-1,-1,2][index]
 const info=panel.querySelector('.film-caption')
 if(!photos&&idInRack>=0&&!info.querySelector('.gallery-play')){
  const row=document.createElement('div')
  row.className='gallery-actions'
  const play=document.createElement('a')
  play.className='gallery-play'
  play.href=base+'?tape='+carts[idInRack]
  play.append(stamp(idInRack),t('Project card','项目介绍','概要を見る'))
  info.querySelector('h2').after(row)
  row.append(play,info.querySelector('a'))
 }
 const play=panel.querySelector('.film-start:has(svg)')
 if(play)play.textContent=play.getAttribute('aria-label')
}
function decorate(panel){
 styleExtra(panel)
 // Strip link decorations only. User messages and source material stay intact.
 for(const link of panel.querySelectorAll('a,button.wc-link')){
  for(const chunk of link.childNodes){
   if(chunk.nodeType===3&&/[↗←→]/.test(chunk.data))chunk.data=chunk.data.replace(/\s*[↗←→]\s*/g,'')
  }
 }
 const exit=panel.querySelector('.close')
 if(exit&&exit.textContent!==names.back)exit.textContent=names.back
 if(panel.querySelector('.projector'))gallery(panel)
}
function sync(){
 root.querySelectorAll(sections).forEach(decorate)
}
if(root){
 sync()
 new MutationObserver(changes=>{
  if(changes.some(({target,addedNodes})=>target.closest(sections)||[...addedNodes].some(node=>node.matches?.(sections))))sync()
 }).observe(root,{childList:true,subtree:true})
}

// Ignore typing, modified shortcuts and repeat presses on confirm/back.
document.addEventListener('keydown',event=>{
 if(!root?.isConnected||event.defaultPrevented||event.isComposing||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||
    event.target.closest?.('input,select,textarea,[contenteditable],video'))return
 const panel=root.querySelector('dialog[open]')||root.querySelector('.cinema-page:not([hidden])')
 if(!panel)return
 const key=event.key.toLowerCase()
 const active=panel.querySelector(':focus')
 const view=panel.matches('.film-light')||panel.querySelector('.projector')
 const go=target=>{
  if(!target)return
  event.preventDefault()
  if(!event.repeat)target.click()
 }
 if(key==='b'){
  go(panel.querySelector('.close,.return-home,.film-close'))
 }else if(view&&['l','r'].includes(key)){
  go(panel.querySelector('[data-shift="'+(key==='l'?-1:1)+'"]'))
 }else if(key==='a'){
  if(view)return go(panel.querySelector('.film-zoom,.film-close'))
  if(active?.matches('a:not(.return-home),button:not(.close)'))return go(active)
  go(panel.querySelector('.do,.pair button[aria-pressed=false],.wc-prompt,.extra .za-btn:not([data-za-copy])'))
 }else if(!view&&['arrowright','arrowleft'].includes(key)){
  const actions=[...panel.querySelectorAll('.demo :is(button:not(:disabled),a),.extra :is(button,a)')].filter(item=>item.getClientRects().length)
  if(!actions.length)return
  event.preventDefault()
  const index=actions.indexOf(active)
  const forward=key==='arrowright'
  const next=index<0?(forward?0:actions.length-1):(index+(forward?1:-1)+actions.length)%actions.length
  actions[next].focus()
 }
})
