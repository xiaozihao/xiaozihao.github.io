import {createSound} from './sound.js'
import {mechanism} from './transport.js'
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
 const initial=Math.max(0,tracks.findIndex(([id])=>id===request))
 const play=t('Play demo','播放演示','デモ再生')
 host.innerHTML=`<div class="chassis">
 <div class="bay">
  <div class="transport" aria-hidden="true"><i></i><i></i><span></span></div>
  <button class="lid" aria-label="${play}"><span class="carrier"></span><span class="shield" aria-hidden="true"></span></button>
 </div>
 <div class="controls">
 <div class="badge"><i>Zihao</i><span class="speaker"></span></div>
 <div class="lcd"><div class="readout" aria-live="polite"></div>
 <div class="meter" aria-hidden="true">${Array.from({length:48},(_,i)=>`<i style="--wave:${12+Math.abs(70*Math.sin(i*.31)*Math.cos(i*.61))}%;--speed:${.18+(i*7%13)*.024}s"></i>`).join('')}</div></div>
 <div class="keys"><button aria-label="${t('Previous project','上个项目','前の作品')}" data-step="-1">${svg(marks[0],true)}</button><button class="play">${svg(marks[1])}${play}</button><button aria-label="${t('Next project','下个项目','次の作品')}" data-step="1">${svg(marks[0])}</button></div>
 </div></div>`
 const sound=createSound()
 const toggle=document.querySelector('.sound')
 toggle.onclick=()=>{
  const on=toggle.getAttribute('aria-pressed')!=='true'
  toggle.setAttribute('aria-pressed',String(on))
  sound.enable(on)
  if(on)sound.hit('key')
 }
 const lid=host.querySelector('.lid'),lcd=host.querySelector('.readout')
 const carrier=lid.querySelector('.carrier')
 const playButton=host.querySelector('.play')
 const motor=mechanism(host,reduce,sound,launch)
 let index=initial,loaded=initial,busy=false,queued=false
 function render(i){
  const [,name,title,desc]=tracks[i]
  carrier.innerHTML=cassette(i)
  lid.setAttribute('aria-label',name+' · '+play)
  lcd.innerHTML=`<b>${title}</b><small>${desc}</small>`
  loaded=i
 }
 function select(i){
  tabs.forEach((tab,k)=>{
   if(k===i)tab.setAttribute('aria-current','true')
   else tab.removeAttribute('aria-current')
  })
 }
 function run(){
  if(busy){
   queued=true
   playButton.classList.add('armed')
   return
  }
  motor.start(loaded)
 }
 function stop(){
  queued=false
  playButton.classList.remove('armed')
  motor.stop()
 }
 async function change(next,direction,drag=0){
  stop()
  index=(next+tracks.length)%tracks.length
  select(index)
  const u=new URL(location.href)
  u.searchParams.set('tape',tracks[index][0])
  history.replaceState(history.state,'',u)
  if(busy)return
  busy=true
  host.setAttribute('aria-busy','true')
  // A rapid sequence changes the destination, never piles up animations.
  do{
   await motor.exchange(direction,drag,()=>render(index))
   drag=0
   direction=index===(loaded+1)%tracks.length?1:-1
  }while(loaded!==index)
  busy=false
  host.removeAttribute('aria-busy')
  if(queued)run()
 }
 function step(n,drag=0){
  const key=host.querySelector('[data-step="'+n+'"]')
  motor.press(key)
  change(index+n,n,drag)
 }
 playButton.onclick=run
 for(const btn of host.querySelectorAll('[data-step]'))btn.onclick=()=>step(+btn.dataset.step)
 let grab=null,skipped=false
 lid.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  skipped=false
  grab={x:e.clientX,w:lid.offsetWidth,id:e.pointerId}
  lid.setPointerCapture(e.pointerId)
 }
 function pull(x){return Math.max(-1,Math.min(1,(x-grab.x)/(grab.w*.38)))}
 lid.onpointermove=e=>{
  if(grab?.id!==e.pointerId)return
  if(Math.abs(e.clientX-grab.x)>7)skipped=true
  if(!busy&&skipped)motor.pull(pull(e.clientX))
 }
 lid.onpointerup=e=>{
  if(grab?.id!==e.pointerId)return
  const delta=e.clientX-grab.x,drag=pull(e.clientX)
  grab=null
  if(Math.abs(delta)>40){skipped=true;step(delta<0?1:-1,drag)}
  else if(!busy)motor.release()
 }
 lid.onpointercancel=lid.onlostpointercapture=e=>{
  if(grab?.id!==e.pointerId)return
  grab=null
  if(!busy)motor.release()
 }
 lid.onclick=e=>{if(!skipped||!e.detail)run()}
 tabs.forEach((tab,i)=>tab.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  if(i===index)run()
  else{sound.hit('key');change(i,Math.sign(i-index))}
 })
 render(index)
 select(index)
 // Restoring browser history must not rewrite the entry we just visited.
 function sync(slug){
  const target=Math.max(0,tracks.findIndex(([id])=>id===slug))
  if(target===index)return
  stop()
  index=target
  select(index)
  render(index)
 }
 return {step,play:run,stop,sync,get slug(){return tracks[index][0]}}
}
