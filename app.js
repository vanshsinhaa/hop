import {articleIndex,readingRound} from './book.js'
import {entryHome,entryHTML,clockText,keyHTML,targetInfo} from './reader.js'
import { tracks, onTrack, lineKey, lineStats, levels, recordLine, mixedPuzzle } from './lines.js'
import { postcard } from './postcard.js'
import { bonus } from './bonus.js'
import { calendar, graph, replay, stats, shareText, labels, rules, medal } from './game.js'
import { icon } from './icons.js'

const $ = (selector) => document.querySelector(selector)
const main = $('main'),
  dialog = $('dialog')
// Only the local preview and the separate tester build accept test puzzles.
const testParam = new URL(location.href).searchParams.get('test')
const params =
  location.protocol === 'file:'
    ? new URLSearchParams(location.hash.slice(1))
    : new URL(location.href).searchParams
const requested = params.get('line')
const line =
  !window.hopPlaytest && (requested === 'all' || Object.hasOwn(tracks, requested)) ? requested : null
const track = tracks[line]
const seed = Number(params.get('mix'))
const mix =
  !window.hopPlaytest &&
  !line &&
  Number.isInteger(seed) &&
  seed > 0 &&
  seed <= 4294967295 &&
  levels.includes(params.get('level'))
    ? params.get('level')
    : null
let browsing = !!line && (line === 'all' || !params.has('route')),
  catalog,
  playGraph
const runId = (n) => (mix ? mix + '-' + seed : n)
const free =
  !window.hopPlaytest && (!!line || !!mix || params.has('play') || location.hash.startsWith('#play-'))
// The playtest harness always runs the original game. The extra play modes
// are ordinary play and keep whichever version the player is in.
const harness =
  window.hopPlaytest === true ||
  (!window.hopData &&
    ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) &&
    testParam !== null)
const testing = free || harness
// A forced preview never overwrites a player's random assignment.
const preview = ['a', 'b', 'c'].includes(params.get('ui')) ? params.get('ui') : null
const experiment = !testing && !window.hopData && !!$('meta[name=hop-stats]')
// The public URL serves the original game. Flip this to true to start the
// randomized three-way test; until then B and C are reachable only at ?ui=, and any
// assignment a visitor was already given is ignored rather than honoured.
const abSplit = false
function chooseLayout() {
  if (preview) return preview
  if (!abSplit || !experiment) return 'a'
  try {
    const id = 'hop-layout-v3'
    let chosen = localStorage.getItem(id)
    if (!['a', 'b', 'c'].includes(chosen)) {
      chosen = ['a', 'b', 'c'][crypto.getRandomValues(new Uint8Array(1))[0] % 3]
      localStorage.setItem(id, chosen)
    }
    return chosen
  } catch {
    return 'a'
  }
}
const layout = harness?'a':chooseLayout()
// B and C are the same article game wearing different skins; A is the card game.
// Lines, crossovers and free play keep the card rules in every version, so the
// article engine drives the daily only — the look carries across regardless.
const article=layout==='b'||layout==='c'
const reading=article&&!testing
const arcade=layout==='c'
const layoutName={a:'classic',b:'reader',c:'arcade'}[layout]
let articles={}
if(article)document.title=arcade?'Hop · Link Quest':'Hop · Article trail'
document.documentElement.dataset.ui = layout
async function comparison() {
  modal(
    'Game comparison',
    `<p>Same start and target. A uses the original cards and rules. B and C both hide the links inside the article text and differ only in how they look. Each preview has a separate practice save. Your daily streak and the comparison stay untouched.</p>
 <div class="ab-links"><a href="./?ui=a&home">A · Classic</a><a href="./?ui=b&home">B · Trail</a><a href="./?ui=c&home">C · Quest</a></div>
 <h3>Last 28 days</h3><div id="samples" role="status">Loading shared results…</div>
 <p>Each browser gets one game at random. Rules and par can differ. Only daily results people choose to submit count. These rates describe finishers who shared, so they can’t tell us about drop-off.</p>`,
  )
  const box = $('#samples')
  try {
    if (!experiment) throw Error()
    const res = await fetch('./api/stats?compare=1', { cache: 'no-store' })
    if (!res.ok) throw Error()
    const { layouts } = await res.json()
    const rows = ['classic', 'reader', 'arcade'].map(
      (id) => layouts.find((r) => r.layout === id) || { played: 0, wins: 0, hints: 0, switches: 0 },
    )
    const metric = (label, key) =>
      `<tr><th>${label}</th>${rows.map((r) => `<td>${key === 'played' ? Number(r.played) : r.played ? Math.round((100 * r[key]) / r.played) + '%' : '—'}</td>`).join('')}</tr>`
    box.innerHTML =
      `<table><thead><tr><th>Daily</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>${metric('Shared', 'played')}${metric('Won', 'wins')}${metric('Used hint', 'hints')}</tbody></table>` +
      (rows.every((r) => !r.played) ? '<p>Waiting for the first shared results.</p>' : '')
  } catch {
    box.textContent = 'Live comparisons are unavailable here.'
  }
}

const key =
  preview && !testing
    ? 'hop-preview-v2-' + layout
    : line
      ? lineKey(line)
      : mix
        ? 'hop-mix-v1'
        : free
          ? 'hop-free-v1'
          : testing
            ? 'hop-playtest-v1'
            : arcade?'hop-arcade-v1':reading?'hop-reader-v1':'hop-v1'
const storage = () => ((testing && !free) || (preview && !testing) ? sessionStorage : localStorage)
const demo = ['ms', 'kl', 'athiya', 'suniel']
const colors = ['#ffb7d4', '#95e2c3', '#ffcb81', '#bcaaff', '#86d6ff', '#ff9f87', '#c2e98b', '#ffe16b']
const custom = {
  virat: 7,
  deepika: 0,
  anushka: 0,
  shreyas: 1,
  jasprit: 3,
  sachin: 2,
  ab: 4,
  ms: 6,
  virender: 5,
  rohit: 7,
  kl: 4,
  athiya: 0,
  suniel: 2,
}
const types = labels
let store = {},
  memoryOnly = false
try {
  store = JSON.parse(storage().getItem(key)) || {}
} catch {
  memoryOnly = true
}
function validStore(input) {
  const record = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const value = record(input) ? input : {}
  for (const k of ['history', 'runs', 'found', 'best']) if (!record(value[k])) value[k] = {}
  for (const [key, game] of Object.entries(value.history))
    if (
      !record(game) ||
      typeof game.won !== 'boolean' ||
      !Number.isInteger(game.score) ||
      game.score < 0 ||
      game.score > 9
    )
      delete value.history[key]
  for (const [key, actions] of Object.entries(value.runs))
    if (!Array.isArray(actions)) delete value.runs[key]
  return value
}
store = validStore(store)
// Preserve earlier stats and preferences. Old routes use different puzzles.
if (store.version !== 2) {
  store.version = 2
  store.found = {}
  store.actions = []
}
if (testing) {
  document.title = line
    ? 'Hop · ' + (track?.title || 'Explore lines')
    : mix
      ? 'Hop · ' + mix + ' shuffle'
      : free
        ? 'Hop · Free Play'
        : 'Hop · Puzzle tester'
  store.runs ??= {}
  store.intro = true
}
try {
  const prefs = JSON.parse(localStorage.getItem('hop-prefs')) || {}
  for (const k of ['dark', 'sound']) if (typeof prefs[k] === 'boolean') store[k] = prefs[k]
} catch {}
let dark = store.dark ?? matchMedia('(prefers-color-scheme: dark)').matches
let photos = {},
  home = false,
  audio,
  puzzles,
  g,
  today,
  round,
  state,
  practice,
  step,
  timer
function save() {
  try {
    storage().setItem(key, JSON.stringify(store))
  } catch {
    memoryOnly = true
  }
}
function savePreferences() {
  save()
  try {
    localStorage.setItem('hop-prefs', JSON.stringify({ dark, sound: !!store.sound }))
  } catch {}
}
function announce(text) {
  $('#announce').textContent = text
}
function control(action, label, symbol, inside = '') {
  return `<button data-action="${action}" aria-label="${label}" title="${label}">${icon(symbol)}${inside}</button>`
}
function header() {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  $('meta[name=theme-color]').content = dark ? '#161829' : '#faf8f0'
  $('nav').innerHTML =
    control('sound', store.sound ? 'Mute sound' : 'Enable sound', store.sound ? 'sound' : 'mute') +
    control('theme', dark ? 'Light mode' : 'Dark mode', dark ? 'sun' : 'moon') +
    (line === 'all'
      ? control('home', 'Daily game', 'calendar')
      : control('collection', 'Your discoveries', 'globe')) +
    (line && browsing
      ? control('badges', 'Line badges', 'star')
      : testing
        ? control('picker', 'Choose puzzle', 'route')
        : control('stats', 'Statistics', 'stats')) +
    control('help', 'How to play', 'help')
}
header()

function pop() {
  if (!store.sound) return
  try {
    audio ??= new AudioContext()
    audio.resume()
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      now = audio.currentTime
    osc.frequency.setValueAtTime(680, now)
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.1)
    gain.gain.setValueAtTime(0.12, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(now + 0.15)
  } catch {
    /* Audio is optional. */
  }
}
const name = (id) => g.person(id).name
function avatar(id) {
  const parts = name(id).trim().split(/\s+/)
  const letters =
    { ms: 'MS', kl: 'KL', ab: 'AB', shah: 'SRK' }[id] ??
    (parts.length === 1 ? parts[0][0] : parts[0][0] + parts.at(-1)[0])
  const index = custom[id] ?? [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % colors.length
  const src = photos[id]?.[0]
  const photo = src
    ? `<img alt="" src="${src.startsWith('.') ? 'assets/photos/' + id + src : src}" />`
    : ''
  return `<span aria-hidden="true" class="avatar ${letters.length > 2 ? 'triple' : ''}" style="--face:${colors[index]}">${letters}${photo}</span>`
}
document.addEventListener(
  'error',
  (e) => {
    if (e.target.matches?.('.avatar img')) e.target.remove()
  },
  true,
)
function credit(id) {
  if (!photos[id]) return ''
  const [, author, license, terms, source] = photos[id]
  return `<small class="attribution"><a href="${source}" target="_blank" rel="noopener noreferrer">${name(id)}</a> · ${author} · <a href="${terms}" target="_blank" rel="noopener noreferrer">${license}</a></small>`
}
function credits() {
  modal(
    'Photo credits',
    '<p>Portraits from Wikimedia Commons. Tap a name for the original file and full credits. Each photo keeps its own license. Photos are displayed in a circular frame.</p>' +
      Object.keys(photos)
        .sort((a, b) => name(a).localeCompare(name(b)))
        .map(credit)
        .join(''),
  )
}
function reason(e) {
  const text = e.reason.replace('Graham Norton · Ep. ', 'Graham Norton #')
  return `<span class="reason ${e.type}"><span class="sr">${types[e.type]} connection, </span>${icon(e.type)}<span>${text}</span></span>`
}
function legend() {
  if (track && line !== 'cross' && !practice) {
    const t = ['music', 'football', 'cricket'].includes(line) ? line : 'film'
    return `<div class="legend"><span class="${t}">${icon(t)}${track.title} connections only</span></div>`
  }
  return (
    '<div class="legend">' +
    Object.entries(types)
      .map(([t, label]) => `<span class="${t}">${icon(t)}${label}</span>`)
      .join('') +
    '</div>'
  )
}
function skyline() {
  return `<svg class="sky" aria-hidden="true" viewBox="0 0 800 210" preserveAspectRatio="none">
    <g fill="white" opacity=".32"><path d="M0 80H63q-3-12-18-10Q36 50 17 62Q12 51 0 52Z"/>
    <path d="M800 116H731q5-14 18-11q7-18 23-12q11-20 28-11Z"/>
    <path d="M252 60h62q-2-10-16-9q-12-19-27 0q-16-1-19 9Z"/></g>
    <path d="M471 39q8-3 13 4q3-9 12-9m15-9q6-2 10 3q2-6 9-6M303 131q6-2 10 4q3-7 10-6" stroke="#143c96" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path fill="#fff8b5" d="M205 37l3 7 6 3-6 2-3 8-2-8-7-2 7-3ZM543 129l2 7 6 2-6 2-2 7-2-7-6-2 6-2ZM365 28l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z"/>
  </svg>`
}

function landing() {
  const day = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date())
  const label = state.finished
    ? 'View result'
    : state.actions.length
      ? 'Resume route'
      : 'Play today’s route'
  const passenger = (id, role) =>
    `<div class="passenger">${avatar(id)}<small>${role}</small><strong>${name(id)}</strong></div>`
  return `<section class="ticket">
   <div class="poster">
    ${skyline()}
    <div class="row date-line"><b>${icon('calendar')} Daily #${String(today.number).padStart(3, '0')}</b><span>${day}</span></div>
    <h2>Find the<br><em>missing links.</em></h2>
    <div class="passengers">
      <svg class="fly" aria-hidden="true" viewBox="0 0 240 80"><path d="M0 44H36Q50 44 59 34L70 23Q78 15 90 15H149Q160 15 170 25L181 36Q189 44 201 44H240" stroke="white" stroke-width="5" stroke-dasharray="5 11" fill="none" stroke-linecap="round"/><g stroke="#171925" stroke-width="3" fill="white"><circle cx="56" cy="37" r="9"/><circle cx="184" cy="37" r="9"/><circle cx="120" cy="15" r="13" fill="#ffdc44"/><path d="M115 15h10m-4-5 5 5-5 5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
      ${passenger(round.start, 'Start')}${passenger(round.target, 'Target')}
    </div>
    <div class="city"></div>
   </div>
   <div class="stub">
    <p>Connect the stars in <b>${round.limit} hops</b> or fewer.</p>
    <div class="fare"><b>2–3 min</b><i></i><b>Par ${round.par}</b><i></i><b>${rules[round.rule]}</b></div>
    <button class="primary yellow" data-action="begin"><span class="play-symbol" aria-hidden="true"></span>${label}</button>
    <button class="instructions" data-action="help">${icon('help')} How to play</button>
    ${state.finished ? '<p>New puzzle in <b id="next"></b></p>' : ''}
   </div></section>
   ${extraModes()}
   <footer>${memoryOnly ? 'Storage unavailable' : 'New puzzle at midnight IST'}<button data-action="credits">Photo credits</button></footer>`
}
// A preview must survive a jump between modes, or the player lands back in A.
const carry = (query) => (preview ? (query ? query + '&' : '') + 'ui=' + preview : query)
function navigate(query) {
  if (location.protocol === 'file:') {
    const url = new URL(location.href)
    url.hash = query === 'play=choose' ? 'play-choose' : query
    history.pushState(null, '', url)
    location.reload()
  } else location.href = './?' + carry(query)
}
function readProgress(id) {
  try {
    return validStore(JSON.parse(localStorage.getItem(lineKey(id))))
  } catch {
    return validStore({})
  }
}
const medalName = ['', 'Gold', 'Silver', 'Bronze']
const medalIcon = ['', '🥇', '🥈', '🥉']
function lineMap() {
  const keys = Object.keys(tracks).filter((id) => id !== 'cross')
  let wins = 0,
    golds = 0
  const cards = keys
    .map((id) => {
      const item = tracks[id]
      const { medals, won, badge, gold } = lineStats(readProgress(id), catalog[id])
      wins += won
      golds += gold
      return `<button class="line-card" style="--line:${item.color}" data-line="${id}">
 <span class="line-id">${icon(item.symbol)}</span>
 <span class="line-info"><span class="line-label"><strong>${item.title}</strong><b>${won}/${medals.length}</b></span>
 <span class="stations" aria-hidden="true">${medals.map((m) => `<i class="rank-${m}"></i>`).join('')}</span>
 <small>${badge ? badge + ' · ' + gold + ' gold' : item.about}</small></span>${icon('next')}</button>`
    })
    .join('')
  return `<section class="atlas">
 <div class="atlas-top"><button data-action="home">${icon('next')} Home</button><span>${wins} / ${keys.reduce((n, id) => n + catalog[id].length, 0)} won · ${golds} gold</span></div>
 <div class="atlas-hero"><h2>Explore lines</h2><p>Pick a line. Every hop stays on it.</p>
 <svg viewBox="0 0 144 108" aria-hidden="true" fill="none" stroke-width="8"><path d="M-2 120 118 0h38" stroke="#ff987f"/><path d="M44 -10v48q0 16 16 16h100" stroke="#77e7b7"/><path d="M50 122V91q0-15 15-15h37q14 0 14-14v-76" stroke="#ffdf44"/><g stroke="#111d39" fill="white" stroke-width="3"><circle cx="64" cy="54" r="9"/><circle cx="116" cy="54" r="9"/><circle cx="44" cy="22" r="7"/><circle cx="75" cy="76" r="7"/></g></svg></div>
 <div class="line-grid">${cards}</div>
 <button class="interchange" data-line="cross">${icon('cross')} Try Crossovers ${icon('next')}</button>
 </section>`
}
function routeStatus(p, index) {
  const actions = store.runs[index + 1]
  if (!actions?.length) return ''
  if (actions.at(-1) === p.target) return 'Won'
  if (
    actions.at(-1) === 'finish' ||
    actions.filter((id) => id !== 'hint' && id !== 'undo').length >=
      p.par + (p.rule === 'express' ? 0 : 2)
  )
    return 'Missed'
  return 'Resume'
}
function lineList() {
  const { won, medals, badge } = lineStats(store, puzzles)
  const rate = store.played ? Math.round((100 * (store.wins || 0)) / store.played) + '%' : '—'
  const tiers = levels
    .map((level, i) => {
      const entries = puzzles.slice(i * 6, i * 6 + 6)
      return `<section class="tier"><h3>${level}<small>${i === 2 ? 'Express · No extra hops' : 'Par ' + entries[0].par + ' · 2 extra hops'}</small></h3>
 ${entries
   .map((p, j) => {
     const index = i * 6 + j
     const status = routeStatus(p, index)
     const rank = medals[index]
     return `<button data-test="${index + 1}" class="line-trip"><b>${String(index + 1).padStart(2, '0')}</b><span class="pair">${avatar(p.start)}${avatar(p.target)}</span>
 <span><strong>${name(p.start)} → ${name(p.target)}</strong><small>${p.theme ? p.theme + ' · ' : ''}Par ${p.par}${status ? ' · ' + status : ''}</small></span>
 ${rank ? `<span aria-label="${medalName[rank]}">${medalIcon[rank]}</span>` : icon('next')}</button>`
   })
   .join('')}</section>`
    })
    .join('')
  return `<section class="atlas" style="--line:${track.color}">
 <div class="atlas-top"><button data-line="all">${icon('next')} All lines</button><button data-action="collection">${discoveries().length} discoveries ${icon('globe')}</button></div>
 <div class="line-hero"><div class="line-title"><span class="line-id">${icon(track.symbol)}</span><h2>${track.title}</h2><b>${won}/${puzzles.length}</b></div>
 <p>${track.about}</p>
 <div class="line-score"><span>${Number(store.played) || 0} played · ${rate} wins</span><span>${[1, 2, 3].map((i) => `<span aria-label="${medalName[i]}">${medalIcon[i]}${medals.filter((m) => m === i).length}</span>`).join(' ')}</span></div></div>
 <button data-action="badges" class="badge-link">${icon('star')} ${badge || 'Win your first badge'} ${icon('next')}</button>
 ${tiers}</section>`
}
function mixedButtons() {
  return `<h3>Unlimited shuffle</h3><div class="levels">${levels.map((level, i) => `<button data-level="${level}">${level}<small>Par ${i + 3}${i === 2 ? ' · Express' : ''}</small></button>`).join('')}</div>`
}
function shuffleMix(level) {
  const seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1
  navigate('mix=' + seed + '&level=' + level)
}
function listRoutes() {
  dialog.close()
  practice = false
  browsing = true
  const url = new URL(location.href)
  if (location.protocol === 'file:') url.hash = 'line=' + line
  else url.searchParams.delete('route')
  history.replaceState(null, '', url)
  header()
  render()
  window.scrollTo(0, 0)
}

function extraModes() {
  return `<section class="modes" aria-label="More ways to play">
 <button data-line="all"><span class="stamp">${icon('route')}</span><span><strong>Explore lines</strong><small>6 themed lines</small></span></button>
 <button data-line="cross"><span class="stamp">${icon('cross')}</span><span><strong>Crossovers</strong><small>Mix two worlds</small></span></button>
 <button data-action="free"><span class="stamp">${icon('bolt')}</span><span><strong>Free play</strong><small>Unlimited routes</small></span></button>
 <button data-action="lab"><span class="stamp">${icon('globe')}</span><span><strong>Films & places</strong><small>Bonus trip</small></span></button>
 </section>`
}
function guidance() {
  const left = round.limit - state.hops.length
  const delta = state.lastDelta
  const label =
    state.actions.at(-1) === 'undo' ? 'Back' : delta > 0 ? 'Closer' : delta === 0 ? 'Level' : 'Detour'
  const message =
    state.undoToRecover === null
      ? '<button data-action="stop" class="end-now">Out of reach · Finish?</button>'
      : state.undoToRecover
        ? 'Undo ' + state.undoToRecover + ' to recover'
        : state.hops.length
          ? `<b>${label}</b> · ${state.pos.dist} needed · ${left} left`
          : 'Plan your first hop'
  return `<div class="guidance"><span>${message}</span><button data-action="scout">${icon('route')} Look ahead</button></div>`
}
function routeClue() {
  if (state.pos.dist === 1) return 'The target is in reach. Look for the final connection.'
  if (state.pos === round.begin && today.puzzle.clue) return today.puzzle.clue
  const next = round.advance(state.pos, round.hint(state.pos))
  const onward = round.hint(next)
  // Give a theme for the following move. Leave choosing the person to the player.
  if (line || mix) return 'Look for “' + onward.reason + '” among the next connections.'
  const theme = {
    cricket: 'a cricket squad',
    football: 'a football squad',
    basketball: 'a basketball team',
    film: 'a film credit',
    family: 'a family or marriage link',
    music: 'a music collaboration',
    other: onward.reason.split(' · ')[0],
  }[onward.type]
  return `Look for someone who can connect you through ${theme} on the following hop.`
}
function scout() {
  const choices = round.choices(state.pos)
  const preview = choices
    .map((edge) => {
      const next = round.advance(state.pos, edge)
      const reasons = [
        ...new Set(
          round
            .choices(next)
            .filter((e) => round.advance(next, e) !== state.pos)
            .sort((a, b) => Number(a.type === edge.type) - Number(b.type === edge.type))
            .map((e) => e.reason),
        ),
      ]
      return `<div class="preview">${avatar(edge.to)}<span><strong>${name(edge.to)}</strong><small>${next.dist === 0 ? 'Target' : reasons.join(' · ') || 'Only a return trip'}</small></span></div>`
    })
    .join('')
  const clue = routeClue()
  modal(
    'Look ahead',
    `<div class="brief"><b>Free clue</b><p>${clue}</p></div>
 <h3>Links from each person</h3>${preview}<button class="primary yellow" data-action="close">Back to the route</button>`,
  )
}

function board(route, target, par, hops, animate = false) {
  const start = route[0]
  return `<section class="map" aria-label="Route from ${name(start)} to ${name(target)}">
    ${skyline()}<div class="city"></div>
    <div class="mapbar"><span class="daily ${track || mix ? 'themed' : ''}" style="--line:${track?.color || '#95e2c3'}">${icon(!practice && track ? track.symbol : 'calendar')}${practice ? 'Practice' : track ? track.title + ' ' + today.number : mix ? mix + ' mix' : testing ? (free ? 'Free ' : 'Test ') + today.number + ' / ' + puzzles.length : 'Daily #' + String(today.number).padStart(3, '0')}</span>
      <div class="meters"><span>Hops <b>${hops}</b><span class="limit">/${practice ? 5 : round.limit}</span></span><i></i><span>Par <b>${par}</b></span></div>
    </div>
    <button class="track" aria-label="View route and sources" data-action="route">
      <span class="rails"></span>
      <span class="endpoint start"><small>Start</small>${avatar(start)}<strong>${name(start)}</strong></span>
      <span class="endpoint target ${route.at(-1) === target && animate ? 'arrive' : ''}"><small>${icon('flag')}Target</small>${avatar(target)}<strong>${name(target)}</strong></span>
    </button>
  </section>`
}

// Lay out the line in pixels to keep round stops and 45-degree bends at every width.
function draw(route, target, par, animate) {
  const rail = $('.rails')
  if (!rail) return
  const w = rail.clientWidth,
    h = 96,
    y = 68
  const done = route.at(-1) === target
  const n = done ? route.length - 1 : Math.max(par, route.length)
  const inset = w < 300 ? 26 : 44
  const lift = Math.min(((w - 2 * inset) / n) * 0.74, w < 320 ? 25 : 32)
  const crowded = (w - 2 * inset) / n < 29
  const points = [[0, y]]
  for (let i = 1; i < n; i++)
    points.push([inset + ((w - 2 * inset) * i) / n, crowded ? (i % 2 ? y - 10 : y - 36) : y - lift])
  points.push([w, y])
  const labels = []
  const sections = points
    .slice(1)
    .map(([x2, y2], i) => {
      const [x1, y1] = points[i],
        bend = (x2 - x1 - Math.abs(y1 - y2)) / 2
      const d = crowded
        ? 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2
        : 'M' + x1 + ' ' + y1 + 'h' + bend + 'L' + (x2 - bend) + ' ' + y2 + 'H' + x2
      if (i >= route.length - 1)
        return `<path d="${d}" stroke="white" stroke-width="4" stroke-dasharray="6 10"/>`
      const edge = g.edge(route[i], route[i + 1])
      if (!crowded && x2 - x1 > 45) {
        const left = (x1 + x2) / 2 + (i === 0 ? 6 : i === n - 1 ? -6 : 0)
        labels.push(
          `<span class="segment ${edge.type}" style="left:${left}px;top:${(y1 + y2) / 2 + 26}px">${icon(edge.type)}</span>`,
        )
      }
      return `<g class="${edge.type} ${animate && i === route.length - 2 ? 'draw' : ''}"><path d="${d}" stroke="#16254c" stroke-width="10" pathLength="1"/><path d="${d}" stroke="var(--line)" stroke-width="6" pathLength="1"/></g>`
    })
    .join('')
  rail.classList.toggle('crowded', crowded)
  rail.innerHTML =
    `<svg width="${w}" height="${h}" fill="none" stroke-linejoin="round" stroke-linecap="round">${sections}</svg>` +
    labels.join('') +
    points
      .slice(1, -1)
      .map(([x, y], i) => {
        const id = route[i + 1],
          last = i === route.length - 2
        return `<span style="left:${x}px;top:${y}px" class="stop ${id ? 'visited' : ''} ${last ? 'here' : ''} ${last && animate ? 'arrive' : ''}">${id ? avatar(id) + '<span class="sr">' + name(id) + '</span>' : ''}</span>`
      })
      .join('')
}
function challenge() {
  const { rule, stop, limit } = round
  if (line || mix) {
    const label =
      rule === 'express' ? 'Express' : mix ? 'Shuffle' : levels[Math.floor((today.number - 1) / 6)]
    const detail =
      rule === 'express'
        ? 'Reach the target in ' + limit + ' hops'
        : today.puzzle.theme || track?.about || 'All connections allowed'
    return `<section class="twist" style="background:${track?.color || '#95e2c3'}">${icon(rule === 'express' ? 'bolt' : track?.symbol || 'route')}<b>${label}</b><span>${detail}</span></section>`
  }
  const visited = rule === 'via' && state.route.includes(stop)
  const last =
    rule === 'change' && !state.finished && state.route.length > 1
      ? g.edge(...state.route.slice(-2)).type
      : null
  const text = {
    closed: stop && name(stop) + ' is off limits',
    via: stop && (visited ? 'Visited ' : 'Go through ') + name(stop),
    family: 'Skip family and marriage links',
    change: last ? 'Next link can’t be ' + types[last].toLowerCase() : 'Switch link type every hop',
    express: 'Reach the target in ' + limit + ' hops',
  }[rule]
  const symbol = visited
    ? 'check'
    : { closed: 'ban', via: 'pin', change: 'route', express: 'bolt', family: 'ban' }[rule]
  return `<section class="twist ${visited ? 'checked' : ''}">${icon(symbol)}<b>${rules[rule]}</b><span>${text}</span></section>`
}
function context(id, credit) {
  const { role, area, tag } = g.person(id)
  if (
    tag !== area &&
    tag !== credit &&
    tag.length <= 18 &&
    ['Music', 'Cinema', 'Director'].includes(role)
  )
    return (role === 'Cinema' ? 'Film' : role) + ' · ' + tag
  if (role === 'Music') return 'Music'
  if (role === 'Cinema' || role === 'Actor') return area === 'World cinema' ? 'Film actor' : area
  return (
    role +
    (['Cricket', 'Football', 'Basketball', 'Business', 'Creator'].includes(role) ? ' · ' + area : '')
  )
}
function card(edge, highlight, example = false) {
  const id = edge.to
  const tip = example
    ? ''
    : `<button class="info" data-profile="${id}" aria-label="About ${name(id)}">${icon('info')}</button>`
  return `<div class="tile ${example ? 'example' : ''}"><button class="choice ${highlight ? 'highlight' : ''}" data-person="${id}" ${highlight ? 'aria-label="Suggested hop to ' + name(id) + ', ' + edge.reason + '"' : ''} ${example && !highlight ? 'disabled' : ''}>
    ${avatar(id)}<span class="identity"><strong>${name(id)}</strong>${example ? '' : '<span class="bio-tag">' + context(id, edge.reason) + '</span>'}${reason(edge)}</span>
    ${icon(highlight ? 'route' : 'next')}</button>${tip}</div>`
}
function discover(id) {
  if (store.found[id] !== undefined) return
  store.found[id] = today.day
  save()
}
function discoveries(onlyToday = false) {
  return Object.keys(store.found)
    .filter((id) => g.person(id) && (!onlyToday || store.found[id] === today.day))
    .reverse()
}
function personRow(id, back = '') {
  return `<button class="person-row" data-profile="${id}" data-back="${back}">${avatar(id)}<span><strong>${name(id)}</strong><small>${context(id)}</small></span>${icon('next')}</button>`
}
function explore(id) {
  const edges = g.person(id).edges
  modal(
    'From ' + name(id),
    `<p>Explore ${edges.length} connections. Your result is saved.</p>
 ${edges.map((e) => `<button class="person-row" data-profile="${e.to}" data-from="${id}">${avatar(e.to)}<span><strong>${name(e.to)}</strong>${reason(e)}</span>${icon('next')}</button>`).join('')}`,
  )
}
function profile(id, back, from) {
  discover(id)
  const p = g.person(id)
  modal(
    'Meet ' + p.name,
    `<div class="profile">${avatar(id)}<div><b>${p.role}</b><p>${p.area === p.role ? p.tag : p.area}</p></div></div>
 ${p.bio.map((b) => `<a class="fact" href="${b.source}" target="_blank" rel="noopener noreferrer"><span>${b.text}</span>${icon('external')}</a>`).join('')}
 ${credit(id)}<p class="saved">${icon('check')} Saved to your discoveries</p>
 ${!browsing && state.finished && !practice ? `<button class="explore" data-explore="${id}">${icon('route')} Explore connections ${icon('next')}</button>` : ''}
 ${from ? `<button class="primary yellow" data-explore="${from}">Back to ${name(from)}</button>` : `<button class="primary yellow" data-action="${back || 'close'}">${back === 'collection' ? 'Back to discoveries' : back === 'route' ? 'Back to route' : state.finished ? 'Back to result' : 'Back to game'}</button>`}`,
  )
}
function collection() {
  const ids = discoveries()
  const fields = new Set(ids.map((id) => g.person(id).role))
  const places = new Set(ids.map((id) => g.person(id).place).filter(Boolean))
  modal(
    'Your discoveries',
    `<div class="numbers"><div><b>${ids.length}</b>${reading?'Pages':'People'}</div><div><b>${places.size}</b>Places</div><div><b>${fields.size}</b>Fields</div></div>
 <p>${reading?'Every article you visit is saved here.':'Tap ⓘ or hop to someone to collect them. Places reflect the teams and film industries in each profile.'}</p>
 ${ids.length > 6 ? '<input class="search" placeholder="Search discoveries" aria-label="Search discoveries" type="search">' : ''}
 <div class="found-list"></div>`,
  )
  const show = (query = '') => {
    const results = ids.filter((id) =>
      (name(id) + ' ' + context(id)).toLowerCase().includes(query.trim().toLowerCase()),
    )
    $('.found-list').innerHTML =
      results.map((id) => personRow(id, 'collection')).join('') ||
      (ids.length ? '<p>No matches yet.</p>' : '<p>Your first discovery is one tap away.</p>')
  }
  show()
  $('.search')?.addEventListener('input', (event) => show(event.target.value))
}
function highlights() {
  const ids = discoveries(true)
  return `<section class="today-found"><div class="row"><h3>${free ? 'Discoveries' : testing ? 'Test discoveries' : 'Today’s discoveries'}</h3><button data-action="collection">View all ${icon('next')}</button></div>
 ${ids.length ? '<p>Choose someone to explore their connections.</p>' : ''}
 ${
   ids
     .slice(0, 5)
     .map((id) => personRow(id))
     .join('') || '<p>Open a profile on your route to learn more.</p>'
 }</section>`
}
function tools() {
  return `<div class="actions"><button data-action="undo" ${state.route.length === 1 ? 'disabled' : ''}>${icon('undo')} Undo</button>
    <button class="yellow" data-action="hint" ${state.hinted ? 'disabled' : ''}>${icon('hint')}${state.hinted ? 'Used' : 'Hint <small>+1</small>'}</button></div>`
}
function practicePanel() {
  if (step === 3)
    return (
      '<div class="intro complete"><h2>That’s it! Three hops.</h2><button class="primary yellow" data-action="play">' +
      (free ? 'Back to free play ' : testing ? 'Back to testing ' : 'Play today’s puzzle ') +
      icon('next') +
      '</button></div>'
    )
  const next = demo[step + 1],
    id = demo[step]
  const others = g
    .person(id)
    .edges.filter((e) => !demo.includes(e.to))
    .slice(0, 3)
  others.splice(Math.min(step, others.length), 0, g.edge(id, next))
  const instructions = [
    'Get to Suniel Shetty in 5 hops. Tap KL Rahul, a teammate of MS Dhoni.',
    'Each link explains how they connect. Tap Athiya Shetty, who’s married to KL Rahul.',
    'Tap Suniel Shetty to finish. Par is the shortest route. Match it without a hint for gold.',
  ]
  return `<div class="intro"><div class="row"><h2>How to play <em>${step + 1} / 3</em></h2>
    <button data-action="play">Skip ${icon('next')}</button></div><p>${instructions[step]}</p></div>
    <div class="grid">${others.map((e) => card(e, e.to === next, true)).join('')}</div>`
}
function testTools() {
  return `<div class="test-tools">
 <button data-action="picker">${icon('route')} ${track ? 'Routes' : 'Puzzles'}</button>
 <button data-action="restart">${icon('undo')} Retry</button>
 <button data-action="next">Next ${icon('route')}</button></div>`
}
function picker() {
  if (line) return history.state?.fromLine === line ? history.back() : listRoutes()
  if (mix)
    return modal(
      'Free play',
      mixedButtons() + '<button class="primary yellow" data-action="free">20 curated routes</button>',
    )
  modal(
    free ? 'Free play' : 'Test puzzles',
    `<p>These rounds are separate from the daily game. ${free ? 'Pick any route. Your daily streak is safe.' : 'Progress lasts in this tab.'} Each puzzle has its own hint.</p>
 ${free ? mixedButtons() + '<h3>20 curated routes</h3>' : ''}
 <button class="primary yellow" data-action="shuffle">Surprise me</button>
 <div class="test-list">${puzzles
   .map((p, i) => {
     const actions = store.runs[i + 1]
     const status = actions?.length
       ? actions.at(-1) === 'finish'
         ? 'Missed'
         : actions.at(-1) === p.target
           ? 'Won'
           : actions.filter((id) => id !== 'undo' && id !== 'hint').length >=
               p.par + (p.rule === 'express' ? 0 : 2)
             ? 'Missed'
             : 'Started'
       : ''
     return `<button class="person-row" data-test="${i + 1}" aria-current="${i + 1 === today.number}"><b>${String(i + 1).padStart(2, '0')}</b><span><strong>${name(p.start)} → ${name(p.target)}</strong><small>${rules[p.rule]} · Par ${p.par}${status ? ' · ' + status : ''}</small></span>${icon('next')}</button>`
   })
   .join('')}</div>`,
  )
}
function startTest(number, reset = false) {
  if (!Number.isInteger(number) || number < 1 || number > puzzles.length) number = 1
  const fromList = browsing
  browsing = false
  header()
  today = { number, day: line ? number : 0, puzzle: puzzles[number - 1] }
  round = playGraph.round(today.puzzle, number)
  if (reset) delete store.runs[runId(number)]
  state = replay(round, store.runs[runId(number)] || [])
  practice = false
  discover(round.start)
  save()
  const url = new URL(location.href)
  if (track) {
    if (location.protocol === 'file:') url.hash = 'line=' + line + '&route=' + number
    else url.searchParams.set('route', number)
  } else if (mix) {
    url.searchParams.delete('play')
  } else if (location.protocol === 'file:') url.hash = (free ? 'play-' : '') + number
  else if (free) url.searchParams.set('play', number)
  else url.searchParams.set('test', number)
  try {
    if (fromList) history.pushState({ fromLine: line }, '', url)
    else history.replaceState(history.state, '', url)
  } catch {}
  dialog.close()
  render()
  window.scrollTo(0, 0)
  announce(
    (track?.title || 'Free') +
      ' route ' +
      number +
      '. ' +
      name(round.start) +
      ' to ' +
      name(round.target),
  )
}
const layoutLabel = { a: 'Classic', b: 'Trail', c: 'Quest' }
function previewBar() {
  if (!preview || testing) return ''
  const others = ['a', 'b', 'c']
    .filter((v) => v !== layout)
    .map((v) => `<a href="./?ui=${v}&home">${v.toUpperCase()} · ${layoutLabel[v]}</a>`)
    .join('')
  return `<div class="preview-bar"><b>Preview ${layout.toUpperCase()}</b>${others}<button data-action="reset-preview">Reset</button><a href="./?home">Live game</a></div>`
}

function elapsed(){
  const run=store.watch
  if(!reading||run?.day!==today?.day)return 0
  return (run.ms||0)+(run.since?Math.max(0,Date.now()-run.since):0)
}
function watch(running){
 if(!reading)return
 store.watch={day:today.day,ms:elapsed(),since:running?Date.now():0}
 save()
}
function render(animate = false) {
  document.body.classList.toggle('reading',reading&&!home&&!state?.finished)
  document.body.classList.toggle('article',reading)

  if (browsing && !practice) {
    main.innerHTML =
      (track ? lineList() : lineMap()) +
      `<footer>${memoryOnly ? 'Storage unavailable' : 'Daily streak unaffected'}<button data-action="credits">Photo credits</button></footer>`
    return
  }
  if (home) {
    main.innerHTML=previewBar()+(reading?entryHome({round,today,state,avatar,name})+extraModes()+'<footer>New puzzle at midnight IST<button data-action="credits">Photo credits</button></footer>':landing())
    countdown()
    return
  }
  if(reading&&!state.finished){
    main.innerHTML=previewBar()+entryHTML({g,articles,state,round,today,avatar,credit,time:elapsed()})
    const crumbs=$('.crumbs')
    crumbs.scrollLeft=crumbs.scrollWidth
    if(state.highlight){
      const focus=$('.wiki-link.highlight')
      if(focus)focus.closest('details').open=true
    }
    return
  }
  const { route, target, par, hops } = practice
    ? { route: demo.slice(0, step + 1), target: demo.at(-1), par: 3, hops: step }
    : { route: state.route, target: round.target, par: round.par, hops: state.hops.length }
  const display = practice
    ? practicePanel()
    : state.finished
      ? result()
      : `${guidance()}<div class="row heading"><h2>Hop from <span>${name(state.current)}</span></h2>${tools()}</div>
     <div class="grid">${round
       .choices(state.pos)
       .map((e) => card(e, e.to === state.highlight))
       .join('')}</div>`
  main.innerHTML =
    previewBar()+(testing && !practice ? testTools() : '') +
    board(route, target, par, hops, animate) +
    (practice||reading ? '' : challenge()) +
    display +
    (!practice && state.finished && !testing ? extraModes() : legend()) +
    `<footer>${memoryOnly ? 'Storage unavailable · Progress lasts until reload' : free ? 'Free play · Daily unaffected' : testing ? 'Test only · Daily unaffected' : 'New puzzle at midnight IST'}<button data-action="route">${icon('route')} Route & sources</button></footer>`
  draw(route, target, par, animate)
  if (state.finished && !practice) {
    countdown()
    loadGlobal()
  }
  if (practice && step === 3 && animate) celebrate()
  if (animate && !practice && state.won) celebrate()
  if (
    animate &&
    matchMedia('(prefers-reduced-motion: reduce)').matches &&
    (practice ? step === 3 : state.won)
  ) {
    const heading = $('.complete h2, .result h2')
    heading.prepend('🎉 ')
  }
}
function celebrate() {
  const burst = document.createElement('div')
  burst.className = 'burst'
  burst.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 42; i++) {
    const piece = document.createElement('i')
    piece.style.cssText = `--x:${Math.random() * 110 - 55}vw;--y:${Math.random() * -42 - 5}vh;background:${colors[i % 8]};animation-delay:${Math.random() * 0.18}s`
    burst.append(piece)
  }
  document.body.append(burst)
  setTimeout(() => burst.remove(), 1600)
}
function countdown() {
  const output = $('#next')
  if (!output) return
  const seconds = Math.max(0, Math.ceil((today.next - Date.now()) / 1000))
  output.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
}
function journey(ids) {
  return (
    '<div class="journey">' +
    ids
      .map((id, i) => {
        const link = i && g.edge(ids[i - 1], id)
        return (
          (link
            ? `<a class="${link.type}" href="${link.source}" target="_blank" rel="noopener noreferrer">${reason(link)} ${icon('external')}</a>`
            : '') +
          `<div>${avatar(id)}${practice ? name(id) : '<button class="person-link" data-profile="' + id + '" data-back="' + (dialog.open || !state.finished ? 'route' : '') + '">' + name(id) + '</button>'}</div>`
        )
      })
      .join('') +
    '</div>'
  )
}
function lineResult() {
  const { won, badge } = lineStats(store, puzzles)
  return `<button class="badge-link" data-action="picker">${icon(track.symbol)} ${track.title} · ${won}/${puzzles.length} won ${badge ? ' · ' + badge : ''} ${icon('next')}</button>`
}
function result() {
  const summary = stats(store.history, today.day)
  const title = state.won ? medal(round, state) : state.stopped ? 'Route ended' : 'Out of hops'
  const undos = state.hops.length -state.depth
  return `<section class="result">
    <h2>${title}</h2>${reading?'<p>Article trail · '+clockText(elapsed())+'</p>':''}
    <div class="numbers"><div><b>${state.score}</b>Score</div><div><b>${round.par}</b>Par</div>${testing ? '<div><b>' + round.limit + '</b>Limit</div>' : '<div><b>' + summary.streak + '</b>Streak</div>'}</div>
    <p>${state.hops.length} hops${undos ? ' (' + undos + ' undone)' : ''}${state.hinted ? ' + 1 hint point' : ''}${state.won ? (undos || state.hinted ? '' : ' · Lower is better') : testing ? ' · Try again' : ' · Try again tomorrow'}</p>
    ${
      testing
        ? `<button class="primary yellow" data-action="${track && today.number === puzzles.length ? 'picker' : 'next'}">${mix ? 'Shuffle again' : track && today.number === puzzles.length ? 'View line' : 'Next puzzle'} ${icon('next')}</button>${track ? lineResult() : ''}<p>${free ? 'Free play' : 'Test result'} · Daily stats unchanged</p>`
        : `<button class="primary yellow" data-action="share">${icon('share')} Share result</button>
    <button class="save-ticket" data-action="postcard">Get a spoiler-free ticket</button>
    <p>Next puzzle in <b id="next"></b></p>`
    }
    ${globalPanel()}
    <div class="route-views"><div class="route-tabs"><button data-view="own" aria-pressed="true">Your route</button><button data-view="best" aria-pressed="false">Par route</button></div>
    <div data-path="own">${journey(state.route)}</div><div data-path="best" hidden>${journey(round.solution())}</div></div>${highlights()}
  </section>`
}
function modal(title, content) {
  dialog.innerHTML = `<div class="row"><h2 id="modal-title">${title}</h2>${control('close', 'Close', 'close')}</div>${content}`
  if (!dialog.open) dialog.showModal()
  else dialog.querySelector('button')?.focus({ preventScroll: true })
  dialog.scrollTop = 0
}
const sourceLink = (text, url) =>
  `<a class="fact" href="${url}" target="_blank" rel="noopener noreferrer"><span>${text}</span>${icon('external')}</a>`
function lab(index) {
  const stage = bonus[index]
  const complete = !stage
  const previous = bonus.slice(0, index).map((s) => s.choices.find((c) => c[3]))
  const last = previous.at(-1)
  modal(
    'Films & places',
    `
 <div class="lab-stage"><div>${avatar('anil')}Anil Kapoor</div><span>${icon('route')}</span><div>
 <svg class="tower" aria-hidden="true" viewBox="0 0 64 64"><circle cx="32" cy="32" r="31" fill="#ffdc44"/><path d="M12 56v-7h7V39h5V27h4V15h3V4h2v15h3v12h4v8h5v9h5v8Z" fill="#102c72"/><path d="M30 21v30m6-15v15m-12-9v9" stroke="#9de4ff" stroke-width="2"/></svg>Burj Khalifa</div></div>
 ${
   complete
     ? `<h3>Route complete!</h3><p>Anil Kapoor → Ghost Protocol → Dubai → Burj Khalifa</p>${previous.map((c) => sourceLink(c[1], c[2])).join('')}<button class="primary yellow" data-action="close">Back home</button>`
     : `<p class="progress-label">Bonus hop ${index + 1} of 3 · Daily stats unaffected</p>
 ${last ? sourceLink(last[1], last[2]) : ''}
 <h3>${stage.question}</h3>
 ${stage.choices.map(([answer], i) => `<button class="person-row lab-choice" data-pick="${index}-${i}">${icon(stage.kind)}<strong>${answer}</strong>${icon('next')}</button>`).join('')}
 <div class="lab-feedback" role="status"></div>`
 }
 `,
  )
  if (index) dialog.querySelector('.lab-choice, .primary')?.focus({ preventScroll: true })
  if (complete) celebrate()
}
function labPick(button) {
  const [index, i] = button.dataset.pick.split('-').map(Number)
  const [, fact, url, correct] = bonus[index].choices[i]
  if (correct) {
    pop()
    lab(index + 1)
    return
  }
  button.disabled = true
  $('.lab-feedback').innerHTML = sourceLink(fact, url)
  $('.lab-feedback').scrollIntoView({ block: 'nearest' })
}
function globalPanel() {
  return testing || preview || window.hopData || !$('meta[name=hop-stats]')
    ? ''
    : '<section class="community" aria-live="polite"><h3>Global today</h3><p>Checking for shared results…</p></section>'
}
async function loadGlobal(submit = false) {
  const panel = $(dialog.open ? 'dialog .community' : 'main .community')
  if (!panel) return
  const day = today.day
  const options = { cache: 'no-store', credentials: 'same-origin' }
  try {
    options.signal = globalThis.AbortSignal?.timeout?.(6000)
    if (submit) {
      if (!state.finished || (store.entry?.sent && store.entry.day === day)) return
      if (store.entry?.day !== day) {
        const receipt = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
          n.toString(16).padStart(2, '0'),
        ).join('')
        store.entry = { day, receipt }
        save()
      }
      options.method = 'POST'
      options.headers = { 'Content-Type': 'application/json' }
      options.body = JSON.stringify({ day, receipt: store.entry.receipt, actions: state.actions,layout:layoutName })
      panel.innerHTML = '<p>Adding your result…</p>'
    }
    const res = await fetch('./api/stats'+(reading?'?mode='+layoutName:''), options)
    if (!res.ok) throw Error()
    const result = await res.json()
    if (
      result.day !== day ||
      today.day !== day ||
      !Array.isArray(result.spread) ||
      ![result.played, result.wins, result.perfect, ...result.spread].every(Number.isSafeInteger)
    )
      throw Error()
    if (submit && store.entry?.day === day) {
      store.entry.sent = true
      save()
    }
    const { played, wins, perfect, spread } = result
    const mine = store.entry?.day === day && store.entry.sent
    const pct = (n) => Math.round((100 * n) / played) + '%'
    const tied = state.finished && state.won && spread[state.score]
    const comparison =
      tied && wins > 1 ? `<p>${tied} of ${wins} winning results scored ${state.score}.</p>` : ''
    const distribution = spread
      .map((n, i) =>
        n
          ? `<div class="bar"><b>${i}</b><span><i style="width:${(n * 100) / Math.max(...spread)}%"></i></span>${n}</div>`
          : '',
      )
      .join('')
    panel.innerHTML = `<h3>${icon('globe')} ${reading?'Article trails':'Classic'} today</h3>
  ${played ? `<p><b>${played}</b> shared · <b>${pct(wins)}</b> won · <b>${pct(perfect)}</b> perfect</p>${comparison}${wins ? `<details><summary>Winning scores</summary>${distribution}</details>` : ''}` : '<p>No shared results yet today.</p>'}
  ${state.finished ? (mine ? '<p>✓ Your result is included.</p>' : `<button data-action="submit-score">Add my result</button><small>Sends today’s moves for validation. Saves a daily receipt, game version, outcome, score and hint use. Anonymous totals compare the two games.</small>`) : '<small>Finish today’s puzzle to add your result.</small>'}`
  } catch {
    panel.innerHTML =
      '<h3>Global today</h3><p>Shared results unavailable. Your personal stats still work.</p><button data-action="retry-stats">Try again</button>'
  }
}

function statistics() {
  const s = stats(store.history, today.day)
  modal(
    'Statistics',
    `<div class="numbers"><div><b>${s.played}</b>Played</div><div><b>${s.rate}%</b>Win rate</div><div><b>${s.streak}</b>Streak</div></div>
    <div class="week">${Array.from({ length: 7 }, (_, i) => {
      const d = today.day - 6 + i,
        result = store.history[d]
      const dow = new Date(d * 86400000).toLocaleDateString('en-IN', {
        weekday: 'short',
        timeZone: 'UTC',
      })
      return `<div class="${i === 6 ? 'current-day' : ''}">${dow}<span class="${result?.won ? 'won' : ''}" aria-label="${result ? (result.won ? 'Won' : 'Lost') : 'Unplayed'}">${result ? (result.won ? icon('check') : icon('close')) : '·'}</span></div>`
    }).join('')}</div>
    <p>Best streak · <b>${s.best} ${s.best === 1 ? 'day' : 'days'}</b></p>
    <h3>Score spread</h3><p>Winning scores · Lower is better</p>
    ${s.spread
      .slice(3)
      .map(
        (count, i) =>
          `<div class="bar"><b>${i + 3}</b><span><i style="width:${(100 * count) / Math.max(1, ...s.spread)}%"></i></span>${count}</div>`,
      )
      .join('')}${globalPanel()}`,
  )
  loadGlobal()
}
async function ticket() {
  const details = {
    number: round.number,
    rule: rules[round.rule],
    types: state.hops.map((h) => h.type),
    par: round.par,
    score: state.score,
    hinted: state.hinted,
    title: medal(round, state).replace(/^[^a-z]+/i, ''),
  }
  modal(
    'Result ticket',
    `<canvas class="postcard" role="img" aria-label="${details.title}, ${details.types.length} hops, par ${details.par}, score ${details.score}"></canvas><a class="save-png primary yellow" download="hop-${round.number}.png">Save image</a>`,
  )
  const canvas = $('.postcard'),
    link = $('.save-png')
  try {
    await document.fonts.ready
    postcard(canvas, details)
    link.href = canvas.toDataURL('image/png')
  } catch {
    if (canvas.isConnected)
      modal(
        'Result ticket',
        '<p>Image saving is unavailable here. Use Share result to copy your score.</p>',
      )
  }
}
async function share() {
  const text = shareText(round, state)
  if (navigator.share) {
    try {
      await navigator.share({ text })
      return
    } catch (e) {
      if (e.name === 'AbortError') return
    }
  }
  let copied = false
  try {
    await navigator.clipboard.writeText(text)
    copied = true
  } catch {}
  modal(
    copied ? 'Result copied!' : 'Share result',
    `<pre>${text}</pre><p>${copied ? 'Paste it anywhere. No spoilers.' : 'Select the text above to copy your result.'}</p>`,
  )
}
function startDay(showHome = false) {
  today = calendar(puzzles)
  round = reading?readingRound(g,today.puzzle,today.number):g.round(today.puzzle,today.number)
  state = replay(round, store.day === today.day && Array.isArray(store.actions) ? store.actions : [])
  practice = false
  home = showHome || (!state.actions.length && store.started !== today.day)
  step = 0
  if (!home){discover(round.start);if(reading&&!state.finished)watch(true)}
  dialog.close()
  render()
}
function tick() {
  if (!today || testing) return
  if(reading&&$('#elapsed'))$('#elapsed').textContent=clockText(elapsed())
  if (calendar(puzzles).day !== today.day) {
    startDay()
    announce('New puzzle available')
    return true
  }
  countdown()
}
function action(value) {
  if (state.finished || practice || home) return
  state = replay(round, [...state.actions, value])
  if(reading&&state.finished)watch(false)
  if (testing) {
    store.runs[runId(today.number)] = state.actions
    if (track && state.finished) recordLine(store, today.number, state)
    if (mix) while (Object.keys(store.runs).length > 20) delete store.runs[Object.keys(store.runs)[0]]
  } else {
    store.day = today.day
    store.actions = state.actions
    if (state.finished) store.history[today.day] = { won: state.won, score: state.score }
  }
  save()
  const moved = value !== 'undo' && value !== 'hint' && value !== 'finish'
  if (moved) {
    pop()
    discover(state.current)
  }
  render(moved)
  if (moved || value === 'undo' || state.finished) window.scrollTo(0, 0)
  if(value==='hint'){
    const hint=$('.highlight')
    if(hint){hint.scrollIntoView({block:reading?'center':'nearest'});if(reading)hint.focus({preventScroll:true})}
  }
  const focusTarget = $('.heading h2, .result h2,.entry-lead h2')
  if (focusTarget && value !== 'hint') {
    focusTarget.tabIndex = -1
    focusTarget.focus({ preventScroll: true })
  }
  announce(
    state.finished
      ? $('.result h2').textContent
      : state.highlight
        ? 'Try ' + name(state.highlight)
        : 'Hop from ' + name(state.current) + '. ' + (round.limit - state.hops.length) + ' hops left.',
  )
}
document.addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button || !today || tick()) return
  const { action: cmd, person } = button.dataset
  if (button.dataset.line) return navigate('line=' + button.dataset.line)
  if (button.dataset.level) return shuffleMix(button.dataset.level)
  if (cmd === 'badges')
    return modal(
      'Line badges',
      '<p>Win different routes on a line to collect its badges. Replaying a route keeps your best medal. Your win rate counts every finished attempt.</p><p>⭐ First stop · 1 win<br>⭐ Explorer · 6 wins<br>⭐ Conductor · 12 wins<br>⭐ Line master · 18 wins<br>🏆 All gold · 18 perfect routes</p><button class="primary yellow" data-action="close">Got it</button>',
    )
  if(button.dataset.section){
    const section=$('#section-'+Number(button.dataset.section))
    section.open=true
    section.scrollIntoView({block:'start'})
    return
  }
  if (button.dataset.view) {
    for (const tab of document.querySelectorAll('[data-view]'))
      tab.setAttribute('aria-pressed', String(tab === button))
    for (const route of document.querySelectorAll('[data-path]'))
      route.hidden = route.dataset.path !== button.dataset.view
    return
  }
  if (button.dataset.pick) return labPick(button)
  if (testing) {
    if (button.dataset.test) return startTest(Number(button.dataset.test))
    if (cmd === 'picker') return picker()
    if (cmd === 'restart') {
      if (free && state.actions.length && !state.finished)
        return modal(
          'Restart this trip?',
          '<p>Only this free route will reset. You’ll get your hint back.</p><button class="primary yellow" data-action="reset-free">Restart route</button>',
        )
      return startTest(today.number, true)
    }
    if (cmd === 'reset-free') return startTest(today.number, true)
    if (cmd === 'next' && mix) return shuffleMix(mix)
    if (cmd === 'next') return startTest((today.number % puzzles.length) + 1)
    if (cmd === 'shuffle') {
      const others = puzzles.map((_, i) => i + 1).filter((n) => n !== today.number)
      const fresh = others.filter((n) => !store.runs[n]?.length)
      const choices = fresh.length ? fresh : others
      return startTest(choices[Math.floor(Math.random() * choices.length)])
    }
  }
  if (button.dataset.explore && state.finished && !practice) {
    explore(button.dataset.explore)
    return
  }
  if (button.dataset.profile) {
    const from =
      dialog.open && $('#modal-title').textContent === 'Route & sources' ? 'route' : button.dataset.back
    profile(button.dataset.profile, from, button.dataset.from)
    return
  }
  if (person) {
    if (!practice) return action(person)
    if (person === demo[step + 1]) {
      step++
      pop()
      render(true)
      window.scrollTo(0, 0)
      announce($('.intro').textContent)
    }
    return
  }
  switch (cmd) {
    case 'reset-preview':
      if(!preview||testing)break
      store=validStore({version:2,intro:true})
      save();startDay(true);window.scrollTo(0,0)
      break
    case 'read-target':
    case 'read-info':{
      const id=cmd==='read-target'?round.target:state.current
      return modal(cmd==='read-target'?'Your target':'About this page',targetInfo(g.person(id),articles[id],avatar))
    }
    case 'stop':
      if (state.undoToRecover === null && !state.finished)
        modal(
          'Finish this route?',
          `<p>Even after undoing, you need more hops than you have left. You can finish now to see the shortest route. This will count as a loss.</p><button class="primary yellow" data-action="finish">Finish and see route</button><button class="credits" data-action="close">Keep exploring</button>`,
        )
      break
    case 'finish':
      dialog.close()
      action('finish')
      break
    case 'submit-score':
      loadGlobal(true)
      break
    case 'retry-stats':
      loadGlobal()
      break
    case 'free':
      navigate('play=choose')
      break
    case 'home':
      if(reading)watch(false)
      if (testing) {
        if (free && location.protocol === 'file:') {
          navigate('')
        } else location.href = location.protocol === 'file:' ? './Hop.html' : './?' + carry('home')
        return
      }
      home = true
      practice = false
      render()
      window.scrollTo(0, 0)
      break
    case 'credits':
      credits()
      break
    case 'scout':
      scout()
      break
    case 'lab':
      lab(0)
      break
    case 'begin':
      if(reading&&!state.finished)watch(true)
      if (!reading&&!store.intro && !state.actions.length) {
        home = false
        practice = true
        step = 0
        render()
        window.scrollTo(0, 0)
        break
      }
      // Returning players go straight to their route.
      home = false
      store.started = today.day
      save()
      discover(round.start)
      render()
      window.scrollTo(0, 0)
      break
    case 'sound':
      store.sound = !store.sound
      savePreferences()
      header()
      pop()
      break
    case 'theme':
      store.dark = dark = !dark
      savePreferences()
      header()
      break
    case 'collection':
      collection()
      break
    case 'stats':
      statistics()
      break
    case 'help':
      if(reading)return modal('How to play',`<p>Find the target in eight hops. Read the article and tap any underlined game link to open its page.</p>${keyHTML}
      <p>Blue links open people. Green links with two lines open places. Purple dotted links open topics, teams and works.</p>
      <p>Tap the target to learn about it for free. Back returns to the previous page and keeps the spent hop. One hint highlights a shortest move and adds a point. The clock is for fun.</p>
      <p>Par is the shortest route in this collection. Source links open outside the game and do not use a hop.</p><button class="primary yellow" data-action="close">Got it</button>`)

      modal(
        'How to play',
        `
      <p>Tap people to connect Start to Target. ${line ? 'Each line uses only its listed connections. Crossovers allow all links.' : 'Each day has a special rule.'} <b>Par</b> is the shortest legal route. You get two extra hops, except on Express routes.</p>
      <p>🥇 Match par without a hint for gold. One extra point earns silver. Any other win earns bronze.</p>
      <p><b>Look ahead</b> for a free route clue and a preview of each person’s next connections. The minimum distance updates after every hop.</p><p>Tap ⓘ to learn about a person without spending a hop. The globe opens your discoveries.</p>
      ${legend()}<p><b>Undo</b> takes you back one station. The hop still counts.</p>
      <p><b>Hint</b> highlights a shortest step ${testing ? 'once per attempt' : 'once per day'}. It adds one point to your score, without using a hop.</p>
      <p>Tap the map to see names and sources. After the game, explore connections from any profile. ${testing ? 'These puzzles never change daily progress.' : 'Everyone gets a new puzzle at midnight IST.'}</p>
      ${browsing ? '' : '<button class="yellow primary" data-action="demo">Try the example</button>'}<button class="credits" data-action="credits">Photo credits</button>`,
      )
      break
    case 'close':
      dialog.close()
      break
    case 'demo':
      home = false
      dialog.close()
      practice = true
      step = 0
      render()
      break
    case 'play':
      if (!testing) store.started = today.day
      store.intro = true
      save()
      practice = false
      discover(round.start)
      render()
      window.scrollTo(0, 0)
      break
    case 'hint':
    case 'undo':
      action(cmd)
      break
    case 'postcard':
      ticket()
      break
    case 'share':
      share()
      break
    case 'route': {
      const route = practice ? demo.slice(0, step + 1) : state.route
      const options = practice
        ? g.person(route.at(-1)).edges
        : state.finished
          ? []
          : round.choices(state.pos)
      modal(
        'Route & sources',
        `<p>Tap any connection to open its source.</p>${journey(route)}
        ${!practice && !state.finished ? '<h3>Target</h3>' + personRow(round.target, 'route') : ''}
        ${options.length ? '<h3>Links from ' + name(route.at(-1)) + '</h3>' : ''}
        ${options.map((e) => `<a class="source" href="${e.source}" target="_blank" rel="noopener noreferrer"><span>${name(e.to)}${reason(e)}</span>${icon('external')}</a>`).join('')}`,
      )
    }
  }
})
dialog.addEventListener('close', () => {
  if ($('dialog .community') && $('main .community') && !dialog.open) loadGlobal()
  const panel = $('.today-found')
  if (panel) panel.outerHTML = highlights()
})
dialog.addEventListener('click', (e) => {
  const r = dialog.getBoundingClientRect()
  if (
    e.target === dialog &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    dialog.close()
})
let lastWidth = window.innerWidth
window.addEventListener('resize', () => {
  if (window.innerWidth === lastWidth) return
  lastWidth = window.innerWidth
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (today) render()
  }, 80)
})
document.addEventListener('visibilitychange', tick)
window.addEventListener('pageshow', tick)
window.addEventListener('storage', (e) => {
  if (preview || (testing && !free) || e.key !== key || !e.newValue || !today) return
  let updated
  try {
    updated = validStore(JSON.parse(e.newValue))
  } catch {
    return
  }
  if (updated?.version !== 2) return
  store = updated
  dark = store.dark ?? dark
  header()
  if (browsing) render()
  else if (free) {
    if (!practice) {
      state = replay(round, store.runs[runId(today.number)] || [])
      render()
    }
  } else startDay()
})
try {
  const [people, links, days, portraits, freeSet, linesSet] =
    window.hopData ??
    (await Promise.all(
      ['people', 'links', line ? 'lines' : testing ? 'playtest' : 'puzzles', 'photos'].map(
        async (file) => {
          if (file === 'photos')
            return fetch('./data/photos.json')
              .then((r) => r.json())
              .catch(() => ({}))
          const response = await fetch('./data/' + file + '.json')
          if (!response.ok) throw Error('Cannot load ' + file)
          return response.json()
        },
      ),
    ))
  photos = portraits ?? {}
  puzzles = free && freeSet ? freeSet : days
  if(reading){
    articles=window.hopData?.[6]??await fetch('./data/articles.json').then(r=>r.json())
    g=articleIndex(people,links,articles)
  }else g = graph(people, links)
  playGraph = g
  if (line) {
    catalog = linesSet || days
    puzzles = catalog[line] || []
    if (track && line !== 'cross')
      playGraph = graph(
        people,
        links.filter((e) => onTrack(line, e)),
      )
    const open = () => {
      const query =
        location.protocol === 'file:'
          ? new URLSearchParams(location.hash.slice(1))
          : new URL(location.href).searchParams
      if (query.get('line') !== line) return location.reload()
      if (track && query.has('route')) {
        browsing = false
        startTest(Number(query.get('route')))
      } else {
        today = { day: 0 }
        state = { finished: false }
        listRoutes()
      }
    }
    window.addEventListener('popstate', open)
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        store = readProgress(line)
        store.version = 2
        open()
      }
    })
    open()
  } else if (mix) {
    puzzles = [mixedPuzzle(g, photos, seed, mix)]
    startTest(1)
  } else if (testing) {
    const n = free
      ? Number(params.get('play') || location.hash.slice(6))
      : Number(testParam || location.hash.slice(1))
    startTest(n)
    if (free && !Number.isInteger(n)) picker()
  } else {
    const url = new URL(location.href)
    const showHome = url.searchParams.has('home')
    if (showHome) {
      url.searchParams.delete('home')
      history.replaceState(null, '', url)
    }
    startDay(showHome)
    if(reading&&params.has('read')&&!state.finished){
      home=false;store.started=today.day;discover(round.start);watch(true);render()
    }
    if(params.has('compare'))comparison()
    setInterval(tick, 1000)
  }
} catch (error) {
  console.error(error)
  main.innerHTML = '<p class="loading">Couldn’t load the game. <a href="">Try again</a></p>'
}
