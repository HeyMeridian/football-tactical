window.TacPress = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, M = window.TAC_MAPS, D = window.TacDraw, P = window.BIO_TACTICAL.press, MIN = 16;
  var pick = { won: 'A', press: 'all', who: null, at: 0 };
  var TEAM = { A: 'a', B: 'b' };
  /* pressed = within 5 s of losing the ball · won = back within 8 s · after = of those, after a press · first = seconds to the first pressure, median */
  var T = { A: { lost: 24, pressed: 17, won: 11, after: 8, first: 1.6 }, B: { lost: 26, pressed: 12, won: 7, after: 4, first: 2.4 } };
  var PASS = { free: [208, 230], under: [76, 106] };          // completed, attempted
  var CUES = [['Touchline pass', [3, 4], [1, 11]], ['Back pass of 8 m or more', [6, 24], [4, 25]], ['Square pass along the back line', [1, 5], [0, 5]]];

  function pct(a, b) { return Math.round(100 * a / b); }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function player(code) { return B.players.filter(function (p) { return p.code === code; })[0]; }
  function chips(attr, on, all) { return '<div class="fchips" role="group" aria-label="Team">' + (all ? [['all', 'Both teams']] : []).concat([['A', '<span class="tac-dot a"></span>Team A'], ['B', '<span class="tac-dot b"></span>Team B']]).map(function (x) { return '<button class="fchip' + (x[0] === on ? ' active' : '') + '" type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }

  /* ---- the video, its timeline and the pitch from above ----
     The PICTURE decides where everyone stands (Team A = blue bibs, Team B = red bibs), as on Sessions. a / b: goalkeeper first, metres on the 60 x 45
     pitch · left: Team A attacks to the left · turn: drawn turned half round, so the goal is on the same side as in the picture */
  var MOMENTS = [
    { at: 12, pic: 'd2-counterpress', team: 'A', who: 'P11', title: 'Pressed at once, ball back in 3.4 s', line: 'Tackle in Team A’s own half', turn: true, me: [25.6, 20.8], from: [31.6, 14], ball: [22.4, 19.4],
      a: [[2.5, 23], [31.5, 23.5], [34.5, 9.5], [20, 15.5], [14.5, 17], [12, 23], [19.4, 26.6], [22.5, 33], [30.5, 34.5], [41, 27]], b: [[57.5, 22.5], [20.8, 21.4], [27.4, 29.8], [24, 38.5], [16.4, 32], [8.5, 19], [9.5, 10.5], [15.5, 6], [38, 16], [40.5, 35], [46, 23]] },
    { at: 15, pic: 't2-no-pressure', team: 'B', title: 'Ball lost, nobody presses for 5 s', line: 'Three seconds after moment 1', left: true, ball: [26, 29.6], gap: 6,
      a: [[57.5, 22.5], [25, 31.2], [13.6, 17.6], [17.1, 10.8], [34.4, 17.3], [36, 41], [12, 37.6], [43, 23], [47, 9.5], [49.5, 34], [40.5, 29.5]], b: [[2.5, 22.5], [23.8, 39.2], [12.3, 29.6], [11.2, 23.4], [25.3, 15.7], [32.5, 26.6], [29, 7], [39, 5.5], [42, 35], [45, 15], [48.5, 26]] },
    { at: 380, pic: 'd2-marker', team: 'B', title: 'Back pass, the press comes late', line: 'Not closed down within 2 s', ball: [47.6, 40.8], pass: [41.8, 35], gap: 0,
      a: [[2.5, 22.5], [41, 34], [50.2, 43], [17.7, 30.7], [23, 32.6], [12.6, 23.6], [13.3, 18.6], [33, 8], [45, 10], [51.5, 21], [30, 15]], b: [[57.5, 22.5], [36.6, 29.4], [24.4, 29.6], [19.1, 24.1], [30.4, 25], [18.8, 19.3], [48.5, 30], [54, 18], [44, 21.5], [37.5, 12.5], [49.5, 8.5]] },
    { at: 602, pic: 'd2-10v10', team: 'A', who: 'P01', title: 'Touchline pass, closed down', line: 'Pressed within 2 s of the pass', turn: true, me: [20.2, 7.8], from: [31, 13], ball: [14.6, 3], pass: [23.4, 17.6],
      a: [[2.5, 22.5], [21.5, 13], [27.5, 16.5], [26, 30], [19.5, 23.4], [13.2, 23.6], [13.2, 13.2], [10.2, 17], [38, 21], [42, 32]], b: [[57.5, 22.5], [16, 3.6], [28.6, 7.4], [31.5, 26.5], [24.4, 19.4], [23, 37], [16.4, 19.8], [14, 31.4], [6.4, 11.2], [41, 13], [46, 26]] }
  ];
  function src(m) { return 'media/' + m.pic + '.jpg'; }
  function sub(m) { var p = m.who && player(m.who); return F.join(F.clock(m.at), 'Team ' + m.team, p && p.name); }
  function lines() {
    var box = function (x, w, h) { return '<rect x="' + x + '" y="' + (45 - h) / 2 + '" width="' + w + '" height="' + h + '"/>'; };
    return '<g class="mm-lines"><rect width="60" height="45"/><path d="M30 0V45"/><circle cx="30" cy="22.5" r="5.6"/>' + box(0, 9.6, 25) + box(50.4, 9.6, 25) + box(0, 3.2, 12) + box(56.8, 3.2, 12) + box(-1.2, 1.2, 5) + box(60, 1.2, 5) + '</g>';
  }
  function map(i) {
    var m = MOMENTS[i], t = function (p) { return p && (m.turn ? [60 - p[0], 45 - p[1]] : p).map(function (v) { return +v.toFixed(1); }); }, ball = t(m.ball), me = t(m.me), from = t(m.from), pass = t(m.pass), left = m.turn ? !m.left : !!m.left;
    var dots = function (L, c) { return L.map(function (p) { p = t(p); return '<circle class="mm-dot ' + c + '" cx="' + p[0] + '" cy="' + p[1] + '" r="1"/>'; }).join(''); };
    var key = [m.who && ['me ' + TEAM[m.team], player(m.who).name], ['a', 'Team A'], ['b', 'Team B'], ['ball', 'Ball']].filter(Boolean).map(function (k) { return '<span><i class="' + k[0] + '"></i>' + k[1] + '</span>'; }).join('');
    return '<div class="mm-head"><span class="eyebrow">Moment map</span><span class="mm-dir">' + F.clock(m.at) + ' · ' + (left ? '<i class="ph ph-arrow-left" aria-hidden="true"></i> Team A attacks' : 'Team A attacks <i class="ph ph-arrow-right" aria-hidden="true"></i>') + '</span></div>' +
      '<svg class="mm-svg" viewBox="-2.4 -1.6 64.8 48.2" role="img" aria-label="The pitch from above at ' + F.clock(m.at) + ': both teams and the ball">' + lines() + (m.gap ? '<circle class="tpr-gap" cx="' + ball[0] + '" cy="' + ball[1] + '" r="' + m.gap + '"/>' : '') +
      (pass ? '<path class="mm-pass" d="M' + (m.who ? pass.join(' ') + 'L' + ball.join(' ') : ball.join(' ') + 'L' + pass.join(' ')) + '"/>' : '') + dots(m.b, 'b') + dots(m.a, 'a') + (me ? '<path class="mm-run ' + TEAM[m.team] + '" d="M' + from.join(' ') + 'L' + me.join(' ') + '"/>' : '') +
      '<circle class="mm-ball" cx="' + ball[0] + '" cy="' + ball[1] + '" r=".7"/><circle class="mm-ring" cx="' + ball[0] + '" cy="' + ball[1] + '" r="1.3"/>' + (me ? '<g class="tpr-me ' + TEAM[m.team] + '"><circle cx="' + me[0] + '" cy="' + me[1] + '" r="1.9"/><text x="' + me[0] + '" y="' + me[1] + '">' + m.who.replace(/^P0?/, '') + '</text></g>' : '') + '</svg><div class="mm-key">' + key + '</div>';
  }
  function video() {
    var blocks = [0, 4, 8, 12].map(function (k) { return '<span class="st-block"><em>' + F.clock(k * 60) + '</em></span>'; }).join('');
    var body = window.BioVideo.html({ set: MOMENTS.map(src), len: 60, alt: '10v10 game video' }).replace('</div></div>', '<img class="st-still" alt="" hidden></div></div>');
    return '<section class="page-section"><div class="grid" id="tpVideo"><div class="card span-8 story-video">' + body + '<div class="st-line"><div class="st-blocks">' + blocks + '</div>' + MOMENTS.map(function (m, i) {
        var tip = F.clock(m.at) + ' · Team ' + m.team + ' · ' + m.title; return '<button class="st-mark' + (i && m.at - MOMENTS[i - 1].at < 30 ? ' up' : '') + '" type="button" data-tpm="' + i + '" style="left:' + (100 * m.at / 60 / MIN).toFixed(2) + '%" data-tip="' + tip + '" aria-label="' + tip + '">' + (i + 1) + '</button>'; }).join('') + '<span class="st-end">' + F.clock(MIN * 60) + '</span></div><div class="st-cap"></div></div>' +
      '<div class="card span-4 st-side"><div class="mm" aria-live="polite"></div><div class="st-list"><span class="eyebrow">Key moments</span>' + MOMENTS.map(function (m, i) {
        return '<button class="st-row" type="button" data-tpm="' + i + '" aria-pressed="false"><span class="st-no">' + (i + 1) + '</span><span class="st-body"><span class="row-title">' + m.title + '</span><span class="row-sub">' + sub(m) + '</span></span></button>'; }).join('') + '</div></div></div></section>';
  }
  function show(i) {
    var box = document.getElementById('tpVideo'); if (!box) return; var m = i === null ? null : MOMENTS[i], img = box.querySelector('.st-still'); pick.at = i;
    if (m) { box.querySelector('video').pause(); img.src = src(m); box.querySelector('.mm').innerHTML = map(i); } img.hidden = !m;
    box.querySelector('.st-cap').innerHTML = m ? '<div><span class="row-title">' + m.title + '</span><span class="row-sub">' + F.join(sub(m), m.line) + '</span></div><div class="cluster"><button class="btn sm" type="button" data-tpwhole>Back to the video</button>' + (m.who ? '<a class="btn sm primary" href="' + U.playerUrl(player(m.who).id) + '&g=tactical">Open ' + player(m.who).name + '</a>' : '') + '</div>' : '';
    [].forEach.call(box.querySelectorAll('[data-tpm]'), function (b) { var on = m && +b.dataset.tpm === i; b.classList.toggle('active', !!on); if (b.classList.contains('st-row')) b.setAttribute('aria-pressed', !!on); });
  }

  /* ---- three questions: how often, how quickly, did it work ---- */
  function row(t) { return '<span class="tac-dot ' + TEAM[t] + '"></span>Team ' + t; }
  function questions() {
    var lost = T.A.lost + T.B.lost, pressed = T.A.pressed + T.B.pressed, won = T.A.won + T.B.won, R = 45, C = 2 * Math.PI * R, gap = C / 90, done = 0;
    var often = ['A', 'B'].map(function (t) { var x = T[t], s = ''; for (var i = 0; i < x.lost; i++) s += '<i class="' + (i < x.pressed ? TEAM[t] : '') + '"></i>'; return '<div class="tpr-row"><span>' + row(t) + '</span><small>' + x.pressed + ' of ' + x.lost + '</small><b>' + pct(x.pressed, x.lost) + '%</b><span class="hf-blocks" aria-hidden="true">' + s + '</span></div>'; }).join('');
    var at = function (v) { return (100 * v / 5).toFixed(1) + '%'; };
    var ring = [['a', T.A.won], ['b', T.B.won], ['rest', lost - won]].map(function (p) { var len = C * p[1] / lost, o = '<circle class="' + p[0] + '" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + (len - gap).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-done - gap / 2).toFixed(2) + '"/>'; done += len; return o; }).join('');
    var quick = Object.keys(P).sort(function (a, b) { return P[a].react - P[b].react; }), first = quick[0], last = quick[quick.length - 1], name = function (c) { return player(c).name; };
    return '<section class="page-section" id="tpPress">' + head('The press', 'After losing the ball · 50 turnovers in 16 min') + '<div class="grid">' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">How often?</h4><span class="hf-sub">Pressed within 5 s</span><div class="hf-total"><b>' + pct(pressed, lost) + '%</b>of turnovers</div><div class="tpr-rows">' + often + '</div>' +
        '<div class="hf-foot"><div><b>' + pressed + ' of ' + lost + '</b><span>Both teams</span></div><div><b>' + (lost - pressed) + '</b><span>Not pressed in time</span></div></div></div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">How quickly?</h4><span class="hf-sub">First pressure on the ball</span><div class="hf-total"><b>' + (T.B.first - T.A.first).toFixed(1) + '</b>s quicker for Team A</div>' +
        '<div class="tpr-speed"><div class="lp-track"><span class="run" style="left:' + at(T.A.first) + ';width:' + at(T.B.first - T.A.first) + '"></span><span class="pt a" style="left:' + at(T.A.first) + '"><em>A · ' + T.A.first + ' s</em></span><span class="pt b" style="left:' + at(T.B.first) + '"><em>B · ' + T.B.first + ' s</em></span></div><div class="tpr-axis"><span>0</span><span>Ball lost, seconds</span><span>5</span></div></div>' +
        '<div class="hf-foot"><div><b>' + name(first) + ' · ' + P[first].react.toFixed(2) + ' s</b><span>Quickest to react</span></div><div><b>' + name(last) + ' · ' + P[last].react.toFixed(2) + ' s</b><span>Slowest to react</span></div></div></div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Did they win it back?</h4><span class="hf-sub">Within 8 s of losing it</span><div class="tpr-ring lp-time"><div class="lp-ring"><svg viewBox="0 0 100 100" aria-hidden="true">' + ring + '</svg><span><b>' + pct(won, lost) + '%</b>won back</span></div>' +
        '<div class="lp-keys"><div><i class="a"></i><span>Team A</span><b>' + T.A.won + ' of ' + T.A.lost + '</b></div><div><i class="b"></i><span>Team B</span><b>' + T.B.won + ' of ' + T.B.lost + '</b></div><div><i class="rest"></i><span>Not won</span><b>' + (lost - won) + '</b></div></div></div>' +
        '<div class="hf-foot"><div><b>' + pct(T.A.won, T.A.lost) + '%</b><span>Team A</span></div><div><b>' + pct(T.B.won, T.B.lost) + '%</b><span>Team B</span></div></div></div></div></section>';
  }

  /* ---- where the ball was won back, and what became of every turnover ---- */
  function share(title, big, where, R, unit) {
    var n = R.reduce(function (s, r) { return s + r[1]; }, 0), blocks = R.map(function (r) { return ('<i class="' + r[2] + '"></i>').repeat(r[1]); }).join('');
    return '<div class="card at-share"><h4 class="po-q">' + title + '</h4><div><p><b>' + big + '</b>' + where + '</p><div class="at-part" aria-hidden="true">' + blocks + '</div></div><ul>' + R.map(function (r) { return '<li' + (r[2] === 's1' ? ' class="top"' : '') + '><i class="' + r[2] + '" aria-hidden="true"></i>' + r[0] + '<b>' + r[1] + '</b></li>'; }).join('') + '</ul></div>';
  }
  function wonBack() {
    var t = pick.won, x = T[t], L = M.turnovers[t], w = L.filter(function (e) { return e[2] === 'won'; }), high = w.filter(function (e) { return e[3] > 30; }).length, q = Math.min.apply(null, w.map(function (e) { return e[5]; }));
    return head('Where the ball was won back', 'Team ' + t + ' · ' + w.length + ' of ' + L.length + ' turnovers, quickest in ' + q.toFixed(1) + ' s', chips('tpwon', t)) + '<div class="grid tpr-team-' + TEAM[t] + '"><div class="card span-8 at-card"><div class="rf-title"><span class="at-key tpr-key"><span><i class="won"></i>Won back within 8 s</span><span><i class="pressed"></i>Pressed, not won</span><span><i class="ph ph-x"></i>Not pressed in 5 s</span></span><span class="rf-dir">Attacking <i class="ph ph-arrow-right"></i></span></div>' +
      '<div class="tac-pitch">' + D.turnovers(L) + '</div></div><div class="span-4 at-split">' +
      share('Up the pitch', high + ' of ' + w.length, 'in the opponent’s half', [['Opponent’s half', high, 's1'], ['Own half', w.length - high, 's2']]) +
      share('What became of each turnover', pct(x.after, x.pressed) + '%', 'of presses won the ball', [['Pressed, won back', x.after, 's1'], ['Won back without a press', x.won - x.after, 's2'], ['Pressed, not won', x.pressed - x.after, 's3'], ['Neither', x.lost - x.pressed - x.won + x.after, 's4']]) + '</div></div>';
  }

  /* ---- the passes that should start a press, and what the press did to the passing ---- */
  function cues() {
    var S = function (k) { return CUES.reduce(function (s, c) { return [s[0] + c[k][0], s[1] + c[k][1]]; }, [0, 0]); }, a = S(1), b = S(2), bar = function (t, v) { return '<div class="tpr-bar"><span>' + row(t) + '</span><span class="am-bar"><i class="' + TEAM[t] + '" style="width:' + (100 * v[0] / v[1]).toFixed(1) + '%"></i></span><small>' + v[0] + ' of ' + v[1] + '</small><b>' + pct(v[0], v[1]) + '%</b></div>'; };
    var f = pct(PASS.free[0], PASS.free[1]), u = pct(PASS.under[0], PASS.under[1]), n = PASS.free[1] + PASS.under[1], line = function (l, s, v, c) { return '<div class="am-row"><span>' + l + '</span><b>' + v + '%</b><span class="am-bar"><i class="' + c + '" style="width:' + v + '%"></i></span><small>' + s[0] + ' of ' + s[1] + ' completed</small></div>'; };
    return '<section class="page-section" id="tpCues">' + head('When to press', 'Passes that should trigger it, and what the press did to them') + '<div class="grid"><div class="card span-7 lp tpr-cues"><div class="lp-head"><h4 class="po-q">Trigger passes pressed</h4><span>Within 2 s of the pass arriving</span></div>' +
      CUES.map(function (c) { return '<div class="tpr-cue"><span>' + c[0] + '</span>' + bar('A', c[1]) + bar('B', c[2]) + '</div>'; }).join('') + '<div class="am-foot"><b>' + (a[0] + b[0]) + ' of ' + (a[1] + b[1]) + ' trigger passes pressed</b><span>Team A ' + pct(a[0], a[1]) + '% · Team B ' + pct(b[0], b[1]) + '%</span></div></div>' +
      '<div class="card span-5 lp tpr-pass"><div class="lp-head"><h4 class="po-q">Did it disturb the passing?</h4><span>Both teams</span></div><div class="hf-total"><b>−' + (f - u) + '</b>points when pressed</div><div class="tpr-lines">' + line('No pressure', PASS.free, f, 'rest') + line('Under pressure', PASS.under, u, 'a') + '</div>' +
      '<div class="am-foot"><b>' + PASS.under[1] + ' of ' + n + ' passes under pressure</b><span>' + pct(PASS.free[0] + PASS.under[0], n) + '% completed in all</span></div></div></div></section>';
  }

  /* ---- the press, player by player: seconds to react, quickest first, and the chosen player beside it ---- */
  function list() { return Object.keys(P).filter(function (c) { return pick.press === 'all' || P[c].team === pick.press; }).sort(function (a, b) { return P[a].react - P[b].react; }); }
  function panel(c) {
    var x = P[c], p = player(c);
    return '<div class="kn-panel"><span class="eyebrow">' + p.name + ' · Team ' + x.team + '</span><b class="kn-big">' + x.react.toFixed(2) + ' s</b><span class="kn-what">' + p.pos + '</span><div class="kn-rows">' +
      [['Pressed within 5 s', x.in5 + ' of ' + x.n], ['Closing speed', x.speed.toFixed(1) + ' m/s'], ['Balls won back', x.won]].map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + '</div><a class="kn-go" href="' + U.playerUrl(p.id) + '&g=tactical">Open ' + p.name + '<i class="ph ph-caret-right" aria-hidden="true"></i></a></div>';
  }
  function players() {
    var L = list(), n = L.length, mid = median(Object.keys(P).map(function (c) { return P[c].react; })), y = function (v) { return (100 * v / 2.2).toFixed(2); }, team = function (t) { return median(Object.keys(P).filter(function (c) { return P[c].team === t; }).map(function (c) { return P[c].react; })); };
    if (L.indexOf(pick.who) < 0) pick.who = L[0];
    var open = document.querySelector('#tpPlayers details'), plot = [0, 1, 2].map(function (v) { return '<span class="kn-zero' + (v ? ' soft' : '') + '" style="bottom:' + y(v) + '%"></span><span class="kn-tick" style="bottom:' + y(v) + '%">' + v + ' s</span>'; }).join('') + '<span class="tpr-mid" style="bottom:' + y(mid) + '%"></span><span class="kn-tick who">Player</span>' +
      L.map(function (c, i) {
        var x = P[c], tip = player(c).name + ' · Team ' + x.team + ' · ' + x.react.toFixed(2) + ' s'; return '<button type="button" class="kn-hit ' + TEAM[x.team] + (c === pick.who ? ' on' : '') + '" data-tpwho="' + c + '" aria-pressed="' + (c === pick.who) + '" data-tip="' + tip + '" aria-label="' + tip + '" style="left:' + (100 * i / n) + '%;width:' + (100 / n) + '%"><span class="kn-marks"><span class="kn-stem" style="bottom:0;height:' + y(x.react) + '%"></span><span class="kn-dot" style="bottom:' + y(x.react) + '%"></span></span><span class="kn-code"><i>' + c.replace(/^P0?/, '') + '</i></span></button>';
      }).join('');
    var gap = team('B').toFixed(2) - team('A').toFixed(2);     // the two rounded numbers on screen, so the sum works
    return head('Who pressed, and how quickly', 'From losing the ball to the first burst toward it', '<a class="tac-golink" href="index.html?show=tactical#breakdown">Both games, in Sessions <i class="ph ph-arrow-right"></i></a>') +
      '<div class="card kn tpr-kn"><div class="kn-head"><div><h4 class="po-q">Reaction time</h4><span>Median per player, quickest first</span></div>' + chips('tppress', pick.press, true) + '</div>' +
      '<p class="kn-say">Team A reacted ' + gap.toFixed(2) + ' s quicker: ' + team('A').toFixed(2) + ' s against ' + team('B').toFixed(2) + ' s.</p><div class="kn-main"><div class="kn-plot">' + plot + '</div><div id="tpPanel" aria-live="polite">' + panel(pick.who) + '</div></div>' +
      '<div class="kn-foot"><span class="tpr-leg"><i class="tac-dot a"></i>Team A</span><span class="tpr-leg"><i class="tac-dot b"></i>Team B</span><span class="tpr-leg"><i class="dash"></i>Both teams, ' + mid.toFixed(2) + ' s</span><span>Several players can press after one turnover</span></div></div>' +
      '<details class="card ld-all tpr-all"' + (open && open.open ? ' open' : '') + '><summary><span><b class="sub-title">Every player’s press</b><span class="row-sub">Reaction, presses, closing speed and balls won back, ' + n + ' players</span></span><i class="ph ph-caret-down" aria-hidden="true"></i></summary><div class="rpt-tablewrap"><table class="dtable"><thead><tr><th>Player</th><th>Team</th>' +
      ['Reaction, s', 'Pressed within 5 s', 'All presses', 'Closing speed, m/s', 'Balls won back'].map(function (h) { return '<th class="num">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function (c) { var x = P[c], p = player(c);
        return '<tr><td><a class="tac-pl" href="' + U.playerUrl(p.id) + '&g=tactical">' + p.name + '</a> <span class="soft">' + p.pos + '</span></td><td><span class="tac-dot ' + TEAM[x.team] + '"></span>' + x.team + '</td>' + [x.react.toFixed(2), x.in5, x.n, x.speed.toFixed(1), x.won].map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>';
  }

  function html() { return '<div class="tpr">' + video() + questions() + '<section class="page-section" id="tpWon">' + wonBack() + '</section>' + cues() + '<section class="page-section" id="tpPlayers">' + players() + '</section></div>'; }
  function mount(host) { window.BioVideo.mount(host); var ask = +new URLSearchParams(location.search).get('clip'), i = MOMENTS.map(function (m) { return m.at; }).indexOf(ask); show(Math.max(i, 0)); }       // a link can open one moment (&clip=380)

  document.addEventListener('play', function (e) { if (e.target.closest && e.target.closest('#tpVideo') && pick.at !== null) show(null); }, true);        // playing leaves a key moment's picture
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tpm],[data-tpwhole],[data-tpwon],[data-tppress],[data-tpwho]'); if (!t) return; var d = t.dataset, put = function (id, h, again) { document.getElementById(id).innerHTML = h; var b = document.querySelector(again); if (b) b.focus({ preventScroll: true }); };
    if (d.tpm) show(+d.tpm);
    else if ('tpwhole' in d) show(null);
    else if (d.tpwon) { pick.won = d.tpwon; put('tpWon', wonBack(), '[data-tpwon="' + d.tpwon + '"]'); }
    else if (d.tppress) { pick.press = d.tppress; put('tpPlayers', players(), '[data-tppress="' + d.tppress + '"]'); }
    else { pick.who = d.tpwho; [].forEach.call(document.querySelectorAll('[data-tpwho]'), function (b) { var on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); document.getElementById('tpPanel').innerHTML = panel(pick.who); }
  });
  return { html: html, mount: mount, MOMENTS: MOMENTS, TEAMS: T, CUES: CUES };
})();
