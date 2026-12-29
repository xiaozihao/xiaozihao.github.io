import {base,t,names,lang} from '../shared/copy.js'
import {renderChat} from '../conversation/chat.js?v=interaction1'
import {startDemo} from './demo.js'
import {mountDeck} from './deck.js'

const root=document.querySelector('#tape')
const $=sel=>root.querySelector(sel)
const legacy=location.hash && location.hash!=='#credits'
if(legacy){
 root.remove()
 const tpl=document.querySelector('#legacy')
 tpl.replaceWith(tpl.content)
 const styles=['classic/classic','apps/apps','classic/flow','classic/studio','classic/welcome']
 await Promise.all(styles.map(name=>new Promise(resolve=>{
  const link=document.createElement('link')
  link.rel='stylesheet';link.href='/world/'+name+'.css?v=motion1'
  link.onload=link.onerror=resolve
  document.head.append(link)
 })))
 await import('../classic/classic.js?v=motion1')
 document.querySelectorAll('[data-scene]').forEach(btn=>btn.textContent=t('Mixtape','作品集','作品集'))
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-scene]')){e.stopPropagation();location.assign(base+'?home=tape')}
 },true)
 const stage=document.querySelector('.desk-stage')
 new MutationObserver(()=>{if(!stage.hidden)location.replace(base+'?home=tape')}).observe(stage,{attributes:true,attributeFilter:['hidden']})
}else{
 const dialog=$('dialog'),demo=$('.demo')
 let returning=false
 const chat=renderChat('ask',{base,lang,portrait:'/assets/avatar.jpg',open:openLegacy})
 const deck=mountDeck($('#player'),[...root.querySelectorAll('[data-track]')],play)
 function openLegacy(key){location.assign(base+'?view=classic#'+(key==='products'?'media':key))}
 function present(title,node){
  $('.bar b').textContent=title
  demo.replaceChildren(node)
  if(!history.state?.listening)history.pushState({...history.state,listening:node===chat?'ask':deck.slug},'',location.href)
  dialog.showModal()
  demo.scrollTop=0
 }
 function play(index){
  const product=['X-Agent','Tavi','Xpense'][index]
  present(product+' · '+t('Interactive demo','交互演示','操作デモ'),startDemo(index,openLegacy))
 }
 $('.ask').onclick=()=>present(names.ask,chat)
 $('.close').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 dialog.onclose=()=>{
  if(demo.firstChild!==chat)demo.firstChild?.dispose?.()
  demo.replaceChildren()
  deck.stop()
  if(!returning&&history.state?.listening)history.back()
  returning=false
 }
 function restore(){
  const key=history.state?.listening
  if(key&&!dialog.open){
   if(key==='ask')present(names.ask,chat)
   else deck.play()
  }else if(!key&&dialog.open){
   returning=true
   dialog.close()
  }
 }
 window.addEventListener('popstate',restore)
 restore()
 $('select').onchange=e=>{
  const dest=new URL(e.target.value,location.origin)
  dest.search=location.search;dest.hash=location.hash
  dest.searchParams.set('tape',deck.slug)
  location.assign(dest.href)
 }
 window.addEventListener('pageshow',()=>{$('select').value=base})
 window.addEventListener('hashchange',()=>{if(location.hash&&location.hash!=='#credits')location.reload()})
 window.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('select,input,textarea'))return
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();deck.step(e.key==='ArrowLeft'?-1:1)
  }
 })
}
