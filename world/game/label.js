// Original cartridge labels drawn in 96 × 56 pixel space.
const art=[
 [
 '........##........',
 '.......#ww#.......',
 '......#wbbw#......',
 '.....#wbccbw#.....',
 '.....#wbccbw#.....',
 '....#rwwbbwwr#....',
 '....#rwwwwwwr#....',
 '....#rwswwswr#....',
 '...#rrwswwswrr#...',
 '..#rr#wswwsw#rr#..',
 '..#r##ssssss##r#..',
 '..##..######..##..',
 '......royyor......',
 '.......oyyo.......',
 '.......oyyo.......',
 '........yy........'
 ],[
 '.........#........',
 '........#y#.......',
 '.......#yyy#......',
 '........###.......',
 '.........#........',
 '....##########....',
 '...#wwwwwwwwww#...',
 '...#wssssssssw#...',
 '..##w########w##..',
 '.#b##cc####cc##b#.',
 '.#b##cc####cc##b#.',
 '..##w########w##..',
 '...#wwwwwwwwww#...',
 '....##ssssss##....',
 '......######......',
 '......#rroor#.....'
 ],[
 '....##########....',
 '..##yyyyyyyyyy##..',
 '.#yyrrrrrrrrrryy#.',
 '.#yroooooooooory#.',
 '.#yrmmmmmmmmmmry#.',
 '.#y############y#.',
 '.#yyyyy####yyyyy#.',
 '.#####y#ww#y#####.',
 '.#yrmmy#yy#ymmry#.',
 '.#yromy####ymory#.',
 '.#yrommyyyymmory#.',
 '.#yrmmmmmmmmmmry#.',
 '.#yyyyyyyyyyyyyy#.',
 '..##############..'
 ]]
const colors={'#':'#151537',w:'#fffbdc',s:'#9fc7ff',b:'#2670ce',y:'#ffe333',o:'#fb8a20',r:'#f34532',c:'#4eeefc',m:'#a13134'}
export function paintLabel(canvas,i){
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const [sky,glow,far,near]=[
  ['#14359c','#bdf2ff','#6170dc','#283278'],
  ['#136c72','#adffc9','#2eaf96','#105c68'],
  ['#a22645','#ffd466','#f68236','#ac3038']
 ][i]
 const bg=c.createLinearGradient(0,5,0,52)
 bg.addColorStop(0,sky);bg.addColorStop(1,glow)
 rect(0,0,96,56,bg)
 for(let y=0;y<52;y++){
  const radius=Math.round(Math.sqrt(Math.max(0,22**2-(y-39)**2)))
  if(y%5!==0)rect(48-radius,y,radius*2,1,glow)
 }
 for(let x=0;x<96;x+=2){
  const a=Math.floor(34+7*Math.sin(x*.12)+3*Math.cos(x*.23))
  rect(x,a,2,56-a,far)
  const b=Math.floor(43+5*Math.sin(x*.25)+6*Math.cos(x*.14))
  rect(x,b,2,56-b,near)
 }
 for(let j=0;j<19;j++){
  const x=1+(j*29+4)%93,y=1+(j*31)%52
  rect(x,y,1,1,'white')
  if(j%4===0){rect(x-2,y,5,1,'#fff883');rect(x,y-2,1,5,'#fff883')}
 }
 art[i].forEach((row,y)=>[...row].forEach((p,x)=>{
  if(colors[p])rect(30+x*2,22+y*2,2,2,colors[p])
 }))
}
