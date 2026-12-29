import {drawHero} from './hero.js'

const alphabet={
 Z:'111111/111111/000111/001110/011100/111111/111111',
 I:'1111/1111/0110/0110/0110/1111/1111',
 H:'110011/110011/111111/111111/110011/110011/110011',
 A:'011110/111111/110011/111111/111111/110011/110011',
 O:'011110/111111/110011/110011/110011/111111/011110',
 Q:'0111100/1111110/1100110/1100110/1101110/1111110/0111111',
 U:'110011/110011/110011/110011/110011/111111/011110',
 E:'111111/111111/110000/111110/110000/111111/111111',
 S:'011111/111111/110000/011110/000011/111111/111110',
 T:'111111/111111/001100/001100/001100/001100/001100',
 '0':'01110/10001/10011/10101/11001/10001/01110',
 '1':'00100/01100/00100/00100/00100/00100/01110',
 '2':'11110/00001/00001/01110/10000/10000/11111',
 '3':'11110/00001/00001/01110/00001/00001/11110',
 '4':'10010/10010/10010/11111/00010/00010/00010',
 '5':'11111/10000/11110/00001/00001/10001/01110',
 '6':'01111/10000/10000/11110/10001/10001/01110',
 '7':'11111/00001/00010/00100/01000/01000/01000',
 '8':'01110/10001/10001/01110/10001/10001/01110',
 '9':'01110/10001/10001/01111/00001/00001/11110',
 '×':'00000/00000/10001/01010/00100/01010/10001'
}
const ink='#122041', cream='#fffdee'
function rect(c,x,y,w,h,col){
 c.fillStyle=col
 c.fillRect(Math.floor(x),Math.floor(y),w,h)
}
function word(c,txt,center,y,scale,gold=false){
 const chars=[...txt].map(letter=>alphabet[letter].split('/'))
 const gap=scale>2?4:2
 const width=chars.reduce((n,char)=>n+char[0].length*scale+gap,-gap)
 let x=Math.round(center-width/2)
 const blocks=[]
 for(const rows of chars){
  for(const [i,row] of rows.entries())for(const run of row.matchAll(/1+/g))
   blocks.push([x+run.index*scale,y+i*scale,run[0].length*scale])
  x+=rows[0].length*scale+gap
 }
 const large=scale>2
 const thick=large?3:1,drop=large?5:1
 for(const [a,b,w] of blocks)rect(c,a-thick,b-thick,w+2*thick,scale+2*thick+drop,ink)
 if(large)for(const [a,b,w] of blocks)rect(c,a,b+drop,w,scale,gold?'#b95119':'#4362b3')
 for(const [a,b,w] of blocks){
  const row=(b-y)/scale
  rect(c,a,b,w,scale,gold?(row>=5?'#ffa920':row>=3?'#ffce2d':'#ffe252'):(row>=6?'#c6e8fc':row>=4?'#e6faff':cream))
  if(large&&row===0)rect(c,a,b,w,1,'#fffbd2')
 }
}
const coinArt=['...####...','..#wwyy#..','.#wyhhyo#.','#wyhoohyo#','#wyhoohyo#','#yyhoohyo#','#yyhoohyo#','#oyhoohyo#','#oyhoohyo#','.#oyhhyo#.','..#oyyo#..','...####...']
const heart=['.###.###.','#wwr#rrr#','#wrrrrrr#','#rrrrrrm#','.#rrrrm#.','..#rrm#..','...#m#...','....#....']
const crab=['.#.......#.','#r#.#.#.#r#','#o#.#.#.#o#','.##rrrrr##.','.#rrwwrwrr#','.#or#rr#ro#','..#oooooo#.','.#.######.#']
const colors={'#':ink,w:cream,y:'#ffcf13',o:'#ed7018',h:'#ffff69',r:'#ff4938',m:'#ba1c3d'}
function sprite(c,rows,x,y,k=1,empty=false){
 rows.forEach((row,i)=>[...row].forEach((cell,j)=>{
  if(cell!=='.')rect(c,x+j*k,y+i*k,k,k,empty&&cell!=='#'?'#405683':colors[cell])
 }))
}
export function sparkle(c,x,y,r,color='#fffcad'){
 rect(c,x-r,y,2*r+1,1,color);rect(c,x,y-r,1,2*r+1,color)
 if(r>2)rect(c,x-1,y-1,3,3,color)
}
function coin(c,x,y,t){
 const tilt=Math.sin(t*4+x*.022)
 if(tilt<-.85){
  rect(c,x-2,y-6,5,12,ink);rect(c,x-1,y-5,3,10,'#ffac10');rect(c,x-1,y-4,1,6,'#ffffa2')
 }else sprite(c,coinArt,x-5,y-6)
 if(tilt>.68)sparkle(c,x+4,y-5,2)
}
function grass(c,x,y,w,h){
 const b=(a,d,e,f,k)=>rect(c,x+a,y+d,e,f,k)
 b(0,0,w,h,'#61354a')
 b(1,3,w-2,h-4,'#a95635')
 for(let i=0;i<w-11;i+=12){
  for(let j=8;j<h-4;j+=10){
   const k=(j%20===8?0:5)+i
   if(k+11>w-1)continue
   b(k+1,j,10,9,'#c56b3f');b(k+2,j,6,2,'#f3994c')
   b(k+8,j+3,3,6,'#a95538');b(k+3,j+5,2,2,'#9c4430')
  }
 }
 b(0,0,w,9,'#164846');b(1,1,w-2,6,'#44b84f');b(1,1,w-2,2,'#cffd4c')
 for(let i=2;i+6<w;i+=7){
  b(i,3,5,2,'#8ae837');b(i+1,7,4,2,'#237939')
  b(i,2,2,1,'#dcff9d')
  if(i%3===0){b(i,8,5,3,'#17553e');b(i+1,7,3,3,'#3aaf36')}
 }
}
function flowers(c,x,y,t){
 for(let i=0;i<5;i++){
  const a=x+i*5, h=3+(i*7)%5
  rect(c,a,y-h,2,h,'#117148');rect(c,a-2,y-h+1,3,2,'#96d630')
  if(i%2===0){
   const f=a+Math.round(Math.sin(t*2+i)),b=y-h-1
   rect(c,f-2,b-1,5,3,cream);rect(c,f-1,b-2,3,5,cream);rect(c,f-1,b-1,3,3,'#ffbc18')
  }
 }
}
function sign(c,x,y){
 const p=(a,b,w,h,k)=>rect(c,x+a,y+b,w,h,k)
 p(-3,-23,6,23,ink);p(-2,-21,3,21,'#b66731')
 p(-13,-27,26,17,ink);p(-11,-25,22,13,'#ffac3b');p(-10,-24,20,2,'#ffde68')
 p(-1,-25,3,10,'#7f3425');p(-5,-22,11,4,'#7f3425');p(-3,-23,7,7,'#7f3425')
 sparkle(c,x,y-20,4,'#fff480')
}
export const towers=[365,878,1460]
export const stops=['X-Agent','Tavi','Xpense']
export const stages=['#235beb','#00a484','#fc7330']
export const floor=186
export const land=[[0, floor,468],[510,floor,487],[1040,floor,212],[1294,floor,460]]
const rafts=[[185,137,62],[570,145,66],[673,108,61],[1100,144,66],[1208,108,80],[1324,142,66]]
export const terrain=[...land,...rafts]
export const tokens=[[112,154],[141,141],[170,133],[216,119],[305,164],[489,126],[549,158],[600,126],[703,90],[810,157],[1018,125],[1133,124],[1247,89],[1357,122],[1414,157]]
export const enemies=[274,779,1184]
export const crabX=(x,t)=>Math.round(x+Math.sin(t*2)*24)
function station(c,x,y,i,lit,t){
 const a=stages[i]
 const p=(u,v,w,h,k)=>rect(c,x+u,y+v,w,h,k)
 p(-18,-5,36,5,ink);p(-16,-4,32,2,'#85b3c1');p(-13,-32,26,28,ink)
 p(-11,-30,22,25,a);p(-10,-29,20,3,cream);p(-7,-15,14,7,ink)
 p(-5,-13,6,2,'#6d8993');p(3,-12,2,2,lit?'#91ff6c':'#ff6f34')
 p(-16,-40,32,23,ink);p(-14,-39,28,20,cream);p(-12,-37,24,16,'#19283c')
 if(lit){
  for(let k=0;k<4;k++)p(-7+k,-30+k,3,3,'#59f5a9')
  for(let k=0;k<8;k++)p(-4+k,-27-k,3,3,'#59f5a9')
 }else{
  p(-4,-35,8,7,'#ffe851');p(-2,-29,4,2,'#ffb81b');p(-1,-25,2,2,'#fff6bc')
  sparkle(c,0,y-48+Math.round(Math.sin(t*4)*2),4)
 }
 c.textAlign='center';c.font='bold 10px monospace'
 const w=Math.ceil(c.measureText(stops[i]).width/2)+4
 p(-w,-68,w*2,15,ink)
 c.fillStyle=cream;c.fillText(stops[i],x,y-57)
}
function title(c,t){
 word(c,'ZIHAO',192,25,6)
 word(c,'QUEST',192,78,4,true)
 for(const [i,[x,y]] of [[77,45],[305,63],[100,93],[281,89],[93,30],[294,32]].entries()){
  sparkle(c,x,y,3+Math.round(Math.cos(i+t*3)*2),i%2?'#fffbc0':'#ffdc39')
 }
}
export function createScene(canvas){
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.imageSmoothingEnabled=false
 const sea=new Image()
 sea.src=new URL('./coast.png',import.meta.url).href
 const background=document.createElement('canvas')
 background.width=440;background.height=216
 sea.onload=()=>background.getContext('2d').drawImage(sea,0,0,440,216)
 return function paint(s,t){
  const c=ctx,opening=s.mode==='title',camera=Math.round(s.camera)
  c.fillStyle='#2398f0';c.fillRect(0,0,384,216)
  if(sea.naturalWidth)c.drawImage(background,-Math.round(17+camera*.023),0)
  for(let i=0;i<8;i++){
   const x=Math.round((461-(6*t+i*43)%490)),y=115+(i*17)%51
   if(x<89||x>305)continue
   rect(c,x,y,3,1,cream);rect(c,x+4,y,3,1,cream)
   rect(c,x+3,y+1,1,1,'#375781')
  }
  c.save()
  c.translate(-camera,0)
  for(const [x,y,w] of land)if(x<camera+384&&x+w>camera){
   grass(c,x,y,w,38)
   for(let u=5;u<w-25;u+=139)flowers(c,x+u,y,t)
  }
  if(opening){
   sign(c,328,floor)
   for(const [x,y] of [[108,166],[134,157],[161,165]])coin(c,x,y+Math.round(Math.sin(t*3+x)*2),t)
   title(c,t)
  }else{
   for(const [x,y,w] of rafts)if(x<camera+384&&x+w>camera)grass(c,x,y,w,16)
   tokens.forEach(([x,y],i)=>{
    if(x<camera-8||x>camera+392||s.coins.has(i))return
    coin(c,x,y+Math.round(Math.sin(t*3+i)*2),t)
   })
   towers.forEach((x,i)=>{if(x>camera-28&&x<camera+412)station(c,x,floor,i,i<s.cleared,t)})
   enemies.forEach((x,i)=>{
    if(s.stomped.has(i)||x<camera-40||x>camera+424)return
    sprite(c,crab,crabX(x,s.elapsed)-11,floor-16,2)
   })
  }
  if(s.grounded)rect(c,Math.round(s.x)-12,s.y-1,24,2,'#16213b66')
  if(!s.invulnerable||Math.floor(t*12)%2===0)
   drawHero(c,Math.round(s.x),Math.round(s.y),t,s.mode==='won'?'win':!s.grounded?(s.vy<0?'jump':'fall'):Math.abs(s.vx)>7?'run':'idle',s.facing)
  for(const p of s.particles)rect(c,p.x,p.y,p.w,p.w,p.color)
  c.restore()
  for(let i=0;i<3;i++)sprite(c,heart,11+i*20,10,2,i>=s.lives)
  sprite(c,coinArt,329,10)
  word(c,'×'+String(s.coins.size).padStart(2,'0'),358,9,2)
 }
}
