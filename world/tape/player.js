import {base,t,names,lang} from '../shared/copy.js'
import {renderChat} from '../conversation/chat.js?v=deck2'
import {startDemo} from './demo.js'
import {mountDeck} from './deck.js?v=deck2'

const root=document.querySelector('#tape')
const $=sel=>root.querySelector(sel)
const theatre=()=>location.hash.match(/^#(photos|media|projects|products|stages|pins|screen-)(?:\/)?([a-z0-9-]*)$/)
const pages=new Map(Object.entries({hire:'work',work:'work',results:'about',about:'about',lab:'lab',contact:'contact'}))
const extra=()=>pages.get(location.hash.slice(1))
const legacy=()=>location.hash && !['#credits','#zihao-xiao'].includes(location.hash)&&!theatre()&&!extra()
if(legacy()){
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
 await import('../classic/classic.js?v=deck2')
 document.querySelectorAll('[data-scene]').forEach(btn=>btn.textContent=t('Mixtape','作品集','作品集'))
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-scene]')){e.stopPropagation();location.assign(base+'?home=tape')}
 },true)
 const stage=document.querySelector('.desk-stage')
 new MutationObserver(()=>{if(!stage.hidden)location.replace(base+'?home=tape')}).observe(stage,{attributes:true,attributeFilter:['hidden']})
}else{
 const dialog=$('dialog'),demo=$('.demo')

 const main=$('main')
 const room=document.createElement('main')
 room.className='cinema-page'
 room.hidden=true
 main.after(room)
 let projector=null,routeId=0
 async function route(){
  if(legacy()){location.reload();return}
  const id=++routeId
  const match=theatre()
  if(projector){projector.dispose?.();projector=null}
  const page=extra()
  if(!match&&!page){
   room.hidden=true;main.hidden=false
   room.replaceChildren()
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)main.animate?.([{opacity:.55,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})
   return
  }
  deck.stop()
  if(dialog.open)dismiss(false)
  if(page){
   const {renderApp}=await import('../apps/apps.js?v=deck2')
   if(id!==routeId)return
   projector=renderApp(page,{lang,base,open:openLegacy})
   projector.classList.add('extra')
  }else{
   const {cinema}=await import('./cinema.js')
   if(id!==routeId)return
   const mode=['pins','photos'].includes(match[1])?'photos':'media'
   projector=cinema(mode,match[2])
  }
  const back=document.createElement('a')
  back.href=location.pathname+location.search
  back.className='return-home'
  back.textContent='← '+t('Mixtape','回到磁带机','テープに戻る')
  back.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(history.state?.fromDeck)history.back()
   else{history.replaceState(null,'',back.href);route();window.scrollTo(0,0)}
  }
  room.replaceChildren(back,projector)
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)room.animate?.([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:235,easing:'ease-out'})
  main.hidden=true;room.hidden=false
  window.scrollTo(0,0)
 }
 root.addEventListener('click',e=>{
  const a=e.target.closest('a[href*="#media"],a[href*="#photos"]')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const inDialog=dialog.open
  if(inDialog)dismiss(false)
  if(main.hidden)history.replaceState(history.state,'',a.hash)
  else history.pushState({fromDeck:!inDialog},'',a.hash)
  route()
 })
 const chat=renderChat('ask',{base,lang,portrait:'/assets/avatar.jpg',open:openLegacy})
 const deck=mountDeck($('#player'),[...root.querySelectorAll('[data-track]')],play)
 function openLegacy(key){
  if(key==='notes'){location.assign(base+'blog/');return}
  if(key==='tavi'){location.assign(base+'?tape=tavi');return}
  location.hash=key==='products'?'media':key
 }
 function present(title,node){
  $('.bar b').textContent=title
  demo.replaceChildren(node)
  dialog.classList.toggle('is-demo',node!==chat)
  $('.close').setAttribute('aria-label',node===chat?names.close:t('Stop and close','停止并关闭','停止して閉じる'))
  if(!history.state?.listening)history.pushState({...history.state,listening:node===chat?'ask':deck.slug},'',location.href)
  dialog.showModal()
  demo.scrollTop=0
 }
 function play(index){
  const product=['X-Agent','Tavi','Xpense'][index]
  present(product+' · '+t('Interactive demo','交互演示','操作デモ'),startDemo(index,openLegacy))
 }
 $('.ask').onclick=()=>{deck.stop();present(names.ask,chat)}
 $('.close').onclick=()=>dismiss(true)
 dialog.onclick=e=>{if(e.target===dialog)dismiss(true)}
 dialog.oncancel=e=>{e.preventDefault();dismiss(true)}
 // Native close events can arrive after a fast Back/Forward pair.
 // Tear down synchronously before the next demo can start.
 function dismiss(pop){
  if(!dialog.open)return
  dialog.close()
  if(demo.firstChild!==chat)demo.firstChild?.dispose?.()
  demo.replaceChildren()
  deck.stop()
  if(pop&&history.state?.listening)history.back()
 }
 function restore(){
  const key=history.state?.listening
  if(key&&!dialog.open){
   if(key==='ask')present(names.ask,chat)
   else deck.play()
  }else if(!key&&dialog.open){
   dismiss(false)
  }else if(!key)deck.stop()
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
 window.addEventListener('hashchange',route)
 if(theatre()||extra())route()
 window.addEventListener('keydown',e=>{
  if(!room.hidden)return
  if(e.key==='Escape'&&!dialog.open)deck.stop()
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('select,input,textarea'))return
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();deck.step(e.key==='ArrowLeft'?-1:1)
  }
 })
}
