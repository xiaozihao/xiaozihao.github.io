import {illustrate} from "./reader-art.js?v=projects3"
import {drawHero} from './hero.js'

const one=selector=>document.querySelector(selector)
const title=one('.paper-title'), home=one('.paper-bar .brand')
const lang=document.documentElement.lang.split('-')[0]
const t=(en,zh,ja)=>({zh,ja})[lang]||en
const hero=document.createElement('canvas')
hero.width=38
hero.height=36
hero.setAttribute('aria-hidden','true')
title.prepend(hero)
const ctx=hero.getContext('2d')
drawHero(ctx,19,34,0)

const select=document.createElement('button')
select.type='button'
select.className='quest-select'
select.setAttribute('aria-haspopup','dialog')
select.setAttribute('aria-label',t('Menu','菜单','メニュー'))
select.textContent=t('Menu','菜单','メニュー')
one('.paper-tools').prepend(select)

const panel=document.createElement('dialog')
panel.className='quest-menu'
panel.setAttribute('aria-labelledby','quest-heading')
panel.innerHTML='<header><b id="quest-heading"></b><button type="button"><kbd>B</kbd></button></header><div class="quest-options"></div>'
panel.querySelector('b').textContent=t('Zihao Quest','子浩的冒险','Zihao Quest')
const avatar=hero.cloneNode()
panel.querySelector('header').append(avatar)
drawHero(avatar.getContext('2d'),19,35,.3,'win')
const close=panel.querySelector('button')
close.append(t('Back','返回','戻る'))
const entries=[
 ['',t('Portfolio','作品集首页','ポートフォリオ')],
 ['#media',t('Projects','项目','作品')],
 ['cv/',t('Résumé','个人简历','職務経歴書')],
 ['blog/',t('Writing','技术文章','技術記事')],
 ['cv/#ask',t('Ask Zihao','问问子浩','子浩に質問')],
 ['#contact',t('Contact','联系','連絡先')],
 ['#lab',t('Open source','开源项目','オープンソース')]
]
const choices=entries.map(([url,name])=>{
 const link=document.createElement('a')
 link.href=home.pathname+url
 link.innerHTML='<kbd aria-hidden="true">A</kbd>'
 link.append(name)
 link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')link.focus({preventScroll:true})})
 if(link.pathname===location.pathname){
  if(!link.hash)link.setAttribute('aria-current','page')
  link.addEventListener('click',()=>panel.close())
 }
 panel.querySelector('.quest-options').append(link)
 return link
})
document.body.append(panel)
function showMenu(){
 if(panel.open)return
 panel.showModal()
 const selected=choices.find(a=>a.hasAttribute('aria-current'))||choices[0]
 selected.focus({preventScroll:true})
}
select.onclick=showMenu
close.onclick=()=>panel.close()

panel.addEventListener('click',e=>{
 if(e.target===panel){
  const rect=panel.getBoundingClientRect()
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)panel.close()
 }
})
window.addEventListener('pageshow',()=>{if(panel.open)panel.close()})
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('textarea,input,select,[contenteditable]'))return
 const key=e.key.toLowerCase()
 if(!panel.open){
  const overlay=one('dialog[open]')
  if(key==='b'&&overlay&&!e.repeat){overlay.close();return}
  if(overlay||one('.lang[open]'))return
  if(key==='arrowleft'||key==='arrowright'){
   const actions=[...document.querySelectorAll('main :is(a[href],button:enabled,summary)')].filter(el=>el.getClientRects().length)
   if(!actions.length)return
   e.preventDefault()
   const direction=key==='arrowleft'?-1:1
   const index=actions.indexOf(document.activeElement)
   const visible=actions.filter(el=>{
    const r=el.getBoundingClientRect()
    return r.top>64&&r.bottom<innerHeight
   })
   const target=index===-1?(visible.length?visible:actions).at(direction>0?0:-1):actions[(index+direction+actions.length)%actions.length]
   target.focus()
   return
  }
  if(e.repeat)return
  if(key==='a'&&e.target.matches('a[href],button,summary'))e.target.click()
  if(key==='m')showMenu()
  if(key==='b')home.click()
  return
 }
 if(key==='b'||key==='m'){if(!e.repeat)panel.close();return}
 const index=choices.indexOf(document.activeElement)
 if(key==='a'&&index!==-1&&!e.repeat)choices[index].click()
 if(!['arrowup','arrowdown','arrowleft','arrowright'].includes(key))return
 e.preventDefault()
 const direction=key==='arrowup'||key==='arrowleft'?-1:1
 choices[index===-1?(direction>0?0:choices.length-1):(index+direction+choices.length)%choices.length].focus()
})
// The interview renders its suggestions and references on demand.
const chat=one('#ask')
if(chat){
 const clean=()=>{
  for(const item of chat.querySelectorAll('button.change-project,a')){
   for(const node of item.childNodes){
    if(node.nodeType===3&&node.data.includes('↗'))node.data=node.data.replace(/ *↗/g,'')
   }
  }
 }
 clean()
 new MutationObserver(clean).observe(chat,{childList:true,subtree:true})
}

illustrate(home,t)
// Only the screen stylesheet includes the console presentation.
const print=matchMedia('print')
function setPrint(){
 for(const el of document.querySelectorAll('.reader-art,.reader-hero,.reader-play,.quest-select,.paper-title canvas')){
  el.hidden=print.matches
 }
}
print.addEventListener('change',setPrint)
setPrint()
