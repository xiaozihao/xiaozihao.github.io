import {installGestures} from './return.js?v=nav1'
import {createScene} from './entry.js?v=motion1'
import {base,lang,t,names,gh,li,mail} from '../shared/copy.js'
import {physics} from './gravity.js?v=motion1'
import {icon} from '../shared/icons.js'
import {renderApp} from '../apps/apps.js?v=apple4'
import {renderChat} from '../conversation/chat.js?v=nav1'

const $=sel=>document.querySelector(sel)
const world=$('#world'), mobile=matchMedia('(max-width:700px)'), motion=matchMedia('(prefers-reduced-motion:reduce)')
const labels={
 ...names,about:t('About','关于我','自己紹介'),products:t('Projects','项目','実績'),lab:t('Lab','开源','開発ラボ'),
 notes:t('Notes','随笔','メモ'),moments:t('Moments','动态','活動'),work:t('Work','合作','協業'),
 blog:t('Blog','博客','ブログ'),photos:t('Photos','相册','写真'),xagent:'X-Agent',xpense:'Xpense',ask:t('Messages','信息','メッセージ'),
 contact:t('Mail','邮件','メール'),github:'GitHub',linkedin:'LinkedIn',search:t('Search','搜索','検索'),
}
const all=['about','products','lab','notes','moments','work','cv','blog','xagent','tavi','xpense','photos','ask','contact','github','linkedin']
const href={cv:base+'cv/',blog:base+'blog/',xagent:base+'work/x-agent/',xpense:base+'work/xpense/',github:gh,linkedin:li}
const target=id=>href[id]?`href="${href[id]}"${href[id].startsWith('https')?' target="_blank" rel="noopener"':''}`:`href="#${id==='tavi'?'try-tavi':id}" data-open="${id}"`
function image(id){
 const n=all.indexOf(id)
 return `<span class="tile" aria-hidden="true" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%"></span>`
}
const icons=keys=>keys.map(id=>`<a class="app" ${target(id)} aria-label="${names[id]||labels[id]}">${image(id)}<b>${labels[id]}</b></a>`).join('')
const selector=`<label class="language"><span>${{en:'English',zh:'简体中文',ja:'日本語'}[lang]}</span>${icon('ChevronDown',13,2.5)}<select aria-label="${names.language}">${Object.entries({en:'English',zh:'简体中文',ja:'日本語'}).map(([v,k])=>`<option value="${v}" ${v===lang?'selected':''}>${k}</option>`).join('')}</select></label>`
const profileName=t('Zihao Xiao','肖子浩','肖 子浩')
const job=names.role
const smallLabel=id=>({contact:names.contact,notes:names.notes,products:names.products,ask:names.ask,work:names.work})[id]||labels[id]
function search(){
 const area=document.createElement('section')
 area.className='spotlight'
 area.innerHTML=`<label>${icon('Search',18)}<input type="search" aria-label="${labels.search}" placeholder="${t('Search projects and apps','搜索项目和应用','プロジェクトとアプリを検索')}"></label><div></div>`
 const input=area.querySelector('input')
 const items=area.querySelector('div')
 function update(){
 const q=input.value.trim().toLowerCase()
 const normalize=v=>v.toLowerCase().replace(/[ ._-]/g,'')
 const results=all.filter(id=>[id,labels[id],smallLabel(id),names[id],id==='ask'?'AI Agent 聊天 问答 chat':null].some(v=>v&&normalize(v).includes(normalize(q))))
 const screens=['UXLINK','XerpaAI'].filter(name=>normalize(name).includes(normalize(q)))
 const projects=screens.map(name=>`<a href="#media/${name.toLowerCase()}" data-screen="${name.toLowerCase()}">${image('products')}${name}<span>›</span></a>`).join('')
 items.innerHTML=projects+results.map(id=>`<a ${target(id)}>${image(id)}${smallLabel(id)}<span>›</span></a>`).join('')||`<p>${t('No matches','没有匹配项','見つかりません')}</p>`
 }
 input.oninput=update
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();items.querySelector('a')?.click()}}
 update()
 return area
}
const lower=id=>lang==='en'?smallLabel(id).toLowerCase():smallLabel(id)
const dock=['about','photos','products','ask','notes','lab','contact','work']
const searchLabel=labels.search
world.innerHTML=`<main class="desktop">
<nav class="menu"><button class="showdesk" title="${names.desktop}" aria-label="${names.desktop}">${icon('PanelsTopLeft',18,2.4)}</button><b id="current"></b><button class="to-desk" data-scene>${t('desk','书桌','デスク')}</button>
<a href="${li}" target="_blank" rel="noopener">linkedin</a><a href="${gh}" target="_blank" rel="noopener">github</a><a href="${base}blog/">${lower('blog')}</a><a href="${base}cv/">${lower('cv')}</a><a href="${mail}">email</a><div></div>
${selector}<button data-open="search" aria-label="${searchLabel}">${icon('Search',17,2.4)}</button><time></time></nav>
<button data-open="about" class="user" aria-label="${names.about}"><img src="/assets/avatar.jpg" alt=""><b>${profileName.toLowerCase()}</b></button>
<section class="phone-home"><header class="status"><button data-scene>${t("‹ desk","‹ 书桌","‹ デスク")}</button>${icon('Wifi',16,2.8)}<time></time>${selector}</header>
<button class="identity" data-open="about"><img src="/assets/avatar.jpg" alt=""><span>${profileName}<small>${names.role}</small></span>${icon('ChevronRight',19,3)}</button>
<div class="grid">${icons(all.slice(0,12))}</div><button class="find" data-open="search">${icon('Search',15,3)}${searchLabel}</button>
<div class="grid base">${icons(all.slice(12))}</div></section>
<section id="windows"></section><nav class="dock">${icons(dock)}</nav></main>
<dialog id="light"><button class="cross" aria-label="${names.close}">${icon('X',20)}</button><button class="prev" aria-label="${names.back}">${icon('ChevronLeft',24)}</button><img alt=""><button class="next" aria-label="${t('Next','下一张','次へ')}">${icon('ChevronRight',24)}</button><span></span></dialog>`
document.body.className='classic'
for(const link of document.querySelectorAll('.dock a')){
 const id=link.dataset.open
 link.querySelector('b').textContent=lower(id)
}
const layer=$('#windows'),opened=new Map(),ctx={lang,base,open:openApp,portrait:'/assets/avatar.jpg',tavi:()=>openApp('tavi')}
let z=5,front='',saved=[],order=[]
const title=(h,p)=>`<h2>${h}</h2><p>${p}</p>`
function html(cls,body){
 const node=document.createElement('section')
 node.className=cls;node.innerHTML=body
 return node
}
function about(){
 const github=`<svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.54-.17.54-.38v-1.49c-2.22.48-2.69-.94-2.69-.94-.36-.92-.88-1.17-.88-1.17-.72-.49.06-.48.06-.48.8.06 1.22.83 1.22.83.71 1.22 1.87.87 2.33.67.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.88.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4.01 0c1.53-1.03 2.19-.82 2.19-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.74-3.65 3.94.29.25.54.74.54 1.49v2.17c0 .21.14.46.55.38A8 8 0 0 0 8 0Z"/></svg>`
 const channels=[[mail,'email',icon('Mail',24,2.1)],[li,'linkedin','<b class="linked">in</b>'],[gh,'github',github],['ask',t('chat','问我','質問'),icon('MessageCircle',24,2.1)],[base+'cv/',t('résumé','简历','経歴書'),icon('FileText',23,2)]]
 return html('intro',`<button class="headshot" data-open="photos" aria-label="${labels.photos}"><img src="/assets/avatar.jpg" alt="${profileName}"></button>
 <h1>${profileName}</h1><p class="alias">${t('肖子浩','Zihao Xiao','Zihao Xiao')} · Haozi</p><p class="role">${job}</p>
 <nav class="social">${channels.map(([url,title,mark])=>`<a ${url==='ask'?target('ask'):'href="'+url+'"'} ${url.startsWith('https')?'target="_blank" rel="noopener"':''}><span>${mark}</span>${title}</a>`).join('')}</nav>
 <section class="letter">
 <h2>${t('hi, i’m zihao','你好，我是子浩','こんにちは、肖子浩です。')}</h2>
 <p>${t('I lead a team of about 10 people across product and engineering. I still write code.','我带着一支约 10 人的产品和研发团队，自己也写代码。','約10人のプロダクト・開発チームを率いながら、自分でもコードを書いています。')}</p>
 <p>${t('At','在','')} <a href="${base}work/x-agent/">X-Agent</a>${t(', I built the preview and publishing tools so customers could change an app and ship it themselves.','，我做了预览和发布工具。客户改完应用，自己就能上线。',' では、利用者が自分でアプリを編集して公開できるように、プレビューと公開機能を作りました。')}</p>
 <p>${t('For','做','')} <a data-open="tavi" href="#try-tavi">Tavi</a>${t(', my team connected Telegram to a wallet. You can ask for a quote in chat and decide whether to trade.',' 时，我带队把 Telegram 和钱包接起来。你在聊天里问价，确认后才会交易。',' では Telegram とウォレットをつなぎ、チャットで見積もりを取り、確認後に取引できるようにしました。')}</p>
 <button data-open="products">${t('see my projects','看看我做的产品','プロジェクトを見る')} →</button></section>
 <section class="letter"><h2>${t('let’s work together','一起做点事','一緒に働きませんか')}</h2><p>${t('I’m looking for my next role in AI or Web3. I’m also open to project work.','我在找 AI 或 Web3 方向的工作，也欢迎带着项目来聊合作。','AI・Web3 分野で次のチームを探しています。プロジェクト単位のご相談も歓迎です。')}</p>
 <button data-open="contact">${names.contact} →</button></section>`)
}

const pictures=[
 ['/assets/portrait.webp',profileName],
 ['/world/classic/scrap.webp',t('paper & film','纸上风景','紙とフィルム')],
 ['/portfolio/studio.webp','X-Agent'],
 ['/world/classic/film.webp','X-Agent · '+t('cover art','封面','カバー')],
 ['/world/classic/desk-scene.webp',t('studio','书桌','デスク')],
 ['/portfolio/models.webp','XerpaAI'],
 ['/portfolio/discover.webp','UXLINK'],
 ['/portfolio/tavi.webp','Tavi'],
 ['/portfolio/morning.webp','Morning Tab']
]
const light=$('#light')
let pos=0
function preview(i){
 pos=(i+pictures.length)%pictures.length
 const [src,caption]=pictures[pos]
 light.querySelector('img').src=src;light.querySelector('img').alt=caption
 light.querySelector('span').textContent=caption
 if(!light.open){
   light.showModal()
   if(!restoring)history.pushState({...history.state,photo:pos},'',location.href)
 }else if(history.state?.photo!==pos)history.replaceState({...history.state,photo:pos},'',location.href)
}
light.onclose=()=>{
 opened.get('photos')?.querySelector('.gallery')?.syncPicture(pos)
 if(history.state?.photo!=null)history.back()
}
$('.cross').onclick=()=>light.close()
$('.prev').onclick=()=>preview(pos-1);$('.next').onclick=()=>preview(pos+1)
light.onclick=e=>{if(e.target===light)light.close()}
function photos(){
 const overview=t('Grid','网格','一覧')
 const node=html('gallery paper',`<header class="albumhead"><h2>${labels.photos}</h2>
 <div class="mode"><button type="button" data-mode="grid" aria-pressed="true">${overview}</button><button type="button" data-mode="flow" aria-pressed="false">Cover Flow</button></div></header>
 <div class="prints">${pictures.map(([url,label],i)=>`<button data-picture="${i}" aria-label="${label}"><img draggable="false" src="${url}" alt="${label}"></button>`).join('')}</div>
 <footer hidden><button class="previous" aria-label="${names.back}">${icon('ChevronLeft',20)}</button><strong></strong><button class="after" aria-label="${t('Next','下一张','次へ')}">${icon('ChevronRight',20)}</button></footer>`)
 const prints=node.querySelector('.prints'),footer=node.querySelector('footer'),shots=[...prints.children]
 let selected=3,flow=false,swipe,skipClick=false
 function pick(i){
  const previous=selected
  selected=(i+shots.length)%shots.length
  shots.forEach((btn,index)=>{
   const n=shots.length,half=Math.floor(n/2)
   const d=(index-selected+n+half)%n-half
   const old=(index-previous+n+half)%n-half
   if(flow&&Math.abs(old-d)>half){
    btn.style.transition='none'
    requestAnimationFrame(()=>requestAnimationFrame(()=>btn.style.removeProperty('transition')))
   }
   btn.style.setProperty('--offset',Math.sign(d)*(d?29+11*Math.abs(d):0)+'cqi')
   btn.style.setProperty('--angle',-Math.sign(d)*59+'deg')
   btn.style.zIndex=n-Math.abs(d)
   btn.style.setProperty('--zoom',d ? .73 : 1)
   btn.tabIndex=flow&&d?-1:0
  })
  footer.querySelector('strong').textContent=pictures[selected][1]
 }
 node.syncPicture=i=>{if(flow)pick(i);else selected=i}
 function switchMode(value){
  flow=value==='flow';node.classList.toggle('flow',flow);footer.hidden=!flow
  node.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===value))
  pick(selected);node.parentElement.scrollTop=0
 }
 node.onclick=e=>{
  const mode=e.target.closest('[data-mode]'),btn=e.target.closest('[data-picture]')
  if(mode)switchMode(mode.dataset.mode)
  if(btn){
   if(skipClick&&e.detail)return
   const index=+btn.dataset.picture
   if(flow&&index!==selected)pick(index)
   else{selected=index;preview(index)}
  }
  if(e.target.closest('.previous'))pick(selected-1)
  if(e.target.closest('.after'))pick(selected+1)
 }
 node.onkeydown=e=>{
  if(flow&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();pick(selected+(e.key==='ArrowLeft'?-1:1));shots[selected].focus({preventScroll:true})
  }
 }
 prints.onpointerdown=e=>{
  skipClick=false
  if(!flow||!e.isPrimary||e.button!==0)return
  swipe={id:e.pointerId,x:e.clientX}
  e.target.setPointerCapture(e.pointerId)
 }
 prints.onpointermove=e=>{
  if(!swipe||e.pointerId!==swipe.id)return
  const dx=e.clientX-swipe.x
  if(Math.abs(dx)>Math.max(34,prints.clientWidth*.115)){
   pick(selected-Math.sign(dx));skipClick=true;swipe.x=e.clientX
  }
 }
 prints.onpointerup=prints.onpointercancel=()=>swipe=null
 return node
}


const credits=document.getElementById('credits')
credits?.remove()
function body(id){
 if(id==='about'){
  const node=about()
  if(credits)node.querySelector('.letter').append(credits)
  return node
 }
 if(id==='photos')return photos()
 if(id==='search')return search()
 if(['ask','tavi'].includes(id))return renderChat(id,ctx)
 const el=renderApp(id,ctx)
 if(id==='products'){
  el.classList.add('media')
  el.insertAdjacentHTML('afterbegin','<h2>'+t('Projects','产品案例','プロダクト')+'</h2>')
  const video=el.querySelector('video')
  video.poster='/world/classic/cinema.webp'
  const launch=el.querySelector('.za-launch')
  const items=[...el.querySelectorAll('.za-project')]
  const picker=document.createElement('nav')
  picker.className='project-picker'
  picker.setAttribute('aria-label',names.products)
  items.forEach((item,i)=>{
   const btn=document.createElement('button')
   btn.textContent=item.querySelector('h2').textContent
   const key=btn.textContent.toLowerCase()
   btn.dataset.project=key
   item.dataset.projectId=key
   btn.setAttribute('aria-pressed',String(i===0))
   btn.onclick=()=>{
    if(i!==0)video.pause()
    items.forEach((other,j)=>{
     other.hidden=i!==j
     picker.children[j].setAttribute('aria-pressed',String(i===j))
    })
    el.closest('.contents').scrollTop=0
    if(!restoring)writeURL()
   }
   picker.append(btn)
   item.hidden=i!==0
  })
  items[0].before(picker)
  launch.insertAdjacentHTML('beforebegin','<div class="monitor" aria-hidden="true"><img src="/portfolio/studio.webp" alt=""></div><b class="vidname">X-Agent</b>')
 }
 if(id==='notes'){
  const doc=html('journal paper',title(t('field notes','开发手记','開発ノート'),t('things I learned shipping AI products','把 AI 产品交到用户手里之后','AIプロダクトを届けて学んだこと')))
  const list=document.createElement('div')
  for(const a of el.querySelectorAll('.za-case')){a.append(a.querySelector('small'));list.append(a)}
  doc.append(list,el.querySelector('.za-btn'));return doc
 }
 return el
}
function move(w,x,y){
 // Leave all controls reachable even after the host pane is narrowed.
 w.style.left=Math.max(0,Math.min(layer.clientWidth-w.offsetWidth,x))+'px'
 w.style.top=Math.max(0,Math.min(layer.clientHeight-w.offsetHeight,y))+'px'
}
function fit(w){
 if(w.hidden||mobile.matches||w.classList.contains('expanded'))return
 if(w.dataset.moved)move(w,w.offsetLeft,w.offsetTop)
 else place(w)
}
function place(w){
 const id=w.dataset.id
 const [x,y]=({about:[.42,.46],notes:[.96,.135],photos:[.12,.47],products:[.48,.57],ask:[.63,.42],contact:[.68,.6]})[id]||[.5,.5]
 move(w,(layer.clientWidth-w.offsetWidth)*x,(layer.clientHeight-w.offsetHeight)*y)
}
function make(id){
 const w=html('sheet',`<header class="bar">
 <span class="lights"><button data-act="close" aria-label="${names.close}">×</button><button data-act="min" aria-label="${names.min}">−</button><button data-act="max" aria-label="${names.max}">+</button></span>
 <button class="back" data-act="min">‹ ${names.desktop}</button><b>${smallLabel(id)}</b><button class="done" data-act="close">${t('Done','完成','完了')}</button>
 </header><div class="contents"></div>`)
 w.dataset.id=id;w.tabIndex=-1;w.setAttribute('role','region');w.setAttribute('aria-label',smallLabel(id))
 w.lastChild.append(body(id));

 if(id==='products'){
   const pane=w.lastChild, scene=pane.querySelector('.cover,.za-demo')
   pane.addEventListener('scroll',()=>{
     if(!motion.matches&&scene)scene.style.setProperty('--depth',Math.min(46,pane.scrollTop*.18)+'px')
   },{passive:true})
 }
 layer.append(w);opened.set(id,w)
 if(id==='products')w.dispatchEvent(new Event('portfolio-projects',{bubbles:true}))
 const bar=w.firstElementChild
 function raise(){
  if(front!==id&&!w.hidden&&!w.dataset.hiding&&!restoring)focusWindow(id)
 }
 w.addEventListener('pointerdown',raise,true)
 w.addEventListener('focusin',raise)
 function expand(){
  if(mobile.matches||w.dataset.hiding)return
  const before=w.getBoundingClientRect()
  interrupt(w)
  w.classList.toggle('expanded')
  fit(w)
  if(motion.matches||!w.animate)return
  const after=w.getBoundingClientRect()
  const dx=before.left+before.width/2-after.left-after.width/2
  const dy=before.top+before.height/2-after.top-after.height/2
  const transform=`translate(${dx}px,${dy}px) scale(${before.width/after.width},${before.height/after.height})`
  w.animate([{transform},{transform:'none'}],{duration:255,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
 bar.onclick=e=>{
 const act=e.target.closest('button')?.dataset.act
 if(act==='max')expand()
 if(act==='min'&&mobile.matches){hide(w,false,true);return}
 if(act==='close'||act==='min')hide(w,act==='close')
 }
 bar.ondblclick=e=>{if(!e.target.closest('button'))expand()}
 bar.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||mobile.matches||w.classList.contains('expanded')||e.target.closest('button'))return
 const startX=w.offsetLeft,startY=w.offsetTop
 const maxX=layer.clientWidth-w.offsetWidth,maxY=layer.clientHeight-w.offsetHeight
 let x=startX,y=startY,pending=0
 bar.setPointerCapture(e.pointerId)
 const draw=()=>{pending=0;w.style.translate=(x-startX)+'px '+(y-startY)+'px'}
 bar.onpointermove=ev=>{
  if(ev.pointerId!==e.pointerId)return
  x=Math.max(0,Math.min(maxX,startX+ev.clientX-e.clientX))
  y=Math.max(0,Math.min(maxY,startY+ev.clientY-e.clientY))
  if(!pending)pending=requestAnimationFrame(draw)
 }
 bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=ev=>{
  if(ev.pointerId!==e.pointerId)return
  cancelAnimationFrame(pending)
  w.style.translate=''
  if(x!==startX||y!==startY){w.dataset.moved='1';move(w,x,y)}
  bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=bar.onpointermove=null
 }
 }
 return w
}
function update(){
 $('#current').textContent=front==='products'?t('Projects','产品案例','プロダクト'):front?lower(front):'zihao'
 for(const [id,w] of opened){w.classList.toggle('top',front===id);w.inert=mobile.matches&&id!==front}
 for(const a of document.querySelectorAll('.dock .app'))a.classList.toggle('lit',opened.has(a.dataset.open))
 $('.phone-home').inert=mobile.matches&&!!front
}
let restoring=false
function writeURL(push=false,closing=false){
 if(restoring)return
 const project=$('.project-picker [aria-pressed=true]')?.dataset.project
 const media=project&&project!=='x-agent'?'media/'+project:'media'
 const key=front==='products'?media:front==='tavi'?'try-tavi':front||'desktop'
 const current=location.hash.slice(1)
 const prev=history.state?.previous
 if(closing&&key===prev){history.back();return}
 const insert=push&&current!==key
 const state={windows:order.slice(),previous:insert?current:prev}
 history[insert?'pushState':'replaceState'](state,'',base+location.search+'#'+key)
}
function focusWindow(id,sync=true){
 if(front && front!==id)opened.get(front)?.querySelectorAll('video').forEach(v=>v.pause())
 front=id
 const w=opened.get(id)
 order=order.filter(k=>k!==id)
 if(w){w.hidden=false;w.style.zIndex=++z;order.push(id)}
 update()
 if(w)fit(w)
 if(sync)writeURL()
}
function interrupt(w){
 const animations=w.getAnimations?.()||[]
 if(!animations.length)return
 const style=getComputedStyle(w)
 const frame={opacity:style.opacity,transform:style.transform}
 for(const a of animations)a.cancel()
 return frame
}
function animate(w,reverse=false,close=false,from){
 if(motion.matches||!w.animate)return
 const key=w.dataset.id,button=$(`${mobile.matches?'.phone-home':'.dock'} [data-open="${key}"]`)
 const nested=mobile.matches&&order.length>1
 const box=w.getBoundingClientRect(),b=button?.getBoundingClientRect()
 const x=b?b.left+b.width/2:innerWidth/2,y=b?b.top+b.height/2:innerHeight
 const target={opacity:1,transform:'none'}
 const shift=`translate3d(${(x-box.x-box.width/2)*.78}px,${(y-box.y-box.height/2)*.78}px,0) scale(.24)`
 const origin={opacity:0,transform:nested?'translate3d(9%,0,0)':close?'scale(.965)':shift}
 return w.animate([from||(reverse?target:origin),reverse?origin:target],{
  duration:nested?205:reverse?(close?152:230):315,
  easing:reverse?'cubic-bezier(.4,0,.8,.5)':'cubic-bezier(.21,.83,.23,1)'
 })
}
function openApp(id,sync=true,instant=false){
 if(href[id]){location.href=href[id];return}
 if(!all.includes(id)&&id!=='search')return
 const prev=opened.get(id)
 const w=prev||make(id),slide=!prev||w.hidden,prior=opened.get(front)
 const from=interrupt(w)
 w.removeAttribute('data-hiding')
 focusWindow(id,false);if(sync)writeURL(true)
 if(!instant&&(slide||from||mobile.matches&&prior!==w)){
  const effect=animate(w,false,false,from)
  if(effect&&mobile.matches&&prior&&prior!==w){
   prior.classList.add('underlay')
   effect.finished.catch(()=>{}).finally(()=>prior.classList.remove('underlay'))
  }
 }
 if(!instant)(id==='search'?w.querySelector('input'):w).focus({preventScroll:true})
}
function hide(w,close=false,toHome=false){
 if(!w||w.dataset.hiding)return
 w.dataset.hiding='1'
 const from=interrupt(w)
 const beneath=mobile.matches&&!toHome&&opened.get(order.at(-2))
 if(beneath)beneath.classList.add('underlay')
 const id=w.dataset.id
 const done=()=>{
 if(toHome){home();return}
 w.querySelectorAll('video').forEach(v=>v.pause());w.hidden=true
 if(close){w.querySelector(".contents").firstElementChild?.dispose?.();w.remove();opened.delete(id)}
 order=order.filter(k=>k!==id)
 if(front===id){
   focusWindow(order.at(-1)||'',false)
   writeURL(false,true)
   opened.get(front)?.focus({preventScroll:true})
 }else{update();writeURL()}
 if(!front)document.querySelector((mobile.matches?'.phone-home':'.dock')+' [data-open="'+id+'"]')?.focus({preventScroll:true})
 }
 const effect=animate(w,true,close,from)
 if(beneath){
  const release=()=>beneath.classList.remove('underlay')
  if(effect)effect.finished.catch(()=>{}).finally(release)
  else release()
 }
 if(effect)effect.onfinish=done;else done()
}
function home(sync=true){
 if(order.length)saved=order.slice()
 for(const w of opened.values()){w.getAnimations?.().forEach(a=>a.cancel());w.removeAttribute("data-hiding");w.hidden=true;w.querySelectorAll('video').forEach(v=>v.pause())}
 order=[];focusWindow('',false);if(sync)writeURL(false,true)
}
$('.showdesk').onclick=()=>{
 if(front){home();return}
 for(const id of saved.length?saved:['about'])openApp(id,false)
 writeURL(true)
}
function showProject(key){
 openApp('products',false)
 const btn=$('.project-picker [data-project="'+key+'"]')
 writeURL(true)
 if(btn?.getAttribute('aria-pressed')==='false')btn.click()
}
world.onclick=e=>{
 if(e.target.closest('[data-scene]')){clearGesture();scene.present();return}
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 const screen=e.target.closest('[data-screen]')
 if(screen){e.preventDefault();showProject(screen.dataset.screen);return}
 const go=e.target.closest('[data-open]')
 if(go&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openApp(go.dataset.open)}
}
world.onchange=e=>{
 if(!e.target.matches('.language select'))return
 const dest=new URL(location.href)
 dest.pathname=e.target.value==='en'?'/':'/'+e.target.value+'/'
 location.assign(dest.href)
}
window.addEventListener('keydown',e=>{
 if(!$('.desk-stage').hidden)return
 if(light.open){if(e.key==='ArrowLeft')preview(pos-1);if(e.key==='ArrowRight')preview(pos+1);return}
 if(e.key==='Escape'&&front)hide(opened.get(front))
 else if(e.key==='Escape'||(e.key==='PageUp'&&!e.target.closest('input,textarea,select')&&!($('.sheet.top .wc-feed')||$('.sheet.top .contents')||$('.phone-home'))?.scrollTop)){
  e.preventDefault();stepBack()
 }
 if((e.key==='k'||e.key==='K')&&(e.metaKey||e.ctrlKey)){e.preventDefault();openApp('search')}
})
const legacyCases={'x-agent':'work/x-agent/',xerpaai:'work/xerpaai/',uxlink:'cv/#uxlink',tavi:'work/tavi/',xpense:'work/xpense/'}
const aliases={hire:'work',credits:'about','zihao-xiao':'about','try-tavi':'tavi',media:'products',pins:'photos','brain-dumps':'notes',projects:'products',stages:'products',results:'about',earlier:'about',approach:'about',activity:'moments',engineering:'lab',leadership:'about',links:'contact'}
function route(first=false,forward=false){
 const key=location.hash.slice(1)
 if(!key){scene.present();return}
 const project=key.match(/^(?:media\/|screen-)(x-agent|tavi|xpense|xerpaai|uxlink)$/)?.[1]
 const album=key.match(/^photos\/(\d+)$/)
 const id=album?'photos':project?'products':Object.hasOwn(aliases,key)?aliases[key]:key
 if(Object.hasOwn(legacyCases,key)){
   const dest=new URL(base+legacyCases[key],location.origin)
   dest.search=location.search
   location.replace(dest.href)
   return
 }
 if(forward)scene.zoom.travel(1,null,false)
 else scene.hide()
 if(key==='media'&&!mobile.matches&&innerWidth>=970&&!opened.size&&!restoring)openApp('about',false,true)
 if(id==='desktop'||id==='desk')home(false)
 else if(all.includes(id)||id==='search')openApp(id,false,first)
 else openApp('about',false,true)
 if(album)opened.get('photos')?.querySelector('[data-picture="'+(Number(album[1])-1)+'"]')?.scrollIntoView({block:'nearest'})
 if(key==='credits'&&credits)credits.open=true
 if(id==='products'){
  const chosen=project||'x-agent'
  const btn=$('.project-picker [data-project="'+chosen+'"]')
  if(btn?.getAttribute('aria-pressed')==='false')btn.click()
 }
 update()
}
function clock(){
 const time=new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'})
 document.querySelectorAll('.menu time,.status time').forEach(el=>el.textContent=time)
}
function focusFront(prior){
 const w=opened.get(front)
 const fallback=prior?world.querySelector((mobile.matches?'.phone-home':'.dock')+' [data-open="'+prior+'"]'):null
 const target=front==='search'&&!mobile.matches?w.querySelector('input'):w||fallback
 target?.focus({preventScroll:true})
}
// Restore the actual window stack, not just the active window.
function restore(initial=false){
 clearGesture()
 const state=history.state
 const returning=!initial&&!scene.zoom.atDesk
 const prior=front
 if(!location.hash){
  if(light.open)light.close()
  scene.present()
  return
 }
 if(light.open&&state?.photo==null)light.close()
 restoring=true
 try{
  const ids=state?.windows
  if(Array.isArray(ids)){
   home(false)
   for(const id of ids)if((all.includes(id)&&!href[id])||id==='search')openApp(id,false,true)
  }
  route(true,returning)
  if(!returning&&front&&front!==prior&&!motion.matches){
   const w=opened.get(front)
   w.animate?.([{opacity:.78,transform:mobile.matches?'translateX(-5%)':'translateY(4px)'},{opacity:1,transform:'none'}],
     {duration:185,easing:'cubic-bezier(.21,.83,.23,1)'})
  }
  if(front==='photos'&&Number.isInteger(state?.photo))preview(state.photo)
  else if(!light.open&&!returning)focusFront(prior)
 }finally{restoring=false}
}
window.addEventListener('popstate',()=>restore())
function canZoomOut(){
 const previous=history.state?.previous
 return previous===''||(previous==null&&order.length<=1)
}
function stepBack(){
 if(light.open||!$('.desk-stage').hidden)return
 if(canZoomOut())scene.present()
 else if(typeof history.state?.previous==='string')history.back()
 else hide(opened.get(front))
}
window.addEventListener('resize',()=>{update();for(const w of opened.values())fit(w)})
window.addEventListener('pageshow',()=>{world.querySelectorAll('select').forEach(s=>s.value=lang)})
if(window.ResizeObserver&&window.IntersectionObserver)physics($('.phone-home .grid'),'.app')
let visited=false
const scene=createScene({world,open:openApp,motion,selector,
 resume(){
  if(!front&&!visited)openApp('about')
  else{writeURL(true);opened.get(front)?.focus({preventScroll:true})}
 },
 leave(){
  visited=true
  world.querySelectorAll('video').forEach(v=>v.pause())
  if(!location.hash)return
  if(history.state?.previous==='')history.back()
  else history.pushState({windows:[]},'',base+location.search)
 }
})
const clearGesture=installGestures(world,scene.zoom,motion,canZoomOut,stepBack)
clock();setInterval(clock,15000)
// Preserve links shared during the cassette and handheld editions.
const incoming=new URL(location.href)
const tape=incoming.searchParams.get('tape')
if(incoming.searchParams.has('home')||['x-agent','tavi','xpense'].includes(tape)){
 if(!incoming.hash&&tape&&['x-agent','tavi','xpense'].includes(tape))incoming.hash='media/'+tape
 if(!incoming.hash&&incoming.searchParams.get('home')==='classic')incoming.hash='desktop'
 incoming.searchParams.delete('tape')
 incoming.searchParams.delete('home')
 history.replaceState(history.state,'',incoming)
}
if(history.state?.windows)restore(true)
else{
 route(true)
 history.replaceState({windows:order.slice()},'',location.href)
 focusFront()
}


let startX,startY
light.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
light.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)preview(pos-Math.sign(dx))
 if(dy>85&&Math.abs(dx)<50)light.close()
},{passive:true})
