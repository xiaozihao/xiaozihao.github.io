import "./menu.js?v=sky1"
import {lang,base,t,names,mail} from '../shared/copy.js'
import {renderApp} from '../apps/apps.js?v=apple4'
import {renderChat} from '../conversation/chat.js?v=sky1'

const $=selector=>document.querySelector(selector)
const overlay=$('#overlay'), contents=$('.contents')
const narrow=matchMedia('(max-width:900px)')
const files=[...document.querySelectorAll('.file')]
const apps=['ask','try-tavi','moments','photos','search','notes','work']
const aliases={
  hire:'hire',credits:'about','zihao-xiao':'about',media:'projects',pins:'photos',
  'brain-dumps':'writing',products:'projects',stages:'projects',earlier:'about',
  approach:'about',activity:'moments',engineering:'lab',leadership:'about',links:'contact',
  hello:'top',desk:'projects',desktop:'projects',xagent:'media/x-agent',interview:'ask'
}
const sections={cv:'cv/',blog:'blog/',uxlink:'cv/#uxlink',xerpaai:'work/xerpaai/',tavi:'work/tavi/',xpense:'work/xpense/','x-agent':'work/x-agent/'}
const pictures=[
 ['/assets/portrait.webp','Zihao Xiao'],['/world/classic/scrap.webp',t('Collage','拼贴','コラージュ')],
 ['/portfolio/studio.webp','X-Agent'],['/world/classic/film.webp','X-Agent'],
 ['/world/classic/desk-scene.webp',t('My desk','书桌','デスク')],['/portfolio/models.webp','XerpaAI'],
 ['/portfolio/discover.webp','UXLINK'],['/portfolio/tavi.webp','Tavi'],['/portfolio/morning.webp','Morning Tab']
]
const toNode=(tag,cls,inner)=>{
 const el=document.createElement(tag)
 el.className=cls
 el.innerHTML=inner
 return el
}
const clock=$('.clock')
function tick(){
 clock.hidden=false
 clock.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',timeStyle:'medium'}).format(new Date())+' UTC+8'
}
tick()
setInterval(()=>{if(!document.hidden)tick()},1000)
const reset=$('[data-reset]')
let topLayer=2
function resetLayout(){
 reset.hidden=true
 topLayer=2
 for(const file of files) for(const prop of ['--dx','--dy','z-index'])file.style.removeProperty(prop)
}
narrow.addEventListener('change',resetLayout)
reset.onclick=resetLayout
let frameWidth=$('.desktop').clientWidth
if(window.ResizeObserver)new ResizeObserver(([entry])=>{
 if(Math.abs(entry.target.clientWidth-frameWidth)>1){
  frameWidth=entry.target.clientWidth
  resetLayout()
 }
}).observe($('.desktop'))
for(const file of files){
 const handle=file.querySelector('.handle')
 const front=()=>{if(!narrow.matches)file.style.zIndex=++topLayer}
 file.addEventListener('focusin',front)
 file.addEventListener('pointerdown',front)
 handle.addEventListener('pointerdown',e=>{
  if(narrow.matches||!e.isPrimary||e.button!==0||e.target.closest('a'))return
  const box=file.getBoundingClientRect(),room=$('.desktop').getBoundingClientRect()
  const dx=parseFloat(file.style.getPropertyValue('--dx'))||0
  const dy=parseFloat(file.style.getPropertyValue('--dy'))||0
  handle.setPointerCapture(e.pointerId)
  file.classList.add('dragging')
  handle.onpointermove=m=>{
   if(m.pointerId!==e.pointerId)return
   const x=Math.min(room.right-box.right-6,Math.max(room.left-box.left+4,m.clientX-e.clientX))
   const y=Math.min(room.bottom-box.bottom-8,Math.max(room.top-box.top+3,m.clientY-e.clientY))
   file.style.setProperty('--dx',dx+x+'px')
   file.style.setProperty('--dy',dy+y+'px')
   reset.hidden=false
  }
  handle.onlostpointercapture=()=>{
   file.classList.remove('dragging')
   handle.onpointermove=null
  }
 })
}

let dispose,restoreFocus
function clear(){
 dispose?.()
 dispose=null
 contents.querySelectorAll('video').forEach(video=>video.pause())
 contents.replaceChildren()
}
function dismiss(){
 if(!overlay.open)return
 clear()
 overlay.close()
 restoreFocus?.focus({preventScroll:true})
 restoreFocus=null
}
function closeWindow(){
 if(history.state?.skyDialog)history.back()
 else{
  history.replaceState(null,'',location.pathname+location.search)
  dismiss()
 }
}
overlay.addEventListener('cancel',e=>{e.preventDefault();closeWindow()})
overlay.querySelector('.close').onclick=closeWindow
overlay.addEventListener('click',e=>{if(e.target===overlay)closeWindow()})
const ctx={lang,base,portrait:'/assets/avatar.jpg',tavi:()=>visit('try-tavi'),
 open:key=>visit(key==='tavi'?'try-tavi':key)}
function album(index){
 if(index==null)return toNode('div','album',pictures.map(([src,label],i)=>
   '<a href="#photos/'+(i+1)+'"><img loading="lazy" src="'+src+'" alt="'+label+'"></a>').join(''))
 const i=Math.min(pictures.length-1,Math.max(0,index-1))
 const [src,label]=pictures[i]
 return toNode('figure','photo','<img src="'+src+'" alt="'+label+'"><figcaption>'+label+'</figcaption><nav>'+
   '<a href="#photos/'+((i+pictures.length-1)%pictures.length+1)+'">'+t('Previous','上一张','前へ')+'</a>'+
   '<a href="#photos">'+t('Album','相册','一覧')+'</a>'+
   '<a href="#photos/'+((i+1)%pictures.length+1)+'">'+t('Next','下一张','次へ')+'</a></nav>')
}
function search(){
 const label=t('Search','搜索','検索')
 const el=toNode('div','finder','<input type="search" aria-label="'+label+'" placeholder="'+label+'">')
 for(const a of document.querySelectorAll('.main-links a,main h3>a, .writing .update,.hero-links a,.nav-tools>.black')){
  const result=document.createElement('a')
  result.setAttribute('href',a.getAttribute('href'))
  result.textContent=a.textContent
  el.append(result)
 }
 el.oninput=e=>{
  for(const a of el.querySelectorAll('a'))a.hidden=!a.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())
 }
 return el
}
function present(key,startVideo=false){
 if(!overlay.open)restoreFocus=document.activeElement
 clear()
 const project=key.match(/^(?:media\/|screen-)(x-agent|tavi|xpense|xerpaai|uxlink)$/)?.[1]
 const pic=key.match(/^photos\/(\d+)$/)
 let view,heading=names[key]
 if(project){
  const group=renderApp('products',ctx)
  const picker=toNode('nav','picker','')
  picker.setAttribute('aria-label',names.products)
  for(const item of group.querySelectorAll('article')){
   const title=item.querySelector('h2').textContent,slug=title.toLowerCase()
   const tab=toNode('a','',title)
   tab.href='#media/'+slug
   picker.append(tab)
   if(project!==slug){item.remove();continue}
   heading=title
   tab.setAttribute('aria-current','true')
   if(slug==='tavi')item.querySelector('.za-shot').insertAdjacentHTML('afterend','<small>'+t('Illustration of the approval flow','授权流程示意','承認フローの例')+'</small>')
  }
  contents.append(picker)
  view=group
 }else if(key==='photos'||pic){
  heading=t('Photos','相册','アルバム')
  view=album(pic?Number(pic[1]):null)
 }else if(key==='search'){
  heading=t('Search','搜索','検索')
  view=search()
 }else if(key==='ask'||key==='try-tavi'){
  const demo=key==='try-tavi'
  heading=demo?'Tavi · '+t('Demo','模拟演示','デモ'):t('Ask about Zihao','问问子浩','肖子浩に質問')
  view=renderChat(demo?'tavi':'ask',ctx)
 }else view=renderApp(key,ctx)
 $('#window-title').textContent=heading
 contents.append(view)
 dispose=view.dispose
 if(!overlay.open)overlay.showModal()
 contents.scrollTop=0
 const active=contents.querySelector('.picker a[aria-current], .finder input')||overlay.querySelector('.close')
 active.focus({preventScroll:true})
 if(startVideo)contents.querySelector('.za-launch')?.click()
}
function normalize(key){return Object.hasOwn(aliases,key)?aliases[key]:key}
function isDialog(key){
 return apps.includes(key)||/^(?:media\/|screen-)(x-agent|tavi|xpense|xerpaai|uxlink)$/.test(key)||/^photos\/\d+$/.test(key)
}
function visit(route,play=false){
 const key=normalize(route)
 if(!isDialog(key)){
  dismiss()
  if(location.hash==='#'+key)document.getElementById(key)?.scrollIntoView()
  else location.hash=key
  return
 }
 if(location.hash!=='#'+key){
  // One Back returns to the reading position, even after switching previews.
  if(overlay.open)history.replaceState(history.state,'','#'+key)
  else history.pushState({skyDialog:true},'','#'+key)
 }
 present(key,play)
}
function route(){
 const raw=location.hash.slice(1)
 const key=normalize(raw)
 if(isDialog(key))return present(key)
 dismiss()
 if(Object.hasOwn(sections,key)){
  const page=new URL(base+sections[key],location.href)
  page.search=location.search
  location.replace(page)
 }else if(key!==raw)document.getElementById(key)?.scrollIntoView({behavior:'instant'})
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const a=e.target.closest('a')
 if(!a||a.target==='_blank')return
 if(a.dataset.preview){
  e.preventDefault()
  visit('media/'+a.dataset.preview)
 }else if(a.matches('[data-demo],[data-photo]')){
  e.preventDefault()
  visit(a.hasAttribute('data-photo')?'photos/1':'media/x-agent',true)
 }else if(a.getAttribute('href')?.startsWith('#')){
  const key=normalize(a.hash.slice(1))
  if(isDialog(key)||overlay.open){e.preventDefault();visit(key)}
 }
})
addEventListener('hashchange',route)
addEventListener('pagehide',()=>contents.querySelectorAll('video').forEach(v=>v.pause()))
const copy=$('[data-copy]')
const initial=copy.textContent
let timer
copy.onclick=async()=>{
 clearTimeout(timer)
 try{
  await navigator.clipboard.writeText(mail.slice(7))
  copy.textContent=t('Copied','已复制','コピーしました')
  document.dispatchEvent(new Event('portfolio-email-copied'))
 }catch{
  const sel=getSelection()
  sel.selectAllChildren(copy.previousElementSibling)
  copy.textContent=t('Select and copy','请手动复制','手動でコピー')
 }
 timer=setTimeout(()=>copy.textContent=initial,2400)
}
const incoming=new URL(location.href)
const legacy=incoming.searchParams.get('tape')
if(!incoming.hash&&['x-agent','tavi','xpense'].includes(legacy)){
 incoming.hash='media/'+legacy
 incoming.searchParams.delete('tape')
 history.replaceState(null,'',incoming)
}
for(const link of document.querySelectorAll('[data-preview],[data-demo],[data-photo],a[href="#ask"],a[href="#try-tavi"]'))link.setAttribute('aria-haspopup','dialog')
document.documentElement.classList.add('ready')
route()
