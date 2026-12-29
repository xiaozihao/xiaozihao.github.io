// A damped spring returns each shortcut to its slot after a throw.
// Positions in local CSS pixels also work when the preview embeds a scaled frame.
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
export function physics(area, selector, sky=false) {
 let introduced=false
 const pieces=[...area.querySelectorAll(selector)].map((el,i)=>({el,i,x:0,y:0,vx:0,vy:0}))
 let W,H,raf=0,tick=0,held,active=false,hover=0,tilt=0,collisionUntil=0,abort=new AbortController()
 const listen=(el,type,fn)=>el.addEventListener(type,fn,{signal:abort.signal})
 function render(p){
  const angle=clamp(p.vx*.009+(p.x-p.homeX)*.06,-19,19)
  p.el.style.transform='translate3d('+(p.x-p.homeX)+'px,'+(p.y-p.homeY)+'px,0) rotate('+angle+'deg)'
 }
 function frame(now){
  raf=0
  if(!active||reduced.matches||!area.isConnected)return
  const time=clamp((now-tick)/1000,.001,.042)
  tick=now
  const dt=time/5
  for(let step=0;step<5;step++){
   for(const p of pieces){
    if(p===held?.piece&&held.drag)continue
    const goal=p.homeY+(sky?hover*(p.i-1)*6:0)
    p.vx+=((p.homeX-p.x)*69-p.vx*10)*dt
    // At rest the vertical stiffness balances gravity at the original slot.
    p.vy+=((goal-p.y)*110-p.vy*12)*dt
    p.x+=p.vx*dt;p.y+=p.vy*dt
    if(p.x<p.r||p.x>W-p.r){p.vx*=-.55;p.x=clamp(p.x,p.r,W-p.r)}
    if(p.y>H-p.r){p.y=H-p.r;p.vy=-Math.abs(p.vy)*.58}
    if(p.y<p.r&&p.vy<0){p.y=p.r;p.vy*=-.5}
   }
   // End contact forces before spring return, even when icons crossed slots.
   if (!held?.drag && now>collisionUntil) continue
   for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
    const a=pieces[i],b=pieces[j],dx=b.x-a.x,dy=b.y-a.y
    const d=Math.hypot(dx,dy)||.01,gap=a.r+b.r-d
    if(gap<=0)continue
    const nx=dx/d,ny=dy/d
    const impulse=clamp(((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.78,0,1100)
    for(const [p,dir] of [[a,-1],[b,1]]){
     if(p===held?.piece&&held.drag)continue
     p.x+=nx*gap*.5*dir;p.y+=ny*gap*.5*dir
     p.vx+=nx*impulse*dir;p.vy+=ny*impulse*dir
    }
   }
  }
  let moving=false
  for(const p of pieces){
   render(p)
   if(Math.abs(p.vx)+Math.abs(p.vy)>.45 || Math.abs(p.x-p.homeX)>.35 || Math.abs(p.y-p.homeY-(sky?hover*(p.i-1)*6:0))>.35) moving=true
  }
  if(sky){
   tilt+=(hover-tilt)*Math.min(1,time*8)
   area.parentElement.style.setProperty('--drift',tilt*14+'px')
   if(Math.abs(hover-tilt)>.004)moving=true
  }
  if(moving)raf=requestAnimationFrame(frame)
 }
 function wake(){
   if(!raf&&active&&!reduced.matches){tick=performance.now();raf=requestAnimationFrame(frame)}
 }
 function resize(){
  W=area.clientWidth;H=area.clientHeight
  if(!W||!H)return
  for(const p of pieces){
   const {el}=p
   el.style.transform=''
   p.homeX=el.offsetLeft+el.offsetWidth/2;p.homeY=el.offsetTop+el.offsetHeight/2
   p.r=Math.min(el.offsetWidth,el.offsetHeight)*.46
   p.x=p.homeX;p.y=p.homeY;p.vx=p.vy=0
  }
   if(!active||introduced)return
   introduced=true
   if(sky)drop()
   else if(active&&!reduced.matches){
     for(const p of pieces){p.y-=14+Math.floor(p.i/4)*9;p.vy=32;render(p)}
     wake()
   }
 }
 function drop(){
  if(reduced.matches)return
  pieces.forEach((p,i)=>{p.y=-p.r-i*H*.27;p.vy=55;p.vx=(1-i)*125;render(p)})
  wake()
 }
 const size=new ResizeObserver(resize)
 size.observe(area)
 const visible=new IntersectionObserver(([entry])=>{
   active=entry.isIntersecting
   if(active)resize()
   else{held?.piece.el.classList.remove('lifting');held=null;hover=0}
 })
 visible.observe(area)
 listen(reduced,'change',resize)
 function coords(e){
  const b=area.getBoundingClientRect()
  return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
 }
 for(const piece of pieces){
  const el=piece.el
  el.draggable=false
  let suppress=false
  listen(el,'pointerdown',e=>{
   suppress=false
   if(e.button!==0||!e.isPrimary||reduced.matches||(!sky&&innerHeight<=575))return
   const [x,y]=coords(e)
   held={piece,x,y,id:e.pointerId,drag:false,dx:x-piece.x,dy:y-piece.y,last:e.timeStamp}
   el.setPointerCapture(e.pointerId)
  })
  listen(el,'pointermove',e=>{
   if(!held||held.id!==e.pointerId||held.piece!==piece)return
   const [x,y]=coords(e)
   if(!held.drag&&Math.hypot(x-held.x,y-held.y)<7)return
   // A quick downward phone swipe belongs to navigation. A held icon or a
   // sideways throw still belongs to the spring simulation.
   if(!sky&&!held.drag&&e.pointerType==='touch'&&e.timeStamp-held.last<160&&
      y-held.y>Math.abs(x-held.x)*1.3){
    suppress=true;held=null;return
   }
   held.drag=suppress=true;el.classList.add('lifting')
   const dt=Math.max(10,e.timeStamp-held.last)/1000
   const tx=clamp(x-held.dx,piece.r,W-piece.r),ty=clamp(y-held.dy,piece.r,H-piece.r)
   piece.vx=clamp((tx-piece.x)/dt,-1550,1550)
   piece.vy=clamp((ty-piece.y)/dt,-1300,1300)
   piece.x=tx;piece.y=ty;held.last=e.timeStamp
   render(piece);wake()
  })
  function release(e){
   if(held?.id!==e.pointerId)return
   if(e.timeStamp-held.last>90)piece.vx=piece.vy=0
   if(held.drag)collisionUntil=performance.now()+175
   held=null;el.classList.remove('lifting');wake()
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(el,type,release)
  listen(el,'click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false}})
 }
 if(sky){
  listen(area,'pointermove',e=>{if(e.pointerType==='mouse'){hover=clamp(coords(e)[0]/W*2-1,-1,1);wake()}})
  listen(area,'pointerleave',()=>{hover=0;wake()})
  listen(area,'click',e=>{
   if(e.target.closest('a')||reduced.matches)return
   const [x,y]=e.detail?coords(e):[W/2,H/2]
   const ripple=document.createElement('i')
   ripple.className='ripple'
   ripple.style.left=x+'px';ripple.style.top=y+'px'
   area.prepend(ripple)
   const pulse=ripple.animate([{transform:'scale(.05)',opacity:.8},{transform:'scale(1.9)',opacity:0}],{duration:850,easing:'ease-out'})
   pulse.onfinish=()=>ripple.remove()
   drop()
  })
 }
 return ()=>{size.disconnect();visible.disconnect();abort.abort();cancelAnimationFrame(raf)}
}
