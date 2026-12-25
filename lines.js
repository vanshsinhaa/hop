// Membership is defined by the documented credit on each edge.
// Cast and crew can appear on multiple lines without assigning a nationality.
export const tracks = {
  cricket: {
    title: 'Cricket',
    symbol: 'cricket',
    color: '#72e4af',
    about: 'Follow club and international squads.',
  },
  football: {
    title: 'Football',
    symbol: 'football',
    color: '#81d3ff',
    about: 'Move between clubs and national teams.',
  },
  bollywood: {
    title: 'Bollywood',
    symbol: 'film',
    color: '#ff9fcb',
    about: 'Follow Hindi film credits.',
  },
  hollywood: {
    title: 'Hollywood',
    symbol: 'star',
    color: '#bca7ff',
    about: 'Follow American film credits.',
  },
  music: {
    title: 'Music',
    symbol: 'music',
    color: '#ffdf4d',
    about: 'Connect artists through recordings.',
  },
  marvel: { title: 'Marvel', symbol: 'bolt', color: '#ff917e', about: 'Follow Marvel film credits.' },
  cross: {
    title: 'Crossovers',
    symbol: 'cross',
    color: '#70dfdf',
    about: 'Switch worlds using any kind of connection.',
  },
}
const marvelFilms = new Set([
  'Ant-Man',
  'Ant-Man and the Wasp',
  'Ant-Man and the Wasp: Quantumania',
  'Avengers: Age of Ultron',
  'Avengers: Endgame',
  'Black Panther',
  'Black Panther: Wakanda Forever',
  'Black Widow',
  'Captain Marvel',
  'Deadpool',
  'Deadpool & Wolverine',
  'Deadpool 2',
  'Doctor Strange',
  'Eternals',
  'Fantastic Four',
  'Guardians of the Galaxy Vol. 2',
  'Guardians of the Galaxy Vol. 3',
  'Iron Man 2',
  'Spider-Man: Across the Spider-Verse',
  'Spider-Man: Far From Home',
  'Spider-Man: Homecoming',
  'Spider-Man: Into the Spider-Verse',
  'Spider-Man: No Way Home',
  'The Amazing Spider-Man',
  'The Amazing Spider-Man 2',
  'The Marvels',
  'Thor: Love and Thunder',
  'Thor: Ragnarok',
  'Venom',
  'Venom: Let There Be Carnage',
  'Venom: The Last Dance',
  'X-Men: Apocalypse',
])
const hindi = new Set([
  'Zindagi Na Milegi Dobara',
  'Ae Dil Hai Mushkil',
  'Zero',
  'Kuch Kuch Hota Hai',
  'Dil Dhadakne Do',
  'Singham Again',
  'Chak De! India',
  'Race 2',
  'Dabangg',
  'Bhool Bhulaiyaa 2',
  'Crew',
  'Jawan',
  'Hera Pheri',
  'Kabhi Khushi Kabhie Gham',
  'Fighter',
  'Welcome',
  'Mubarakan',
  'Student of the Year',
  'M.S. Dhoni: The Untold Story',
  '3 Idiots',
  'Bajirao Mastani',
  'Dhoom 2',
  'Good Newwz',
  'Pathaan',
  'Kal Ho Naa Ho',
  'Dhoom 3',
  'Krrish 3',
  'Rab Ne Bana Di Jodi',
  'PK',
  'Gully Boy',
  'Dilwale',
  'War',
  'Double XL',
  'Brahmāstra',
  'Sooryavanshi',
  'Chennai Express',
  'Main Hoon Na',
  'Bodyguard',
  'Padmaavat',
  'Kabir Singh',
  'Sultan',
])
const us = new Set([
  'Space Jam',
  'Heart of Stone',
  'The Great Gatsby',
  'Ocean’s 8',
  'The Matrix Resurrections',
  'Space Jam: A New Legacy',
  'xXx: Return of Xander Cage',
  'Baywatch',
  'Mission: Impossible 4',
])
export function onTrack(key, e) {
  if (key === 'cross') return true
  if (['cricket', 'football', 'music'].includes(key)) return e.type === key
  if (e.type !== 'film') return false
  if (key === 'marvel') return marvelFilms.has(e.reason)
  if (key === 'hollywood')
    return (
      e.source.includes('/List_of_American_films_') ||
      (!e.source.includes('/List_of_') && us.has(e.reason))
    )
  return (
    key === 'bollywood' &&
    (e.source.includes('/List_of_Hindi_films_') ||
      (!e.source.includes('/List_of_') && hindi.has(e.reason)))
  )
}

export const levels = ['Easy', 'Medium', 'Hard']
export const lineKey = (id) => 'hop-line-v1-' + id
export function lineStats(saved, puzzles) {
  const medals = puzzles.map((p, i) => {
    const score = saved?.best?.[i + 1]
    return Number.isInteger(score) && score >= p.par && score <= p.par + 3
      ? Math.min(score - p.par, 2) + 1
      : 0
  })
  const won = medals.filter(Boolean).length
  const gold = medals.filter((n) => n === 1).length
  const badge =
    gold === puzzles.length
      ? 'All gold'
      : won === puzzles.length
        ? 'Line master'
        : won >= 12
          ? 'Conductor'
          : won >= 6
            ? 'Explorer'
            : won
              ? 'First stop'
              : ''
  return { medals, won, gold, badge }
}

export function recordLine(store, number, state) {
  store.played = (Number.isSafeInteger(store.played) ? store.played : 0) + 1
  if (!state.won) return
  store.wins = (Number.isSafeInteger(store.wins) ? store.wins : 0) + 1
  store.best[number] = Math.min(store.best[number] || Infinity, state.score)
}

// Seed selects both endpoints and fixes the menu. Use the engine's reverse BFS
// to select a start at the requested distance, never a guessed hop count.
export function mixedPuzzle(g, photos, seed, level) {
  const par = 3 + levels.indexOf(level)
  let n = seed
  function pick(ids) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return ids[Math.floor((n / 4294967296) * ids.length)]
  }
  const portraits = Object.keys(photos)
    .filter((id) => g.person(id))
    .sort()
  for (let i = 0; i <= 6; i++) {
    const target = i < 6 && portraits.length ? pick(portraits) : 'virat'
    const rule = level === 'Hard' ? 'express' : 'local'
    const r = g.round({ start: target, target, rule }, 1)
    const options = Array.from(r.positions.values())
      .filter((p) => p.dist === par && g.person(p.id).edges.length >= 3)
      .map((p) => p.id)
    if (!options.length) continue
    const faces = options.filter((id) => photos[id])
    if (!faces.length && i < 6) continue
    return { start: pick(faces.length ? faces : options), target, rule, par, menuSeed: seed }
  }
  throw Error('Missing free-play distance')
}
