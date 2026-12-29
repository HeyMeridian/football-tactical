window.TacShape = (function () {
  /* the two games: pitch, numbers, how far from its own goal a team's deepest defender stands with and without the ball (11v11: around the back-line height the
     page measures; 10v10: by hand), the scales of the cards, and the minutes */
  var GAME = { '10v10': { w: 60, h: 45, m: SHAPE10, from: { A: [11, 6.5], B: [11, 6.5] }, wide: [24, 40], gap: 26, block: [40, 34], mid: -1, min: 16 },
    '11v11': { w: 75, h: 55, m: SHAPE11, from: { A: [23.7, 20.1], B: [23.6, 19.3] }, wide: [30, 48], gap: 33, block: [48, 42], mid: -2.4, min: 27 } }, G = GAME['10v10'];
  var F = MeridianFormat, B = window.BIO, ball = 'A', T = { A: 'a', B: 'b' };
  /* by line, from each team's left to its right, by the positions of this app */
  var LINE = { A: [['P03', 'P02', 'P01', 'P05'], ['P11', 'P08', 'P12'], ['P19', 'P16', 'P15']], B: [['P06', 'U01', 'P04', 'P07'], ['P17', 'P10', 'P09'], ['P14', 'P18', 'P13']] };
  var NAME = ['Length', 'Width', 'Defence to midfield', 'Midfield to attack', 'Back line, front to back'];

  function of(t, ph) { return G.m[t][ph]; }
  function n1(v) { return v.toFixed(1); }
  function area(t, ph) { return of(t, ph)[0] * of(t, ph)[1]; }
  function smaller(t) { return Math.round(100 * (1 - area(t, 'out') / area(t, 'in'))); }
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function team(t) { return '<span class="tac-dot ' + T[t] + '"></span>Team ' + t; }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }

  /* ---- the ten outfield players, in metres: x from the deepest defender, y from the team's left. Full-backs stand the back line's depth ahead of the
     centre-backs, the striker the full length ahead; the wingers go where the front line's average has to be.
     The striker and the holding midfielder stand a little off the middle, so nobody covers the opponent's ---- */
  function spots(t, ph) {
    var s = of(t, ph), L = s[0], w = s[1] / 2, d = s[4], back = d / 2, mid = back + s[2], front = mid + s[3], wing = (3 * front - L) / 2, X = [[d, 0, 0, d], [mid + 0.8, mid - 1.6, mid + 0.8], [wing, L, wing]], Y = [[-w, -w * 0.32, w * 0.32, w], [-w * 0.55, G.mid, w * 0.55], [-w * 0.8, -3, w * 0.8]];
    var from = G.from[t][ph === 'in' ? 0 : 1], P = [];
    LINE[t].forEach(function (row, i) { row.forEach(function (c, k) { var x = from + X[i][k], y = G.h / 2 + Y[i][k]; P.push({ c: c, line: i, x: t === 'A' ? x : G.w - x, y: t === 'A' ? y : G.h - y }); }); });
    return P;
  }
  function side(t, ph) {
    var P = spots(t, ph), xs = P.map(function (p) { return p.x; }), ys = P.map(function (p) { return p.y; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var rows = [0, 1, 2].map(function (i) { return '<path class="tsh-line" d="M' + P.filter(function (p) { return p.line === i; }).map(function (p) { return n1(p.x) + ' ' + n1(p.y); }).join('L') + '"/>'; }).join('');
    return { box: '<rect class="tsh-box" x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(x1 - x0) + '" height="' + n1(y1 - y0) + '" rx="1"/>', dots: rows + P.map(function (p) {
      var q = player(p.c); return '<g class="tm-dot ' + T[t] + '" data-tip="' + F.join(q.name, q.pos) + '"><circle cx="' + n1(p.x) + '" cy="' + n1(p.y) + '" r="1.35"/><text x="' + n1(p.x) + '" y="' + n1(p.y) + '" font-size="' + (p.c[0] === 'U' ? 1.05 : 1.4) + '">' + p.c.replace(/^P0?/, '') + '</text></g>'; }).join(''), x0: x0, x1: x1, y0: y0, y1: y1 };
  }
  /* length under the block, width beside it: the team with the ball below and outside, the other above */
  function dims(s, t, ph) {
    var m = of(t, ph), up = ph === 'out', y = up ? -1.5 : G.h + 1.5, x = t === 'A' ? -1.5 : G.w + 1.5, tick = function (a, b, c, d) { return 'M' + n1(a) + ' ' + n1(b) + 'L' + n1(c) + ' ' + n1(d); };
    return '<g class="tsh-dim ' + T[t] + '"><path d="' + tick(s.x0, y, s.x1, y) + tick(s.x0, y - 0.7, s.x0, y + 0.7) + tick(s.x1, y - 0.7, s.x1, y + 0.7) + tick(x, s.y0, x, s.y1) + tick(x - 0.7, s.y0, x + 0.7, s.y0) + tick(x - 0.7, s.y1, x + 0.7, s.y1) + '"/>' +
      '<text x="' + n1((s.x0 + s.x1) / 2) + '" y="' + n1(y + (up ? -1.5 : 1.7)) + '" font-size="1.45">' + n1(m[0]) + ' m</text><text transform="translate(' + n1(x + (t === 'A' ? -1.5 : 1.5)) + ' ' + G.h / 2 + ') rotate(' + (t === 'A' ? -90 : 90) + ')" font-size="1.45">' + n1(m[1]) + ' m</text></g>';
  }
  function pitch() {
    var ph = { A: ball === 'A' ? 'in' : 'out', B: ball === 'B' ? 'in' : 'out' }, a = side('A', ph.A), b = side('B', ph.B), box = function (x, w, h) { return '<rect x="' + x + '" y="' + (G.h - h) / 2 + '" width="' + w + '" height="' + h + '"/>'; };
    var w = G.w, h = G.h, a18 = +(w * .157).toFixed(1), b18 = +(h * .593).toFixed(1), a6 = +(w * .052).toFixed(1), b6 = +(h * .27).toFixed(1);
    return '<svg class="tm" viewBox="-4.4 -4.4 ' + (w + 8.8) + ' ' + (h + 8.8) + '" role="img" aria-label="Average positions with Team ' + ball + ' on the ball"><g class="tm-lines"><rect class="tm-grass" width="' + w + '" height="' + h + '" rx=".6"/><path d="M' + w / 2 + ' 0V' + h + '"/><circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + (w * .087).toFixed(1) + '"/>' + box(0, a18, b18) + box(0, a6, b6) + box(w - a18, a18, b18) + box(w - a6, a6, b6) + '</g>' +
      '<g class="tsh ' + (ph.A === 'in' ? 'has' : '') + ' a">' + a.box + '</g><g class="tsh ' + (ph.B === 'in' ? 'has' : '') + ' b">' + b.box + '</g><g class="tsh a">' + a.dots + '</g><g class="tsh b">' + b.dots + '</g>' + dims(a, 'A', ph.A) + dims(b, 'B', ph.B) + '</svg>';
  }
  function teamCard(t) {
    var ph = t === ball ? 'in' : 'out', o = ph === 'in' ? 'out' : 'in', m = of(t, ph), d = of(t, o);
    return '<div class="card at-share tsh-team"><h4 class="po-q">' + team(t) + '<span>' + (ph === 'in' ? 'With the ball' : 'Without the ball') + '</span></h4><div><p><b>' + n1(m[0]) + ' × ' + n1(m[1]) + '</b>m, long and wide</p></div><ul>' +
      [2, 3, 4].map(function (i) { return '<li>' + NAME[i] + '<b>' + n1(m[i]) + ' m</b></li>'; }).join('') + '<li>Length ' + (o === 'in' ? 'with' : 'without') + ' the ball<b>' + n1(d[0]) + ' m</b></li></ul></div>';
  }
  function positions() {
    var chips = '<span class="tsh-pick"><span class="soft">On the ball</span><span class="fchips" role="group" aria-label="Team on the ball">' + ['A', 'B'].map(function (t) { return '<button class="fchip' + (t === ball ? ' active' : '') + '" type="button" data-tshball="' + t + '" aria-pressed="' + (t === ball) + '">' + team(t) + '</button>'; }).join('') + '</span></span>';
    return head('Average positions', 'Team ' + ball + ' on the ball, Team ' + (ball === 'A' ? 'B' : 'A') + ' defending', chips) + '<div class="grid"><div class="card span-8 at-card"><div class="rf-title"><span class="at-key tsh-key"><span><i class="tac-dot a"></i>Team A attacks <i class="ph ph-arrow-right"></i></span><span><i class="tac-dot b"></i>Team B attacks <i class="ph ph-arrow-left"></i></span></span><span class="rf-dir">' + G.w + ' × ' + G.h + ' m</span></div><div class="tac-pitch">' + pitch() + '</div></div>' +
      '<div class="span-4 at-split">' + teamCard('A') + teamCard('B') + '</div></div>';
  }

  /* ---- three questions ---- */
  var KEY = '<span class="tsh-leg"><i class="open"></i>Without the ball</span><span class="tsh-leg"><i></i>With the ball</span>';
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }
  function compact() {                                      // both blocks to one scale, the one without the ball inside the one with it
    var all = Math.round(100 * (1 - (area('A', 'out') + area('B', 'out')) / (area('A', 'in') + area('B', 'in'))));
    var block = function (t) { var i = of(t, 'in'), o = of(t, 'out'); return '<div><svg class="tsh-block ' + T[t] + '" viewBox="0 0 ' + G.block.join(' ') + '" aria-hidden="true"><rect class="in" x="' + n1(G.block[0] / 2 - i[1] / 2) + '" y="' + n1(G.block[1] - 1 - i[0]) + '" width="' + i[1] + '" height="' + i[0] + '" rx="1.2"/><rect class="out" x="' + n1(G.block[0] / 2 - o[1] / 2) + '" y="' + n1(G.block[1] - 1 - o[0]) + '" width="' + o[1] + '" height="' + o[0] + '" rx="1.2"/></svg><span>' + team(t) + '</span></div>'; };
    return '<div class="card span-4 po-card hf"><h4 class="po-q">How compact?</h4><span class="hf-sub">Ground covered without the ball</span><div class="hf-total"><b>' + all + '%</b>less than with it</div><div class="tsh-blocks">' + block('A') + block('B') + '</div>' + foot(smaller('A') + '% less', 'Team A', smaller('B') + '% less', 'Team B') + '</div>';
  }
  function stretched() {
    var lo = G.wide[0], hi = G.wide[1], at = function (v) { return (100 * (v - lo) / (hi - lo)).toFixed(1); }, row = function (t, i) { var o = of(t, 'out')[i], w = of(t, 'in')[i]; return '<div class="tsh-row ' + T[t] + '"><span>' + team(t) + '</span><small>' + n1(o) + ' → ' + n1(w) + ' m</small><span class="tsh-rail"><i style="left:' + at(o) + '%;width:' + (at(w) - at(o)).toFixed(1) + '%"></i><u style="left:' + at(o) + '%"></u><b style="left:' + at(w) + '%"></b></span></div>'; };
    var grow = function (t, i) { return +(of(t, 'in')[i] - of(t, 'out')[i]).toFixed(1); }, most = [['A', 0], ['B', 0], ['A', 1], ['B', 1]].sort(function (p, q) { return grow(q[0], q[1]) - grow(p[0], p[1]); }), least = most[3]; most = most[0];
    return '<div class="card span-4 po-card hf"><h4 class="po-q">How far did they open up?</h4><span class="hf-sub">When they won the ball</span><div class="tsh-rows"><span class="eyebrow">Length</span>' + row('A', 0) + row('B', 0) + '<span class="eyebrow">Width</span>' + row('A', 1) + row('B', 1) + '</div>' +
      foot('+' + n1(grow(most[0], most[1])) + ' m', 'Most: Team ' + most[0] + ', ' + NAME[most[1]].toLowerCase(), '+' + n1(grow(least[0], least[1])) + ' m', 'Least: Team ' + least[0] + ', ' + NAME[least[1]].toLowerCase()) + '</div>';
  }
  function lines() {
    var top = G.gap, at = function (v) { return (100 * v / top).toFixed(1) + '%'; }, L = [['A', 'out'], ['A', 'in'], ['B', 'out'], ['B', 'in']];
    var gaps = L.reduce(function (all, x) { return all.concat([2, 3].map(function (i) { return { t: x[0], ph: x[1], i: i, v: of(x[0], x[1])[i] }; })); }, []).sort(function (a, b) { return a.v - b.v; }), small = gaps[0], big = gaps[gaps.length - 1], say = function (g) { return 'Team ' + g.t + ', ' + (g.ph === 'in' ? 'with' : 'without') + ' the ball'; };
    return '<div class="card span-4 po-card hf"><h4 class="po-q">How close were the lines?</h4><span class="hf-sub">Defence, midfield and attack, metres</span><div class="tsh-gaps">' + L.map(function (x, k) {
      var m = of(x[0], x[1]); return (k % 2 ? '' : '<span class="tsh-t">' + team(x[0]) + '</span>') + '<div class="tsh-gap ' + T[x[0]] + (x[1] === 'out' ? ' out' : '') + '"><span>' + (x[1] === 'in' ? 'With' : 'Without') + '</span><span class="tsh-axis"><em style="left:0;width:' + at(m[2]) + '">' + n1(m[2]) + '</em><em style="left:' + at(m[2]) + ';width:' + at(m[3]) + '">' + n1(m[3]) + '</em><i style="left:0"></i><i style="left:' + at(m[2]) + '"></i><i style="left:' + at(m[2] + m[3]) + '"></i></span></div>'; }).join('') + '</div>' +
      foot(n1(small.v) + ' m', 'Closest: ' + say(small), n1(big.v) + ' m', 'Widest: ' + say(big)) + '</div>';
  }
  function table() {
    return '<details class="card ld-all page-section tsh-all"><summary><span><b class="sub-title">Every distance</b><span class="row-sub">Both teams, with and without the ball</span></span><i class="ph ph-caret-down" aria-hidden="true"></i></summary><div class="rpt-tablewrap"><table class="dtable"><thead><tr><th>Team</th>' + NAME.map(function (h) { return '<th class="num">' + h + ', m</th>'; }).join('') + '</tr></thead><tbody>' +
      ['A', 'B'].map(function (t) { return [['out', 'without the ball'], ['in', 'with the ball']].map(function (x) { return '<tr><td>' + team(t) + ' <span class="soft">' + x[1] + '</span></td>' + of(t, x[0]).map(function (v) { return '<td class="num">' + n1(v) + '</td>'; }).join('') + '</tr>'; }).join(''); }).join('') + '</tbody></table></div><p class="chart-note">Between average positions over the ' + G.min + ' minutes. Goalkeepers are left out.</p></details>';
  }
  /* k: '10v10' (default) or '11v11' · more: sections to put before the folded table */
  function html(k, more) {
    G = GAME[k] || GAME['10v10'];
    return '<div class="tpr"><section class="page-section" id="tshPitch">' + positions() + '</section><section class="page-section">' + head('With and without the ball', 'How each team’s shape changed', KEY) + '<div class="grid">' + compact() + stretched() + lines() + '</div></section>' + (more || '') + table() + '</div>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tshball]'); if (!t) return; ball = t.dataset.tshball; document.getElementById('tshPitch').innerHTML = positions(); document.querySelector('[data-tshball="' + ball + '"]').focus({ preventScroll: true });
  });
  /* always the 10v10 unless a game is named: Match analysis draws its passing map on these */
  return { html: html, spots: function (t, ph, k) { var was = G, P; G = GAME[k] || GAME['10v10']; P = spots(t, ph); G = was; return P; } };
})();
