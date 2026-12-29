/* ============================================================================
   Six charts from the Football Visual Atlas, drawn in this dashboard's own style. NEW COMPONENTS (.at-*)
   ----------------------------------------------------------------------------
   BioAtlas.heat(drill)        Sessions · where on the pitch the squad changed direction (atlas H04, S05)
   BioAtlas.usual(host, pick)  Players  · each player's load against their own usual (atlas R05)
   BioAtlas.scatter(host)      Players  · pace against high-speed running, one dot per player (atlas, benchmark scatter)
   BioAtlas.weeks(host)        Players  · the squad's load, week by week (atlas R04)
   BioAtlas.best(host)         Sessions · each player's top speed against their own best (atlas B05)
   BioAtlas.peers(p)           Player   · Load: the player among the others in the same position (atlas B02, B03)
   Only numbers the dashboard already holds. Where a cut happened is simulated (data.js), as on a player's own pitch.
   Blue = what to look at first, grey = the rest. No status colours: no limit for load has been agreed.
   ============================================================================ */
window.BioAtlas = (function () {
  var B = window.BIO, U = window.BioUI, F = MeridianFormat, has = B.has;
  function pct(v) { return v.toFixed(2) + '%'; }
  function loadUrl(p) { return U.playerUrl(p.id) + '&g=running&s=load'; }
  function tracked() { return B.players.filter(function (p) { return p.gps; }); }
  function num(v, dp) { return F.num(v, { dp: dp || 0 }); }

  /* ---- the pitch in 96 equal zones, attacking to the right. Five greys, lighter = more cuts; the busiest step carries its number, a faint zone had none ---- */
  var L = 105, H = 68, NX = 12, NY = 8;
  function heat(did) {
    var all = did === 'all', E = [], who = 0;
    B.players.forEach(function (p) { var e = B.eventsOf(p, 'cut').filter(function (x) { return all || x.drill.id === did; }); if (e.length) who++; E = E.concat(e); });
    if (!E.length) return '';
    var Z = [], x, y, w = L / NX, h = H / NY; for (y = 0; y < NY; y++) for (x = 0; x < NX; x++) Z.push({ x: x, y: y, n: 0 });
    E.forEach(function (e) { Z[Math.min(NY - 1, Math.floor(e.y / h)) * NX + Math.min(NX - 1, Math.floor(e.x / w))].n++; });
    var top = Math.max.apply(null, Z.map(function (z) { return z.n; })), P = 3;
    var STEPS = Math.min(5, top), step = function (n) { return Math.ceil(STEPS * n / top); }, tone = function (s) { return 'z' + (5 - STEPS + s); };
    var zones = Z.map(function (z) {
      var zx = z.x * w, zy = z.y * h, s = step(z.n), tip = z.n ? z.n + (z.n === 1 ? ' cut' : ' cuts') + ' · ' + num(100 * z.n / E.length, 1) + '% of all' : 'No cuts';
      return '<rect class="at-zone ' + (s ? tone(s) : 'z0') + '" x="' + (zx + 0.2).toFixed(2) + '" y="' + (zy + 0.2).toFixed(2) + '" width="' + (w - 0.4).toFixed(2) + '" height="' + (h - 0.4).toFixed(2) + '" rx=".7" data-tip="' + tip + '"/>';
    }).join('');
    var counts = Z.filter(function (z) { return z.n && step(z.n) === STEPS; }).map(function (z) { return '<text x="' + ((z.x + 0.5) * w).toFixed(2) + '" y="' + ((z.y + 0.5) * h).toFixed(2) + '" dy=".35em">' + z.n + '</text>'; }).join('');
    var key = ''; for (var k = 1; k <= STEPS; k++) { var from = Math.floor((k - 1) * top / STEPS) + 1, to = Math.floor(k * top / STEPS); key += '<span><i class="' + tone(k) + '" aria-hidden="true"></i>' + from + (to > from ? '–' + to : '') + '</span>'; }
    /* the shares: a row of 40 small blocks in the order of the pitch, and the list that names the parts. Blue = the most */
    var split = function (names, of) { var n = [0, 0, 0]; E.forEach(function (e) { n[Math.min(2, Math.floor(of(e) * 3))]++; }); return names.map(function (k, i) { return { k: k, n: n[i] }; }); };
    var thirds = split(['Defensive third', 'Middle third', 'Attacking third'], function (e) { return e.x / L; }), sides = split(['Left side', 'Centre', 'Right side'], function (e) { return e.y / H; });
    var blocks = function (R) {     /* whole blocks that add up to 40; a part with any cuts gets at least one */
      var N = 40, raw = R.map(function (r) { return N * r.n / E.length; }), b = raw.map(function (v) { return v ? Math.max(1, Math.floor(v)) : 0; }), left = N - b.reduce(function (s, v) { return s + v; }, 0);
      while (left) { var up = left > 0 ? 1 : -1, i = [0, 1, 2].filter(function (k) { return up > 0 ? raw[k] : b[k] > 1; }).sort(function (p, q) { return up * ((raw[q] - b[q]) - (raw[p] - b[p])); })[0]; b[i] += up; left -= up; }
      return b;
    };
    var most = function (R) { return R.reduce(function (a, b) { return b.n > a.n ? b : a; }); };
    var shares = function (title, R, where) {
      var by = R.slice().sort(function (p, q) { return q.n - p.n; }), tone = function (r) { return 's' + (1 + by.indexOf(r)); }, share = function (r) { return Math.round(100 * r.n / E.length) + '%'; };
      return '<div class="card at-share"><h4 class="po-q">' + title + '</h4><div><p><b>' + share(by[0]) + '</b>' + where(by[0].k.toLowerCase()) + '</p><div class="at-part" aria-hidden="true">' + blocks(R).map(function (n, i) { return ('<i class="' + tone(R[i]) + '"></i>').repeat(n); }).join('') + '</div></div><ul>' +
        R.map(function (r) { return '<li' + (r === by[0] ? ' class="top"' : '') + '><i class="' + tone(r) + '" aria-hidden="true"></i>' + r.k + '<span>' + num(r.n) + (r.n === 1 ? ' cut' : ' cuts') + '</span><b>' + share(r) + '</b></li>'; }).join('') + '</ul></div>';
    };
    return '<div class="sec-head"><h3 class="sec-title">Where the squad changed direction</h3><span class="soft">' + F.join(num(E.length) + ' cuts', who + ' players') + '</span></div><div class="grid">' +
      '<div class="card span-8 at-card"><div class="rf-title"><span class="at-key"><b>Cuts per zone</b>' + key + '</span><span class="rf-dir">Attacking <i class="ph ph-arrow-right"></i></span></div>' +
        '<svg class="rf-svg" viewBox="' + [-P, -P, L + 2 * P, H + 2 * P].join(' ') + '" role="img" aria-label="Heatmap of where the squad changed direction. Most in the ' + most(thirds).k.toLowerCase() + '">' + zones + '<g class="rf-lines at-lines">' + window.BioCharts.field() + '</g><g class="at-counts" aria-hidden="true">' + counts + '</g></svg></div>' +
      '<div class="span-4 at-split">' + shares('Up the pitch', thirds, function (k) { return 'in the ' + k; }) + shares('Across the pitch', sides, function (k) { return k === 'centre' ? 'in the centre' : 'on the ' + k; }) + '</div></div>' +
      '<p class="chart-note snap-note">Positions are demo data until player tracking is connected.</p>';
  }

  /* ---- load against usual: one line per player, from their own usual (0) to this session, highest first ---- */
  var LOAD = [
    { id: 'dist', name: 'Distance', unit: ' m' }, { id: 'hs', name: 'High-speed running', unit: ' m' }, { id: 'ad', name: 'Accelerations + decelerations', unit: '' }, { id: 'cuts', name: 'Changes of direction', unit: '' }
  ];
  function sign(v) { var r = Math.round(v); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + '%'; }
  function usual(host, pick) {
    var M = LOAD.filter(function (m) { return m.id === pick; })[0] || LOAD[0];
    var R = tracked().map(function (p) { var n = B.normalOf(p, M.id), v = B.nowOf(p, M.id); return has(n) && has(v) && n ? { p: p, n: n, v: v, d: 100 * (v - n) / n } : null; }).filter(Boolean).sort(function (a, b) { return b.d - a.d; });
    var D = R.map(function (r) { return r.d; }), lo = Math.min(-5, Math.floor(Math.min.apply(null, D) / 5) * 5), hi = Math.max(5, Math.ceil((Math.max.apply(null, D) + 1) / 5) * 5), at = function (v) { return 100 * (v - lo) / (hi - lo); };
    var T = []; for (var t = lo; t <= hi; t += 5) T.push(t);
    var far = R.reduce(function (a, b) { return Math.abs(b.d) > Math.abs(a.d) ? b : a; }), up = R.filter(function (r) { return Math.round(r.d) > 0; }).length, mid = B.median(D);
    host.innerHTML = '<div class="at-dev"><div class="at-grid" aria-hidden="true">' + T.map(function (v) { return '<i class="' + (v ? '' : 'zero') + '" style="bottom:' + pct(at(v)) + '"><em>' + (v ? sign(v) : 'Usual') + '</em></i>'; }).join('') + '</div><div class="at-cols">' +
      R.map(function (r) {
        var a = at(Math.min(0, r.d)), b = at(Math.max(0, r.d)), what = num(r.v) + M.unit + ', usual ' + num(r.n) + M.unit;
        return '<a class="at-col' + (r === far ? ' top' : '') + '" href="' + loadUrl(r.p) + '" data-tip="' + r.p.name + ' · ' + what + '" aria-label="' + r.p.name + ', ' + sign(r.d) + ' against usual. ' + what + '"><span class="at-plot"><i style="bottom:' + pct(a) + ';height:' + pct(b - a) + '"></i><u style="bottom:' + pct(at(r.d)) + '"></u><b class="' + (r.d < 0 ? 'under' : '') + '" style="bottom:' + pct(at(r.d)) + '">' + sign(r.d) + '</b></span><span class="at-x">' + r.p.code + '</span></a>';
      }).join('') + '</div></div><p class="ld-foot"><b>' + up + ' of ' + R.length + ' players were above their usual.</b> ' + far.p.name + ' was furthest from it, at ' + sign(far.d) + '. The squad median was ' + sign(mid) + '.</p>';
  }

  /* ---- the squad's load, week by week: the average player. The same players in every week and every measure; the returning player is
     left out, whose cuts climb from none and would lift the squad's line. Drawn by the chart Over time uses; blue = this week ---- */
  function weeks(host) {
    var G = tracked(), ids = B.weeksOf(G[0]).map(function (w) { return w.i; }), squad = { id: 'squad', data: { weeks: ids.map(function (i) {
      var o = { i: i }; LOAD.forEach(function (m) { o[m.id] = B.mean(G.map(function (p) { return B.weeksOf(p).filter(function (w) { return w.i === i; })[0][m.id]; })); }); return o;
    }) } };
    host.innerHTML = LOAD.map(function (m) {
      var v = B.nowOf(squad, m.id), n = B.normalOf(squad, m.id), dp = n < 100 ? 1 : 0;      // a small count needs its decimal, or it would not fit its own percentage
      return '<div class="card span-3 wk-card"><h3 class="wk-t">' + m.name + '</h3><p class="wk-now"><b>' + num(v, dp) + m.unit + '</b>per player</p><p class="wk-vs"><b>' + sign(100 * (v - n) / n) + '</b>usual ' + num(n, dp) + m.unit + '</p>' +
        window.BioCharts.trend({ p: squad, t: { id: m.id, label: m.name, unit: m.unit.trim(), dp: dp, keys: [m.id] }, plot: 'card' }) + '</div>';
    }).join('');
    return G.length;
  }

  /* ---- top speed as a share of the player's own best: the line hangs down from their best (100%), so its length is what was missing ---- */
  function best(host) {
    var R = tracked().map(function (p) { var m = B.movement(p); return has(m.pctPeak) ? { p: p, m: m, v: m.pctPeak } : null; }).filter(Boolean).sort(function (a, b) { return b.m.topSpeed / b.m.peak - a.m.topSpeed / a.m.peak; });
    if (!R.length) return false;
    var V = R.map(function (r) { return r.v; }), hi = Math.max(100, Math.max.apply(null, V)), lo = Math.floor((Math.min.apply(null, V) - 2) / 5) * 5, at = function (v) { return 100 * (v - lo) / (hi - lo); }, T = [], near = R[0], far = R[R.length - 1];
    for (var t = lo; t <= 100; t += 5) T.push(t);
    host.innerHTML = '<div class="at-dev at-best"><div class="at-grid" aria-hidden="true">' + T.map(function (v) { return '<i class="' + (v === 100 ? 'zero' : '') + '" style="bottom:' + pct(at(v)) + '"><em>' + (v === 100 ? 'Own best' : v + '%') + '</em></i>'; }).join('') + '</div><div class="at-cols">' +
      R.map(function (r) {
        var what = num(r.m.topSpeed, 1) + ' km/h, own best ' + num(r.m.peak, 1) + ' km/h', y = at(r.v);
        return '<a class="at-col' + (r === near ? ' top' : '') + '" href="' + U.playerUrl(r.p.id) + '&g=running&s=movement" data-tip="' + r.p.name + ' · ' + what + '" aria-label="' + r.p.name + ', ' + r.v + '% of own best. ' + what + '"><span class="at-plot"><i style="bottom:' + pct(y) + ';height:' + pct(Math.max(0, at(100) - y)) + '"></i><u style="bottom:' + pct(y) + '"></u><b class="under" style="bottom:' + pct(y) + '">' + r.v + '%</b></span><span class="at-x">' + r.p.code + '</span></a>';
      }).join('') + '</div></div><p class="ld-foot"><b>' + near.p.name + (near.v >= 100 ? ' matched their own best' : ' came closest to their own best, at ' + near.v + '%') + '</b>, ' + num(near.m.topSpeed, 1) + ' km/h in ' + near.m.topSpeedIn.name + '. ' + far.p.name + ' was furthest from it, at ' + far.v + '%. The squad median was ' + num(B.median(V)) + '%.</p>';
    return true;
  }

  /* ---- pace against high-speed running: who covered ground, and who did it fast. The lines are the squad medians ---- */
  function axis(V, n) {                                                            // round ticks with every dot inside them
    var lo = Math.min.apply(null, V), hi = Math.max.apply(null, V), s = [0.25, 0.5, 1, 2, 2.5, 5, 10, 20].filter(function (x) { return (hi - lo) / x <= n; })[0], a = Math.floor((lo - s * 0.1) / s) * s, b = Math.ceil((hi + s * 0.1) / s) * s, T = [];
    for (var t = a; t <= b + 1e-9; t += s) T.push(Math.round(t * 100) / 100);
    return { t: T, at: function (v) { return (v - a) / (b - a); } };
  }
  function scatter(host) {
    var R = tracked().map(function (p) { var m = B.movement(p); return { p: p, x: m.distance / m.min, y: m.above / m.min }; });
    var X = axis(R.map(function (r) { return r.x; }), 6), Y = axis(R.map(function (r) { return r.y; }), 5), mx = B.median(R.map(function (r) { return r.x; })), my = B.median(R.map(function (r) { return r.y; }));
    host.innerHTML = '<div class="at-sc"><span class="at-yt">High-speed running, m per min</span><div class="at-area">' +
      Y.t.map(function (v) { return '<i class="gy" aria-hidden="true" style="bottom:' + pct(100 * Y.at(v)) + '"><em>' + v + '</em></i>'; }).join('') + X.t.map(function (v) { return '<i class="gx" aria-hidden="true" style="left:' + pct(100 * X.at(v)) + '"><em>' + v + '</em></i>'; }).join('') +
      '<i class="mx" aria-hidden="true" style="left:' + pct(100 * X.at(mx)) + '"></i><i class="my" aria-hidden="true" style="bottom:' + pct(100 * Y.at(my)) + '"></i>' +
      R.map(function (r) { var what = num(r.x, 1) + ' m per min, ' + num(r.y, 1) + ' at high speed'; return '<a class="at-dot ' + r.p.role + '" href="' + loadUrl(r.p) + '" style="left:' + pct(100 * X.at(r.x)) + ';bottom:' + pct(100 * Y.at(r.y)) + '" data-tip="' + r.p.name + ' · ' + what + '" aria-label="' + r.p.name + ', ' + r.p.pos + '. ' + what + '"><span>' + r.p.code + '</span></a>'; }).join('') +
      '</div><span class="at-xt">Distance, m per min</span></div><div class="legend row at-legend">' + Object.keys(B.roles).map(function (k) { return '<span class="legend-item"><i class="at-mk ' + k + '"></i>' + B.roles[k] + 's</span>'; }).join('') + '<span class="legend-item"><i class="at-mk med"></i>Squad median</span></div>';
    function tidy() {                                                              // a name goes right, left, above or below its dot: the first place where it covers nothing
      var A = host.querySelector('.at-area').getBoundingClientRect(); if (!A.width) return; var dots = [].slice.call(host.querySelectorAll('.at-dot')), vx = X.at(mx) * A.width, hy = (1 - Y.at(my)) * A.height, taken = [{ l: vx, r: vx + 1, t: 0, b: A.height }, { l: 0, r: A.width, t: hy, b: hy + 1 }];
      var P = dots.map(function (d) { var r = d.getBoundingClientRect(), b = { l: r.left - A.left, t: r.top - A.top, r: r.right - A.left, b: r.bottom - A.top }; return b; });
      dots.forEach(function (d, i) {
        var o = P[i], w = d.firstChild.offsetWidth, h = 13, cx = (o.l + o.r) / 2, cy = (o.t + o.b) / 2, S = { r: [o.r + 3, cy - h / 2], l: [o.l - 3 - w, cy - h / 2], t: [cx - w / 2, o.t - h - 1], b: [cx - w / 2, o.b + 1] };
        var hits = function (k) { var q = { l: S[k][0], t: S[k][1], r: S[k][0] + w, b: S[k][1] + h }, n = q.l < 0 || q.r > A.width ? 5 : 0; P.concat(taken).forEach(function (z, j) { if (j !== i && q.l < z.r && q.r > z.l && q.t < z.b && q.b > z.t) n++; }); return { k: k, n: n, q: q }; };
        var best = ['r', 'l', 't', 'b'].map(hits).reduce(function (a, b) { return b.n < a.n ? b : a; }); d.dataset.at = best.k; taken.push(best.q);
      });
    }
    tidy(); window.addEventListener('resize', tidy); if (document.fonts) document.fonts.ready.then(tidy);
  }

  /* ---- the player among the others in the same position. Per minute, so a shorter session still compares ---- */
  var PEER = [
    { name: 'Distance', unit: 'm per min', dp: 1, get: function (m) { return m.distance / m.min; } }, { name: 'High-speed running', unit: 'm per min', dp: 1, get: function (m) { return m.above / m.min; } },
    { name: 'Accelerations + decelerations', unit: 'per min', dp: 2, get: function (m) { return m.ad / m.min; } }, { name: 'Changes of direction', unit: 'per min', dp: 2, get: function (m) { return m.cod / m.min; } },
    { name: 'Top speed', unit: 'km/h', dp: 1, get: function (m) { return m.topSpeed; } }
  ];
  function nth(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }
  function peers(p) {
    var G = tracked().filter(function (x) { return x.role === p.role; }); if (G.length < 3 || G.indexOf(p) < 0) return '';
    var rows = PEER.map(function (q) {
      var V = G.map(function (x) { return { p: x, v: B.round(q.get(B.movement(x)), q.dp) }; }), me = V.filter(function (o) { return o.p === p; })[0], all = V.map(function (o) { return o.v; }), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), at = function (v) { return pct(hi > lo ? 100 * (v - lo) / (hi - lo) : 50); };
      var rank = 1 + V.filter(function (o) { return o.v > me.v; }).length, tie = V.filter(function (o) { return o.v === me.v; }).length > 1;
      return { q: q, rank: rank, tie: tie, last: me.v === lo, html: '<div class="at-peer"><span class="at-pk">' + q.name + ' <span class="soft">' + q.unit + '</span></span><span class="at-end">' + num(lo, q.dp) + '</span><span class="at-strip"><s style="left:' + at(B.median(all)) + '"></s>' +
        V.filter(function (o) { return o !== me; }).map(function (o) { return '<i style="left:' + at(o.v) + '" data-tip="' + o.p.name + ' · ' + num(o.v, q.dp) + '"></i>'; }).join('') + '<u style="left:' + at(me.v) + '" data-tip="' + p.name + ' · ' + num(me.v, q.dp) + '"></u></span><span class="at-end">' + num(hi, q.dp) + '</span><b class="at-pv">' + num(me.v, q.dp) + '</b><span class="at-rank">' + (tie ? 'Joint ' : '') + nth(rank) + ' of ' + V.length + '</span></div>' };
    });
    var low = function (r) { return r.q.name.toLowerCase(); }, list = function (R) { return R.map(low).join(', ').replace(/, ([^,]*)$/, ' and $1'); }, first = rows.filter(function (r) { return r.rank === 1 && !r.tie; }), last = rows.filter(function (r) { return r.last && !r.tie; });
    var say = [first.length ? 'Highest for ' + list(first) + '.' : '', last.length ? 'Lowest for ' + list(last) + '.' : ''].filter(Boolean).join(' ');
    return '<section class="page-section"><div class="sec-head"><h2 class="sec-title">Against the other ' + B.KIND_LABEL[p.role] + '</h2><span class="soft">' + F.join('Whole session', G.length + ' players with load data') + '</span></div><div class="card at-peers">' + rows.map(function (r) { return r.html; }).join('') +
      '<div class="at-pfoot"><div class="legend row"><span class="legend-item"><i class="at-mk me"></i>' + p.name + '</span><span class="legend-item"><i class="at-mk other"></i>Other ' + B.KIND_LABEL[p.role] + '</span><span class="legend-item"><i class="at-mk med"></i>Median</span></div>' + (say ? '<p>' + say + '</p>' : '') + '</div></div></section>';
  }
  return { heat: heat, usual: usual, weeks: weeks, best: best, LOAD: LOAD, scatter: scatter, peers: peers };
})();
