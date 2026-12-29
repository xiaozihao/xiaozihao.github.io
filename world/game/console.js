import {rack,eject} from './cartridges.js?v=projects3'
import {t,base,names} from '../shared/copy.js'
import {createScene,stops} from './scene.js'
import {createSound} from './sound.js'
import {newRun} from './run.js'
import {paintLabel} from './label.js'

const slugs=['x-agent','tavi','xpense']
const projects=[
 [t('AI app builder','AI 应用开发','AIアプリ開発'),
  t('I led editor development and built the tools customers use to preview and publish their own changes.',
    '我带队开发编辑器，负责预览和发布。客户说出想改的地方，确认效果后就能自己上线。',
    'エディタ開発を主導し、プレビューと公開機能を実装。利用者自身で修正を確認し、公開できます。')],
 [t('Telegram AI assistant','Telegram AI 助手','Telegram AIアシスタント'),
  t('I led wallet integration. Users compare quotes in chat and approve each trade separately.',
    '我带队把钱包接入 Telegram。用户在聊天里查余额、比较报价，交易前再由本人确认。',
    'ウォレット連携を主導。チャットで残高やレートを確認し、取引は本人が別途承認します。')],
 [t('Agent payment SDK','Agent 支付 SDK','AIエージェント決済SDK'),
  t('I built HTTP 402 handling. The SDK retries a paid request just once, and only with proof of payment.',
    '我在支付 SDK 里实现了 HTTP 402 处理。Agent 拿到支付凭证后，最多重试一次。',
    'HTTP 402の処理を実装。決済の証明を受け取った場合に限り、リクエストを一度だけ再送します。')]
]
const swap=t('Swap','换卡','切替'), demoLabel=t('Demo','演示','デモ')
const view=t('View projects','查看项目','実績を見る')
const words={
 a:t('Insert','插卡','挿入'),b:t('All','全部','一覧'),start:view,
 select:t('Menu','菜单','メニュー'),left:t('Left','向左','左'),right:t('Right','向右','右'),
 up:t('Up','向上','上'),down:t('Down','向下','下'),
 l:t('Previous project','上一个项目','前の作品'),r:t('Next project','下一个项目','次の作品')
}
const lists=[names.products,names.cv,names.notes,names.ask,names.contact,names.lab]
const button=(id,label='')=>`<button type="button" data-key="${id}" aria-label="${words[id]}" title="${words[id]}">${label}</button>`
const soundLabel=t('Sound','声音','サウンド')

export function mountGame(el,tracks,launch){
 const root=el.closest('#tape')
 const mute=root.querySelector('.sound')
 mute.title=soundLabel;mute.setAttribute('aria-label',soundLabel)
 mute.querySelector('span').textContent=soundLabel
 const sound=createSound()
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const state=newRun()
 let index=0,menu=false,item=0,visible=true
 const keys=new Map()
 const hit=name=>sound.hit(name)
 el.innerHTML=`<div class="pocket" role="group" aria-label="${names.folder}">
  ${button('l','L')+button('r','R')}
  <div class="mold"></div>
  <div class="indicator"><i></i>POWER</div>
  <div class="bezel"><div class="lcd-game">
   <canvas width="384" height="216" aria-label="${names.folder}" tabindex="0"></canvas>
   <div class="game-ui" aria-live="polite"></div>
  </div><div class="inscription">ZIHAO <b>ADVANCE</b></div></div>
  <div class="dpad"><div class="cross"></div>${['up','left','right','down'].map(k=>button(k)).join('')}</div>
  <div class="ab">${button('b','B')+button('a','A')}</div>
  <div class="system">${button('select','<span>SELECT</span>')+button('start','<span>START</span>')}</div>
  <div class="grille">${'<i></i>'.repeat(6)}</div>
 </div>
 <div class="legend"><span><kbd>✚</kbd> ${t('Move','移动','移動')}</span><span><kbd>A</kbd> ${words.a}</span><span><kbd>B</kbd> ${words.b}</span><button data-menu><kbd>SELECT</kbd> ${words.select}</button></div>`
 const pad=el.querySelector('.pocket'),canvas=pad.querySelector('canvas'),ui=pad.querySelector('.game-ui')
 const paint=createScene(canvas)
 const carts=rack(el,tracks,{hit,pause,change:i=>{
  if(i>=0)select(i)
  else{
   const u=new URL(location.href)
   u.searchParams.delete('tape')
   history.replaceState({...history.state,card:-1},'',u)
  }
  drawMenu()
 }})
 const keyEl=k=>pad.querySelector('[data-key="'+k+'"]')
 function select(n,write=true){
  index=(n+3)%3

  if(write){
   const u=new URL(location.href)
   u.searchParams.set('tape',slugs[index])
   history.replaceState({...history.state,card:carts.loaded},'',u)
  }
 }
 function reset(){
  keys.clear()
  pad.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'))
 }
 function drawMenu(){
  const loaded=carts.loaded>=0
  const labels=menu?[t('Select','选择','選択'),t('OK','确定','決定'),names.back]
    :loaded?[swap,demoLabel,eject]:[t('Select','选卡','選択'),words.a,words.b]
  el.querySelectorAll('.legend span').forEach((s,i)=>s.lastChild.data=' '+labels[i])
  el.querySelector('.legend span').hidden=!labels[0]
  for(const [n,k] of ['a','b'].entries()){
   keyEl(k).ariaLabel=k.toUpperCase()+' · '+labels[n+1]
   keyEl(k).title=labels[n+1]
  }
  pad.dataset.mode=menu?'menu':loaded?'card':'title'
  keyEl('start').title=keyEl('start').ariaLabel=loaded||menu?labels[1]:view
  canvas.tabIndex=loaded||menu?-1:0
  canvas.ariaLabel=loaded?stops[carts.loaded]:view
  if(menu){
   ui.innerHTML=`<div class="game-box"><b>${words.select}</b><div class="choices">${lists.map((v,i)=>`<button data-item="${i}">${v}</button>`).join('')}</div><button data-act="b">B · ${names.back}</button></div>`
   mark();return
  }
  if(!loaded){
   ui.innerHTML=`<button class="insert" data-act="start">${view}</button>`
   return
  }
  const i=carts.loaded,[kind,summary]=projects[i]
  ui.innerHTML=`<article class="cart-boot cartridge-${i}">
    <canvas width="96" height="56" aria-hidden="true"></canvas>
    <header><h2>${stops[i]}</h2><strong>${kind}</strong></header>
    <p>${summary}</p>
    <footer><button type="button" data-act="a">A · ${t('View demo','产品演示','デモを見る')}</button>
     <a href="${base}work/${slugs[i]}/">${t('Case study','完整案例','開発事例')}</a></footer>
  </article>`
  paintLabel(ui.querySelector('canvas'),i)
 }
 function pause(){
  reset()
  if(menu){menu=false;drawMenu()}
 }
 function demo(i){
  select(i);pause();hit('select');launch(index)
 }
 const actions=['#media','cv/','blog/','ask','#contact','#lab']
 function visit(i){
  pause()
  if(i===3)root.querySelector('.ask').click()
  else if(actions[i][0]==='#')root.querySelector('a[href$="'+actions[i]+'"]').click()
  else location.assign(base+actions[i])
 }
 function mark(){
  ui.querySelectorAll('[data-item]').forEach((b,i)=>b.classList.toggle('chosen',i===item))
 }
 function act(k){
  if(el.hasAttribute('aria-busy'))return
  if(!menu&&k!=='b'){
   const box=pad.getBoundingClientRect()
   if(box.top<0||box.bottom>innerHeight)pad.scrollIntoView({block:'center'})
  }
  if(k==='select'){
   if(menu){menu=false;drawMenu()}
   else{reset();menu=true;drawMenu()}
   hit('select');return
  }
  if(menu){
   if(k==='b')return act('select')
   if(k==='a'||k==='start')return visit(item)
   item=(item+({down:2,up:-2,left:-1,l:-1}[k]||1)+6)%6;mark();hit('select')
   return
  }
  if(['right','left','l','r'].includes(k)){
   const forward=k==='right'||k==='r'
   return carts.swap(carts.loaded<0?(forward?0:2):(carts.loaded+(forward?1:2))%3)
  }
  if(k==='up'||k==='down')return act('select')
  if(k==='b')return carts.loaded<0?visit(0):carts.swap(-1)
  if(k==='a'||k==='start')return carts.loaded<0?carts.swap(index):demo(carts.loaded)
 }
 function press(id,k){
  if(keys.has(id))return
  keys.set(id,k)
  keyEl(k)?.classList.add('pressed')
  act(k)
 }
 function release(id){
  const k=keys.get(id);keys.delete(id)
  if(k&&![...keys.values()].includes(k)){
   keyEl(k)?.classList.remove('pressed')
  }
 }
 for(const btn of pad.querySelectorAll('[data-key]')){
  btn.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   if(document.activeElement!==canvas)canvas.focus({preventScroll:true})
   btn.setPointerCapture(e.pointerId)
   press(e.pointerId,btn.dataset.key)
  }
  btn.onpointerup=btn.onlostpointercapture=btn.onpointercancel=e=>release(e.pointerId)
  btn.onclick=e=>{if(!e.detail){act(btn.dataset.key)}}
  btn.oncontextmenu=e=>e.preventDefault()
 }
 el.querySelector('[data-menu]').onclick=()=>{canvas.focus({preventScroll:true});act('select')}
 canvas.onclick=()=>{if(carts.loaded<0)act('a')}
 ui.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-item'))visit(+b.dataset.item)
  else act(b.dataset.act)
 }
 const map={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up',Space:'a',KeyA:'a',KeyB:'b',Enter:'start',KeyM:'select',KeyQ:'l',KeyE:'r'}
 const blocked=()=>!visible||root.querySelector('dialog[open]')||el.closest('main').hidden
 window.addEventListener('keydown',e=>{
  if(blocked()||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,select,textarea,[contenteditable]'))return
  if(e.key==='Escape'){if(menu||carts.loaded>=0)act('b');return}
  if((e.code==='Enter'||e.code==='Space')&&e.target.closest('a,button'))return
  const k=map[e.code]
  if(!k)return
  if(!menu&&['up','down'].includes(k)&&!el.contains(document.activeElement))return
  e.preventDefault()
  if(!e.repeat)press(e.code,k)
 })
 window.addEventListener('keyup',e=>release(e.code))
 window.addEventListener('blur',pause)
 window.addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 mute.onclick=()=>{
  const on=mute.getAttribute('aria-pressed')!=='true'
  mute.setAttribute('aria-pressed',String(on))
  sound.enable(on)
  if(on)hit('coin')
 }
 let last=0,time=0,frame=0
 function loop(ms){
  frame=0
  if(!visible)return
  frame=requestAnimationFrame(loop)
  if(carts.loaded>=0||menu||ms-last<40)return
  if(!reduced.matches)time+=Math.min(.06,(ms-last)/1000)
  last=ms
  paint(state,time)
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting
  if(!visible)pause()
  else if(!frame)frame=requestAnimationFrame(loop)
 }).observe(canvas)
 select(0,false);drawMenu();frame=requestAnimationFrame(loop)
 return {play:()=>demo(index),stop:pause,step:n=>demo(index+n),get slug(){return slugs[index]},
  sync(value){
   const i=slugs.indexOf(value)
   if(i>=0)select(i,false)
   const saved=history.state?.card
   const loaded=Number.isInteger(saved)&&saved>=-1&&saved<3?saved:i
   carts.sync(loaded)
   drawMenu()
  }}
}
