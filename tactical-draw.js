/* Tactical · the pitch drawings for tactical-maps.js. Every drawing is in metres (the viewBox is the drill's own pitch), so a distance on the
   screen is a distance on the grass. Colours in tactical.css (.tm-*). The team in question attacks to the right; crossing attacks upwards.
   drill(k)            how the drill is set up, on a full 105 x 68 pitch, so the working areas compare
   turnovers(L)        each lost ball, and where it was won back
   buildup(seq, end)   one build-up from the goalkeeper, touch by touch
   lines(L, on)        line-breaking passes through the opponent's two lines · on: only this player stands out
   crossing(L, dim)    every delivery · dim(d): the ones to push back
   zones(m, hue)       counts in 6 x 4 zones */
window.TacDraw = (function () {
  function n(v) { return +v.toFixed(2); }
  function svg(x, y, w, h, body, label) { return '<svg class="tm" viewBox="' + [x, y, w, h].join(' ') + '" role="img" aria-label="' + label + '">' + body + '</svg>'; }
  function pitch(W, H) {
    var d = W * .157, b = H * .593, s = W * .052, g = H * .27, r = Math.min(9.15, W * .087), box = function (x, w, h) { return '<rect x="' + n(x) + '" y="' + n((H - h) / 2) + '" width="' + n(w) + '" height="' + n(h) + '"/>'; };
    return '<g class="tm-lines"><rect class="tm-grass" width="' + W + '" height="' + H + '" rx=".6"/><line x1="' + W / 2 + '" y1="0" x2="' + W / 2 + '" y2="' + H + '"/><circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="' + n(r) + '"/>' +
      box(0, d, b) + box(0, s, g) + box(W - d, d, b) + box(W - s, s, g) + '</g>';
  }
  function dot(x, y, cls, t, r) { r = r || 1.5; return '<g class="tm-dot ' + cls + '"><circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + r + '"/>' + (t ? '<text x="' + n(x) + '" y="' + n(y) + '" font-size="' + n(r * (t.length > 2 ? .9 : 1.05)) + '">' + t + '</text>' : '') + '</g>'; }
  function arrow(x1, y1, x2, y2, cls, h) {
    var a = Math.atan2(y2 - y1, x2 - x1), p = function (t) { return n(x2 - h * Math.cos(a + t)) + ',' + n(y2 - h * Math.sin(a + t)); };
    return '<g class="tm-arrow ' + cls + '"><line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2 - h * .7 * Math.cos(a)) + '" y2="' + n(y2 - h * .7 * Math.sin(a)) + '"/><polygon points="' + n(x2) + ',' + n(y2) + ' ' + p(.45) + ' ' + p(-.45) + '"/></g>';
  }
  function cross(x, y, r) { return '<path d="M' + n(x - r) + ' ' + n(y - r) + 'L' + n(x + r) + ' ' + n(y + r) + 'M' + n(x + r) + ' ' + n(y - r) + 'L' + n(x - r) + ' ' + n(y + r) + '"/>'; }
  function diamond(x, y, r) { return '<path d="M' + n(x) + ' ' + n(y - r) + 'L' + n(x + r) + ' ' + n(y) + 'L' + n(x) + ' ' + n(y + r) + 'L' + n(x - r) + ' ' + n(y) + 'Z"/>'; }

  /* a = the team the drill is about, b = the other, gk = goalkeepers, run / pass = arrows, area = the working area */
  var SET = {
    warmup:   { area: [52.5, 0, 52.5, 68], a: [[62, 34], [66, 17], [66, 51]], b: [[79, 28], [79, 42]], gk: [[101, 34]], run: [[63.5, 34, 74, 33], [68, 17, 83, 19], [68, 51, 83, 49]], pass: [[75, 32, 82, 21]] },
    '10v10':  { area: [22.5, 11.5, 60, 45], a: [[32, 18], [31, 29], [31, 39], [32, 50], [43, 23], [41, 34], [43, 45], [54, 19], [56, 35], [54, 49]], b: [[73, 18], [74, 29], [74, 39], [73, 50], [63, 24], [65, 34], [63, 45], [50, 27], [48, 38], [51, 42]], gk: [[25, 34], [80, 34]], run: [[56, 33, 61.5, 26], [54, 21, 61, 23]], pass: [] },
    '11v11':  { area: [15, 6.5, 75, 55], a: [[29, 13], [26, 27], [26, 41], [29, 55], [40, 34], [47, 23], [47, 45], [62, 12], [64, 34], [62, 56]], b: [[77, 15], [79, 27], [79, 41], [77, 53], [66, 22], [67, 46], [58, 28], [57, 40], [44, 29], [37, 40]], gk: [[18, 34], [87, 34]], run: [[64, 14, 82, 20]], pass: [[19.5, 34, 25, 28], [27.5, 27, 38.5, 33]] },
    crossing: { area: [52.5, 0, 52.5, 68], a: [[85, 5], [85, 63], [84, 27], [82, 36], [84, 44], [74, 34]], b: [[95, 29], [95, 40]], gk: [[102, 34]], run: [[85.5, 27, 97, 29.5], [83.5, 36, 93, 35], [85.5, 44, 97, 40]], pass: [[87, 6, 98, 27], [87, 62, 98, 42]] }
  };
  function drill(k) {
    var s = SET[k], q = s.area;
    return svg(-1, -1, 107, 70, pitch(105, 68) + '<rect class="tm-area" x="' + q[0] + '" y="' + q[1] + '" width="' + q[2] + '" height="' + q[3] + '" rx=".8"/>' +
      s.run.map(function (r) { return arrow(r[0], r[1], r[2], r[3], 'run', 2.4); }).join('') + s.pass.map(function (r) { return arrow(r[0], r[1], r[2], r[3], 'pass', 2.4); }).join('') +
      s.b.map(function (p) { return dot(p[0], p[1], 'b', '', 1.7); }).join('') + s.a.map(function (p) { return dot(p[0], p[1], 'a', '', 1.7); }).join('') + s.gk.map(function (p) { return dot(p[0], p[1], 'gk', '', 1.7); }).join(''), 'How the drill is set up');
  }

  function turnovers(L) {
    var order = { none: 0, pressed: 1, won: 2 };
    return svg(-.5, -.5, 61, 46, '<rect class="tm-high" x="30" y="0" width="30" height="45"/>' + pitch(60, 45) + L.slice().sort(function (a, b) { return order[a[2]] - order[b[2]]; }).map(function (e) {
      if (e[2] === 'none') return '<g class="tm-none"><title>Lost, nobody pressed within 5 s</title>' + cross(e[0], e[1], .55) + '</g>';
      if (e[2] === 'pressed') return '<g class="tm-pressed"><title>Lost and pressed within 5 s, not won back</title><circle cx="' + e[0] + '" cy="' + e[1] + '" r=".75"/></g>';
      return '<g class="tm-won"><title>Won back after ' + e[5].toFixed(1) + ' s</title><line x1="' + e[0] + '" y1="' + e[1] + '" x2="' + e[3] + '" y2="' + e[4] + '"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r=".35"/>' + diamond(e[3], e[4], 1) + '</g>';
    }).join(''), 'Where the ball was lost and won back');
  }

  function buildup(seq, end, cls) {
    var last = seq[seq.length - 1], left = last[1] > 60, thirds = '<g class="tm-third"><line x1="25" y1="0" x2="25" y2="55"/><line x1="50" y1="0" x2="50" y2="55"/></g>';
    var pass = seq.slice(1).map(function (p, i) {
      var q = seq[i], a = Math.atan2(p[2] - q[2], p[1] - q[1]), c = Math.cos(a), s = Math.sin(a), mx = (p[1] + q[1]) / 2, my = (p[2] + q[2]) / 2;
      return arrow(q[1] + 1.8 * c, q[2] + 1.8 * s, p[1] - 1.9 * c, p[2] - 1.9 * s, 'pass', 1.3) + '<text class="tm-no" x="' + n(mx - 1.5 * s) + '" y="' + n(my + 1.5 * c) + '" font-size="1.45">' + (i + 1) + '</text>';
    }).join('');
    return svg(-.5, -.5, 76, 56, pitch(75, 55) + thirds + pass + seq.map(function (p) { return dot(p[1], p[2], cls, p[0], 1.7); }).join('') +
      '<text class="tm-end ' + (/Shot/.test(end) ? 'good' : /Lost/.test(end) ? 'bad' : '') + '" x="' + n(last[1] + (left ? -2.6 : 2.6)) + '" y="' + n(last[2]) + '" style="text-anchor:' + (left ? 'end' : 'start') + '" font-size="1.7">' + end + '</text>', 'The build-up, pass by pass');
  }

  function lines(L, on, cls) {
    var opp = cls === 'a' ? 'b' : 'a';
    return svg(-.5, -.5, 76, 56, pitch(75, 55) + '<g class="tm-opp ' + opp + '"><line x1="42" y1="2" x2="42" y2="53"/><line x1="57" y1="2" x2="57" y2="53"/><text x="42" y="1.7" font-size="1.5">Midfield line</text><text x="57" y="1.7" font-size="1.5">Back line</text></g>' +
      [[42, 12], [42, 27.5], [42, 43], [57, 8], [57, 21], [57, 34], [57, 47]].map(function (p) { return dot(p[0], p[1], opp + ' faint', '', 1.1); }).join('') +
      L.slice().sort(function (a, b) { return (a[0] === on) - (b[0] === on); }).map(function (p) { return '<g class="' + (on && p[0] !== on ? 'tm-dim' : '') + '"><title>' + p[0] + '</title>' + arrow(p[1], p[2], p[3], p[4], 'line ' + cls, 1.4) + '<circle class="tm-from ' + cls + '" cx="' + p[1] + '" cy="' + p[2] + '" r=".6"/></g>'; }).join(''), 'Line-breaking passes');
  }

  function crossing(L, dim) {
    var box = '<g class="tm-lines"><path class="tm-grass" d="M-34 0H34V28H-34Z"/><rect x="-20.15" y="0" width="40.3" height="16.5"/><rect x="-9.15" y="0" width="18.3" height="5.5"/><path d="M-7.3 16.5A9.15 9.15 0 0 0 7.3 16.5"/></g><path class="tm-goal" d="M-3.66 0V-1.6H3.66V0"/>';
    return svg(-35, -2.2, 70, 31, box + L.slice().sort(function (a, b) { return a[3] - b[3]; }).map(function (d) {
      var cx = (d[4] + d[6]) / 2 + (d[2] === 'C' ? 0 : (d[4] > 0 ? 1 : -1) * 2), cy = (d[5] + d[7]) / 2 - (d[2] === 'C' ? -1.5 : 3.5);
      return '<g class="tm-del ' + (d[3] ? 'yes' : 'no') + (dim(d) ? ' tm-dim' : '') + '"><title>' + d[0] + ': ' + (d[3] ? 'reached an attacker first' : 'defender or keeper first') + '</title><path d="M' + d[4] + ' ' + d[5] + 'Q' + n(cx) + ' ' + n(cy) + ' ' + d[6] + ' ' + d[7] + '"/>' +
        (d[3] ? '<circle cx="' + d[6] + '" cy="' + d[7] + '" r=".72"/>' : cross(d[6], d[7], .5)) + '</g>';
    }).join(''), 'Every delivery, and whether it reached an attacker first');
  }

  function zones(m, hue, W, H) {
    var top = Math.max.apply(null, m.map(function (r) { return Math.max.apply(null, r); })), cw = W / 6, ch = H / 4;
    return { top: top, svg: svg(-.5, -.5, W + 1, H + 1, m.map(function (r, j) { return r.map(function (v, i) {
      return '<rect class="tm-zone" x="' + n(i * cw) + '" y="' + n(j * ch) + '" width="' + n(cw) + '" height="' + n(ch) + '" fill="rgba(' + hue + ',' + (v ? .08 + .8 * v / top : .02).toFixed(2) + ')"/>'; }).join(''); }).join('') + pitch(W, H) +
      m.map(function (r, j) { return r.map(function (v, i) { return '<text class="tm-count" x="' + n((i + .5) * cw) + '" y="' + n((j + .5) * ch) + '" font-size="' + n(W * .03) + '">' + v + '</text>'; }).join(''); }).join(''), 'Counts by zone') };
  }
  return { drill: drill, turnovers: turnovers, buildup: buildup, lines: lines, crossing: crossing, zones: zones };
})();
