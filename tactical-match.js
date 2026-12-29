window.TacMatch = (function () {
  var GAMES = {
    '10v10': { min: 16, w: 60, h: 45, net: window.TAC_PASS, top: 1.6, ticks: [0, 4, 8, 12, 16], part: 'Every four minutes', parts: ['0–4 min', '4–8 min', '8–12 min', '12–16 min'],
      team: { A: { goals: 2, shots: 7, entries: 13 }, B: { goals: 1, shots: 5, entries: 10 } },
      shots: { A: [[2.1, .08], [4.6, .31, 1], [6.2, .06], [7.9, .12], [9.4, .42], [12.2, .21], [14.8, .28, 1]], B: [[3.3, .19], [6.7, .09], [10.1, .36, 1], [13.5, .14], [15.2, .10]] },
      allowed: { A: [7.2, 6.1, 8.4, 6.8], B: [10.9, 12.4, 9.8, 11.6] } },
    '11v11': { min: 27, w: 75, h: 55, net: window.TAC_PASS_11, top: 1.8, ticks: [0, 9, 18, 27], part: 'Through the drill', parts: ['0–5 min', '5–10 min', '10–15 min', '15–20 min', '20–27 min'],
      team: { A: { goals: 2, shots: 8, entries: 12 }, B: { goals: 1, shots: 6, entries: 11 } },
      shots: { A: [[4.1, .11], [5.5, .06], [6.2, .47, 1], [9.2, .09], [13.4, .22], [17.1, .38], [21.6, .15], [24.9, .18, 1]], B: [[2.4, .06], [4.9, .21], [12.6, .33, 1], [16.3, .12], [18.9, .07], [22.7, .17]] },
      allowed: { A: [8.9, 7.4, 9.6, 10.8, 8.1], B: [9.3, 10.6, 8.8, 11.9, 12.7] } }
  };
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, T = { A: 'a', B: 'b' }, team = 'A', who = null, key = '10v10', G = GAMES[key];

  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function short(c) { return c.replace(/^P0?/, ''); }
  function name(t) { return '<span class="tac-dot ' + T[t] + '"></span>Team ' + t; }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function total(t, i) { return sum(Object.keys(G.net.players).filter(function (c) { return G.net.players[c][0] === t; }).map(function (c) { return G.net.players[c][i]; })); }
  function xg(t) { return sum(G.shots[t].map(function (s) { return s[1]; })); }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }

  /* ---- the two teams, row by row: the bars start in the middle, each row on its own scale ---- */
  function both() {
    var R = [['Shots', G.team.A.shots, G.team.B.shots], ['Final-third entries', G.team.A.entries, G.team.B.entries], ['Line-breaking passes', total('A', 4), total('B', 4)], ['Passes', total('A', 1), total('B', 1)], ['Passes completed', Math.round(100 * total('A', 2) / total('A', 1)), Math.round(100 * total('B', 2) / total('B', 1)), '%']];
    return '<div class="card span-5 po-card hf tmt-both"><div class="tmt-score"><span>' + name('A') + '</span><b>' + G.team.A.goals + '<i>–</i>' + G.team.B.goals + '</b><span>' + name('B') + '</span></div><div class="tmt-rows">' + R.map(function (r) {
      var top = r[3] ? 100 : Math.max(r[1], r[2]), u = r[3] || ''; return '<div class="tmt-row"><b>' + r[1] + u + '</b><span>' + r[0] + '</span><b>' + r[2] + u + '</b><span class="tmt-bars" aria-hidden="true"><i class="a" style="width:' + (50 * r[1] / top).toFixed(1) + '%"></i><i class="b" style="width:' + (50 * r[2] / top).toFixed(1) + '%"></i></span></div>'; }).join('') + '</div></div>';
  }

  /* ---- chances: expected goals added up, a step a shot ---- */
  function chances() {
    var top = G.top, x = function (m) { return (100 * m / G.min).toFixed(2); }, y = function (v) { return (100 * v / top).toFixed(2); }, marks = '';
    var line = function (t) { var c = 0, d = 'M0 100'; G.shots[t].forEach(function (s) { d += 'H' + x(s[0]); c += s[1]; d += 'V' + (100 - y(c)).toFixed(2);
        var tip = F.join(F.clock(s[0] * 60), 'Team ' + t, s[2] ? 'Goal' : 'Shot', Math.round(100 * s[1]) + '% chance'); marks += '<span class="tmt-shot ' + T[t] + (s[2] ? ' goal' : '') + '" style="left:' + x(s[0]) + '%;bottom:' + y(c) + '%" data-tip="' + tip + '" role="img" aria-label="' + tip + '"></span>'; }); return '<path class="' + T[t] + '" d="' + d + 'H100"/>'; };
    var best = ['A', 'B'].map(function (t) { return G.shots[t].slice().sort(function (p, q) { return q[1] - p[1]; })[0]; });
    return '<div class="card span-7 po-card hf tmt-xg"><div class="lp-head"><h4 class="po-q">Who had the better chances?</h4><span data-tip="Expected goals (xG): how likely each shot was to go in, added up" tabindex="0">Expected goals</span></div>' +
      '<div class="tmt-ends"><div class="hf-total"><b>' + xg('A').toFixed(2) + '</b>' + name('A') + '</div><div class="hf-total"><b>' + xg('B').toFixed(2) + '</b>' + name('B') + '</div><span class="tmt-key"><span><i class="goal"></i>Goal</span><span><i></i>Shot</span></span></div>' +
      '<div class="tmt-plot">' + [0, .5, 1, 1.5].map(function (v) { return '<span class="tmt-y" style="bottom:' + y(v) + '%"><em>' + v.toFixed(1) + '</em></span>'; }).join('') + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + line('B') + line('A') + '</svg>' + marks +
        G.ticks.map(function (m) { return '<span class="tmt-x" style="left:' + x(m) + '%">' + m + (m === G.min ? ' min' : '') + '</span>'; }).join('') + '</div>' +
      foot(Math.round(100 * best[0][1]) + '% at ' + F.clock(best[0][0] * 60), 'Team A’s best chance' + (best[0][2] ? ', scored' : ', missed'), Math.round(100 * best[1][1]) + '% at ' + F.clock(best[1][0] * 60), 'Team B’s best chance' + (best[1][2] ? ', scored' : ', missed')) + '</div>';
  }

  /* ---- who passed to whom: where they stood on average with the ball (tactical-shape.js); a bigger circle = more passes made and received ---- */
  function busy(c) { return G.net.players[c][1] + G.net.players[c][3]; }
  function squad() { return Object.keys(G.net.players).filter(function (c) { return G.net.players[c][0] === team; }).sort(function (a, b) { return busy(b) - busy(a); }); }
  function mates(c) { return G.net.links[team].filter(function (l) { return l[0] === c || l[1] === c; }).map(function (l) { return [l[0] === c ? l[1] : l[0], l[2]]; }); }
  function network() {
    var S = window.TacShape.spots(team, 'in', key), at = {}, L = G.net.links[team], top = L[0][2], big = busy(squad()[0]), least = 4, box = function (x, w, h) { return '<rect x="' + x + '" y="' + (G.h - h) / 2 + '" width="' + w + '" height="' + h + '"/>'; }; S.forEach(function (p) { at[p.c] = p; });
    var lines = L.filter(function (l) { return l[2] >= least || l[0] === who || l[1] === who; }).sort(function (a, b) { return (a[0] === who || a[1] === who) - (b[0] === who || b[1] === who); }).map(function (l) {
      var a = at[l[0]], b = at[l[1]], on = l[0] === who || l[1] === who; return '<line class="' + (on ? 'on' : '') + '" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" style="stroke-width:' + (1 + 7 * l[2] / top).toFixed(1) + 'px"/>'; }).join('');
    var with_ = mates(who).map(function (m) { return m[0]; });
    var gw = G.w, gh = G.h, a18 = +(gw * .157).toFixed(1), b18 = +(gh * .593).toFixed(1), a6 = +(gw * .052).toFixed(1), b6 = +(gh * .27).toFixed(1), z = gw / 60;     // z: the same size on screen on both pitches
    return '<svg class="tm tmt-net ' + T[team] + '" viewBox="-1 -1 ' + (gw + 2) + ' ' + (gh + 2) + '" role="group" aria-label="Who passed to whom, Team ' + team + '"><g class="tm-lines"><rect class="tm-grass" width="' + gw + '" height="' + gh + '" rx=".6"/><path d="M' + gw / 2 + ' 0V' + gh + '"/><circle cx="' + gw / 2 + '" cy="' + gh / 2 + '" r="' + (gw * .087).toFixed(1) + '"/>' + box(0, a18, b18) + box(0, a6, b6) + box(gw - a18, a18, b18) + box(gw - a6, a6, b6) + '</g>' + lines +
      S.map(function (p) { var r = z * (1.15 + 1.35 * busy(p.c) / big), q = player(p.c), tip = F.join(q.name, q.pos, busy(p.c) + ' passes made and received'); return '<g class="tm-dot ' + T[team] + (p.c === who ? ' on' : with_.indexOf(p.c) < 0 ? ' far' : '') + '" role="button" tabindex="0" data-tmtwho="' + p.c + '" aria-pressed="' + (p.c === who) + '" data-tip="' + tip + '" aria-label="' + tip + '"><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(2) + '"/><text x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" font-size="' + (z * (p.c[0] === 'U' ? 1.05 : 1.45)).toFixed(2) + '">' + short(p.c) + '</text></g>'; }).join('') + '</svg>';
  }
  function chosen() {
    var x = G.net.players[who], p = player(who), M = mates(who).slice(0, 4), top = M[0][1], rank = squad().indexOf(who);
    return '<div class="card tmt-who"><span class="eyebrow">' + (rank ? 'Chosen player' : 'Most involved') + '</span><div class="nl-top"><span class="nl-ava">' + who + '</span><span class="nl-who"><b>' + p.name + '</b><span class="nl-pos">' + p.pos + '</span></span></div>' +
      '<div class="tmt-nums"><div><b>' + x[2] + '<i> of ' + x[1] + '</i></b><span>Completed</span></div><div><b>' + x[3] + '</b><span>Received</span></div><div><b>' + x[4] + '</b><span>Line-breaking</span></div></div>' +
      '<span class="eyebrow">Most passes with</span><div class="tmt-mates">' + M.map(function (m) { return '<div><span>' + player(m[0]).name + '</span><span class="am-bar"><i class="' + T[team] + '" style="width:' + (100 * m[1] / top).toFixed(0) + '%"></i></span><b>' + m[1] + '</b></div>'; }).join('') + '</div>' +
      '<a class="kn-go" href="' + U.playerUrl(p.id) + '&g=tactical">Open ' + p.name + '<i class="ph ph-caret-right" aria-hidden="true"></i></a></div>';
  }
  function passing() {
    if (!who || G.net.players[who][0] !== team) who = squad()[0];
    var l = G.net.links[team][0], chips = '<span class="fchips" role="group" aria-label="Team">' + ['A', 'B'].map(function (t) { return '<button class="fchip' + (t === team ? ' active' : '') + '" type="button" data-tmtteam="' + t + '" aria-pressed="' + (t === team) + '">' + name(t) + '</button>'; }).join('') + '</span>';
    return head('Who passed to whom', F.join('Team ' + team, total(team, 2) + ' completed passes', 'most between Players ' + short(l[0]) + ' and ' + short(l[1]) + ', ' + l[2]), chips) + '<div class="grid"><div class="card span-8 at-card"><div class="rf-title"><span class="at-key"><span>Bigger circle, more passes made and received</span><span>Thicker line, more passes</span></span><span class="rf-dir">' + (team === 'A' ? 'Attacking <i class="ph ph-arrow-right"></i>' : '<i class="ph ph-arrow-left"></i> Attacking') + '</span></div>' +
      '<div class="tac-pitch" id="tmtNet">' + network() + '</div></div><div class="span-4" id="tmtWho" aria-live="polite">' + chosen() + '</div></div>';
  }

  /* ---- passes allowed: how many the opponent made before a tackle, interception or foul ---- */
  function allowed() {
    var top = 14, avg = function (t) { return sum(G.allowed[t]) / G.allowed[t].length; }, gap = G.allowed.A.map(function (v, i) { return G.allowed.B[i] - v; }), hard = G.allowed.A.indexOf(Math.min.apply(null, G.allowed.A)), at = function (v) { return (100 * v / 15).toFixed(1) + '%'; };
    return '<section class="page-section">' + head('How long did they let the other team pass?', 'Passes made before a tackle, interception or foul · fewer = harder press', '<span class="tmt-key"><span>' + name('A') + ' pressing</span><span>' + name('B') + ' pressing</span></span>') + '<div class="grid"><div class="card span-8 po-card hf"><h4 class="po-q">' + G.part + '</h4><div class="tmt-cols" style="--n:' + G.parts.length + '">' + [0, 5, 10].map(function (v) { return '<span class="tmt-y" style="bottom:calc(28px + (100% - 28px) * ' + (v / top).toFixed(3) + ')"><em>' + v + '</em></span>'; }).join('') + G.parts.map(function (p, i) {
        return '<div class="tmt-col"><div>' + ['A', 'B'].map(function (t) { return '<i class="' + T[t] + '" style="height:' + (100 * G.allowed[t][i] / top).toFixed(1) + '%"><b>' + G.allowed[t][i].toFixed(1) + '</b></i>'; }).join('') + '</div><span>' + p + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Over the game</h4><span class="hf-sub" data-tip="Known as PPDA, passes per defensive action" tabindex="0">Passes allowed, average</span><div class="hf-total"><b>' + (avg('B').toFixed(1) - avg('A').toFixed(1)).toFixed(1) + '</b>fewer allowed by Team A</div>' +
        '<div class="tpr-speed"><div class="lp-track"><span class="run" style="left:' + at(avg('A')) + ';width:' + at(avg('B') - avg('A')) + '"></span><span class="pt a" style="left:' + at(avg('A')) + '"><em>A · ' + avg('A').toFixed(1) + '</em></span><span class="pt b" style="left:' + at(avg('B')) + '"><em>B · ' + avg('B').toFixed(1) + '</em></span></div><div class="tpr-axis"><span>0</span><span>Passes</span><span>15</span></div></div>' +
        foot(G.parts[hard], 'Team A pressed hardest', gap.filter(function (g) { return g > 0; }).length + ' of ' + gap.length, 'Parts Team A pressed harder') + '</div></div></section>';
  }

  function html(k) { if (k !== key) { key = GAMES[k] ? k : '10v10'; G = GAMES[key]; team = 'A'; who = null; } return '<div class="tpr"><section class="page-section">' + head('Both teams', key + ' · ' + G.min + ' min') + '<div class="grid">' + both() + chances() + '</div></section><section class="page-section" id="tmtPass">' + passing() + '</section>' + allowed() + '</div>'; }
  function act(t) {
    if (t.dataset.tmtteam) { team = t.dataset.tmtteam; who = null; document.getElementById('tmtPass').innerHTML = passing(); document.querySelector('[data-tmtteam="' + team + '"]').focus({ preventScroll: true }); return; }
    who = t.dataset.tmtwho; document.getElementById('tmtNet').innerHTML = network(); document.getElementById('tmtWho').innerHTML = chosen(); document.querySelector('[data-tmtwho="' + who + '"]').focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-tmtteam],[data-tmtwho]'); if (t) act(t); });
  document.addEventListener('keydown', function (e) { var t = e.target.closest && e.target.closest('[data-tmtwho]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act(t); } });
  return { html: html, SHOTS: GAMES['10v10'].shots, GAMES: GAMES };
})();
