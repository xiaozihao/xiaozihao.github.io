// Sprite rows share a 32 px baseline. The visor, hands, boots and scarf
// move independently so the shell stays crisp even at one pixel per cell.
const colors = {
  '#': '#101934', n: '#29436a', b: '#6586b5', s: '#a8c6e4',
  i: '#dbf0ff', w: '#fffef5', d: '#080f27', v: '#15294a',
  c: '#14dafa', a: '#78fff5', l: '#e1ffff',
  y: '#ffce33', h: '#fff397', g: '#ec891d',
  r: '#ff4429', o: '#ff862e', m: '#b52233',
}

function sprite(...rows) {
  const bands = []
  rows.forEach((row, y) => {
    for (let x = 0, end; x < row.length; x = end) {
      end = x + 1
      while (row[end] === row[x]) end++
      if (row[x] !== '.') bands.push([colors[row[x]], x, y, end - x])
    }
  })
  return (ctx, x, y) => {
    for (const [color, dx, dy, width] of bands) {
      ctx.fillStyle = color
      ctx.fillRect(x + dx, y + dy, width, 1)
    }
  }
}

const helmet = sprite(
  '.......##########',
  '.....##wwwwwwwwww##',
  '...##wwwwwwwwwwwwww##',
  '..#iwwwwwwwwwwwwwwwww#',
  '.#swwwwwwwwwwwwwwwwwww#',
  '.#iwwwwww###########ww#',
  '#siwwww##vvvvvvvvvvv##w#',
  '#siwww#vvbbvvvvvvvvvvv##',
  '#siww#vvsbvvddddddddddv#',
  '#siww#vvbvvdddddddddddv#',
  '#bsiw#vvvvddddddddddddv#',
  '#bsiw#vvvdddddddddddddv#',
  '#nbsi#vvddddddddddddddv#',
  '.#bsiw#vddddddddddddd#i#',
  '.#nbsiw##############i#',
  '..#nbssiiiwwwwwwwwiiis#',
  '...##nbssssiiiiiiiisb#',
  '.....##nnbbbbbbbbb##',
  '.......###########',
)
const ear = sprite(
  '..####',
  '.#iwwi#',
  '#iw###s#',
  '#s#hyy##',
  '#s#yyg##',
  '#b#ggg##',
  '.#b###n#',
  '..#####',
)
const eyes = sprite(
  '.aa....aa',
  '.la....la',
  '.aa....aa',
  '.cc....cc',
  '.cc....cc',
)
const blink = sprite('aaa...aaa')
const happy = sprite('.aa....aa.', 'alla..alla', 'c..c..c..c')
const collar = sprite(
  '.###############',
  '#oyyooooooooooor#',
  '#orrroorrrrrrrrm#',
  '.#mmrrrrrrrmmm##',
  '..##mmmmm#####',
  '....#####',
)
const tail = [
  sprite(
    '.#####.......###',
    '..#yoo#######oo#',
    '...#rrorrrrrrrm#',
    '..#rrrmmmmmmmmm#',
    '.#mmm##########',
    '.####',
  ),
  sprite(
    '..........#####',
    '#####...##ooooo#',
    '.#yoo###orrrrrm#',
    '..#rrorrrrmmmmm#',
    '.#rrrrrmmm#####',
    '#mmmmmm###',
    '#######',
  ),
  sprite(
    '......######',
    '.#####oooooo###',
    '..#yoorrrrrrrro#',
    '...#rrrrmmmmrrm#',
    '..#rrmmm####mmm#',
    '.#mmm###....###',
    '.####',
  ),
]
const lifted = sprite(
  '#####',
  '.#yoo##',
  '..#yrro#',
  '.#mrrrro#',
  '.###mrrro##',
  '....#mrrrro###',
  '.....#mmrrrrro#',
  '......##mmmmrr#',
  '........######',
)
const torso = sprite(
  '..#########',
  '.#nwiiiiiiw#',
  '#nbsiiiiiiiw#',
  '#nbsiwww###i#',
  '#nbsiwww#yh##',
  '#nbsiwww#gy##',
  '.#nbsiwi###s#',
  '..#nnbbsssb#',
  '...########',
)
const glove = sprite(
  '..####',
  '.#nbsb#',
  '.#gyyg#',
  '.######',
  '#iwwwwi#',
  '#swwwis#',
  '#bsiisb#',
  '.######',
)
const fist = sprite(
  '.######',
  '#iwwwwi#',
  '#swwwws#',
  '#bsiisb#',
  '.######',
  '.#gyyg#',
  '.#nbsb#',
  '..####',
)
const elbow = sprite(
  '...###',
  '..#ib#',
  '.#isb#',
  '#ssbn#',
  '#bbn#',
  '.###',
)
const shoe = sprite(
  '.#####',
  '#nsiiw##',
  '#siwwwww#',
  '#bsiiiis#',
  '#nnbbbb#',
  '#######',
)
const kick = sprite(
  '..#####',
  '.#wiisb#',
  '#wwwwsb#',
  '#iwiisb#',
  '#sisbn#',
  '.####',
)

// Feet are phased half a stride apart: push off, tuck, pass, reach.
const step = [
  [2, 26], [0, 26], [-4, 26], [-9, 26],
  [-12, 24], [-11, 22], [-5, 24], [1, 24],
]
const swing = [-4, -2, 0, 2, 4, 2, 0, -2]

export function drawHero(ctx, x, y, time, pose = 'idle', facing = 1) {
  const run = pose === 'run'
  const win = pose === 'win'
  const jump = pose === 'jump'
  const fall = pose === 'fall'
  const stride = Math.floor(time * 16) % 8
  const phase = Math.floor(time * (run ? 12 : 6)) % 4
  let bob = 0
  if (run) bob = [0, 1, 1, 0][stride % 4]
  if (win && phase === 2) bob = 1
  if (pose === 'idle' && time % 2.4 > 1.4) bob = 1
  const handY = 20 + bob - Math.abs(swing[stride]) / 2
  const lean = run || jump ? 2 : 0

  ctx.save()
  ctx.translate(Math.round(x), Math.round(y) - 32)
  if (facing < 0) ctx.scale(-1, 1)
  if (fall) lifted(ctx, -21, 11)
  else tail[phase === 3 ? 1 : phase](ctx, -22, 15 + bob - (run ? 1 : 0))

  if (run) {
    const [fx, fy] = step[(stride + 4) % 8]
    shoe(ctx, fx, fy)
    glove(ctx, 3 - swing[stride], handY)
  } else {
    shoe(ctx, jump ? 3 : 0, jump ? 23 : 26)
    if (win || jump || fall) {
      elbow(ctx, 6, (fall ? 19 : 16) + bob)
      if (fall) fist(ctx, 8, 16 + bob)
    } else glove(ctx, 3, 20 + bob)
  }
  torso(ctx, -6, 20 + bob)
  if (run) {
    const [fx, fy] = step[stride]
    const boot = stride === 4 || stride === 5 ? kick : shoe
    boot(ctx, fx, fy)
  } else if (jump || fall) kick(ctx, -9, jump ? 26 : 24)
  else shoe(ctx, -8, 26)

  collar(ctx, -9 + lean, 17 + bob)
  helmet(ctx, -11 + lean, bob)
  ear(ctx, -13 + lean, 7 + bob)
  if (win) happy(ctx, 1, 9 + bob)
  else if (pose === 'idle' && time % 3.7 > 3.56) blink(ctx, 1, 11 + bob)
  else eyes(ctx, 1 + lean, 8 + bob + (fall ? 1 : 0))

  if (win || jump) fist(ctx, 8, (win ? 12 : 13) + bob)
  if (win) {
    ctx.scale(-1, 1)
    elbow(ctx, 6, 16 + bob)
    fist(ctx, 8, 11 + bob)
  } else if (fall) fist(ctx, -14, 18 + bob)
  else if (run) glove(ctx, -8 + swing[stride], handY)
  else glove(ctx, jump ? -12 : -10, (jump ? 17 : 20) + bob)
  ctx.restore()
}
