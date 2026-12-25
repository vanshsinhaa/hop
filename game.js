export const DAY = 86400000
export const IST = 330 * 60000
const choiceSeed = 86
const epoch = Date.UTC(2026, 11, 25) / DAY

export function calendar(puzzles, now = Date.now()) {
  const day = Math.floor((now + IST) / DAY)
  const delta = day - epoch
  const index = ((delta % puzzles.length) + puzzles.length) % puzzles.length
  return {
    day,
    number: delta >= 0 ? delta + 1 : index + 1,
    puzzle: (delta >= puzzles.length && puzzles[index].repeat) || puzzles[index],
    next: (day + 1) * DAY - IST,
  }
}

function hash(text) {
  let value = 2166136261
  for (const letter of text) value = Math.imul(value ^ letter.charCodeAt(0), 16777619)
  return value >>> 0
}

export const rules = {
  open: 'Daily Crossover',
  local: 'Open route',
  article:'Article trail',
  closed: 'Station closed',
  via: 'Mandatory stop',
  family: 'No family ties',
  change: 'Change lines',
  express: 'Express route',
}
export const squares = {
  cricket: '🟩',
  football: '🟦',
  basketball: '🟫',
  film: '🟪',
  music: '🟨',
  family: '🟥',
  other: '🟧',
}
export const labels = {
  cricket: 'Cricket',
  football: 'Football',
  basketball: 'Basketball',
  film: 'Film',
  music: 'Music',
  family: 'Family',
  other: 'Other',
}

export function graph(people, links) {
  const nodes = new Map(people.map((p) => [p.id, { ...p, edges: [] }]))
  for (const e of links) {
    nodes.get(e.a).edges.push({ ...e, to: e.b })
    nodes.get(e.b).edges.push({ ...e, to: e.a })
  }
  const person = (id) => nodes.get(id)
  const edge = (a, b) => person(a).edges.find((e) => e.to === b)
  function round({ start, target, rule, stop, menuSeed, theme }, number) {
    // A station may have different remaining distances depending on the line
    // we arrived on or whether we have already visited the required person.
    const positions = new Map()
    const key = (id, mode) => id + '|' + mode
    const directional = rule === 'via' || rule === 'change'
    const add = (id, mode) =>
      positions.set(key(id, mode), { id, mode, dist: Infinity, incoming: directional ? [] : null })
    for (const { id, edges } of nodes.values()) {
      if (rule === 'closed' && id === stop) continue
      if (rule === 'via') {
        if (id !== stop && id !== target) add(id, 'pending')
        add(id, '')
      } else {
        add(id, '')
        if (rule === 'change' && id !== target)
          for (const t of new Set(edges.map((e) => e.type))) add(id, t)
      }
    }
    const begin = positions.get(key(start, rule === 'via' ? 'pending' : ''))
    const end = positions.get(key(target, ''))
    function advance(pos, e) {
      if (rule === 'family' && e.type === 'family') return
      if (rule === 'change' && pos.mode === e.type) return
      const mode =
        pos.mode === 'pending' && e.to !== stop
          ? 'pending'
          : rule === 'change' && e.to !== target
            ? e.type
            : ''
      return positions.get(key(e.to, mode))
    }
    // Symmetric connections already contain both directions. Use them directly
    // when changing goals instead of rebuilding a full predecessor index.
    if (directional)
      for (const pos of positions.values()) {
        if (pos === end) continue
        for (const e of person(pos.id).edges) advance(pos, e)?.incoming.push(pos)
      }
    end.dist = 0
    const q = [end]
    for (const dest of q) {
      const previous = dest.incoming ?? person(dest.id).edges
      for (const item of previous) {
        const prev = directional ? item : advance(dest, item)
        if (prev?.dist !== Infinity) continue
        prev.dist = dest.dist + 1
        q.push(prev)
      }
      dest.incoming = null
    }
    // Keep one guaranteed optimal hop. Prefer believable detours (especially
    // people with several onward links) to filling the menu with other solutions.
    function choices(pos) {
      if (!Number.isFinite(pos.dist) || pos === end) return []
      if (pos.menu) return pos.menu
      if(rule==='article'){
        // A reader can follow every link printed in the entry.
        pos.menu=person(pos.id).edges.filter(e=>Number.isFinite(advance(pos,e)?.dist))
        return pos.menu
      }
      // Keep a curated menu stable when the calendar cycles.
      const seed = choiceSeed + (menuSeed ?? number) + '/' + key(pos.id, pos.mode) + '/'
      const candidates = []
      for (const e of person(pos.id).edges) {
        const next = advance(pos, e)
        if (!Number.isFinite(next?.dist)) continue
        const rank = hash(seed + e.to)
        const penalty =
          Number(next.dist === pos.dist - 1) * 4 +
          Number(person(e.to).edges.length < 3) * 2 +
          Number(next.dist > pos.dist + 1)
        candidates.push({ e, rank, penalty, optimal: next.dist === pos.dist - 1 })
      }
      candidates.sort((a, b) => a.rank - b.rank)
      const best = candidates.find((c) => c.optimal)
      const selected = [best],
        seen = new Set([best.e.type])
      const rest = candidates.filter((x) => x !== best).sort((a, b) => a.penalty - b.penalty)
      for (const c of rest)
        if (!c.optimal && !seen.has(c.e.type)) {
          seen.add(c.e.type)
          selected.push(c)
        }
      // Round-robin across link types and avoid repeating the same production.
      while (selected.length < 8) {
        let next,
          lowest = Infinity
        for (const c of rest) {
          if (selected.includes(c) || (c.optimal && selected.length >= 4)) continue
          let cost = c.penalty
          for (const used of selected) {
            if (used.e.type === c.e.type) cost++
            if (used.e.reason === c.e.reason) cost += 2
          }
          if (cost < lowest) {
            next = c
            lowest = cost
          }
        }
        if (!next) break
        selected.push(next)
      }
      pos.menu = selected.sort((a, b) => a.rank - b.rank).map((c) => c.e)
      return pos.menu
    }
    const hint = (pos) => choices(pos).find((e) => advance(pos, e).dist === pos.dist - 1)
    function solution() {
      if (!Number.isFinite(begin?.dist)) return []
      const path = [start]
      for (let pos = begin; pos !== end;) {
        pos = advance(pos, hint(pos))
        path.push(pos.id)
      }
      return path
    }
    const par = begin?.dist
    // Crossover rules are symmetric. Cache only a few recent goal stations.
    const twoWay = (Boolean(theme)||(rule==='closed' && start==='taylorswift' && target==='virat' && menuSeed===1)) && ['open', 'closed', 'local', 'express'].includes(rule)
    const recent = new Map()
    function toward(id) {
      if (id === target) return game
      if (!recent.has(id)) {
        if (recent.size === 8) recent.delete(recent.keys().next().value)
        recent.set(id, round({ start: id, target: id, rule, stop, menuSeed }, number))
      }
      return recent.get(id)
    }
    const game = {
      twoWay,
      toward,
      theme,
      start,
      target,
      rule,
      stop,
      number,
      begin,
      advance,
      positions,
      choices,
      hint,
      solution,
      par,
      limit: rule==='article'?8:par + (rule === 'express' ? 0 : 2),
    }
    return game
  }
  return { person, edge, round }
}

export function medal(round, state) {
  if (!state.won) return 'Missed'
  const extra = state.score - round.par
  return extra === 0 ? '🥇 Perfect' : extra === 1 ? '🥈 Great' : '🥉 Made it'
}
// Keep a small action log so undone hops count toward both the limit and the share grid.
// Each move stores its end, so changing the view costs nothing. Existing
// forward-only saves keep their original format. A tilde marks a target move.
export function replay(round, actions = [], back = false) {
  const left = [round.start],
    right = [round.target],
    stack = [{ pos: round.begin }],
    hops = [],
    accepted = []
  let stopped = false,
    hinted = false,
    suggestion,
    won = false
  function cursor(reverse) {
    const active = reverse ? right : left
    const goal = (reverse ? left : right).at(-1)
    if (!round.twoWay) return { view: round, pos: stack.at(-1).pos, active, goal }
    const view = round.toward(goal)
    return { view, pos: view.positions.get(active.at(-1) + '|'), active, goal }
  }
  for (const action of actions) {
    if (won || stopped || hops.length === round.limit || typeof action !== 'string') break
    const reverse = action.startsWith('~')
    if (reverse && !round.twoWay) break
    const id = reverse ? action.slice(1) : action
    if (action === 'finish' && stack.every((s) => s.pos.dist > round.limit - hops.length)) {
      stopped = true
      suggestion = undefined
    } else if (action === 'undo' && stack.length > 1) {
      const last = stack.pop()
      const side = last.reverse ? right : left
      side.pop()
      suggestion = undefined
    } else {
      const { view, pos, active, goal } = cursor(reverse)
      if (id === 'hint' && !hinted) {
        hinted = true
        suggestion = { reverse, id: view.hint(pos).to }
      } else {
        const edge = view.choices(pos).find((e) => e.to === id)
        if (!edge) break
        stack.push({ pos: view.advance(pos, edge), reverse })
        active.push(id)
        hops.push(edge)
        suggestion = undefined
        won = id === goal
      }
    }
    accepted.push(action)
  }
  const reverse = !!(round.twoWay && back)
  const { view, pos, active, goal } = cursor(reverse)
  const route = won ? [...left, ...right.slice(0, -1).reverse()] : left
  const reachable = stack.findLastIndex((s) => s.pos.dist <= round.limit - hops.length)
  return {
    route,
    left,
    right,
    view,
    reverse,
    goal,
    depth: stack.length - 1,
    stopped,
    undoToRecover: reachable < 0 ? null : stack.length - 1 - reachable,
    lastDelta: stack.length > 1 ? stack.at(-2).pos.dist - stack.at(-1).pos.dist : 0,
    current: active.at(-1),
    pos,
    hops,
    actions: accepted,
    hinted,
    highlight: suggestion?.reverse === reverse ? suggestion.id : undefined,
    won,
    finished: won || stopped || hops.length === round.limit,
    score: hops.length + Number(hinted),
  }
}

export function stats(history, day) {
  const games = Object.entries(history).filter(([d]) => Number(d) <= day)
  const wins = games.filter(([, g]) => g.won)
  const spread = Array(10).fill(0)
  for (const [, g] of wins) spread[g.score]++
  let streak = 0,
    check = history[day] ? day : day - 1
  while (history[check--]?.won) streak++
  let best = 0,
    run = 0,
    last = -Infinity
  for (const d of wins.map(([d]) => Number(d)).sort((a, b) => a - b)) {
    run = d === last + 1 ? run + 1 : 1
    best = Math.max(best, run)
    last = d
  }
  return {
    best,
    played: games.length,
    rate: games.length ? Math.round((wins.length / games.length) * 100) : 0,
    streak,
    spread,
  }
}

export function shareText(round, state) {
  return [
    'Hop #' + round.number + ' · ' + rules[round.rule],
    medal(round, state),
    state.hops.length + ' hops · Par ' + round.par + (state.hinted ? ' · +1 hint' : ''),
    state.hops.map((h) => squares[h.type]).join(''),
  ].join('\n')
}
