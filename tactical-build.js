window.TacBuild = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, M = window.TAC_MAPS, D = window.TacDraw, T = { A: 'a', B: 'b' }, team = 'all', on = 0, line = 'A', who = null;
  /* out = got past halfway · kick / kickOut = of those, from a goal kick */
  var OUT = { A: { n: 15, out: 9, kick: 2, kickOut: 0 }, B: { n: 14, out: 10, kick: 4, kickOut: 3 } }, LIVE = [['live', 'Ball live', 17.9], ['coach', 'Coach stops', 5.5], ['other', 'Other stoppages', 3.6]];
  /* the picture shows the right team on the ball: Team A blue bibs, Team B red (bu_closed_a and bu_wide_b have the bib colours swapped) */
  var L = [
    { at: 230, t: 'A', start: 'Coach restart', near: 0, first: 'P05', passes: 5, reached: 'Final third', end: 'Shot', img: 'buildup_final' },
    { at: 258, t: 'B', start: 'Goal kick', near: 5, first: 'U01', passes: 11, reached: 'Middle third', end: 'Ball out', img: 'bu_carry_b' },
    { at: 333, t: 'B', start: 'Save', near: 4, first: 'P09', passes: 4, reached: 'Own third', end: 'Lost (tackle)', img: 'buildup_lost' },
    { at: 477, t: 'A', start: 'Coach restart', near: 0, first: 'P01', passes: 3, reached: 'Middle third', end: 'Ball out', img: 'p06_reception' },
    { at: 579, t: 'A', start: 'Goal kick', near: 5, first: 'P01', passes: 1, reached: 'Own third', end: 'Lost', img: 'bu_closed_a' },
    { at: 700, t: 'B', start: 'Coach restart', near: 0, first: 'P06', passes: 2, reached: 'Own third', end: 'Lost', img: 'bu_wide_b' }
  ];
  var ask = +new URLSearchParams(location.search).get('clip'); L.forEach(function (b, i) { if (b.at === ask) on = i; });       // a link can open one build-up (&clip=333)
  function pct(a, b) { return Math.round(100 * a / b); }
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function name(t) { return '<span class="tac-dot ' + T[t] + '"></span>Team ' + t; }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function chips(attr, on, all) { return '<div class="fchips" role="group" aria-label="Team">' + (all ? [['all', 'Both teams']] : []).concat([['A', name('A')], ['B', name('B')]]).map(function (x) { return '<button class="fchip' + (x[0] === on ? ' active' : '') + '" type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }

  /* ---- one build-up at a time ---- */
  function show() { return L.filter(function (b) { return team === 'all' || b.t === team; }); }
  function one() {
    var list = show(); if (list.indexOf(L[on]) < 0) on = L.indexOf(list[0]); var b = L[on], p = player(b.first), cap = F.join(F.clock(b.at), 'Team ' + b.t, b.end), n = OUT.A.n + OUT.B.n;
    return head('Build-ups from the goalkeeper', list.length + ' of ' + (team === 'all' ? n : OUT[team].n) + ' drawn, pass by pass', chips('tbdteam', team, true)) +
      '<div class="tbd-pick" style="--n:' + list.length + '">' + list.map(function (x) { var i = L.indexOf(x); return '<button class="card tbd-b' + (i === on ? ' on' : '') + '" type="button" data-tbd="' + i + '" aria-pressed="' + (i === on) + '"><span><span class="tac-dot ' + T[x.t] + '"></span>' + F.clock(x.at) + '</span><b>' + x.end.replace(/ \(.*/, '') + '</b><small>' + x.reached + '</small></button>'; }).join('') + '</div>' +
      '<div class="grid"><div class="card span-8 at-card"><div class="rf-title"><span class="at-key"><b>' + F.join('Team ' + b.t, F.clock(b.at)) + '</b><span>The numbers show the order of the passes</span></span><span class="rf-dir">Attacking <i class="ph ph-arrow-right"></i></span></div><div class="tac-pitch">' + D.buildup(M.buildups[on], b.end, T[b.t]) + '</div></div>' +
      '<div class="card span-4 tbd-facts"><button class="tac-clip tbd-pic" type="button" data-play="' + b.img + '.jpg" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + b.img + '.jpg" alt=""><span class="play"><i class="ph-fill ph-play"></i></span></span></button><div class="trv-facts">' +
      [['Started from', b.start], ['First pass to', '<a class="tac-pl" href="' + U.playerUrl(p.id) + '&g=tactical">' + p.name + '</a>, ' + p.pos.toLowerCase()], ['Opponents in the first third', b.near], ['Passes', b.passes], ['Reached', b.reached], ['Ended with', b.end.replace(' (tackle)', ', to a tackle')]].map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + '</div></div></div>';
  }

  /* ---- three questions ---- */
  function questions() {
    var n = OUT.A.n + OUT.B.n, out = OUT.A.out + OUT.B.out, kick = [OUT.A.kickOut + OUT.B.kickOut, OUT.A.kick + OUT.B.kick], rest = [out - kick[0], n - kick[1]], R = 45, C = 2 * Math.PI * R, gap = C / 90, done = 0, all = 27;
    var rows = ['A', 'B'].map(function (t) { var x = OUT[t], s = ''; for (var i = 0; i < x.n; i++) s += '<i class="' + (i < x.out ? T[t] : '') + '"></i>'; return '<div class="tpr-row"><span>' + name(t) + '</span><small>' + x.out + ' of ' + x.n + '</small><b>' + pct(x.out, x.n) + '%</b><span class="hf-blocks" aria-hidden="true">' + s + '</span></div>'; }).join('');
    var bar = function (l, v, c) { return '<div class="am-row"><span>' + l + '</span><b>' + v[0] + ' of ' + v[1] + '</b><span class="am-bar"><i class="' + c + '" style="width:' + pct(v[0], v[1]) + '%"></i></span></div>'; };
    var ring = LIVE.map(function (p) { var len = C * p[2] / all, o = '<circle class="' + p[0] + '" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + (len - gap).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-done - gap / 2).toFixed(2) + '"/>'; done += len; return o; }).join('');
    return '<section class="page-section" id="tbdOut">' + head('Getting out from the back', n + ' build-ups in 27 min') + '<div class="grid">' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">How often did they get out?</h4><span class="hf-sub">Past halfway with the ball</span><div class="hf-total"><b>' + pct(out, n) + '%</b>of build-ups</div><div class="tpr-rows">' + rows + '</div>' + foot(out + ' of ' + n, 'Both teams', n - out, 'Lost before halfway') + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Did the start matter?</h4><span class="hf-sub">Build-ups that got past halfway</span><div class="hf-total"><b>' + (pct(rest[0], rest[1]) - pct(kick[0], kick[1])) + '</b>points lower from a goal kick</div><div class="trv-pair">' + bar('Goal kicks', kick, 'blue') + bar('Saves and coach restarts', rest, 'rest') + '</div>' +
        foot(OUT.A.kickOut + ' of ' + OUT.A.kick, 'Team A, goal kicks', OUT.B.kickOut + ' of ' + OUT.B.kick, 'Team B, goal kicks') + '</div>' +
      '<div class="card span-4 po-card hf lp"><h4 class="po-q">How much was football?</h4><span class="hf-sub">Ball in play, 27-minute drill</span><div class="tpr-ring lp-time tbd-ring"><div class="lp-ring"><svg viewBox="0 0 100 100" aria-hidden="true">' + ring + '</svg><span><b>' + pct(LIVE[0][2], all) + '%</b>ball live</span></div><div class="lp-keys">' + LIVE.map(function (p) { return '<div><i class="' + p[0] + '"></i><span>' + p[1] + '</span><b>' + p[2].toFixed(1) + ' min</b></div>'; }).join('') + '</div></div>' + foot('6 coach stops', 'In the drill', '66 s', 'Longest stop') + '</div></div></section>';
  }

  /* ---- passes through the opponent's lines ---- */
  function lines() {
    var P = M.lines[line], by = {}; P.forEach(function (p) { by[p[0]] = (by[p[0]] || 0) + 1; }); var order = Object.keys(by).sort(function (a, b) { return by[b] - by[a] || a.localeCompare(b); }), top = by[order[0]], deep = P.filter(function (p) { return p[3] > 57; }).length; if (!by[who]) who = null;
    return head('Passes that broke a line', F.join('Team ' + line, P.length + ' passes received behind the midfield or back line'), chips('tbdline', line)) + '<div class="grid tpr-team-' + T[line] + '"><div class="card span-8 at-card"><div class="rf-title"><span class="at-key"><b>' + (who ? player(who).name + ', ' + by[who] + (by[who] === 1 ? ' pass' : ' passes') : 'Every pass') + '</b><span>Dashed: Team ' + (line === 'A' ? 'B' : 'A') + '’s two lines</span></span><span class="rf-dir">Attacking <i class="ph ph-arrow-right"></i></span></div><div class="tac-pitch">' + D.lines(P, who, T[line]) + '</div></div>' +
      '<div class="card span-4 lp tbd-who"><div class="lp-head"><h4 class="po-q">Who played them?</h4>' + (who ? '<button class="tbd-all" type="button" data-tbdwho="">Show all</button>' : '<span>' + order.length + ' players</span>') + '</div><div class="tbd-list">' + order.map(function (c) { var p = player(c); return '<button type="button" data-tbdwho="' + c + '" aria-pressed="' + (c === who) + '"><span class="tzn-name">' + p.name + '<small>' + p.pos + '</small></span><span class="am-bar"><i class="' + (who && c !== who ? 'rest' : T[line]) + '" style="width:' + (100 * by[c] / top).toFixed(0) + '%"></i></span><b>' + by[c] + '</b></button>'; }).join('') + '</div>' +
      '<div class="am-foot"><b>' + (P.length - deep) + ' past the midfield</b><span>' + deep + ' past the back line</span></div></div></div>';
  }
  function html() { return '<div class="tpr"><section class="page-section" id="tbdOne">' + one() + '</section>' + questions() + '<section class="page-section" id="tbdLines">' + lines() + '</section></div>'; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tbd],[data-tbdteam],[data-tbdline],[data-tbdwho]'); if (!t) return; var d = t.dataset, put = function (id, h, sel) { document.getElementById(id).innerHTML = h; var b = document.querySelector(sel); if (b) b.focus({ preventScroll: true }); };
    if (d.tbd) { on = +d.tbd; put('tbdOne', one(), '[data-tbd="' + on + '"]'); }
    else if (d.tbdteam) { team = d.tbdteam; put('tbdOne', one(), '[data-tbdteam="' + team + '"]'); }
    else if (d.tbdline) { line = d.tbdline; who = null; put('tbdLines', lines(), '[data-tbdline="' + line + '"]'); }
    else { var c = d.tbdwho; who = who === c || !c ? null : c; put('tbdLines', lines(), '[data-tbdwho="' + (c || Object.keys(M.lines)[0]) + '"]'); }
  });
  return { html: html, OUT: OUT, LIVE: LIVE };
})();
