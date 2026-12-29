import {drawHero} from './hero.js'
import {paintLabel} from './label.js'

// The same inventory symbols mark filters, journal entries and related sections.
const inks={x:'#1c2146',w:'#fffcef',y:'#ffdb5b',o:'#ed832c',r:'#e74440',b:'#588cff',c:'#82f3ff',s:'#a4b4dc',g:'#26ba8d',l:'#91f69b'}
const items={
 book:[
 '..xxxxxxxx..','.xrrrrrrrox.','xoxwwwwwxrx.','xrxwwwwwxrx.','xrxrrrrrrrx.','xrxrrrrrrrx.',
 'xrxrrrrrrrx.','xoxxxxxxxrx.','xxwwwwwwwxx.','xswwwwwysx..','.xxxxxxxxxx.','.......ox...'
 ],
 shield:[
 '.....xx.....','...xxyyxx...','.xxyywyyyxx.','.xycccccboy.','.xycwccbboy.','.xycccbbbox.',
 '.xyccbbbbox.','..xycbbbox..','..xyybboyx..','...xyyoyx...','....xyox....','.....xx.....'
 ],
 coin:[
 '....xxxx....','..xxyyyyxx..','.xywwyyyox.','xywyoooyyox.','xywoywyoyox.','xyyoywyoyox.',
 'xyyoyyyoyox.','xyyoyyyoyox.','xoyyoooyyox.','.xoyyyyyox..','..xxoooxx...','....xxx.....'
 ],
 bolt:[
 '......xxxx..','.....xwyox..','....xwyox...','...xwyox....','..xwyox.....','.xwyyyyyyyx.',
 '.xxxxyyyox..','....xyyox...','...xyyox....','..xyyox.....','.xyox.......','.xx.........'
 ],
 case:[
 '....xxxx....','...xwwwwx...','...xxxxxx...','.xxxxxxxxxx.','xcccccccccxx','xbbbbbbbbbxx',
 'xxxxxyyxxxxx','xbbbxwwxbbxx','xbbbbxxbbbxx','xbbbbbbbbbxx','.xxxxxxxxxx.','............'
 ],
 glass:[
 '...xxxx.....','.xxccccxx...','.xcwwccbx...','xcwccccbbx..','xcccccbbbx..','xccccbbbbx..',
 '.xccbbbbx...','.xxbbbbxx...','...xxxxxox..','........xox.','.........xox','..........xx'
 ],
 letter:[
 '............','............','.xxxxxxxxxx.','xwsssssssswx','xwxwwwwwwxwx','xwwxwwwwxwwx',
 'xwwwxxxxwwwx','xwwxwwwwxwwx','xwxwwwwwwxwx','xssssssssssx','.xxxxxxxxxx.','............'
 ],
 flag:[
 '.xx.........','xyxxxx......','.xxrrrxx.xx.','.xxwrrwrxrx.','.xxrrwwrrrx.','.xxrrrrrrrx.',
 '.xxxxrrrrrx.','.xx..xxxxx..','.xx.........','.xx.........','xxx.........','............'
 ]
}
function canvas(w,h,cls){
 const el=document.createElement('canvas')
 el.width=w
 el.height=h
 el.className=cls
 el.setAttribute('aria-hidden','true')
 return el
}
export function icon(key){
 const tile=canvas(12,12,'reader-art')
 const ctx=tile.getContext('2d')
 items[key].forEach((row,y)=>[...row].forEach((p,x)=>{
  if(inks[p]){
   ctx.fillStyle=inks[p]
   ctx.fillRect(x,y,1,1)
  }
 }))
 return tile
}
const topics={'执行':'bolt','支付':'coin','安全':'shield','产品':'case'}
const roles={roles:'flag',silu:'case','happy-fair':'case',career:'case',education:'book',skills:'bolt',engineering:'book'}

export function illustrate(home,t){
 const heading=document.querySelector('.cv-title h1,.blog-title h1,.study-mark')
 if(!heading)return
 const banner=document.createElement('div')
 banner.className='reader-cover'
 heading.before(banner)
 banner.append(heading)
 const game=['x-agent','tavi','xpense'].findIndex(s=>location.pathname.endsWith('/work/'+s+'/'))
 if(game>=0){
  const slug=['x-agent','tavi','xpense'][game]
  const label=canvas(96,56,'reader-label')
  paintLabel(label,game)
  const play=document.createElement('a')
  play.className='reader-play'
  play.href=home.pathname+'?tape='+slug
  play.append(label,t('Project card','项目介绍','概要を見る'))
  play.setAttribute('aria-label',t('Project card · ','项目介绍 · ','概要 · ')+heading.textContent)
  banner.append(play)
 }else{
  const hero=canvas(38,36,'reader-hero')
  drawHero(hero.getContext('2d'),19,34,.24,document.querySelector('.cv-title')?'win':'run')
  banner.append(hero)
 }
 for(const el of document.querySelectorAll('.cv-row .rail h2')){
  el.prepend(icon(roles[el.closest('section').id]||'book'))
 }
 for(const el of document.querySelectorAll('.study section h2')){
  const section=el.closest('section')
  const key=section.querySelector('[href^="mailto:"]')?'letter':
   section.querySelector('a')?'book':section.matches('#tests,section+section')?'glass':'flag'
  el.prepend(icon(key))
 }
 for(const el of document.querySelectorAll('.journal .meta span')){
  el.prepend(icon(topics[el.closest('article').dataset.topic]||'book'))
 }
}
