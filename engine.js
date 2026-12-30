// Each digit gives a column. P and R mark a descent for one sled,
// B marks a shared descent or two separate descents in one row.
function track(player, rival, effects) {
  const p = Array.from(player, Number)
  const r = Array.from(rival, Number)
  const mats = []
  const boosts = []
  p.forEach((col, i) => {
    if (col === r[i]) mats.push(i)
    if ('PB'.includes(effects[i])) boosts.push([i, col])
    if ('RB'.includes(effects[i]) && col !== r[i]) boosts.push([i, r[i]])
  })
  return { p, r, boosts, mats }
}

export const levels = [
  track('01010', '21212', '.BP..'),
  track('12110', '11122', '.RBP.'),
  track('10001', '10122', 'BB.P.'),
  track('01011', '11112', 'RBP..'),
  track('01211', '21222', '.BBP.'),
  track('10110', '12211', 'BP.B.'),
  track('11010', '12212', 'BP...'),
  track('10111', '21112', '..BBP'),
  track('121110', '222211', '.B.P..'),
  track('121010', '122122', 'BB...P'),
  track('122110', '221121', '.BR..P'),
  track('011111', '112122', '.BP...'),

  track('111110', '122211', 'BR.R.P'),
  track('100000', '101012', '.BR.PP'),
  track('110121', '121122', 'BPR...'),
  track('121210', '122221', 'BBP..R'),
  track('101012', '121210', 'B.BP.R'),
  track('111001', '101012', 'BPB.R.'),
  track('012110', '212212', 'B..R.P'),
  track('1110010', '2112211', '.B.RP.P'),
  track('1011210', '1221222', 'BBP.B.P'),
  track('1110010', '1012212', '.RB.P.P'),
  track('0100110', '1101122', 'RBBPBP.'),
  track('0101010', '2111212', 'R.PBP.P'),

  track('0100000', '2101012', 'R.BP..P'),
  track('1101211', '1212212', '.RPP..P'),
  track('1011112', '1121111', 'B.RB.BP'),
  track('1211011', '1221210', 'BBPB...'),
  track('1001210', '1111012', 'BB..P.R'),
  track('1100010', '1110112', 'B.RBP..'),
  track('0011221', '1001222', '.BPB...'),
  track('1211111', '1012212', '..BBP.P'),
  track('1012122', '1212221', '.RBBP.P'),
  track('1210122', '1221121', 'BBRP.BP'),
  track('1000001', '1100122', '.B.B.P.'),
  track('1122110', '1121122', 'B..B..P'),
]

export function run(level, mat = null) {
  if (mat !== null && !level.mats.includes(mat)) {
    throw new RangeError('Выберите общую клетку маршрутов')
  }
  function speeds(path) {
    let speed = 2
    return path.map((col, row) => {
      if (level.boosts.some(([i, j]) => i === row && j === col)) {
        speed = Math.min(3, speed + 1)
      }
      if (mat === row) speed = Math.max(1, speed - 1)
      return speed
    })
  }
  const ticks = path => path.reduce((total, speed) => total + 4 - speed, 0)
  const p = speeds(level.p)
  const r = speeds(level.r)
  return { p, r, pt: ticks(p), rt: ticks(r) }
}

// Reroute a proven puzzle while preserving shared rows and descents.
export function daily(date) {
  const day = Date.parse(date + 'T00:00:00Z') / 86400000
  let seed = Math.imul(day, 2654435761)
  function pick(options) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return options[Math.floor(seed / 4294967296 * options.length)]
  }
  // Retain published puzzles. Afterwards a step of 17 visits every one of
  // the 24 bases before repeating. Only the layout uses the daily seed.
  const pool = levels.slice(12)
  const elapsed = day - Date.UTC(2026, 11, 30) / 86400000
  const base = elapsed <= 0 ? pick(pool) : pool[elapsed * 17 % pool.length]
  const p = [], r = []
  let a = 0, b = 2
  for (let row = 0; row < base.p.length; row++) {
    const choices = []
    for (let x = 0; x <= 2; x++) {
      for (let y = 0; y <= 2; y++) {
        if (Math.abs(x - a) > 1 || Math.abs(y - b) > 1) continue
        if ((x - y) * (a - b) < 0) continue
        if ((x === y) === base.mats.includes(row)) choices.push([x, y])
      }
    }
    const [nextP, nextR] = pick(choices)
    p.push(nextP)
    r.push(nextR)
    a = nextP
    b = nextR
  }
  const boosts = base.boosts.map(([i, col]) => [i, base.p[i] === col ? p[i] : r[i]])
  return { p, r, boosts, mats: [...base.mats] }
}
