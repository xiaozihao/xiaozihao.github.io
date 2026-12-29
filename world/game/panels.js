import {names} from '../shared/copy.js'

const root=document.getElementById('tape')
const sections='.cinema-page,dialog.listen'
const labels=['X-Agent','Tavi','XerpaAI','UXLINK','Xpense']
const number=n=>String(n).padStart(2,'0')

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
   key.textContent=photos?number(i+1):labels[i]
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
 const play=panel.querySelector('.film-start:has(svg)')
 if(play)play.textContent=play.getAttribute('aria-label')
}
function decorate(panel){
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
