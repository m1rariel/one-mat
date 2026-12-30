import { levels, run, daily } from './engine.js'
import { icon, boost, mat } from './art.js'
import { draw, position, boosted, highlight } from './board.js'

const $ = q => document.querySelector(q)
const controls = $('#controls'), modal = $('dialog')
const installed = location.hostname === 'appassets.androidplatform.net'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const saveKey = 'onemat.v1'
let save = { passed:0, current:0, sound:true, en:false, daily:'' }
try {
  const data = JSON.parse(localStorage.getItem(saveKey))
  if (data) {
    if (Number.isInteger(data.passed) && data.passed>=0 && data.passed<=levels.length) save.passed=data.passed
    if (Number.isInteger(data.current) && data.current>=0 && data.current<=save.passed && data.current<levels.length) save.current=data.current
    save.sound=data.sound!==false
    save.en=data.en===true
    if (typeof data.daily==='string') save.daily=data.daily
  }
} catch {}
function persist() {
  try { localStorage.setItem(saveKey, JSON.stringify(save)) } catch {}
}
const t = (ru,en) => save.en ? en : ru
const today = () => {
  const d = new Date()
  return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')
}
let level, day, selected, result, phase, frame, paused, previous
let audio
function unlock() {
  if (!save.sound) return
  try {
    audio ||= new AudioContext()
    if (audio.state !== 'running') audio.resume()
  } catch {}
}
function effect(from=500, to=250, length=.09, volume=.05) {
  if (!audio || !save.sound || audio.state !== 'running') return
  const now = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain()
  osc.frequency.setValueAtTime(from,now)
  osc.frequency.exponentialRampToValueAtTime(to, now+length)
  gain.gain.setValueAtTime(.001,now)
  gain.gain.linearRampToValueAtTime(volume,now+.008)
  gain.gain.exponentialRampToValueAtTime(.001, now+length)
  osc.connect(gain).connect(audio.destination)
  osc.start(now)
  osc.stop(now+length)
}
function soundButton() {
  $('#sound').innerHTML = icon(save.sound?'sound':'mute')
  $('#sound').ariaLabel = save.sound ? t('Выключить звук','Mute') : t('Включить звук','Unmute')
}
function load(idx, date='') {
  cancelAnimationFrame(frame)
  $('#summary')?.remove()
  modal.close()
  paused = false
  day = date
  if (!day) save.current = idx
  persist()
  level = day ? daily(day) : levels[idx]
  phase = 'place'
  selected = null
  result = null
  document.documentElement.lang = t('ru','en')
  document.title = t('Один коврик','One Mat')
  $('#land').className = ['valley','sunset','polar'][day?2:Math.floor(idx/12)]
  $('h1').textContent = day ? t('Трасса дня','Daily race') : t('Трасса ','Track ') + (idx+1)
  $('#menu').ariaLabel = t('Меню','Menu')
  $('#menu').innerHTML = icon('menu')
  soundButton()
  planning()
}
function planning() {
  draw(level,selected,t)
  const clear = selected === null
  controls.innerHTML = clear ?
    `<div class="hint panel">${mat}<div><strong>${t('Поставьте коврик на +','Tap + to place the mat')}</strong>
      <small>${t('Помогите лисёнку прийти первым','Help the fox finish first')}</small></div>
      ${circle('help',t('Как играть','How to play'))}</div>` :
    `<div class="bar">${circle('clear',t('Убрать коврик','Remove mat'),'restart')}
    <button class="action" id="start">${icon('play')}${t('Старт','Race')}</button>
    ${circle('help',t('Как играть','How to play'))}</div>`
}
function circle(id,label,shape=id) {
  return `<button id="${id}" aria-label="${label}" class="round">${icon(shape)}</button>`
}
function race() {
  if (phase !== 'place' || selected === null) return
  $('#summary')?.remove()
  phase = 'race'
  result = run(level,selected)
  draw(level,selected,t,true)
  controls.innerHTML = `<div class="timers panel">
    <div class="red"><img src="fox.webp" alt="${t('Вы','You')}"><span id="ps"></span></div>
    <div class="time">${icon('clock')}<strong>0</strong></div>
    <div class="blue"><span id="rs"></span><img src="penguin.webp" alt="${t('Соперник','Rival')}"></div>
  </div>`
  effect(270,870,.24)
  const last = [-2,-2], total = Math.max(result.pt,result.rt)
  let time = 0
  previous = 0
  function animate(now) {
    if (phase !== 'race') return
    if (!paused && !document.hidden) {
      if (previous) time += Math.min(now-previous,80) / (reduced.matches ? 90 : 430)
      const shown = Math.max(0,Math.min(total,Math.floor(time-1)))
      $('.time strong').textContent = shown
      for (const [i,key] of ['p','r'].entries()) {
        const speeds = result[key]
        const j = position(i,speeds,time)
        if (last[i] === j) continue
        last[i] = j
        const done = j===speeds.length
        const fast = boosted(level,key,j)
        const speed = j<0 ? 2 : speeds[j]
        if (j === selected) effect(240,60,.24,.1)
        else if (fast) effect(460,1300,.2)
        else if (done) effect(760,950,.12)
        $('#' + key + 's').innerHTML = done ? icon('flag') + result[key+'t'] :
          [1,2,3].map(k=>`<i class="${k<=speed?'on':''}"></i>`).join('')
        $('#' + key + ' b').textContent = done ? '✓' : speed
      }
      if (time >= total + 1 + (reduced.matches?1:.95)) return complete()
    }
    previous = now
    frame = requestAnimationFrame(animate)
  }
  frame = requestAnimationFrame(animate)
}
function complete() {
  phase = 'result'
  highlight(result)
  const win = result.pt < result.rt
  if (win) {
    if (day) save.daily = day
    else save.passed = Math.max(save.passed,save.current+1)
    persist()
    effect(600,1650,.4,.06)
    if (!reduced.matches) celebrate()
  } else effect(380,130,.32)
  outcome()
}
function celebrate() {
  for(let i=0;i<36;i++){
    const bit = document.createElement('i')
    bit.className='confetti'
    bit.style.background=['#ff515a','#ffb81d','#2ab2ff','#19c87c'][i%4]
    bit.style.left = (i%2?90:10)+'%'
    $('#track').append(bit)
    const x = (i%2?-1:1)*Math.random()*85
    bit.animate([{transform:'translate(0,0)'},{transform:`translate(${x/2}cqw,-${25+Math.random()*60}cqw) rotate(250deg)`,offset:.45},
      {transform:`translate(${x}cqw,12cqw) rotate(570deg)`,opacity:0}],
      {duration:900+Math.random()*600,easing:'ease-out'}).onfinish=()=>bit.remove()
  }
}
function outcome() {
  const {pt,rt}=result, win=pt<rt, tie=pt===rt, final=!day && save.current===levels.length-1
  const title = win ? (final ? t('Кубок ваш!','Cup won!') : t('Победа!','Victory!')) :
    tie ? t('Ничья','Tie') : t('Пингвин быстрее','Penguin wins')
  const label = !win ? t('Ещё раз','Retry') : day || final ? t('К трассам','Tracks') : t('Дальше','Next')
  $('#summary')?.remove()
  $('#track').insertAdjacentHTML('beforeend',`<div id="summary" class="panel">${explanation()}</div>`)
  controls.innerHTML = `<div class="score panel">
    <div><strong>${title}</strong><small><b class="red">${pt}</b> ${icon('clock')} <b class="blue">${rt}</b></small></div>
    <button id="detail" aria-label="${t('Разбор гонки','Race details')}">${icon('steps')}${t('Разбор','Details')}</button>
    <button class="action" id="next">${label}${icon(win?'arrow':'restart')}</button>
  </div>`
}
function sheet(title,html) {
  paused=true
  modal.innerHTML=`<div class="heading"><h2 id="heading">${title}</h2>${circle('close',t('Закрыть','Close'))}</div>${html}`
  if (!modal.open) modal.showModal()
  modal.scrollTop=0
}
const row=(id,shape,text,end='')=>`<button class="item" id="${id}">${icon(shape)}${text}<em>${end}</em></button>`
function menu(){
  sheet(document.title,`<div class="list">
    ${row('levels','grid',t('Все трассы','Tracks'),save.passed+' / 36')}
    ${row('daily','day',t('Трасса дня','Daily race'),save.daily===today()?icon('check'):icon('arrow'))}
    ${row('again','restart',t('Начать заново','Restart race'))}
    ${row('rules','help',t('Как играть','How to play'))}
    ${row('language','globe',t('Язык','Language'),t('English','Русский'))}
    ${installed || matchMedia('(display-mode: standalone)').matches ? '' : row('install','download',t('Установить','Install'))}
  </div>`)
}
function atlas() {
  const names=t(['Солнечная долина','Закатный перевал','Северное сияние'],['Sun Valley','Sunset Pass','Northern Lights'])
  sheet(t('Все трассы','Tracks'),names.map((name,k)=>`<h3>${name}</h3><div class="grid">${
    levels.slice(k*12,k*12+12).map((_,i)=>{
      const idx=k*12+i, locked=idx>save.passed
      return `<button data-idx="${idx}" class="${idx<save.passed?'won':''}" ${locked?'disabled':''}>${locked?icon('lock'):idx+1}</button>`
    }).join('')}</div>`).join('') + row('daily','day',t('Трасса дня','Daily race'),save.daily===today()?icon('check'):icon('arrow')))
}
function rules() {
  sheet(t('Как играть','How to play'),`<section>
    <p><img src="fox.webp" alt=""><span>${t('Ваш лисёнок едет по красному пути. Обгоните пингвина. Ничья не считается победой.','You ride the red sled. Beat the penguin to the finish. A tie is not a win.')}</span></p>
    <p>${mat}<span>${t('Нажмите на плюс, чтобы поставить коврик. Он замедлит обоих на 1. До старта коврик можно перенести.','Tap a plus to place the mat. It slows both racers by 1. You can move it before the race.')}</span></p>
    <p>${boost}<span>${t('Спуск добавляет 1 к скорости до максимума 3. Ищите спуск на красном пути после коврика. Если обе метки рядом, сначала сработает спуск.','A boost adds 1 speed, up to 3. Look for one on the red route after the mat. At a shared spot, the boost applies first.')}</span></p>
    <p>${icon('clock')}<span>${t('Стартовая скорость 2. При скорости 1, 2 или 3 участок занимает 3, 2 или 1 такт соответственно. Скорость сохраняется до следующего эффекта.','Start at speed 2. Speeds 1, 2 and 3 take 3, 2 and 1 ticks per section. Speed carries over until the next effect.')}</span></p>
    </section><button id="ok" class="action">${t('Понятно','Got it')}</button>`)
}
function explanation() {
  const {p,r,pt,rt}=result
  if (pt===rt) return p.every((s,i)=>s===r[i])
    ? t('Оба ехали с одинаковой скоростью. Переставьте коврик.','Same speed all the way. Try another spot.')
    : t('Преимущество растаяло к финишу. Переставьте коврик.','The lead vanished by the finish. Try another spot.')
  const fox = pt<rt
  const faster = p.flatMap((s,i) => (fox ? s>r[i] : s<r[i]) ? [i+1] : [])
  const sections = faster.length>1 && faster.at(-1)-faster[0]===faster.length-1
    ? faster[0]+'–'+faster.at(-1) : faster.join(', ')
  return (fox ? t('Лисёнок','The fox') : t('Пингвин','The penguin')) +
    (faster.length===1 ? t(' быстрее на участке ',' was faster in section ') :
      t(' быстрее на участках ',' was faster in sections ')) + sections + '.'
}
function details() {
  const {p,r,pt,rt}=result
  const why = explanation()
  const cell=(key,i)=>`<td class="${key==='p'?'red':'blue'}">${boosted(level,key,i)?boost:''}${4-result[key][i]}</td>`
  sheet(t('Разбор гонки','Race details'),`<p>${why} ${t('Меньше тактов — лучше.','Fewer ticks wins.')}</p>
    <table><thead><tr><th>${t('Участок','Section')}</th><th class="red">${t('Вы','You')}</th><th class="blue">${t('Соперник','Rival')}</th></tr></thead>
    <tbody>${p.map((_,i)=>`<tr><td>${i+1}${i===selected?mat:''}</td>${cell('p',i)}${cell('r',i)}</tr>`).join('')}
    <tr><th>${t('Такты','Ticks')}</th><th class="red">${pt}</th><th class="blue">${rt}</th></tr></tbody></table>
    <button class="action" id="replay">${icon('restart')}${t('Повтор заезда','Watch again')}</button>`)
}
modal.addEventListener('close',()=>{paused=false;previous=0})
document.addEventListener('click',e=>{
  const btn = e.target.closest('button')
  if(!btn || btn.disabled) return
  unlock()
  if (btn.id!=='sound') effect()
  if(btn.hasAttribute('data-idx')) return load(Number(btn.dataset.idx))
  if(btn.hasAttribute('data-row') && phase==='place'){
    const v=Number(btn.dataset.row)
    selected=selected===v?null:v
    planning()
    if(e.detail===0) $('button[data-row="'+v+'"]').focus()
    return
  }
  switch(btn.id){
    case 'menu': menu();break
    case 'sound': save.sound=!save.sound;persist();unlock();effect();soundButton();break
    case 'close': case 'ok': modal.close();break
    case 'help': case 'rules': rules();break
    case 'levels': atlas();break
    case 'daily': load(null,today());break
    case 'clear': selected=null;planning();break
    case 'again': load(save.current,day);break
    case 'language':
      save.en=!save.en; persist()
      document.documentElement.lang=t('ru','en')
      document.title=t('Один коврик','One Mat')
      $('h1').textContent=day?t('Трасса дня','Daily race'):t('Трасса ','Track ')+(save.current+1)
      $('#menu').ariaLabel=t('Меню','Menu')
      soundButton()
      if (phase==='place') planning()
      if (phase==='result') outcome()
      menu();break
    case 'start':race();break
    case 'detail':details();break
    case 'replay':modal.close();phase='place';race();break
    case 'next':
      if(result.pt>=result.rt) load(save.current,day)
      else if(day || save.current===levels.length-1) atlas()
      else load(save.current+1)
      break
    case 'install':sheet(t('Установка','Install'),`<section>
      <p><span>${t('На iPhone откройте игру в Safari. Нажмите «Поделиться» → «На экран Домой».','On iPhone, open in Safari. Choose Share → Add to Home Screen.')}</span></p>
      <p><span>${t('На Android откройте меню Chrome и выберите «Добавить на главный экран» или «Установить приложение».','On Android, use the Chrome menu → Add to Home screen or Install app.')}</span></p>
      <a class="item" href="https://github.com/m1rariel/one-mat/releases/latest/download/one-mat.apk">${icon('download')}${t('Скачать APK для Android','Download Android APK')}</a></section>`)
  }
})
load(save.current)
if (!installed && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn)

