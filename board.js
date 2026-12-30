import { boost, mat, finish } from './art.js'

const track = document.querySelector('#track')
const lines = document.querySelector('#lines')
const nodes = document.querySelector('#nodes')
const sleds = ['p','r'].map(key => document.getElementById(key))
document.querySelector('#finish').innerHTML = finish

// One cubic curve per segment. Interpolate on the same curves during the race.
function route(level, key) {
  const side = key === 'p' ? -1 : 1
  const cols = level[key]
  const points = [200 + side * 98]
  cols.forEach((c, i) => {
    points.push(200 + (c - 1) * (94 + i * 3) + (level.mats.includes(i) ? side * 8 : 0))
  })
  points.push(points[points.length - 1])
  return points
}
function path(points, h) {
  return points.map((x, i) => i === 0 ? `M${x} 0` :
    `C${points[i-1]} ${(i-.57)*h} ${x} ${(i-.43)*h} ${x} ${i*h}`).join(' ')
}
let routes, step
export function draw(level, selected, t, racing = false) {
  const n = level.p.length
  routes = [route(level,'p'), route(level,'r')]
  step = 100 / (n+1)
  track.style.setProperty('--step',step+'cqh')
  const h = 480 / (n + 1)
  lines.setAttribute('viewBox','0 0 400 480')
  lines.innerHTML = [
    [24, ['#76a4d066','#76a4d066']], [20, ['#fff','#fff']],
    [14, ['#df3049','#1367da']], [10, ['#ff6060','#319fff']],
    [3, ['#ffb2a0','#a8e3ff']]
  ].map(([w, colors]) => routes.map((points,i) =>
    `<path d="${path(points,h)}" fill="none" stroke="${colors[i]}" stroke-width="${w}" stroke-linecap="round"
      ${w === 3 ? 'stroke-dasharray="8 12"' : ''}/>`).join('')).join('')
  const items = []
  for (let j = 0; j < n; j++) {
    const pos = (x,extra='') => `style="left:${x/4}%;top:${step*(j+1)}%;${extra}"`
    for (const [i,key] of ['p','r'].entries()) {
      const c = level[key][j]
      const fast = boosted(level, key, j)
      if (level.mats.includes(j)) {
        if (i) continue
        const chosen = selected === j
        const label = t('Коврик, участок ','Mat, section ') + (j+1) + (fast ? t(', спуск',', boost') : '')
        const marker = chosen ? mat : racing ? '' : '<span></span>'
        const content = fast && marker ? `<i class="pair">${marker}${boost}</i>` : fast ? boost : marker
        // Grow each half of the touch target up to the midpoint to its neighbour.
        const k = level.mats.indexOf(j)
        const room = `--before:${j-(level.mats[k-1] ?? -n)};--after:${(level.mats[k+1] ?? 2*n)-j}`
        items.push(`<button class="slot node ${chosen?'chosen':''}" ${pos(200+(c-1)*(94+j*3),room)}
          data-row="${j}" aria-pressed="${chosen}" aria-label="${label}" ${racing?'disabled':''}>
          ${content}</button>`)
      } else {
        items.push(`<div class="node ${key} ${fast?'ramp':'dot'}" ${pos(routes[i][j+1])}>${fast?boost:''}</div>`)
      }
    }
  }
  nodes.innerHTML = items.join('')
  track.classList.toggle('running', racing)
  track.classList.remove('finished')
  track.classList.toggle('ready', !racing && selected !== null)
  track.classList.toggle('long', n>5)
  sleds.forEach((el,i) => {
    el.style.left = routes[i][0]/4 + '%'
    el.style.top = '0%'
    el.style.marginTop = ''
    el.style.zIndex = '3'
    el.classList.remove('sliding')
    el.querySelector('img').style.transform = ''
    el.querySelector('b').textContent = i ? t('Соперник','Rival') : t('Вы','You')
  })
}

export function boosted(level,key,j) {
  return level.boosts.some(([r,c]) => r===j && c===level[key][j])
}

// Keep sleds abreast on shared lanes. At a crossover the trailing sled
// briefly lifts over its neighbour, without changing either section time.
const locations = [{}, {}]
function separate() {
  const dx = locations[1].x - locations[0].x
  const dy = locations[1].y - locations[0].y
  const side = Math.max(-1,Math.min(1,dx/4))
  const gap = Math.max(0,1-Math.abs(dy)/16)
  const spread = side * Math.max(0,12-Math.abs(dx)) * gap / 2
  const lift = 13 * (1-side*side) * gap
  sleds.forEach((el,i) => {
    const {x,y} = locations[i]
    el.style.left = x + (i ? spread : -spread) + '%'
    el.style.top = y + '%'
    el.style.marginTop = (i === (dy < 0 ? 1 : 0) ? -lift : 0) + 'cqw'
    el.classList.toggle('right',i ? dx >= 0 : dx < 0)
  })
}

// Both racers have an identical unscored approach to the first section.
export function position(i, speeds, time) {
  const el = sleds[i]
  const points = routes[i]
  let j = -1, duration = 1
  while (time >= duration && j < speeds.length) {
    time -= duration
    duration = 4 - speeds[++j]
  }
  const done = j === speeds.length
  el.classList.toggle('sliding',!done)
  const a = done ? 0 : time/duration
  const b = a*a*(3-2*a)
  const delta = done ? 0 : points[j+2] - points[j+1]
  const x = points[j+1] + delta*b
  const y = (j+1 + a*(1.29-0.87*a+0.58*a*a))*step
  locations[i].x = x/4
  locations[i].y = y
  if (i === 1) separate()
  el.style.zIndex = 3 + Math.round(y*10)
  el.querySelector('img').style.transform = `rotate(${-delta*.48*a*(1-a)}deg)`
  return j
}

// Mark the exact sections mentioned in the post-race explanation.
export function highlight(result) {
  track.classList.add('finished')
  if (result.pt===result.rt) return
  const fox = result.pt < result.rt
  const points = routes[fox ? 0 : 1]
  const other = routes[fox ? 1 : 0]
  const matRow = Number(nodes.querySelector('.chosen')?.dataset.row)
  const h = 480 / (result.p.length+1)
  result.p.forEach((s,i) => {
    if (fox ? s<=result.r[i] : s>=result.r[i]) return
    const last = i===result.p.length-1
    // Keep the section number clear of the mat, boosts and finished sleds.
    const x0 = points[i+1], x1 = points[i+2]
    const side = last && x0!==200 ? Math.sign(200-x0) :
      x0+x1 < other[i+1]+other[i+2] ? -1 : 1
    const offset = Math.abs(x1-x0)<20 ? side*43 : 0
    const t = last ? .18 : matRow===i ? .60 : matRow===i+1 ? .40 : .5
    const x = x0 + (x1-x0)*t + offset
    const y = (i+1+t)*h
    const color = fox ? '#e32843' : '#166ada'
    lines.insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y})">
      ${offset ? `<path d="M0 0H${-offset}" stroke="${color}" stroke-width="3"/>` : ''}
      <circle r="13" fill="${color}" stroke="white" stroke-width="2.5"/>
      <text fill="white" text-anchor="middle" font-size="17" font-weight="1000" y="6">${i+1}</text>
    </g>`)
  })
}
