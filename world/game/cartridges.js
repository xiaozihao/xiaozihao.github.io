import {t} from '../shared/copy.js'
import {paintLabel} from './label.js'
import {stops} from './scene.js'

export const eject=t('Eject','退卡','抜く')
function cartridge(i){
 const shell=document.createElement('span')
 shell.className='q-shell q-cart'+i
 shell.innerHTML=`<i></i><span class="q-sticker"><canvas width="96" height="56"></canvas><strong>${stops[i]}</strong></span><i></i>`
 paintLabel(shell.querySelector('canvas'),i)
 return shell
}
export function rack(el,tracks,{hit,change,pause}){
 const unit=el.querySelector('.pocket')
 const slot=document.createElement('button')
 slot.className='q-slot'
 slot.type='button'
 slot.ariaLabel=eject
 slot.disabled=true
 unit.append(slot)
 const list=tracks[0].parentElement
 const prompt=document.createElement('span')
 prompt.className='q-hint'
 prompt.textContent=t('Drag a cartridge into the console or tap to insert','把游戏卡拖进掌机，或轻点插卡','本体にドラッグ、またはタップして挿入')
 list.before(prompt)
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let loaded=-1,flight=null,drag=null,version=0
 function show(i){
  loaded=i
  slot.disabled=i<0
  slot.dataset.name=stops[i]||''
  slot.replaceChildren()
  if(i>=0){
   slot.append(cartridge(i))
   slot.ariaLabel=eject+' '+stops[i]
  }
  tracks.forEach((a,k)=>{
   a.classList.toggle('empty',k===i)
   if(k===i)a.setAttribute('aria-current','true')
   else a.removeAttribute('aria-current')
   a.ariaLabel=k===i?eject+' '+stops[k]:t('Insert ','插卡 ','挿入 ')+stops[k]
  })
 }
 function fly(i,start){
  const node=cartridge(i)
  node.classList.add('q-air')
  node.style.width=start.width+'px'
  node.style.left=start.left+'px';node.style.top=start.top+'px'
  document.body.append(node)
  return node
 }
 window.addEventListener('pagehide',()=>{cancel();show(loaded)})
 const place=({x,y,r=0,z=1})=>`translate3d(${x}px,${y}px,0) rotate(${r}deg) scale(${z})`
 const origin={x:0,y:0}
 function move(node,from,to){
  const rect=node.getBoundingClientRect()
  const dx=to.left+to.width/2-from.left-from.width/2
  const dy=to.top-from.top
  return {x:dx,y:dy,z:to.width/rect.width}
 }
 async function travel(i,out,ghost){
  const home=tracks[i].getBoundingClientRect(),port=slot.getBoundingClientRect()
  const from=ghost?.getBoundingClientRect()||(out?port:home)
  const to=out?home:port
  const node=flight=ghost||fly(i,from)
  if(ghost)Object.assign(node.style,{transform:'none',left:from.left+'px',top:from.top+'px',width:from.width+'px'})
  const end=move(node,from,to)
  const lift={x:end.x*.55,y:end.y*.46-12,r:(i-1)*-9+3,z:1.1}
  // The top edge of the shell disappears behind the slot as the pins engage.
  const flush=out?origin:end
  const near={...flush,y:flush.y+5}
  const seated={...flush,y:flush.y-port.width*.55}
  const strip=[out?end:origin,lift,near,flush,seated]
  const frames=(out?strip.reverse():strip).map(p=>({
   transform:place(p),clipPath:p===seated?'inset(74% -20% -24% -20%)':'inset(0 -20% -24% -20%)'
  }))
  if(!reduced.matches){
   node.style.transformOrigin='center top'
   const anim=node.animate(frames,{duration:out?345:430,easing:'cubic-bezier(.36,.05,.42,1)',fill:'forwards'})
   await anim.finished.catch(()=>{})
  }
  if(flight===node)flight=null
  node.remove()
 }
 function cancel(){
  version++
  flight?.getAnimations().forEach(a=>a.cancel())
  flight?.remove();flight=null
  drag?.node?.remove();drag=null
  el.removeAttribute('aria-busy')
  unit.classList.remove('loading','ready')
  tracks.forEach(a=>a.classList.remove('grabbing'))
 }
 async function swap(i,ghost){
  if(flight||drag||el.hasAttribute('aria-busy')){ghost?.remove();return}
  if(i===loaded)i=-1
  const id=++version
  if(!ghost&&(unit.getBoundingClientRect().top<0||unit.getBoundingClientRect().bottom>innerHeight))unit.scrollIntoView({block:'center'})
  el.setAttribute('aria-busy','true')
  pause()
  unit.classList.add('loading')
  if(loaded>=0){
   const old=loaded
   slot.replaceChildren();slot.disabled=true
   hit('eject')
   if(ghost)ghost.style.visibility='hidden'
   await travel(old,true)
   if(id!==version){ghost?.remove();return}
   show(-1)
  }
  if(i>=0){
   tracks[i].classList.add('grabbing')
   if(ghost)ghost.style.visibility='visible'
   await travel(i,false,ghost)
   if(id!==version)return
   tracks[i].classList.remove('grabbing')
   hit('insert')
  }
  show(i)
  change(i)
  unit.classList.remove('loading')
  el.removeAttribute('aria-busy')
  if(i>=0)hit('start')
 }
 let pull=null
 slot.onpointerdown=e=>{
  if(loaded<0||flight||drag||e.button!==0)return
  slot.setPointerCapture(e.pointerId)
  pull={y:e.clientY,id:e.pointerId}
 }
 slot.onpointermove=e=>{
  if(pull?.id===e.pointerId)slot.style.setProperty('--pull',Math.min(30,Math.max(0,e.clientY-pull.y))+'px')
 }
 slot.onlostpointercapture=slot.onpointercancel=slot.onpointerup=e=>{
  if(e.pointerId!==pull?.id)return
  const pulled=e.clientY-pull.y
  slot.style.removeProperty('--pull')
  pull=null
  if(e.type==='pointerup'&&pulled>12)swap(-1)
 }
 slot.onclick=()=>{if(loaded>=0&&!flight)swap(-1)}
 tracks.forEach((a,i)=>{
  a.dataset.mounted=t('IN USE','已插入','使用中')
  a.draggable=false
  a.replaceChildren(cartridge(i))
  a.oncontextmenu=e=>{if(drag)e.preventDefault()}
  let ignoreUntil=0
  a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
   e.preventDefault()
   if(!e.detail||performance.now()>ignoreUntil)swap(i)
  }
  a.onpointerdown=e=>{
   if(e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||flight||drag||i===loaded)return
   a.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,startX:e.clientX,startY:e.clientY}
  }
  a.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY
   if(!drag.node){
    if(Math.hypot(dx,dy)<5)return
    drag.node=fly(i,a.getBoundingClientRect())
    a.classList.add('grabbing');hit('land')
   }
   drag.node.style.transform=place({x:dx,y:dy,r:Math.min(7,Math.max(-7,dx*.07)),z:1.1})
   const b=unit.getBoundingClientRect()
   drag.over=e.clientY<b.bottom+24&&e.clientY>b.top-12&&e.clientX>b.left&&e.clientX<b.right
   unit.classList.toggle('ready',drag.over)
  }
  a.onpointerup=a.onpointercancel=a.onlostpointercapture=e=>{
   if(drag?.id!==e.pointerId)return
   const {node,over}=drag
   drag=null;unit.classList.remove('ready')
   if(!node)return
   ignoreUntil=performance.now()+420
   if(over&&e.type==='pointerup')swap(i,node)
   else{
    a.classList.remove('grabbing')
    node.remove()
   }
  }
 })
 show(-1)
 return {swap,get loaded(){return loaded},sync(i){cancel();show(i)}}
}
