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
    const pos = x => `style="left:${x/4}%;top:${step*(j+1)}%"`
    for (const [i,key] of ['p','r'].entries()) {
      const c = level[key][j]
      const fast = boosted(level, key, j)
      if (level.mats.includes(j)) {
        if (i) continue
        const chosen = selected === j
        const label = t('Коврик, участок ','Mat, section ') + (j+1) + (fast ? t(', спуск',', boost') : '')
        items.push(`<button class="slot node ${chosen?'chosen':''} ${c===2?'left':''}" ${pos(200+(c-1)*(94+j*3))}
          data-row="${j}" aria-pressed="${chosen}" aria-label="${label}" ${racing?'disabled':''}>
          ${fast ? boost : ''}${chosen ? mat : '<span></span>'}</button>`)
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
    el.style.zIndex = '3'
    el.classList.remove('sliding')
    el.querySelector('img').style.transform = ''
    el.querySelector('b').textContent = i ? t('Соперник','Rival') : t('Вы','You')
  })
}

export function boosted(level,key,j) {
  return level.boosts.some(([r,c]) => r===j && c===level[key][j])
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
  el.style.left = x/4 + '%'
  el.style.top = y + '%'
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
  const h = 480 / (result.p.length+1)
  result.p.forEach((s,i) => {
    if (fox ? s<=result.r[i] : s>=result.r[i]) return
    const last = i===result.p.length-1
    const x=(points[i+1]+points[i+2])/2 + (last ? (fox ? -26 : 26) : 0)
    const y=(i+(last ? 1.18 : 1.5))*h
    lines.insertAdjacentHTML('beforeend',`<g transform="translate(${x} ${y})">
      <circle r="13" fill="${fox?'#e32843':'#166ada'}" stroke="white" stroke-width="2.5"/>
      <text fill="white" text-anchor="middle" font-size="17" font-weight="1000" y="6">${i+1}</text>
    </g>`)
  })
}
