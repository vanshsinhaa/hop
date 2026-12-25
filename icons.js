const paths = {
  star: '<path d="m12 2 3.1 6.4 7 1-5 5 1.1 7-6.2-3.3-6.2 3.3 1.1-7-5-5 7-1Z"/>',
  cross:
    '<path d="M3 6h3q3 0 5 4l2 4q2 4 5 4h3m-3-3 3 3-3 3M3 18h3q2 0 4-4m4-6q2-2 4-2h3m-3-3 3 3-3 3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.1"/>',
  globe:
    '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  pin: '<path d="M12 22s8-8 8-13A8 8 0 0 0 4 9c0 5 8 13 8 13Z"/><circle cx="12" cy="9" r="2.5"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  bolt: '<path fill="currentColor" d="m14 2-10 12h7l-1 8 10-13h-7z"/>',
  music:
    '<path d="M9 18V6l12-3v12M9 10l12-3"/><g fill="currentColor"><ellipse cx="6" cy="18" rx="3.5" ry="2.7"/><ellipse cx="18" cy="15" rx="3.5" ry="2.7"/></g>',
  basketball: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2v20M5 5q9 7 0 14M19 5q-9 7 0 14"/>',
  football:
    '<circle cx="12" cy="12" r="10"/><path d="m12 7 5 4-2 5H9l-2-5Z" fill="currentColor"/><path d="M12 7V2m5 9 4-2M7 11 3 9m6 7-3 4m9-4 3 4"/>',

  help: '<circle cx="12" cy="12" r="9.3"/><path d="M9 9a3 3 0 1 1 4.4 2.7Q12 12.4 12 14m0 3h.01"/>',
  stats:
    '<rect x="3" y="11" width="5" height="10" rx="1"/><rect x="9.5" y="4" width="5" height="17" rx="1"/><rect x="16" y="8" width="5" height="13" rx="1"/>',
  moon: '<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>',
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m7-3-1 1M12 20v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  mute: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 10l5 5m-5 0 5-5"/>',
  sound: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  undo: '<path d="M9 5 3 11l6 6M4 11h9q7 0 7 8"/>',
  hint: '<path d="M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM10 21h4m-2-4v-5l-2-2m2 2 2-2"/>',
  cricket:
    '<g transform="rotate(42 12 12)"><rect x="7" y="9" width="8" height="14" rx="1.7" fill="currentColor"/><path d="M11 2v7" stroke-width="3.6"/></g><circle fill="currentColor" cx="19" cy="18" r="2.6"/>',
  film: '<path d="M3 10h18v10H3zM2 6l18-4 1 4-18 4zM7 5 6 9m7-5-1 4m6-5-1 4"/><path fill="currentColor" d="M3 11h18v9H3z"/>',
  family: '<path fill="currentColor" d="M12 21 3.5 13a5.7 5.7 0 0 1 8.5-8 5.7 5.7 0 0 1 8.5 8Z"/>',
  other:
    '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  next: '<path d="m9 6 6 6-6 6" stroke-width="2.7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  share: '<path d="m7 8 5-5 5 5m-5-5v12M5 11H3v10h18V11h-2"/>',
  route:
    '<circle cx="5" cy="18" r="3"/><circle cx="19" cy="6" r="3"/><path d="M8 18h9a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h9"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h.1m4 0h.1M16 15h.1"/>',
  flag: '<path d="M5 22V3m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0z" fill="currentColor"/>',
  external: '<path d="M13 4h7v7m0-7L10 14m-1-9H4v15h15v-5"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
}
export function icon(id) {
  return (
    '<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">' +
    paths[id] +
    '</svg>'
  )
}
