import {rack,eject} from './cartridges.js'
import {paintLabel} from './label.js'
import {t,base,names} from '../shared/copy.js'
import {createScene,stops,floor} from './scene.js'
import {createSound} from './sound.js'
import {newRun,step} from './run.js'

const slugs=['x-agent','tavi','xpense']
const words={
 a:t('Jump','跳跃','ジャンプ'),b:t('Demo','试玩','デモ'),start:t('Start / pause','开始或暂停','スタート・一時停止'),
 select:t('Menu','菜单','メニュー'),left:t('Left','向左','左'),right:t('Right','向右','右'),
 up:t('Jump','跳跃','ジャンプ'),down:t('Drop down','跳下平台','降りる'),
 l:t('Previous project','上一款游戏','前の作品'),r:t('Next project','下一款游戏','次の作品')
}
const next=t('Continue','继续','続ける'),again=t('Play again','再来一局','もう一度')
const lists=[names.products,names.cv,names.notes,names.ask,names.contact,names.lab]
const facts=[t('Build an app from a prompt.','用一句话做出应用，预览后发布。','一言でアプリを作って公開。'),
 t('Set up a wallet in a chat.','在聊天里开通钱包，换设备也能接着用。','チャットからウォレットを作成。'),
 t('Retry a paid request safely.','有支付凭证才重试，避免重复付款。','支払いの証明を添えて一度だけ再試行。')]
const button=(id,label='')=>`<button type="button" data-key="${id}" aria-label="${words[id]}" title="${words[id]}">${label}</button>`
const soundLabel=t('Sound','声音','サウンド')

export function mountGame(el,tracks,launch){
 const root=el.closest('#tape')
 const mute=root.querySelector('.sound')
 mute.title=soundLabel;mute.setAttribute('aria-label',soundLabel)
 mute.querySelector('span').textContent=soundLabel
 const sound=createSound()
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let state=newRun(),index=0,menu=false,item=0,visible=true
 const keys=new Map()
 const hit=name=>sound.hit(name)
 el.innerHTML=`<div class="pocket" role="group" aria-label="Zihao Quest">
  ${button('l','L')+button('r','R')}
  <div class="mold"></div>
  <div class="indicator"><i></i>POWER</div>
  <div class="bezel"><div class="lcd-game">
   <canvas width="384" height="216" aria-label="Zihao Quest" tabindex="0"></canvas>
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
  const mode=state.mode
  const labels=menu?[t('Select','选择','選択'),t('OK','确定','決定'),names.back]
    :carts.loaded>=0?[t('Swap','换卡','交換'),words.b,eject]
    :[t('Move','移动','移動'),mode==='paused'||mode==='station'?next:['won','lost'].includes(mode)?again:words.a,words.b]
  el.querySelectorAll('.legend span').forEach((s,i)=>s.lastChild.data=' '+labels[i])
  for(const [n,k] of ['a','b'].entries()){
   keyEl(k).ariaLabel=k.toUpperCase()+' · '+labels[n+1]
   keyEl(k).title=labels[n+1]
  }
  pad.dataset.mode=menu?'menu':carts.loaded>=0?'card':mode
  sound.music(mode==='run'&&!menu&&visible)
  if(menu){
   ui.innerHTML=`<div class="game-box"><b>${words.select}</b><div class="choices">${lists.map((v,i)=>`<button data-item="${i}">${v}</button>`).join('')}</div><button data-act="b">B · ${names.back}</button></div>`
   mark();return
  }
  const ended=['won','lost'].includes(mode)
  const at=['station','won'].includes(mode)
  if(carts.loaded>=0){
   const i=carts.loaded
   ui.innerHTML='<div class="cart-boot"><canvas width="96" height="56"></canvas><h2>'+stops[i]+'</h2><div><button data-act="a">A · '+words.b+'</button><button data-act="b">B · '+eject+'</button></div></div>'
   paintLabel(ui.querySelector('canvas'),i)
   return
  }
  if(mode==='title')ui.innerHTML='<button class="insert" data-act="start">PRESS START</button>'
  else if(mode==='run')ui.innerHTML=`<button class="hold" data-act="start" aria-label="${words.start}">Ⅱ</button>`
  else ui.innerHTML=`<div class="game-box">
   <b>${at?(mode==='won'?'★ ':'')+stops[state.cleared-1]:mode==='lost'?'GAME OVER':t('Paused','暂停','ポーズ')}</b>
   <small>${at?facts[state.cleared-1]:t('Move, jump and find all three games.','收集金币，跳过螃蟹，找到三台游戏机。','コインを集め、3つのゲーム機を探そう。')}</small>
   <div><button data-act="a">A · ${ended?again:next}</button><button data-act="b">B · ${words.b}</button></div>
   </div>`
 }
 function pause(){
  reset()
  if(state.mode==='run')state.mode='paused'
  menu=false
  drawMenu()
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
  if(!menu&&state.mode!=='run'&&k!=='b'){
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
  if(k==='r'||k==='l')return carts.swap(carts.loaded===-1?(k==='r'?0:2):(carts.loaded+(k==='r'?1:2))%3)
  if(carts.loaded>=0){
   if(k==='b')return carts.swap(-1)
   if(k==='a'||k==='start')return demo(carts.loaded)
   if(k==='right'||k==='left')return act(k==='right'?'r':'l')
   return act('select')
  }
  if(k==='b')return demo(index)
  if(state.mode==='run'){
   if(k==='start'){hit('pause');pause()}
   else if(k==='up'||k==='a')state.jump=.15
   else if(k==='down'&&state.y<floor)state.drop=.22
   return
  }
  if(k==='down')return act('select')
  if(['lost','won'].includes(state.mode))state=newRun()
  if(state.mode==='title')hit('start')
  else hit('select')
  canvas.focus({preventScroll:true})
  state.mode='run';drawMenu()
 }
 function press(id,k){
  if(keys.has(id))return
  keys.set(id,k)
  keyEl(k)?.classList.add('pressed')
  act(k)
 }
 function release(id){
  const k=keys.get(id);keys.delete(id)
  if(k&&![...keys.values()].includes(k))keyEl(k)?.classList.remove('pressed')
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
  btn.onclick=e=>{if(!e.detail)act(btn.dataset.key)}
  btn.oncontextmenu=e=>e.preventDefault()
 }
 el.querySelector('[data-menu]').onclick=()=>{canvas.focus({preventScroll:true});act('select')}
 canvas.onclick=()=>act('a')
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
  if(e.key==='Escape'){if(menu)act('select');else pause();return}
  if((e.code==='Enter'||e.code==='Space')&&e.target.closest('a,button'))return
  const k=map[e.code]
  if(!k)return
  if(!menu&&state.mode!=='run'&&['up','down'].includes(k)&&!el.contains(document.activeElement))return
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
 let last=0,time=0,frame=0,painted=null
 function loop(ms){
  frame=0
  if(!visible)return
  frame=requestAnimationFrame(loop)
  if(carts.loaded>=0&&!menu){painted=null;return}
  const still=state.mode!=='run'&&state.mode!=='title'
  if(still&&painted===state.mode)return
  if(ms-last<15||(state.mode!=='run'&&ms-last<40))return
  let dt=Math.min(.06,(ms-last)/1000);last=ms
  if(!menu&&state.mode==='run'){
   const held=[...keys.values()]
   const move=Number(held.includes('right'))-Number(held.includes('left'))
   while(dt>0){
    const d=Math.min(1/120,dt);step(state,d,move,hit);dt-=d;time+=d
   }
   if(state.mode!=='run'){
    if(state.mode!=='lost')select(state.cleared-1)
    reset();drawMenu()
   }
  }else if(state.mode==='title'&&!reduced.matches)time+=dt
  paint(state,time)
  painted=state.mode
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
