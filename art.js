export const boost = `<svg class="boost" aria-hidden="true" viewBox="0 0 50 46">
  <ellipse cx="25" cy="40" rx="23" ry="5" fill="#3972bc" opacity=".23"/>
  <path fill="#006759" d="M6 9Q7 3 13 3H37Q43 3 44 9L49 34Q51 44 41 44H9Q-1 44 1 34Z"/>
  <path fill="#05b779" stroke="white" stroke-width="2.5" d="M7 7Q8 2 13 2H37Q42 2 43 7L48 33Q49 39 41 39H9Q1 39 2 33Z"/>
  <path fill="#18e994" d="M8 8Q9 4 14 4H36Q41 4 42 8L46 30Q47 35 41 35H9Q3 35 4 30Z"/>
  <path fill="#78ffc4" d="M8 8Q9 4 14 4H36Q41 4 42 8L43 12Q22 10 6 22Z"/>
  <path fill="#c6ffdf" d="M10 11Q10 5 15 5H26L15 7Q12 7 10 11"/>
  <g fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path stroke="#03a972" d="M15 12L25 19L35 12M13 24L25 32L37 24"/>
    <path stroke="white" d="M15 10L25 17L35 10M13 22L25 30L37 22"/>
  </g>
</svg>`

const fringe = Array.from({length: 7}, (_, i) => `M${13-i} ${8+i*5}l-5 1`).join('')
const tassels = `<g fill="none" stroke-linecap="round">
  <path d="${fringe}" stroke="#be531e" stroke-width="4"/>
  <path d="${fringe}" transform="translate(0 -1)" stroke="#ffcb42" stroke-width="3"/>
</g>`

export const mat = `<svg class="mat" aria-hidden="true" viewBox="0 0 78 52">
  <ellipse cx="39" cy="43" rx="37" ry="7" fill="#3972bc" opacity=".2"/>
  ${tassels}<g transform="translate(78 0) scale(-1 1)">${tassels}</g>
  <path fill="#bf4816" d="M11 8Q12 3 16 3H62Q66 3 67 8L74 41Q75 47 69 47H9Q3 47 4 41Z"/>
  <path fill="#ff9b19" stroke="#ffe47b" stroke-width="2.5" d="M12 7Q13 3 17 3H61Q65 3 66 7L72 38Q73 42 68 42H10Q5 42 6 38Z"/>
  <path fill="#ffcd49" stroke="#ef6819" stroke-width="2" d="M17 8H61L66 37H12Z"/>
  <path fill="#ffac21" d="M14 34L24 23L16 13L15 20L18 23L14 27ZM64 34L54 23L62 13L63 20L60 23L64 27Z"/>
  <path fill="#ff501a" stroke="#e04616" stroke-width="2" stroke-linejoin="round" d="M39 5L59 22L39 40L19 22Z"/>
  <path fill="#ff7837" d="M39 7L54 20L24 20Z"/>
  <rect x="29" y="20" width="20" height="7" rx="3" fill="#d53412"/>
  <rect x="29" y="18" width="20" height="7" rx="3" fill="#fff9dc"/>
</svg>`

const post = `
  <ellipse cx="40" cy="59" rx="17" ry="4" fill="#427baf" opacity=".28"/>
  <path fill="#c81c34" d="M38 9C24 4 21 20 1 12L9 22L2 32C18 38 25 21 38 26Z"/>
  <path fill="#ff3940" d="M38 9C24 4 21 20 1 12L9 22L5 28C19 32 24 16 38 21Z"/>
  <path fill="#ff8782" d="M36 9C25 7 21 21 5 15C21 25 25 11 36 13Z"/>
  <rect x="35" y="6" width="10" height="53" rx="4" fill="#713325"/>
  <rect x="36" y="8" width="7" height="48" rx="3" fill="#c56930"/>
  <path fill="#ffb95b" d="M37 11H40L38 52H37Z"/>
  <circle cx="40" cy="6" r="6" fill="#bb5817"/>
  <circle cx="40" cy="5" r="5" fill="#ffbd12"/>
  <ellipse cx="38.5" cy="3.5" rx="2.5" ry="1.7" fill="#fff8a0"/>
  <path fill="#b1dafa" d="M25 59Q27 54 33 54Q38 46 45 54Q52 52 55 59Q40 64 25 59"/>
  <path fill="white" d="M25 59Q27 54 33 54Q38 46 45 54Q52 52 55 59Q51 56 43 58Q34 56 25 59"/>
`
export const finish = `<svg aria-hidden="true" viewBox="0 0 400 64">
  <path fill="white" d="M40 36H360V56H40Z"/>
  <path fill="#152136" d="${Array.from({length:32}, (_, i) =>
    `M${40 + 10*i} ${36 + 10*(i%2)}h10v10h-10Z`).join('')}"/>
  ${post}<g transform="translate(400 0) scale(-1 1)">${post}</g>
</svg>`

const icons = {
  menu: 'M4 5H20M4 12H20M4 19H20',
  sound: 'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
  play: 'M7 4L20 12L7 20Z',
  help: 'M6.5 8C6.5 1 18 1 18 8C18 12 12 12 12 15M12 20V20.2',
  close: 'M5 5L19 19M19 5L5 19',
  restart: 'M4 4V10H10M4 10A8.5 8.5 0 1 1 5 17',
  arrow: 'M4 12H20M13 5L20 12L13 19',
  back: 'M20 12H4M11 5L4 12L11 19',
  check: 'M4 12L10 18L20 6',
  lock: 'M6 10H18Q20 10 20 12V19Q20 21 18 21H6Q4 21 4 19V12Q4 10 6 10ZM7 10V8A5 5 0 0 1 17 8V10M12 15V16',
  clock: 'M20 14A8 8 0 1 1 4 14A8 8 0 1 1 20 14ZM10 2H14M12 2V6M18 8L20 6M12 14L15 11',
  steps: 'M5 19V14M12 19V9M19 19V4',
  grid: 'M4 4H9V9H4ZM15 4H20V9H15ZM4 15H9V20H4ZM15 15H20V20H15Z',
  day: 'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM8 3V7M16 3V7M3 11H21M8 16H10',
  flag: 'M5 21V5C10 1 15 9 20 5V15C15 19 10 11 5 15',
  globe: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM3 12H21M12 3Q4 12 12 21Q20 12 12 3',
  download: 'M12 3V15M6 9L12 15L18 9M4 17V21H20V17',
}

export function icon(name) {
  const fill = name === 'play' || name === 'grid' ? 'currentColor' : 'none'
  return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="${fill}"><path d="${icons[name] ?? ''}"/></svg>`
}
