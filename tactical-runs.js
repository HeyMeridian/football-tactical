window.TacRuns = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, T = { A: 'a', B: 'b' }, team = 'all';
  var HIGH = { A: [20, 24, 31, 27, 22, 28, 25, 30, 23], B: [22, 26, 24, 28, 23, 25, 27, 24, 26] };                                   // metres from the own goal, every 3 minutes
  var KIND = [['Run ahead of the ball', 26], ['In behind', 10], ['Overlap', 5], ['Support', 5], ['Pulling into the half-space', 4], ['To receive a cross', 2], ['Underlap', 2]];
  var BEHIND = { P05: ['A', 2, 0], P03: ['A', 2, 1], P11: ['A', 1, 0], P12: ['A', 1, 1], P15: ['A', 3, 1], P16: ['A', 7, 3], P06: ['B', 4, 0], P07: ['B', 5, 2], P10: ['B', 1, 1], P13: ['B', 3, 0], P14: ['B', 4, 1], P17: ['B', 5, 1], P18: ['B', 4, 0], U01: ['B', 1, 0] };   // team, runs, found
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function pct(a, b) { return Math.round(100 * a / b); }
  function avg(t) { return sum(HIGH[t]) / HIGH[t].length; }
  function top(t) { return Math.max.apply(null, HIGH[t]); }
  function low(t) { return Math.min.apply(null, HIGH[t]); }
  function mins(i) { return i * 3 + '–' + (i * 3 + 3) + ' min'; }
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function name(t) { return '<span class="tac-dot ' + T[t] + '"></span>Team ' + t; }
  function codes(t) { return Object.keys(BEHIND).filter(function (c) { return !t || BEHIND[c][0] === t; }); }
  function tot(t, i) { return sum(codes(t).map(function (c) { return BEHIND[c][i]; })); }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }

  /* ---- how high the back line stood ---- */
  function height() {
    var lo = 15, hi = 35, n = 9, x = function (i) { return (100 * i / (n - 1)).toFixed(2); }, y = function (v) { return (100 * (v - lo) / (hi - lo)).toFixed(2); };
    var line = function (t) { return '<path class="' + T[t] + '" d="M' + HIGH[t].map(function (v, i) { return x(i) + ' ' + (100 - y(v)).toFixed(2); }).join('L') + '"/>'; };
    var cols = HIGH.A.map(function (v, i) { var tip = mins(i) + ' · Team A ' + v + ' m · Team B ' + HIGH.B[i] + ' m'; return '<span class="trn-col" role="img" tabindex="0" style="left:' + x(i) + '%" data-tip="' + tip + '" aria-label="' + tip + '"><i class="a" style="bottom:' + y(v) + '%"></i><i class="b" style="bottom:' + y(HIGH.B[i]) + '%"></i></span>'; }).join('');
    return '<section class="page-section">' + head('How high did the back line stand?', 'Metres from the own goal, every 3 minutes', '<span class="tmt-key"><span>' + name('A') + '</span><span>' + name('B') + '</span></span>') + '<div class="grid"><div class="card span-8 po-card hf tmt-xg"><div class="tmt-plot trn-plot">' + [15, 20, 25, 30, 35].map(function (v) { return '<span class="tmt-y" style="bottom:' + y(v) + '%"><em>' + v + '</em></span>'; }).join('') +
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + line('B') + line('A') + '</svg>' + cols + HIGH.A.map(function (v, i) { return '<span class="tmt-x" style="left:' + x(i) + '%;transform:translateX(-50%)">' + i * 3 + '–' + (i * 3 + 3) + '</span>'; }).join('') + '</div></div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">How much did it move?</h4><span class="hf-sub">Lowest to highest, 27 min</span><div class="hf-total"><b>' + (top('A') - low('A') - top('B') + low('B')) + ' m</b>more for Team A</div><div class="tsh-rows">' + ['A', 'B'].map(function (t) { return '<div class="tsh-row ' + T[t] + '"><span>' + name(t) + '</span><small>' + low(t) + ' → ' + top(t) + ' m, ' + (top(t) - low(t)) + ' in all</small><span class="tsh-rail"><i style="left:' + y(low(t)) + '%;width:' + (y(top(t)) - y(low(t))).toFixed(1) + '%"></i><u style="left:' + y(low(t)) + '%"></u><b style="left:' + y(top(t)) + '%"></b></span></div>'; }).join('') + '</div>' +
      foot(avg('A').toFixed(1) + ' m', 'Team A, average', avg('B').toFixed(1) + ' m', 'Team B, average') + '</div></div></section>';
  }

  /* ---- runs without the ball ---- */
  function people() {
    var L = codes(team === 'all' ? null : team).sort(function (a, b) { return BEHIND[b][1] - BEHIND[a][1] || BEHIND[b][2] - BEHIND[a][2]; }), five = L.slice(0, 6), most = BEHIND[five[0]][1];
    return '<div class="card span-4 lp tzn-who" id="trnWho"><div class="lp-head"><h4 class="po-q">Who ran in behind?</h4></div><div class="fchips" role="group" aria-label="Team">' + [['all', 'Both'], ['A', name('A')], ['B', name('B')]].map(function (x) { return '<button class="fchip' + (x[0] === team ? ' active' : '') + '" type="button" data-trnteam="' + x[0] + '" aria-pressed="' + (x[0] === team) + '">' + x[1] + '</button>'; }).join('') + '</div><div class="tzn-list trn-list">' + five.map(function (c) { var p = player(c), v = BEHIND[c]; return '<a href="' + U.playerUrl(p.id) + '&g=tactical"><span class="tzn-name">' + p.name + '<small>' + p.pos + '</small></span><span class="am-bar"><i class="' + T[v[0]] + ' trn-all" style="width:' + (100 * v[1] / most).toFixed(0) + '%"></i><i class="' + T[v[0]] + '" style="width:' + (100 * v[2] / most).toFixed(0) + '%"></i></span><b>' + v[2] + '<em> of ' + v[1] + '</em></b></a>'; }).join('') + '</div>' +
      '<div class="am-foot"><b>Found, of all runs</b><span>Top ' + five.length + ' of ' + L.length + ' players</span></div></div>';
  }
  function runs() {
    var all = tot(null, 1), got = tot(null, 2), fast = sum(KIND.map(function (k) { return k[1]; })), most = KIND[0][1];
    var rows = ['A', 'B'].map(function (t) { var n = tot(t, 1), f = tot(t, 2), s = ''; for (var i = 0; i < n; i++) s += '<i class="' + (i < f ? T[t] : '') + '"></i>'; return '<div class="tpr-row"><span>' + name(t) + '</span><small>' + f + ' of ' + n + '</small><b>' + pct(f, n) + '%</b><span class="hf-blocks" aria-hidden="true">' + s + '</span></div>'; }).join('');
    return '<section class="page-section" id="trnRuns">' + head('Runs without the ball', all + ' runs in behind the last defender, ' + fast + ' fast runs of every kind') + '<div class="grid"><div class="card span-4 po-card hf"><h4 class="po-q">Did the runner get the ball?</h4><span class="hf-sub">Runs in behind, found with a pass</span><div class="hf-total"><b>' + pct(got, all) + '%</b>of runs found</div><div class="tpr-rows">' + rows + '</div>' + foot(got + ' of ' + all, 'Both teams', all - got, 'Not found') + '</div>' +
      people() + '<div class="card span-4 lp trn-kind"><div class="lp-head"><h4 class="po-q">What kind of fast run?</h4><span>Above 19.8 km/h</span></div><div class="trn-kinds">' + KIND.map(function (k, i) { return '<div><span>' + k[0] + '</span><b>' + k[1] + '</b><span class="am-bar"><i class="' + (i ? 'rest' : 'blue') + '" style="width:' + (100 * k[1] / most).toFixed(0) + '%"></i></span></div>'; }).join('') + '</div><div class="am-foot"><b>' + fast + ' fast runs</b><span>' + pct(most, fast) + '% ahead of the ball</span></div></div></div></section>';
  }
  function clips() {
    return '<section class="page-section" id="trnClips">' + head('Clips', 'Two moments from the 11v11') + '<div class="grid">' + [['run_behind', 242, 'Run in behind', 'The pass and the run, together'], ['back_lines', 633, 'Both back lines at a coach stop', 'Where each line stood when play stopped']].map(function (c) { var cap = F.join(F.clock(c[1]), c[2]); return '<button class="card span-6 tac-clip trn-clip" type="button" data-play="' + c[0] + '.jpg" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + c[0] + '.jpg" alt="" loading="lazy"><span class="play"><i class="ph-fill ph-play"></i></span></span><span class="trv-t"><span class="row-title">' + c[2] + '</span><span class="row-sub">' + F.join(F.clock(c[1]), c[3]) + '</span></span></button>'; }).join('') + '</div></section>';
  }
  function html() { return window.TacShape.html('11v11', height() + runs() + clips()); }
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-trnteam]'); if (!t) return; team = t.dataset.trnteam; document.getElementById('trnWho').outerHTML = people(); document.querySelector('[data-trnteam="' + team + '"]').focus({ preventScroll: true }); });
  return { html: html, BEHIND: BEHIND, total: function (i) { return tot(null, i); } };
})();
