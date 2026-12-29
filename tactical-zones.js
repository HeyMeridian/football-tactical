window.TacZones = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, M = window.TAC_MAPS, T = { A: 'a', B: 'b' }, team = 'A', what = 'presses', NX = 6, NY = 4;
  var GAMES = { '10v10': { w: 60, h: 45, id: 'D2', z: window.TAC_ZONES, lost: M.turnovers }, '11v11': { w: 75, h: 55, id: 'D3', z: window.TAC_ZONES_11, lost: window.TAC_ZONES_11.turnovers } }, key = '10v10', G, W, H, Z, LOST;
  function play(k) { key = GAMES[k] ? k : '10v10'; G = GAMES[key]; W = G.w; H = G.h; Z = G.z; LOST = G.lost; }
  /* n: one, many · who: its place in TAC_ZONES.players · did: the words for a player's list */
  var ASK = [
    { k: 'presses', name: 'Presses', n: ['press', 'presses'], who: 1, did: 'Who pressed most?' },
    { k: 'lost', name: 'Balls lost', n: ['ball lost', 'balls lost'] },
    { k: 'regains', name: 'Balls won back', n: ['ball won back', 'balls won back'], who: 2, did: 'Who won the ball back most?' },
    { k: 'received', name: 'Balls received', n: ['ball received', 'balls received'], who: 3, did: 'Who received it most?' },
    { k: 'shots', name: 'Shots', n: ['shot', 'shots'] }
  ];
  function ask() { return ASK.filter(function (a) { return a.k === what; })[0]; }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function pct(a, b) { return Math.round(100 * a / b); }
  function name(t) { return '<span class="tac-dot ' + T[t] + '"></span>Team ' + t; }
  function count(n, a) { return n + ' ' + a.n[n === 1 ? 0 : 1]; }
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  /* balls lost are counted from the same points as the won-back map on Pressing, so the two always agree */
  function grid(t) {
    if (what === 'presses') return M.presses[G.id][t];
    if (what !== 'lost') return Z[what][t];
    var g = [0, 1, 2, 3].map(function () { return [0, 0, 0, 0, 0, 0]; }); LOST[t].forEach(function (e) { g[Math.min(NY - 1, Math.floor(e[1] / H * NY))][Math.min(NX - 1, Math.floor(e[0] / W * NX))]++; }); return g;
  }
  function all(t) { return sum(grid(t).map(sum)); }
  function thirds(t) { var g = grid(t); return ['Defensive third', 'Middle third', 'Attacking third'].map(function (n, i) { return { k: n, n: sum(g.map(function (r) { return r[2 * i] + r[2 * i + 1]; })) }; }); }
  function sides(t) { var r = grid(t).map(sum); return [{ k: 'Left side', n: r[0] }, { k: 'Centre', n: r[1] + r[2] }, { k: 'Right side', n: r[3] }]; }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function chips(attr, L, on, label) { return '<div class="fchips" role="group" aria-label="' + label + '">' + L.map(function (x) { return '<button class="fchip' + (x[0] === on ? ' active' : '') + '" type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }

  /* ---- the pitch: five greys, the lightest for the busiest. The busiest step carries its number; with few events every zone does ---- */
  function pitch() {
    var a = ask(), g = grid(team), n = all(team), few = Math.max(all('A'), all('B')) <= 30, top = Math.max.apply(null, [].concat.apply([], g)), S = Math.min(5, top), step = function (v) { return Math.ceil(S * v / top); }, tone = function (s) { return 5 - S + s; };
    var w = W / NX, h = H / NY, zones = '', nums = '', steps = '', a18 = +(W * .157).toFixed(1), b18 = +(H * .593).toFixed(1), a6 = +(W * .052).toFixed(1), b6 = +(H * .27).toFixed(1), box = function (x, bw, bh) { return '<rect x="' + x + '" y="' + (H - bh) / 2 + '" width="' + bw + '" height="' + bh + '"/>'; };
    g.forEach(function (r, y) { r.forEach(function (v, x) {
      var s = step(v), z = s ? tone(s) : 0; zones += '<rect class="at-zone z' + z + '" x="' + (x * w + .15).toFixed(2) + '" y="' + (y * h + .15).toFixed(2) + '" width="' + (w - .3).toFixed(2) + '" height="' + (h - .3).toFixed(2) + '" rx=".5" data-tip="' + (v ? count(v, a) + ' · ' + pct(v, n) + '% of Team ' + team + '’s' : 'None') + '"/>';
      if (v && (few || s === S)) nums += '<text class="' + (z > 3 ? '' : 'dim') + '" x="' + ((x + .5) * w).toFixed(2) + '" y="' + ((y + .5) * h).toFixed(2) + '" dy=".35em">' + v + '</text>'; }); });
    for (var k = 1; k <= S; k++) { var from = Math.floor((k - 1) * top / S) + 1, to = Math.floor(k * top / S); steps += '<span><i class="z' + tone(k) + '" aria-hidden="true"></i>' + from + (to > from ? '–' + to : '') + '</span>'; }
    return '<div class="card span-8 at-card"><div class="rf-title"><span class="at-key"><b>' + a.name + ' per zone</b>' + steps + '</span><span class="rf-dir">Attacking <i class="ph ph-arrow-right"></i></span></div><div class="tac-pitch"><svg class="tm" viewBox="-1.6 -.6 ' + (W + 3.2) + ' ' + (H + 1.2) + '" role="img" aria-label="' + a.name + ' by zone, Team ' + team + '">' + zones +
      '<g class="tm-lines tzn-lines"><rect width="' + W + '" height="' + H + '"/><path d="M' + W / 2 + ' 0V' + H + '"/><circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="' + (W * .087).toFixed(1) + '"/>' + box(0, a18, b18) + box(0, a6, b6) + box(W - a18, a18, b18) + box(W - a6, a6, b6) + box(-1, 1, 5) + box(W, 1, 5) + '</g><g class="at-counts tzn-n" aria-hidden="true">' + nums + '</g></svg></div></div>';
  }
  /* 40 small blocks in the order of the pitch, and the list that names the parts, as on Sessions. Colour of the team = the most */
  function share(title, R, where) {
    var a = ask(), n = sum(R.map(function (r) { return r.n; })), by = R.slice().sort(function (p, q) { return q.n - p.n; }), tone = function (r) { return 's' + (1 + by.indexOf(r)); }, raw = R.map(function (r) { return 40 * r.n / n; }), b = raw.map(function (v) { return v ? Math.max(1, Math.floor(v)) : 0; }), left = 40 - sum(b);
    while (left > 0) { var i = [0, 1, 2].filter(function (k) { return raw[k]; }).sort(function (p, q) { return (raw[q] - b[q]) - (raw[p] - b[p]); })[0]; b[i]++; left--; }
    while (left < 0) { b[b.indexOf(Math.max.apply(null, b))]--; left++; }
    return '<div class="card at-share"><h4 class="po-q">' + title + '</h4><div><p><b>' + pct(by[0].n, n) + '%</b>' + where(by[0].k.toLowerCase()) + '</p><div class="at-part" aria-hidden="true">' + b.map(function (v, i) { return ('<i class="' + tone(R[i]) + '"></i>').repeat(v); }).join('') + '</div></div><ul>' +
      R.map(function (r) { return '<li' + (r === by[0] ? ' class="top"' : '') + '><i class="' + tone(r) + '" aria-hidden="true"></i>' + r.k + '<span>' + r.n + '</span><b class="tzn-p">' + pct(r.n, n) + '%</b></li>'; }).join('') + '</ul></div>';
  }
  /* ---- both teams, third by third ---- */
  function compare() {
    var a = ask(), A = thirds('A'), C = thirds('B'), na = all('A'), nb = all('B'), pa = A.map(function (r) { return pct(r.n, na); }), pb = C.map(function (r) { return pct(r.n, nb); }), gap = pa.map(function (v, i) { return Math.abs(v - pb[i]); }), i = gap.indexOf(Math.max.apply(null, gap)), bar = function (t, r, p) { return '<div class="tpr-bar"><span>' + name(t) + '</span><span class="am-bar"><i class="' + T[t] + '" style="width:' + p + '%"></i></span><small>' + r.n + '</small><b>' + p + '%</b></div>'; };
    return '<div class="card span-7 lp tpr-cues"><div class="lp-head"><h4 class="po-q">Both teams up the pitch</h4><span>Share of each team’s ' + a.n[1] + '</span></div>' + [2, 1, 0].map(function (k) { return '<div class="tpr-cue"><span>' + A[k].k + '</span>' + bar('A', A[k], pa[k]) + bar('B', C[k], pb[k]) + '</div>'; }).join('') +
      '<div class="am-foot"><b>Team A ' + na + ' · Team B ' + nb + '</b><span>' + (gap[i] ? 'Biggest gap · ' + A[i].k.toLowerCase() + ', ' + gap[i] + ' points' : 'The same split') + '</span></div></div>';
  }
  /* ---- who did it most; for balls lost, what happened next in each half ---- */
  function people() {
    var a = ask(); if (!a.who) return a.k === 'lost' ? next() : shots();
    var L = Object.keys(Z.players).filter(function (c) { return Z.players[c][0] === team && Z.players[c][a.who]; }).sort(function (p, q) { return Z.players[q][a.who] - Z.players[p][a.who]; }), five = L.slice(0, 5), top = Z.players[five[0]][a.who], n = sum(L.map(function (c) { return Z.players[c][a.who]; })), f = sum(five.map(function (c) { return Z.players[c][a.who]; }));
    return '<div class="card span-5 lp tzn-who"><div class="lp-head"><h4 class="po-q">' + a.did + '</h4><span>Team ' + team + '</span></div><div class="tzn-list">' + five.map(function (c) { var p = player(c), v = Z.players[c][a.who]; return '<a href="' + U.playerUrl(p.id) + '&g=tactical"><span class="nl-ava">' + c + '</span><span class="tzn-name">' + p.name + '<small>' + p.pos + '</small></span><span class="am-bar"><i class="' + T[team] + '" style="width:' + (100 * v / top).toFixed(0) + '%"></i></span><b>' + v + '</b></a>'; }).join('') + '</div>' +
      '<div class="am-foot"><b>' + (L.length > 5 ? pct(f, n) + '% by these five' : 'All ' + n + ' by ' + L.length + ' players') + '</b><span>' + L.length + ' of 10 players had at least one</span></div></div>';
  }
  function next() {
    var E = LOST[team], half = [['Their own half', E.filter(function (e) { return e[0] <= W / 2; })], ['The opponent’s half', E.filter(function (e) { return e[0] > W / 2; })]], of = function (L, k) { return L.filter(function (e) { return e[2] === k; }).length; };
    var K = [['won', 'Won back within 8 s'], ['pressed', 'Pressed, not won'], ['none', 'Not pressed in 5 s']];
    return '<div class="card span-5 lp tzn-who"><div class="lp-head"><h4 class="po-q">What happened next?</h4><span>Team ' + team + '</span></div><div class="tzn-next">' + half.map(function (x) { return '<div><div><span>Lost in ' + x[0].toLowerCase() + '</span><b>' + x[1].length + '</b></div><div class="tzn-stack">' + K.map(function (k) { var v = of(x[1], k[0]); return v ? '<i class="' + k[0] + '" style="flex:' + v + '" data-tip="' + k[1] + ' · ' + v + '"><b>' + v + '</b></i>' : ''; }).join('') + '</div></div>'; }).join('') + '<div class="tzn-key">' + K.map(function (k) { return '<span><i class="' + k[0] + '"></i>' + k[1] + '</span>'; }).join('') + '</div></div>' +
      '<div class="am-foot"><b>' + pct(of(half[0][1], 'won'), half[0][1].length) + '% won back in their own half</b><span>' + pct(of(half[1][1], 'won'), half[1][1].length) + '% in the opponent’s half</span></div></div>';
  }
  function shots() {                                         // the same shots as on Match analysis
    var S = window.TacMatch.GAMES[key].shots[team], best = Math.max.apply(null, S.map(function (s) { return s[1]; })), goals = S.filter(function (s) { return s[2]; }).length;
    return '<div class="card span-5 lp tzn-who"><div class="lp-head"><h4 class="po-q">How good were the shots?</h4><span>Chance of scoring</span></div><div class="tzn-shots">' + S.map(function (s) { return '<div><time>' + F.clock(s[0] * 60) + '</time><span class="am-bar"><i class="' + T[team] + '" style="width:' + Math.round(100 * s[1] / Math.max(.5, best)) + '%"></i></span><span>' + (s[2] ? 'Goal' : '') + '</span><b>' + Math.round(100 * s[1]) + '%</b></div>'; }).join('') + '</div>' +
      '<div class="am-foot"><b>' + goals + (goals === 1 ? ' goal' : ' goals') + ' from ' + S.length + ' shots</b><span>' + sum(S.map(function (s) { return s[1]; })).toFixed(2) + ' expected goals</span></div></div>';
  }
  function body() {
    var a = ask();
    return '<section class="page-section">' + head('Where it happened', F.join('Team ' + team, count(all(team), a) + (what === 'regains' ? ', ' + LOST[team].filter(function (e) { return e[2] === 'won'; }).length + ' of them within 8 s' : '')), chips('tznteam', [['A', name('A')], ['B', name('B')]], team, 'Team')) + '<div class="tzn-ask">' + chips('tznask', ASK.map(function (x) { return [x.k, x.name]; }), what, 'What to show') + '</div>' +
      '<div class="grid tpr-team-' + T[team] + '">' + pitch() + '<div class="span-4 at-split">' + share('Up the pitch', thirds(team), function (k) { return 'in the ' + k; }) + share('Across the pitch', sides(team), function (k) { return k === 'centre' ? 'in the centre' : 'on the ' + k; }) + '</div></div></section>' +
      '<section class="page-section">' + head(a.name + ', compared', 'Between the teams, and inside Team ' + team) + '<div class="grid tpr-team-' + T[team] + '">' + compare() + people() + '</div></section>';
  }
  function html(k) { if (k !== key || !G) { play(k); team = 'A'; } return '<div class="tpr" id="tznBody">' + body() + '</div>'; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tznteam],[data-tznask]'); if (!t) return; var d = t.dataset, sel = d.tznask ? '[data-tznask="' + d.tznask + '"]' : '[data-tznteam="' + d.tznteam + '"]';
    if (d.tznask) what = d.tznask; else team = d.tznteam; document.getElementById('tznBody').innerHTML = body(); document.querySelector(sel).focus({ preventScroll: true });
  });
  return { html: html };
})();
