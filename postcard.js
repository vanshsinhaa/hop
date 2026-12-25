// Printable ticket. It receives aggregate play information and link types only.
export function postcard(canvas, { number, rule, types, par, score, hinted, title }) {
  const c = canvas.getContext('2d')
  const night = '#101d3d',
    paper = '#fffdf3',
    yellow = '#ffdc3b',
    sky = '#1958ed'
  const line = {
    cricket: '#32be96',
    family: '#ff6286',
    film: '#b291ff',
    football: '#6dbeff',
    music: '#ffdc3b',
    basketball: '#ce9569',
    other: '#ff8a4a',
  }
  canvas.width = 1080
  canvas.height = 1080
  function shape(path, fill, stroke, width = 6) {
    if (fill) {
      c.fillStyle = fill
      c.fill(path)
    }
    if (stroke) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke(path)
    }
  }
  function rect(x, y, w, h, r, fill, stroke) {
    const p = new Path2D()
    p.roundRect(x, y, w, h, r)
    shape(p, fill, stroke)
  }
  function dot(x, y, r, fill, stroke) {
    const p = new Path2D()
    p.arc(x, y, r, 0, 2 * Math.PI)
    shape(p, fill, stroke)
  }
  function text(label, x, y, size, weight, fill, align = 'center') {
    c.font = weight + ' ' + size + 'px Outfit, sans-serif'
    c.textAlign = align
    c.fillStyle = fill
    c.fillText(label, x, y, 890)
  }
  const grad = c.createLinearGradient(0, 0, 0, 1080)
  grad.addColorStop(0, '#123ecd')
  grad.addColorStop(1, '#3e99ff')
  rect(0, 0, 1080, 1080, 0, grad)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  shape(
    new Path2D('M-10 300H134L253 181H801L910 72H1090M-10 1025H164L356 833H746L906 673H1090'),
    null,
    '#79b6ff',
    20,
  )
  for (const [x, y] of [
    [68, 300],
    [963, 72],
    [87, 1025],
    [1014, 673],
  ])
    dot(x, y, 20, sky, '#c8edff')
  rect(78, 161, 924, 801, 46, night)
  rect(78, 145, 924, 801, 46, paper, night)
  c.save()
  c.translate(148, 292)
  c.rotate(-0.095)
  c.transform(1, 0, -0.16, 1, 0, 0)
  c.letterSpacing = '-8px'
  text('hop', 0, 0, 116, 900, night, 'left')
  c.restore()
  shape(
    new Path2D('M319 162Q320 184 345 188Q323 192 319 214Q317 192 294 188Q316 184 319 162Z'),
    '#ff8254',
    night,
    4,
  )
  text('DAILY #' + String(number).padStart(3, '0'), 932, 267, 44, 800, night, 'right')
  rect(130, 368, 820, 249, 29, sky, night)
  text(title, 540, 501, 102, 850, yellow)
  text(rule.toUpperCase(), 540, 567, 34, 700, 'white')
  c.setLineDash([9, 17])
  shape(new Path2D('M106 675H974'), null, night, 4)
  c.setLineDash([])
  dot(78, 675, 23, '#2b6ee8', night)
  dot(1002, 675, 23, '#2b6ee8', night)
  const start = 540 - ((types.length - 1) * 97) / 2
  rect(start, 755, (types.length - 1) * 97, 12, 0, night)
  types.forEach((type, i) => {
    const x = start + i * 97
    rect(x - 36, 725, 72, 72, 14, line[type], night)
    text(String(i + 1), x, 774, 37, 800, night)
  })
  text(types.length + ' hops   ·   Par ' + par + '   ·   Score ' + score, 540, 873, 48, 800, night)
  if (hinted) text('Includes one hint point', 540, 919, 29, 600, night)
  text('HOP   /   DAILY CONNECTIONS', 540, 1039, 32, 750, paper)
}
