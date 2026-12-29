import {base,t} from '../shared/copy.js'

const projects=[
 ['x-agent','X-Agent','studio',t('I built the preview and publishing tools and designed a way to restore saved apps after their sandbox expires.','我做了应用预览和发布工具，设计了源码恢复方案。临时环境回收后，用户还能接着改。','プレビューと公開機能を実装し、環境の削除後もアプリを復元できる仕組みを設計しました。')],
 ['tavi','Tavi','tavi',t('I led the wallet integration for Telegram. People can ask for a quote in chat and approve the trade in the Mini App.','我带队把 Telegram 和钱包接通。用户先在聊天里询价，再到 Mini App 确认交易。','Telegramとウォレットの連携を主導しました。チャットで見積もりを確認し、ミニアプリで取引を承認します。')],
 ['xerpaai','XerpaAI','models',t('I designed the editorial workflow for comparing AI drafts and using readership data to plan the next story.','我设计了编辑选稿和复盘的流程，让编辑对比多个模型的稿件，再根据阅读数据决定下一个选题。','複数のモデルが書いた原稿を比較し、閲覧データを次の企画に生かす編集フローを設計しました。')],
 ['uxlink','UXLINK','discover',t('I led the development of a social graph that lets communities trace invitations and reward members for referrals.','我带队把好友关系做成社交图谱，让社区能查到谁邀请了新成员，按贡献发奖励。','招待経路をたどり、紹介した人に報酬を渡せるソーシャルグラフの開発を率いました。')],
 ['xpense','Xpense',null,t('I implemented HTTP 402 handling in our payment SDK. It retries only once, with proof of payment.','我实现了支付 SDK 的 HTTP 402 处理逻辑。拿到支付凭证后，才允许重试一次。','決済SDKのHTTP 402処理を実装しました。支払い証明がある場合に限り、最大1回再送します。')]
].map(([id,title,file,body])=>({id,title,body,src:file&&'/portfolio/'+file+'.webp'}))

const photos=[
 ['/assets/portrait.webp',t('Zihao Xiao','肖子浩','肖 子浩')],
 ['/world/classic/scrap.webp',t('Paper & film','纸上风景','紙とフィルム')],
 ['/portfolio/studio.webp','X-Agent'],
 ['/world/classic/film.webp','X-Agent · '+t('Cover art','封面','カバー')],
 ['/world/classic/desk-scene.webp',t('Studio','书桌','デスク')],
 ['/portfolio/models.webp','XerpaAI'],
 ['/portfolio/discover.webp','UXLINK'],
 ['/portfolio/tavi.webp','Tavi'],
 ['/portfolio/morning.webp','Morning Tab']
].map(([src,title],i)=>({id:String(i+1),src,title}))

const arrow='<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 5h3v14H4zM7 12l12-7v14z"/></svg>'
const prev='<button data-shift="-1" aria-label="'+t('Previous','上一张','前へ')+'">'+arrow+'</button>'
const next='<button data-shift="1" aria-label="'+t('Next','下一张','次へ')+'">'+arrow+'</button>'
const zoom=t('Enlarge','放大','拡大')
const wheel='<div class="film-wheel"><i><b></b></i></div>'
const paymentFlow=`<div class="film-flow">
 <strong>Xpense <em>×</em> x402</strong>
 <span><b>402</b>${t('Payment required','工具要求付款','支払いが必要')}</span>
 <span><b>0</b>${t('Retries without proof','没有凭证时的重试次数','証明がない場合の再送回数')}</span>
 <span><b>1</b>${t('Max retries with proof','有凭证时最多重试一次','証明がある場合の最大再送回数')}</span>
</div>`

export function cinema(mode,slug=''){
 const node=document.createElement('section')
 node.className='projector'
 const items=mode==='photos'?photos:projects
 let index=Math.max(0,items.findIndex(item=>item.id===String(slug)))
 node.innerHTML=`<div class="film-case">
  <div class="film-gate"><div class="film-aperture"></div></div>
  <div class="film-panel">
   <div class="film-mark" aria-hidden="true">Zihao<i></i></div>
   <div class="film-drive" aria-hidden="true">${wheel}${wheel}</div>
   <div class="film-keys">${prev}<button class="film-zoom" aria-label="${zoom}" title="${zoom}"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg></button>${next}</div>
  </div>
 </div>
 <div class="film-caption" aria-live="polite"></div>
 <dialog class="film-light" aria-label="${zoom}">
  <div class="film-large"></div>
  <div class="film-tools">${prev}<button class="film-close" aria-label="${t('Close','关闭','閉じる')}">×</button>${next}</div>
 </dialog>`
 const $=selector=>node.querySelector(selector)
 const light=$('dialog'),slot=$('.film-aperture'),large=$('.film-large')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const drive=$('.film-drive')
 const frame=document.createElement('div')
 frame.className='film-frame'
 slot.append(frame)
 function show(step){
  frame.querySelector('video')?.pause()
  drive.classList.remove('rolling')
  index=(index+step+items.length)%items.length
  const {id,title,body,src}=items[index]
  if(step){
   if(light.open)history.replaceState({...history.state,slide:id},'')
   else history.replaceState(history.state,'','#'+mode+'/'+id)
   frame.getAnimations?.().forEach(animation=>animation.cancel())
   if(!motion.matches){
    frame.animate([{transform:'translateY('+Math.sign(step)*85+'%)',filter:'blur(6px)'},{transform:'translateY(-1%)',offset:.8},{transform:'none'}],{duration:260,easing:'ease-out'})
    for(const reel of drive.querySelectorAll('i')) reel.style.rotate=(parseFloat(reel.style.rotate||0)+Math.sign(step)*145)+'deg'
   }
  }
  const link=id==='uxlink'?'cv/#uxlink':'work/'+id+'/'
  $('.film-caption').innerHTML=`<h2>${title}</h2>${body?`<a href="${base+link}">${id==='uxlink'?t('My role','我的职责','担当範囲'):t('Case study','完整案例','開発事例')} ↗</a><p>${body}</p>`:''}`
  if(id==='x-agent'){
   const note=t('Silent demo · Historical market data','无声演示 · 历史行情','音声なしのデモ · 過去の相場データ')
   frame.innerHTML=`<video playsinline muted preload="none" aria-label="X-Agent · ${note}" poster="${src}" src="/portfolio/demo.mp4"></video><button class="film-start" aria-label="${t("Play demo","播放演示","デモを再生")}"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M6 3 21 12 6 21Z"/></svg></button>`
   $('.film-caption').insertAdjacentHTML('beforeend','<small>'+note+'</small>')
   const video=frame.firstChild
   const play=$('.film-start')
   play.onclick=()=>{video.controls=true;video.play().catch(()=>{play.hidden=false})}
   video.onplaying=()=>{if(video.isConnected){play.hidden=true;drive.classList.add('rolling')}}
   video.onended=()=>{if(video.isConnected){drive.classList.remove('rolling');play.hidden=false;video.controls=false}}
   video.onpause=()=>{if(video.isConnected)drive.classList.remove('rolling')}
   video.onerror=()=>{if(video.isConnected)frame.innerHTML='<img src="'+src+'" alt="X-Agent">'}
  }else{
   frame.innerHTML=src?`<img draggable="false" alt="${title}" src="${src}">`:paymentFlow
  }
 }
 // Keep one history entry for the enlarged view. Swiping through slides
 // updates that entry instead of consuming another press of Back each time.
 function setZoom(zoomed){
  if(zoomed===light.open)return
  const video=frame.querySelector('video')
  const playing=video&&!video.paused
  if(zoomed){
   large.append(frame)
   light.showModal()
   $('.film-close').focus({preventScroll:true})
  }else{
   slot.append(frame)
   light.close()
   $('.film-zoom').focus({preventScroll:true})
  }
  if(playing)video.play().catch(()=>{})
 }
 function expand(){
  if(light.open){
   if(history.state?.zoom===mode)history.back()
   else setZoom(false)
  }else{
   history.pushState({...history.state,zoom:mode,slide:items[index].id},'')
   setZoom(true)
  }
 }
 node.restoreZoom=()=>{
  if(history.state?.zoom!==mode)return
  const target=items.findIndex(item=>item.id===history.state.slide)
  if(target>=0&&target!==index){index=target;show(0)}
  setZoom(true)
 }
 function restore(){
  if(history.state?.zoom===mode)node.restoreZoom()
  else if(light.open){
   setZoom(false)
   // On return keep the slide the visitor last selected in the enlarged view.
   if(location.hash.startsWith('#'+mode)&&items[index].id!==(location.hash.split('/')[1]||items[0].id))
    history.replaceState(history.state,'','#'+mode+'/'+items[index].id)
  }
 }
 window.addEventListener('popstate',restore)
 light.oncancel=e=>{e.preventDefault();expand()}
 $('.film-close').onclick=$('.film-zoom').onclick=expand
 frame.onclick=e=>{if(!e.target.closest('video,button'))expand()}
 node.querySelectorAll('[data-shift]').forEach(button=>button.onclick=()=>show(Number(button.dataset.shift)))
 let touch
 node.addEventListener('touchstart',e=>{touch=!e.target.closest('video[controls]')&&e.target.closest('.film-gate,.film-large')&&e.touches.length===1?e.touches[0]:null},{passive:true})
 node.addEventListener('touchcancel',()=>{touch=null},{passive:true})
 node.addEventListener('touchend',e=>{
  if(!touch)return
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){
   if(e.cancelable)e.preventDefault()
   show(dx<0?1:-1)
  }
  touch=null
 },{passive:false})
 function keys(e){
  if(!node.isConnected||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.target.closest?.('input,select,textarea,[contenteditable],video')||document.querySelector('dialog[open]:not(.film-light)'))return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}
 }
 window.addEventListener('keydown',keys)
 node.dispose=()=>{
  window.removeEventListener('keydown',keys)
  window.removeEventListener('popstate',restore)
  frame.querySelector('video')?.pause()
  light.close()
 }
 show(0)
 return node
}
