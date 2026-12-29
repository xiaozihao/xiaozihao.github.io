import {t} from '../shared/copy.js'

const tracks=[
 ['x-agent','X-Agent',t('Resume a saved app','接着做昨天的应用','保存したアプリを再開'),t('Restore a dashboard and add a chart.','恢复已保存的看板，给它加一张趋势图。','ダッシュボードを復元し、グラフを追加。')],
 ['tavi','Tavi',t('Ask before trading','先问价，再决定','見積もりを先に確認'),t('Get a quote without moving funds.','换个金额问价，看看确认前能做什么。','金額を変えて、取引前に見積もりを確認。')],
 ['xpense','Xpense',t('When should AI retry?','Agent 该不该重试？','AIは再試行すべき？'),t('See how payment proof changes a retry.','给同一个请求加上支付凭证，比较结果。','支払い証明の有無で処理の違いを比較。')]
]
const marks=['M3 5l10 7L3 19zm10 0 10 7-10 7z','M5 3 21 12 5 21z']
const svg=(d,flip=false)=>`<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" transform="${flip?'translate(24 0) scale(-1 1)':''}" d="${d}"/></svg>`
function cassette(index){
 const name=tracks[index][1]
 const cap='<i class="rivet"></i>'
 const reel='<span class="spool"><i></i></span>'
 const colors=[['#092472','#153db5','#0d61f2','#5ba9ff','#a8d2ff'],['#124439','#077359','#00aa88','#4dd5ac','#90efce'],['#731521','#bf2e2c','#f25220','#ff812b','#ffbd5d']][index]
 const landscape=colors.map((color,i)=>{
  const y=135-i*10
  const path=[
    `M-5 ${y} Q100 ${y-35} 205 ${y-2} T410 ${y-12} V210H-5Z`,
    `M-5 ${y-28} q55 -32 110 0t120 6t115 3t90 5V210H-5Z`,
    `M-5 ${y} L160 ${y-8} L240 ${y-35} L275 ${y-28} L410 ${y-65}V210H-5Z`
  ][index]
  return `<path d="${path}" fill="${color}"/>`
 }).reverse().join('')
 return `<div class="cassette t${index}">${cap.repeat(4)}
 <div class="label"><svg class="print" viewBox="0 0 400 184" preserveAspectRatio="none" aria-hidden="true">
 <circle fill="${index===2?'#ffb11c':'#ff5d23'}" cx="333" cy="70" r="39"/>
 ${landscape}
 </svg>
 <b>${name}</b><span>Zihao Xiao</span>
 <div class="hubs">${reel}<i class="glass"></i>${reel}</div>
 </div>
 <div class="foot"><i></i><i></i>${cap}<i></i><i></i></div>
 </div>`
}
export function mountDeck(host,tabs,launch){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const request=new URLSearchParams(location.search).get('tape')
 let index=Math.max(0,tracks.findIndex(([id])=>id===request))
 const play=t('Play demo','播放演示','デモ再生')
 host.innerHTML=`<div class="chassis">
 <div class="bay"><button class="lid" aria-label="${play}"></button></div>
 <div class="controls">
 <div class="badge"><i>Zihao</i><span class="speaker"></span></div>
 <div class="lcd"><div class="readout" aria-live="polite"></div>
 <div class="meter" aria-hidden="true">${Array.from({length:48},(_,i)=>`<i style="--wave:${12+Math.abs(70*Math.sin(i*.31)*Math.cos(i*.61))}%;--speed:${.18+(i*7%13)*.024}s"></i>`).join('')}</div></div>
 <div class="keys"><button aria-label="${t('Previous project','上个项目','前の作品')}" data-step="-1">${svg(marks[0],true)}</button><button class="play">${svg(marks[1])}${play}</button><button aria-label="${t('Next project','下个项目','次の作品')}" data-step="1">${svg(marks[0])}</button></div>
 </div></div>`
 const lid=host.querySelector('.lid'),lcd=host.querySelector('.readout')
 const change=(next,direction=0)=>{
  index=(next+tracks.length)%tracks.length
  const [,name,title,desc]=tracks[index]
  lid.innerHTML=cassette(index)
  lid.setAttribute('aria-label',name+' · '+play)
  lcd.innerHTML=`<b>${title}</b><small>${desc}</small>`
  if(direction&&!reduce.matches){
   lid.firstChild.animate([{transform:'translateX('+direction*65+'%) rotate(3deg)',opacity:.2},{transform:'translateX('+direction*-1.2+'%) rotate(-.3deg)',opacity:1,offset:.81},{transform:'none'}],{duration:395,easing:'cubic-bezier(.15,.8,.26,1)'})
   lcd.animate([{opacity:.25},{opacity:1}],{duration:210})
  }
  tabs.forEach((tab,i)=>{
   if(i===index)tab.setAttribute('aria-current','true')
   else tab.removeAttribute('aria-current')
  })
  if(direction){
   const u=new URL(location.href)
   u.searchParams.set('tape',tracks[index][0]);history.replaceState(history.state,'',u)
  }
 }
 function step(n){change(index+n,n)}
 function run(){
  host.classList.add('playing')
  launch(index)
 }
 host.querySelector('.play').onclick=run
 for(const btn of host.querySelectorAll('[data-step]'))btn.onclick=()=>step(+btn.dataset.step)
 let grab=null,skipped=false
 lid.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  grab=e.clientX;skipped=false
  lid.setPointerCapture(e.pointerId)
 }
 lid.onpointermove=e=>{
  if(grab==null)return
  const delta=e.clientX-grab
  if(Math.abs(delta)>8)skipped=true
  if(!reduce.matches)lid.firstChild.style.transform='translateX('+delta*.45+'px)'
 }
 lid.onpointerup=e=>{
  if(grab==null)return
  const delta=e.clientX-grab
  grab=null
  if(Math.abs(delta)>40){skipped=true;step(delta<0?1:-1)}
  else lid.firstChild.style.transform=''
 }
 lid.onpointercancel=()=>{grab=null;lid.firstChild.style.transform=''}
 lid.onclick=e=>{if(!skipped||!e.detail)run()}
 tabs.forEach((tab,i)=>tab.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(i===index)run()
  else change(i,Math.sign(i-index))
 })
 change(index)
 // Wind the visible reel with the document. Never intercept vertical scroll.
 if(!reduce.matches){
  let frame=0
  window.addEventListener('scroll',()=>{
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0
    if(!reduce.matches)lid.style.setProperty('--reel',scrollY*.76+'deg')
   })
  },{passive:true})
 }
 return {step,play:run,stop(){host.classList.remove('playing')},get slug(){return tracks[index][0]}}
}
