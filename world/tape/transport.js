// The cassette rides the bottom-hinged carrier. Only exchange the artwork
// while both tapes are out of the guides, with the drive pins exposed.
export function mechanism(host,reduce,sound,launch){
 const find=s=>host.querySelector(s)
 const lid=find('.lid'),carrier=find('.carrier'),shield=find('.shield')
 const lcd=find('.lcd'),key=find('.play'),bar=document.querySelector('.listen .bar')
 const out='cubic-bezier(.19,.79,.25,1)',snap='cubic-bezier(.58,.04,.9,.46)'
 const shut='rotateX(0deg)',open='rotateX(-22deg)'
 let timeout=0,started=false,raf=0,velocity=0,last=0,phase=0
 const effects=new Set()
 const ease=(transform,easing,offset)=>({transform,easing,offset})
 function motion(el,frames,duration){
  if(reduce.matches||!el.animate)return Promise.resolve()
  const animation=el.animate(frames,{duration})
  effects.add(animation)
  return animation.finished.catch(()=>{}).finally(()=>effects.delete(animation))
 }
 reduce.addEventListener('change',()=>{
  if(reduce.matches)for(const anim of effects)anim.finish()
 })
 function press(button){
  sound.hit('key')
  motion(button,[{transform:'translateY(3px)',offset:0},{transform:'translateY(3px)',offset:.43},{transform:'none'}],140)
 }
 function pull(amount){
  if(reduce.matches)return
  lid.style.transform='rotateX('+(-15*Math.abs(amount))+'deg)'
  carrier.style.transform='translate('+amount*10+'%,'+(-8*Math.abs(amount))+'%) rotate('+amount*3+'deg)'
 }
 function release(){
  if(!lid.style.transform)return
  motion(lid,[ease(lid.style.transform,out,0),{transform:shut}],155)
  motion(carrier,[ease(carrier.style.transform,out,0),{transform:'none'}],155)
  lid.style.transform=carrier.style.transform=''
 }
 async function exchange(dir,drag,swap){
  const from=lid.style.transform||shut,tape=carrier.style.transform||'none'
  lid.style.transform=carrier.style.transform=''
  if(reduce.matches||!lid.animate){swap();sound.hit('latch');return}
  const ms=drag?735:820
  host.classList.add('exchanging')
  sound.hit('eject')
  const door=motion(lid,[
   ease(from,out,0),ease('rotateX(-24deg)',out,.2),ease(open,'linear',.28),
   ease(open,snap,.74),ease(shut,out,.91),ease('rotateX(-1.5deg)',snap,.953),{transform:shut}
  ],ms)
  motion(shield,[{opacity:1},{opacity:.23,offset:.2},{opacity:.23,offset:.74},{opacity:1,offset:.91},{opacity:1}],ms)
  motion(lcd,[{filter:'brightness(1)'},{filter:'brightness(.38)',offset:.23},{filter:'brightness(.38)',offset:.65},{filter:'brightness(1.14)',offset:.85},{filter:'brightness(1)'}],ms)
  await motion(carrier,[
   ease(tape,out,0),ease('translate3d(0,-5%,5px)',snap,.32),
   {transform:`translate3d(${-dir*12}%,-39%,36px) rotate(${-dir*5}deg)`,opacity:1,offset:.7},
   {transform:`translate3d(${-dir*32}%,-76%,55px) rotate(${-dir*9}deg)`,opacity:0}
  ],ms*.44)
  swap()
  const fall=motion(carrier,[
   {transform:`translate3d(${dir*27}%,-73%,42px) rotate(${dir*9}deg)`,opacity:0,easing:out},
   {transform:`translate3d(${dir*8}%,-36%,23px) rotate(${dir*3}deg)`,opacity:1,offset:.37,easing:snap},
   ease('translateY(0)',out,.77),ease('translateY(-2.6%)',snap,.88),{transform:'none'}
  ],ms*.35)
  // The insert sample takes 56ms to reach its second, heavier contact.
  const contact=setTimeout(()=>sound.hit('insert'),Math.max(0,ms*.35*.77-56))
  await Promise.all([fall,door])
  clearTimeout(contact)
  sound.hit('latch')
  host.classList.remove('exchanging')
 }
 // Keep angular velocity and phase through a stop. Use a fixed short segment
 // of tape with a smaller, faster take-up reel.
 function wind(now){
  const dt=Math.min(48,now-last)
  last=now
  const target=started?1:0
  velocity+=(target-velocity)*(1-Math.exp(-dt/(started?95:53)))
  phase=(phase+dt*.22*velocity)%3600
  if(!reduce.matches){
   if(!started||!bar.closest('dialog').open)host.style.setProperty('--angle',phase+'deg')
   if(started)bar.style.setProperty('--angle',phase+'deg')
  }
  if((started||velocity>.015)&&!reduce.matches)raf=requestAnimationFrame(wind)
  else{velocity=0;raf=0}
 }
 function start(index){
  if(started){stop();return}
  started=true
  sound.hit('play')
  host.classList.add('playing')
  key.classList.remove('armed')
  key.setAttribute('aria-pressed','true')
  if(!raf&&!reduce.matches){last=performance.now();raf=requestAnimationFrame(wind)}
  timeout=setTimeout(()=>{if(started)launch(index)},reduce.matches?0:430)
 }
 function stop(){
  clearTimeout(timeout)
  if(!started)return
  sound.hit('stop')
  started=false
  key.setAttribute('aria-pressed','false')
  host.classList.remove('playing')
 }
 return {start,stop,press,exchange,pull,release}
}
