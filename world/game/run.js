import {towers, floor, terrain, tokens, enemies, crabX} from './scene.js'

export function newRun(){
 return {mode:'title',camera:0,x:58,y:floor,grounded:true,facing:1,vx:0,vy:0,
  coins:new Set(),stomped:new Set(),cleared:0,invulnerable:0,lives:3,
  elapsed:0,particles:[],grace:.1,jump:0,drop:0}
}

function burst(s,x,y,color){
 for(let i=0;i<9;i++)s.particles.push({x,y,w:1+i%3,color:i%2?color:'#fffbc2',
  dx:Math.sin(i*3.5)*47,dy:Math.cos(i*3.5)*53-46,left:.31})
}
export function step(s,dt,move,hit){
 if(s.mode!=='run')return
 s.elapsed+=dt
 s.invulnerable=Math.max(0,s.invulnerable-dt)
 s.grace=s.grounded?.1:s.grace-dt
 s.drop-=dt
 if(move)s.facing=move
 s.vx+=(move*130-s.vx)*Math.min(1,dt*(s.grounded?23:13))
 s.x=Math.min(1645,Math.max(14,s.x+s.vx*dt))
 if(s.grace>0&&s.jump>0){
  s.vy=-353;s.grace=0;s.jump=0;hit('jump')
  burst(s,s.x,s.y,'#96ee72')
 }
 s.jump-=dt
 s.vy+=896*dt
 const next=s.y+s.vy*dt
 const ground=terrain.find(([x,y,w])=>s.x>x-5&&s.x<x+w+5&&s.y<=y&&next>=y&&(y===floor||s.drop<=0))
 if(ground&&!s.grounded&&s.vy>190)hit('land')
 s.grounded=!!ground
 s.y=ground?ground[1]:next
 if(ground)s.vy=0
 s.camera+= (Math.min(1364,Math.max(0,s.x-132))-s.camera)*dt*9
 for(const p of s.particles){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=320*dt;p.left-=dt}
 s.particles=s.particles.filter(p=>p.left>0)
 tokens.forEach(([x,y],i)=>{
  if(!s.coins.has(i)&&Math.abs(x-s.x)<16&&Math.abs(y-(s.y-16))<20){
   hit('coin');burst(s,x,y,'#ffbe00');s.coins.add(i)
  }
 })
 const crab=enemies.findIndex((x,i)=>!s.stomped.has(i)&&Math.abs(crabX(x,s.elapsed)-s.x)<18&&s.y>=floor-16)
 if(crab>=0&&s.vy>0&&s.y<floor-5){
  s.stomped.add(crab);s.vy=-254;burst(s,s.x,s.y,'#ff6021');hit('coin')
 }else if(s.y>236||(crab>=0&&!s.invulnerable)){
  hit('hurt')
  s.lives--
  if(!s.lives){s.mode='lost';return}
  s.invulnerable=1.55
  if(s.y>236){
   s.x=s.cleared?towers[s.cleared-1]+18:58
   s.camera=Math.max(0,s.x-132);s.y=floor;s.vx=s.vy=0;s.grounded=true
  }else{s.vy=-193;s.vx=-s.facing*105;s.grounded=false}
 }
 if(s.x>=towers[s.cleared]&&s.grounded){
  s.mode=++s.cleared===towers.length?'won':'station'
  s.vx=0;hit(s.mode==='won'?'finish':'checkpoint')
 }
}
