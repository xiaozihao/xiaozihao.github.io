// The same live desktop is both the miniature display and the full-size workspace.
// Only read geometry on mount/resize. A frame only changes transforms and opacity.
export function createZoom(room, desk, motion, onEnter, onLeave) {
 const camera=room.querySelector('.camera')
 const screen=room.querySelector('.display')
 const caption=room.querySelector('.welcome'), hint=room.querySelector('.hint')
 let frame,position=0,goal=0,tween,raf=0,last=0,place=0,selection=null
 const limit=x=>Math.min(1,Math.max(0,x))
 const smooth=t=>t*t*(3-2*t)
 function measure(){
  if(room.hidden)return
  camera.style.transform='none'
  const r=screen.getBoundingClientRect(),w=desk.offsetWidth,h=desk.offsetHeight
  frame=r.width&&r.height&&w&&h?{w,h,x:r.left+r.width/2,y:r.top+r.height/2,
    sx:r.width/w,sy:r.height/h}:null
  paint(position)
 }
 function paint(p){
  position=p
  if(!frame)return
  const {w,h,x,y,sx,sy}=frame
  // Uniform lens magnification. Once an edge reaches the viewport, the desktop
  // stays pinned to it while the other axis finishes its travel.
  const zoom=Math.pow(1/Math.min(sx,sy),p)
  const ax=Math.min(1,sx*zoom),ay=Math.min(1,sy*zoom)
  const cx=w/2+(x-w/2)*(1-ax)/(1-sx)
  const cy=h/2+(y-h/2)*(1-ay)/(1-sy)
  const tx=cx-w*ax/2,ty=cy-h*ay/2
  camera.style.transform=`translate3d(${cx-x*zoom}px,${cy-y*zoom}px,0) scale(${zoom})`
  desk.style.transform=p===1?'none':`translate3d(${tx}px,${ty}px,0) scale(${ax},${ay})`
  // Keep portraits and window interiors proportional in tall desktop panes.
  const k=Math.min(ax,ay)
  desk.style.setProperty('--correct-x',k/ax)
  desk.style.setProperty('--correct-y',k/ay)
  desk.style.setProperty('--fill-x',Math.max(ax,ay)/ax)
  desk.style.setProperty('--fill-y',Math.max(ax,ay)/ay)
  const fade=smooth(limit(p/.32))
  caption.style.opacity=1-fade
  caption.style.transform=`translateY(${-14*fade}px)`
  hint.style.opacity=1-smooth(limit(p/.15))
  caption.inert=fade>.98
  hint.inert=p>.14
 }
 function expose(){
  if(room.hidden){room.hidden=false;measure()}
  desk.inert=true
  room.inert=false
 }
 function finish(end,notify){
  cancelAnimationFrame(raf);raf=0;tween=null
  const changed=place!==end
  place=goal=end
  if(!end)expose()
  paint(end)
  room.hidden=room.inert=!!end
  desk.inert=!end
  if(end)desk.style.transform='none'
  if((changed||end&&selection)&&notify){
   if(end)onEnter(selection)
   else onLeave()
  }
  selection=null
 }
 function tick(now){
  raf=0
  if(tween){
   const t=limit((now-tween.time)/tween.duration)
   if(t===1){finish(goal,tween.notify);return}
   const a=tween.from
   const f=tween.smooth?smooth(t):1-(1-t)**3
   paint(a+(goal-a)*f)
  }else{
   const mix=1-Math.exp(-Math.min(48,Math.max(1,now-last))/42)
   paint(Math.abs(goal-position)<.0005?goal:position+(goal-position)*mix)
   if(position===goal)return
  }
  last=now
  raf=requestAnimationFrame(tick)
 }
 function schedule(){
  if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function travel(end,id=null,notify=true){
  selection=id
  if(motion.matches||Math.abs(position-end)<.002){finish(end,notify);return}
  expose()
  goal=end
  const distance=Math.abs(end-position)
  const smoothStart=distance>.62
  tween={time:performance.now(),from:position,smooth:smoothStart,notify,
    duration:smoothStart?(end?590:540)*Math.sqrt(distance):Math.max(150,480*Math.sqrt(distance))}
  schedule()
 }
 function scrub(value){
  if(motion.matches)return
  if(tween){selection=null;tween=null}
  expose()
  goal=limit(value)
  schedule()
 }
 // On reversal start from the visible frame, not the remaining inertia.
 function nudge(delta){
  const origin=tween||(goal-position)*delta<0?position:goal
  scrub(origin+delta)
 }
 function snap(end){finish(end,false)}
 window.addEventListener('resize',measure)
 motion.addEventListener('change',()=>{if(motion.matches)travel(goal>=.5?1:0)})
 measure()
 return {travel,scrub,nudge,snap,get atDesk(){return room.hidden},get value(){return tween?position:goal},
   get moving(){return !!tween||!!raf}}
}
