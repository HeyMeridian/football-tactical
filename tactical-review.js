window.TacReview = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, P = window.BIO_TACTICAL.press, NEAR = 10;
  var view = null, before = false, step = 0, loop = false, filter = 'all', open = null;
  var GAMES, key, G, S, mem, ask = +new URLSearchParams(location.search).get('clip');       // a link can open one step (&clip=237, its second)
  function url(a) { return 'tactical.html?drill=' + G.id + '&a=' + a; }
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function flip(L) { return L.map(function (p) { return [60 - p[0], 45 - p[1]]; }); }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function chips(attr, L, on, label) { return '<div class="fchips" role="group" aria-label="' + label + '">' + L.map(function (x) { return '<button class="fchip' + (x[0] === on ? ' active' : '') + '" type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (x[0] === on) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }

  /* ---- the sequences. has = the team on the ball; the other one has to press. Positions in metres, goalkeeper first, then the named player of the step.
     10v10: Team A attacks to the left; steps 2 and 3 are moments 1 and 2 of Pressing, from the same positions.
     11v11: Team A attacks to the right; the ball is where tactical-maps.js draws it (buildups[0]); run = where the runner goes ---- */
  function tenSteps() {
    var m = window.TacPress.MOMENTS, one = m[0], two = m[1];
    return [
      { at: 8, img: 'session_recap', has: 'A', team: 'A', title: 'Team A loses the ball', line: 'Just inside its own half, Team B closing in', ball: [34.8, 26.4],
        a: [[57.5, 22.5], [23, 5], [34, 3], [41, 7], [24.5, 21], [33, 20], [35.4, 25.4], [24, 29], [27, 36], [49, 19], [50, 28]], b: [[2.5, 22.5], [29, 12], [37, 14.5], [45, 11.5], [41.5, 20], [47.5, 17], [30, 30], [37.6, 27.4], [45.5, 26.5], [14, 14], [13, 31]] },
      { at: 12, img: 'counterpress', has: 'B', team: 'A', who: 'P11', title: 'Player 11 wins it back in 3.4 s', line: 'Team-mates are already around the ball', ball: flip([one.ball])[0], a: flip([one.a[0], one.me].concat(one.a.slice(1))), b: flip(one.b) },
      { at: 15, img: 'no_pressure', has: 'A', team: 'B', title: 'Team B loses it, nobody presses', line: 'Space in front of the ball for 5 s', ball: two.ball, a: two.a, b: two.b }
    ];
  }
  function elevenSteps() {
    return [
      { at: 230, img: 'seq_restart', has: 'A', team: 'A', who: 'P05', title: 'Player 5 gets it with time', line: 'Coach restart, nobody pressing', ball: [18.2, 47.6],
        a: [[4, 27.5], [16.6, 46.6], [14, 33], [15, 20], [22, 6], [29, 36], [33, 26], [34, 15], [46, 49], [50, 27], [47, 9]], b: [[71, 27.5], [33, 31], [36, 45], [35, 10], [44, 18], [43, 28], [44, 39], [57, 8], [58, 22], [58, 34], [56, 47]] },
      { at: 237, img: 'buildup_final', has: 'A', team: 'A', who: 'P08', title: 'Player 8 plays it past halfway', line: 'Fourth pass, out to Player 15', ball: [39.4, 43.4],
        a: [[5, 27.5], [37.4, 43.6], [27, 50], [24, 34], [25, 20], [33, 6], [31, 34], [41, 18], [51, 48.5], [55, 27], [52, 13]], b: [[70, 27.5], [30.5, 39], [32, 48], [37, 20], [45, 34], [47, 41], [46, 24], [56, 45], [58.5, 35], [58, 24], [56, 11]] },
      { at: 242, img: 'run_behind', has: 'A', team: 'A', who: 'P15', title: 'Player 15 finds the run in behind', line: 'Player 19 shoots at 04:05', ball: [51.2, 47.2], run: [[56.5, 31.5], [62, 31]],
        a: [[6, 27.5], [49.4, 48], [36, 50.5], [31, 35], [31, 21], [41, 8], [40, 37], [44, 42], [47, 22], [56, 19.5], [56.5, 31.5]], b: [[70.5, 27.5], [42, 46.5], [37, 32], [42, 15], [47.5, 33], [50, 39.5], [50, 24], [57, 45.5], [58, 36], [58.5, 26], [57, 12]] }
    ];
  }
  /* crossing, on the half pitch of the Deliveries map: x from the middle of the goal, depth from the goal line. No teams here: a = attackers (red bibs in
     the pictures), b = defenders, both only as far as they are in the picture. a[0] Player 14, a[1] Player 19, a[2] the runner on the far side */
  function crossSteps() {
    var d = window.TAC_MAPS.deliveries.filter(function (d) { return d[0] === 'P14' && d[2] === 'S' && d[3]; })[0], from = [d[4], d[5]], to = [d[6], d[7]], bend = [(from[0] + to[0]) / 2 - 2, (from[1] + to[1]) / 2 - 3.5];
    return [
      { at: 252, img: 'cross_left_draw', sub: 'From the left', on: 0, title: 'Player 14 draws a defender out', line: 'Two attackers in the box', ball: [-26.4, 13.2],
        a: [[-29.3, 14.4], [4, 9], [10, 17.6], [-10.5, 7.6]], b: [[-.5, 1.5], [-24, 12.6], [-12, 6.2], [-6, 10.6], [1.5, 6.5], [10.4, 6.2], [-17, 20.6]] },
      { at: 255, img: 'cross_left_ball', sub: 'From the left', on: 0, title: 'Player 14 crosses', line: 'Player 19 sets off for goal', ball: [.5625 * from[0] + .375 * bend[0] + .0625 * to[0], .5625 * from[1] + .375 * bend[1] + .0625 * to[1]], path: 'M' + from.join(' ') + 'Q' + bend.join(' ') + ' ' + to.join(' '),
        a: [[from[0] - .7, from[1] + .4], [2.1, 14.4], [16.8, 19.7]], b: [[-.5, 3], [-3.3, 21.7], [.4, 15.4], [10.3, 15.9], [7.1, 27.9], [14.4, 26.6]] },
      { at: 257, img: 'cross_left_goal', sub: 'From the left', on: 1, title: 'Player 19 scores in front of goal', line: 'Nearest defender 3 m away', ball: to,
        a: [[-25.5, 13.6], [to[0] + 2.8, to[1] - .4], [21, 13.6]], b: [[-.2, 1], [4.8, 7.4], [-1.3, 9.4], [4.6, 13.2], [12, 20.4]] }
    ];
  }
  function away(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); }
  function other(t) { return t === 'A' ? 'B' : 'A'; }
  function near(s) { var L = s[other(s.has).toLowerCase()].slice(1); return L.filter(function (p) { return away(p, s.ball) <= NEAR; }); }     // the pressing team's outfield players around the ball
  function hull(L) {
    L = L.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var turn = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); };
    var half = function (Q) { var h = []; Q.forEach(function (p) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }; return half(L).concat(half(L.slice().reverse()));
  }
  function spread(L, i) { var v = L.map(function (p) { return p[i]; }); return Math.round(Math.max.apply(null, v) - Math.min.apply(null, v)); }
  /* the nearest team-mates of the player on the ball with nobody standing in the way (1.5 m either side of the pass) */
  function options(s) {
    var own = s[s.has.toLowerCase()].slice(1), opp = s[other(s.has).toLowerCase()], b = s.ball;
    return own.filter(function (p) { var d = away(p, b); return d > 3 && d <= G.w / 3 && !opp.some(function (o) { var t = ((o[0] - b[0]) * (p[0] - b[0]) + (o[1] - b[1]) * (p[1] - b[1])) / (d * d); return t > .05 && t < 1 && away(o, [b[0] + t * (p[0] - b[0]), b[1] + t * (p[1] - b[1])]) < 1.5; }); });
  }
  function pts(L) { return L.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function inBox(L) { return L.filter(function (p) { return Math.abs(p[0]) <= 20.15 && p[1] <= 16.5; }); }
  function nearest(p, L) { return L.slice(1).sort(function (m, n) { return away(m, p) - away(n, p); })[0]; }                  // without the goalkeeper
  function line(p, q, cls) { return '<path class="' + cls + '" d="M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + '"/>'; }
  function halfMap() {
    var s = S[step], q = before && step ? S[step - 1] : null, lit = [], under = '', say, m1 = function (v) { return v.toFixed(1) + ' m'; }, gap = function (x) { return away(x.a[1], nearest(x.a[1], x.b)); };
    if (view === 'marking') { inBox(s.a).forEach(function (p) { var d = nearest(p, s.b); lit.push(p, d); under += line(p, d, 'trv-gap'); }); if (q) under += line(q.a[1], nearest(q.a[1], q.b), 'trv-was'); say = ['Nearest defender to Player 19', m1(gap(s)), q && m1(gap(q)) + ' before']; }
    else if (view === 'box') { var A = inBox(s.a), D = inBox(s.b.slice(1)), n = function (x) { return inBox(x.a).length + ' against ' + inBox(x.b.slice(1)).length; }; lit = A.concat(D); under = '<rect class="trv-box" x="-20.15" y="0" width="40.3" height="16.5"/>'; say = ['Attackers against defenders in the box', n(s), q && n(q) + ' before']; }
    else {
      var leg = function (x, y, cls) { return x.a.slice(0, 3).map(function (p, i) { var e = y.a[i], g = Math.atan2(e[1] - p[1], e[0] - p[0]), h = function (t) { return (e[0] - 1.6 * Math.cos(g + t)).toFixed(1) + ' ' + (e[1] - 1.6 * Math.sin(g + t)).toFixed(1); }; return line(p, e, cls) + (cls === 'trv-was' ? '' : '<path class="' + cls + ' solid" d="M' + h(.5) + 'L' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + 'L' + h(-.5) + '"/>'); }).join(''); }, how = function (x, y) { return Math.round(away(x.a[1], y.a[1])) + ' m in ' + (y.at - x.at) + ' s'; };
      lit = s.a.slice(0, 3); under = (q && step > 1 ? leg(S[step - 2], q, 'trv-was') : '') + (step ? leg(S[step - 1], s, 'trv-ran') : leg(s, S[1], 'trv-ran next')); say = [step ? 'Player 19’s run' : 'Player 19’s next run', step ? how(S[step - 1], s) : how(s, S[1]), q && step > 1 && how(S[step - 2], q) + ' before'];
    }
    var dots = function (t, cls) { return s[t].map(function (p, i) { return t === 'a' && i < 2 ? '' : '<circle class="mm-dot ' + cls + (t === 'b' && lit.indexOf(p) < 0 ? ' far' : '') + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.15"/>'; }).join(''); };
    var named = [14, 19].map(function (n, i) { var p = s.a[i]; return '<g class="trv-me' + (s.on === i ? ' on' : '') + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2"/><text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '">' + n + '</text></g>'; }).join(''), b = s.ball.map(function (v) { return v.toFixed(1); });
    return '<div class="mm-head"><span class="eyebrow">Moment map</span><span class="mm-dir">' + F.clock(s.at) + ' · Attacking <i class="ph ph-arrow-up" aria-hidden="true"></i></span></div><svg class="mm-svg" viewBox="-35 -2.6 70 33.6" role="img" aria-label="The half pitch from above at ' + F.clock(s.at) + '"><g class="mm-lines"><path d="M-34 31V0H34V31"/><rect x="-20.15" y="0" width="40.3" height="16.5"/><rect x="-9.15" y="0" width="18.3" height="5.5"/><path d="M-7.3 16.5A9.15 9.15 0 0 0 7.3 16.5M-3.66 0V-1.6H3.66V0"/></g>' +
      under + dots('b', 'other') + dots('a', 'own') + (s.path ? '<path class="mm-pass" d="' + s.path + '"/>' : '') + named + (q ? '<circle class="trv-was ball" cx="' + q.ball[0].toFixed(1) + '" cy="' + q.ball[1].toFixed(1) + '" r="1.3"/>' : '') + '<circle class="mm-ball" cx="' + b[0] + '" cy="' + b[1] + '" r=".75"/><circle class="mm-ring" cx="' + b[0] + '" cy="' + b[1] + '" r="1.35"/></svg>' +
      '<div class="mm-key"><span><i class="own"></i>Attackers (red)</span><span><i class="other"></i>Defenders (blue)</span><span><i class="ball"></i>Ball</span></div><div class="trv-say"><span>' + say[0] + '</span><b>' + say[1] + '</b>' + (say[2] ? '<small>' + say[2] + '</small>' : '') + '</div>';
  }
  function map() {
    if (G.half) return halfMap();
    var s = S[step], q = before && step ? S[step - 1] : null, press = other(s.has), lit = [], under = '', b = s.ball, w = G.w, h = G.h, unit = w / 60, a18 = +(w * .16).toFixed(1), b18 = +(h * .555).toFixed(1), a6 = +(w * .053).toFixed(1), b6 = +(h * .267).toFixed(1), box = function (x, w, h) { return '<rect x="' + x + '" y="' + (G.h - h) / 2 + '" width="' + w + '" height="' + h + '"/>'; }, say;
    if (view === 'support') { lit = near(s); under = '<circle class="trv-near ' + press.toLowerCase() + '" cx="' + b[0] + '" cy="' + b[1] + '" r="' + NEAR + '"/>' + (q ? '<circle class="trv-was" cx="' + q.ball[0] + '" cy="' + q.ball[1] + '" r="' + NEAR + '"/>' : ''); say = ['Team ' + press + ' within ' + NEAR + ' m of the ball', lit.length + (lit.length === 1 ? ' player' : ' players'), q && near(q).length + ' of Team ' + other(q.has) + ' before']; }
    else if (view === 'shape') { under = ['a', 'b'].map(function (t) { return (q ? '<polygon class="trv-was" points="' + pts(hull(q[t].slice(1))) + '"/>' : '') + '<polygon class="trv-hull ' + t + '" points="' + pts(hull(s[t].slice(1))) + '"/>'; }).join(''); var z = function (x) { return ['a', 'b'].map(function (t) { return t.toUpperCase() + ' ' + spread(x[t].slice(1), 0) + ' × ' + spread(x[t].slice(1), 1); }).join(' · ') + ' m'; }; say = ['Length and width', z(s), q && z(q) + ' before']; }
    else { lit = options(s); under = (q ? options(q).map(function (p) { return '<path class="trv-was" d="M' + q.ball.join(' ') + 'L' + p.join(' ') + '"/>'; }).join('') : '') + lit.map(function (p) { return '<path class="trv-pass ' + s.has.toLowerCase() + '" d="M' + b.join(' ') + 'L' + p.join(' ') + '"/>'; }).join(''); say = ['Open passes for Team ' + s.has, lit.length + (lit.length === 1 ? ' team-mate' : ' team-mates'), q && options(q).length + ' for Team ' + q.has + ' before']; }
    var dots = function (t) { return s[t].map(function (p) { return '<circle class="mm-dot ' + t + (lit.length && lit.indexOf(p) < 0 ? ' far' : '') + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (1.05 * unit).toFixed(2) + '"/>'; }).join(''); }, me = s.who && s.a[1];
    return '<div class="mm-head"><span class="eyebrow">Moment map</span><span class="mm-dir">' + F.clock(s.at) + ' · ' + (G.left ? '<i class="ph ph-arrow-left" aria-hidden="true"></i> Team A attacks' : 'Team A attacks <i class="ph ph-arrow-right" aria-hidden="true"></i>') + '</span></div><svg class="mm-svg" viewBox="-2.4 -1.6 ' + (G.w + 4.8) + ' ' + (G.h + 3.2) + '" role="img" aria-label="The pitch from above at ' + F.clock(s.at) + '"><g class="mm-lines"><rect width="' + w + '" height="' + h + '"/><path d="M' + w / 2 + ' 0V' + h + '"/><circle cx="' + w / 2 + '" cy="' + h / 2 + '" r="' + (w * .093).toFixed(1) + '"/>' + box(0, a18, b18) + box(w - a18, a18, b18) + box(0, a6, b6) + box(w - a6, a6, b6) + box(-1.2, 1.2, 5) + box(w, 1.2, 5) + '</g>' +
      '<defs><clipPath id="trvPitch"><rect width="' + w + '" height="' + h + '"/></clipPath></defs><g clip-path="url(#trvPitch)">' + under + '</g>' + dots('b') + dots('a') + (q ? '<circle class="trv-was ball" cx="' + q.ball[0] + '" cy="' + q.ball[1] + '" r="1.3"/>' : '') + '<circle class="mm-ball" cx="' + b[0] + '" cy="' + b[1] + '" r="' + (.7 * unit).toFixed(2) + '"/><circle class="mm-ring" cx="' + b[0] + '" cy="' + b[1] + '" r="' + (1.3 * unit).toFixed(2) + '"/>' + (s.run ? '<path class="mm-run" d="M' + s.run[0].join(' ') + 'L' + s.run[1].join(' ') + 'm-1.6 -1.3l1.6 1.3l-1.6 1.3"/>' : '') +
      (me ? '<g class="tpr-me a"><circle cx="' + me[0].toFixed(1) + '" cy="' + me[1].toFixed(1) + '" r="' + (1.9 * unit).toFixed(2) + '"/><text style="font-size:' + (2.1 * unit).toFixed(2) + 'px" x="' + me[0].toFixed(1) + '" y="' + me[1].toFixed(1) + '">' + s.who.replace(/^P0?/, '') + '</text></g>' : '') + '</svg><div class="mm-key"><span><i class="a"></i>Team A</span><span><i class="b"></i>Team B</span><span><i class="ball"></i>Ball</span></div>' +
      '<div class="trv-say"><span>' + say[0] + '</span><b>' + say[1] + '</b>' + (say[2] ? '<small>' + say[2] + '</small>' : '') + '</div>';
  }
  function sequence() {
    var at = function (s) { return (100 * (s - G.from) / G.len).toFixed(2) + '%'; }, body = window.BioVideo.html({ set: S.map(function (s) { return 'frames/' + s.img + '.jpg'; }), len: G.len, alt: 'The sequence from ' + F.clock(G.from) }).replace('</div></div>', '<img class="st-still" alt=""></div></div>');
    return '<section class="page-section">' + head(G.title, F.clock(G.from) + ' to ' + F.clock(G.from + G.len) + ' · ' + G.sub, '<span class="trv-views" id="trvViews"></span>') + '<div class="grid" id="trvSeq"><div class="card span-8 story-video">' + body +
      '<div class="st-line trv-line"><div class="st-blocks">' + S.map(function (x) { return x.at - G.from; }).map(function (v, i, all) { return '<span class="st-block" style="flex-grow:' + ((all[i + 1] || G.len) - v) + '"><em>' + F.clock(G.from + v) + '</em></span>'; }).join('') + '</div>' + S.map(function (s, i) { return '<button class="st-mark" type="button" data-trvstep="' + i + '" style="left:' + at(s.at + G.len * .0375) + '" data-tip="' + F.clock(s.at) + ' · ' + s.title + '" aria-label="' + F.clock(s.at) + ', ' + s.title + '">' + (i + 1) + '</button>'; }).join('') + '<span class="st-end">' + F.clock(G.from + G.len) + '</span></div>' +
      '<div class="st-cap"><div id="trvCap" aria-live="polite"></div><div class="cluster"><button class="btn sm" type="button" data-trvskip="-3"><i class="ph ph-arrow-counter-clockwise" aria-hidden="true"></i>3 s</button><button class="btn sm" type="button" data-trvskip="3"><i class="ph ph-arrow-clockwise" aria-hidden="true"></i>3 s</button><button class="btn sm trv-on" type="button" data-trvloop aria-pressed="' + loop + '"><i class="ph ph-repeat" aria-hidden="true"></i>Loop</button></div></div></div>' +
      '<div class="card span-4 st-side"><div class="mm" id="trvMap" aria-live="polite"></div><div class="st-list"><span class="eyebrow">Step by step</span>' + S.map(function (s, i) { return '<button class="st-row" type="button" data-trvstep="' + i + '" aria-pressed="false"><span class="st-no">' + (i + 1) + '</span><span class="st-body"><span class="row-title">' + s.title + '</span><span class="row-sub">' + F.join(F.clock(s.at), s.line) + '</span></span></button>'; }).join('') + '</div></div></div></section>';
  }
  function draw() {
    var box = document.getElementById('trvSeq'); if (!box) return; var s = S[step], src = 'frames/' + s.img + '.jpg', img = box.querySelector('.st-still'); if (img.getAttribute('src') !== src) img.src = src;
    document.getElementById('trvViews').innerHTML = '<button class="trv-check" type="button" role="switch" aria-checked="' + before + '" data-trvbefore' + (step ? '' : ' disabled') + '><i></i>Compare with the step before</button>' + chips('trvview', G.views, view, 'What the map draws');
    document.getElementById('trvMap').innerHTML = map(); document.getElementById('trvCap').innerHTML = '<span class="row-title">' + s.title + '</span><span class="row-sub">' + F.join(F.clock(s.at), s.line) + '</span>';
    [].forEach.call(box.querySelectorAll('[data-trvstep]'), function (b) { var on = +b.dataset.trvstep === step; b.classList.toggle('active', on); if (b.classList.contains('st-row')) b.setAttribute('aria-pressed', on); });
  }

  /* ---- clips and notes: kept in this browser, nothing is sent anywhere ---- */
  var MEMO = {};                                                // one per game, shared with the Clips library (tactical-clips.js)
  function store(k) { return 'meridian-f03-' + k + '-review'; }
  function memo(k) { if (!MEMO[k]) try { MEMO[k] = JSON.parse(localStorage.getItem(store(k))) || {}; } catch (e) { MEMO[k] = {}; } return MEMO[k]; }
  function save(k) { try { localStorage.setItem(store(k), JSON.stringify(MEMO[k])); } catch (e) { MeridianToast.show('This browser does not allow saving, so it lasts until you leave the page', { type: 'info' }); } }
  function keep() { save(key); }
  function of(id) { return mem[id] || (mem[id] = {}); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clipsOf(steps, more) { return steps.map(function (s, i) { return { id: 'c' + s.at, at: s.at, img: s.img, title: s.title, sub: s.sub || 'Team ' + s.team, line: s.line, step: i }; }).concat(more); }
  function clips() { return clipsOf(S, G.clips); }
  function library(k) { return clipsOf(GAMES[k].steps(), GAMES[k].clips).sort(function (a, b) { return a.at - b.at; }); }
  function notes() {
    var L = clips(), todo = L.filter(function (c) { return !of(c.id).done; }), kept = L.filter(function (c) { return of(c.id).save; }), show = filter === 'todo' ? todo : filter === 'saved' ? kept : L;
    var btn = function (c, k, on, icon, a, b) { return '<button class="btn sm trv-on" type="button" data-trv' + k + '="' + c.id + '" aria-pressed="' + !!on + '"><i class="ph' + (on ? '-fill' : '') + ' ph-' + icon + '" aria-hidden="true"></i>' + (on ? b : a) + '</button>'; };
    return head('Clips and notes', L.length + ' clips from the ' + G.name, chips('trvfilter', [['all', 'All ' + L.length], ['todo', 'To review ' + todo.length], ['saved', 'Saved ' + kept.length]], filter, 'Which clips')) + '<div class="card trv-clips">' + (show.length ? show.map(function (c) {
      var m = of(c.id), cap = F.join(F.clock(c.at), c.title); return '<div class="trv-clip"><button class="tac-clip trv-thumb" type="button" ' + (c.step == null ? 'data-play="' + c.img + '.jpg" data-cap="' + cap + '"' : 'data-trvgo="' + c.step + '"') + ' aria-label="Watch: ' + c.title + '"><span class="thumb"><img src="frames/' + c.img + '.jpg" alt="" loading="lazy"><span class="play"><i class="ph-fill ph-play"></i></span></span></button><div class="trv-t"><span class="row-title">' + c.title + '</span><span class="row-sub">' + F.join(F.clock(c.at), c.sub) + '</span>' + (m.note && open !== c.id ? '<p>' + esc(m.note) + '</p>' : '') +
        (open === c.id ? '<form data-trvform="' + c.id + '"><textarea class="input" rows="2" maxlength="280" aria-label="Note on ' + c.title + '" placeholder="Note for the staff">' + esc(m.note || '') + '</textarea><div class="cluster"><button class="btn sm primary" type="submit">Save note</button><button class="btn sm" type="button" data-trvnote="' + c.id + '">Cancel</button></div></form>' : '') + '</div>' +
        '<div class="cluster">' + btn(c, 'save', m.save, 'bookmark-simple', 'Save', 'Saved') + btn(c, 'note', m.note, 'note-pencil', 'Add a note', 'Edit note') + btn(c, 'done', m.done, 'check-circle', 'Mark reviewed', 'Reviewed') + '</div></div>'; }).join('') : '<p class="trv-none">' + (filter === 'saved' ? 'No saved clips. Choose Save on a clip to keep it here.' : 'Every clip is reviewed.') + '</p>') + '</div>';
  }

  /* ---- the weekend: three points and three players, each from a number on another page ---- */
  function pair(a, b, of_, unit) { return '<div class="trv-pair">' + [['A', a], ['B', b]].map(function (r) { return '<div class="am-row"><span><span class="tac-dot ' + r[0].toLowerCase() + '"></span>Team ' + r[0] + '</span><b>' + r[1][1] + '</b><span class="am-bar"><i class="' + r[0].toLowerCase() + '" style="width:' + Math.round(100 * r[1][0] / of_) + '%"></i></span></div>'; }).join('') + '</div>'; }
  function point(icon, kind, tag, cls, title, body, sub, href, go) { return '<div class="card span-4 trv-point"><div class="trv-kind"><i class="ph ph-' + icon + '" aria-hidden="true"></i><span>' + kind + '</span><span class="badge ' + cls + '">' + tag + '</span></div><h4 class="po-q">' + title + '</h4><span class="hf-sub">' + sub + '</span>' + body + '<a class="tac-go" href="' + href + '">' + go + ' <i class="ph ph-arrow-right" aria-hidden="true"></i></a></div>'; }
  function who(c, tag, cls, facts, href, go) { var p = player(c); return '<div class="card span-4 trv-who"><div class="nl-top"><span class="nl-ava">' + c + '</span><span class="nl-who"><b>' + p.name + '</b><span class="nl-pos">' + p.pos + '</span></span><span class="badge ' + cls + '">' + tag + '</span></div><div class="trv-facts">' + facts.map(function (f) { return '<div><span>' + f[0] + '</span><b>' + f[1] + '</b></div>'; }).join('') + '</div><a class="tac-go" href="' + href + '">' + (go || 'Open ' + p.name) + ' <i class="ph ph-arrow-right" aria-hidden="true"></i></a></div>'; }
  function tenWeekend() {
    var front = ['P15', 'P16', 'P19'], back = ['P13', 'P18', 'P14'], avg = function (L) { return L.reduce(function (s, c) { return s + P[c].react; }, 0) / 3; }, fa = avg(front), fb = avg(back), N = window.TAC_PASS, x = N.players.P11, most = Object.keys(N.players).filter(function (c) { return N.players[c][0] === 'A'; }).every(function (c) { return N.players[c][1] + N.players[c][3] <= x[1] + x[3]; });
    return { points: point('target', 'Tactics', 'Keep', 'plan', 'Pressing the touchline pass', pair([75, '3 of 4'], [9, '1 of 11'], 100), 'Passes pressed within 2 s', url('pressing') + '#tpCues', 'See it on Pressing') +
      point('timer', 'Tactics', 'Work on', 'partial', 'Team B’s first pressure', pair([1.6, '1.6 s'], [2.4, '2.4 s'], 3), 'After losing the ball', url('pressing') + '#tpPress', 'See it on Pressing') +
      point('users-three', 'Selection', 'Consider', 'trv-grey', 'Team A’s front three', pair([fa, fa.toFixed(2) + ' s'], [fb, fb.toFixed(2) + ' s'], 2), 'Average reaction of each front three', url('pressing') + '#tpPlayers', 'See every player'),
      players: who('P11', 'Start', 'plan', [['Won the ball back in', '3.4 s'], ['Passes made and received', x[1] + x[3] + (most ? ', most in Team A' : '')], ['Reaction time', P.P11.react.toFixed(2) + ' s']], U.playerUrl('p11') + '&g=tactical') +
      who('P13', 'Manage', 'partial', [['Hardest stop of the session', '−7.2 m/s²'], ['When', '11v11, recovery run'], ['Balls won back', P.P13.won]], U.playerUrl('p13') + '&g=running&s=movement') +
      who('P04', 'Watch', 'trv-grey', [['Reaction time', P.P04.react.toFixed(2) + ' s, slowest'], ['Pressed within 5 s', P.P04.in5 + ' of ' + P.P04.n], ['Scans before receiving', window.BIO_TACTICAL.players.P04.scans.toFixed(2) + ' a second']], U.playerUrl('p04') + '&g=tactical') };
  }
  function elevenWeekend() {
    var L = window.TAC_MAPS.lines, by = function (t, M) { return L[t].filter(function (p) { return M.indexOf(p[0]) > -1; }).length; }, ma = by('A', ['P08', 'P11', 'P12']), mb = by('B', ['P09', 'P10', 'P17']), x = window.TAC_PASS_11.players.P18, z = window.TAC_ZONES_11.players, out = url('buildup') + '#tbdOut';
    return { points: point('target', 'Tactics', 'Keep', 'plan', 'Building out from the goalkeeper', pair([60, '9 of 15'], [71, '10 of 14'], 100), 'Build-ups that got past halfway', out, 'See it on Build-up') +
      point('person-simple-run', 'Tactics', 'Work on', 'partial', 'Finding the run in behind', pair([38, '6 of 16'], [19, '5 of 27'], 100), 'Runs that received the pass', url('shape') + '#trnRuns', 'See it on Shape and runs') +
      point('users-three', 'Selection', 'Consider', 'trv-grey', 'Team A’s midfield three', pair([ma, ma], [mb, mb], 16), 'Line-breaking passes by each midfield', url('buildup') + '#tbdLines', 'See every pass'),
      players: who('P16', 'Start', 'plan', [['Runs in behind', '7, the most'], ['Found with the pass', '3 of 7'], ['Presses', z.P16[1] + ', most in Team A']], U.playerUrl('p16') + '&g=tactical') +
      who('P13', 'Manage', 'partial', [['Hardest stop of the session', '−7.2 m/s²'], ['When', '08:49, recovery run'], ['Runs in behind', '3, none found']], U.playerUrl('p13') + '&g=running&s=movement') +
      who('P18', 'Watch', 'trv-grey', [['Presses', z.P18[1] + ', the most'], ['Runs in behind', '4, none found'], ['Passes completed', x[2] + ' of ' + x[1]]], U.playerUrl('p18') + '&g=tactical') };
  }
  /* deliveries: tactical-maps.js, shots: tactical-cross.js, both as on Deliveries and finishing */
  function crossWeekend() {
    var L = window.TAC_MAPS.deliveries, H = window.TacCross.SHOTS, all = function (i) { return Object.keys(H).reduce(function (s, c) { return s + H[c][i]; }, 0); }, page = url('deliveries');
    var of_ = function (test) { var A = L.filter(test); return [A.filter(function (d) { return d[3]; }).length, A.length]; }, kind = function (k) { return of_(function (d) { return d[2] === k; }); }, by = function (c) { return of_(function (d) { return d[0] === c; }); }, say = function (v) { return v[0] + ' of ' + v[1]; };
    var two = function (R) { return '<div class="trv-pair">' + R.map(function (r, i) { return '<div class="am-row"><span>' + r[0] + '</span><b>' + say(r[1]) + '</b><span class="am-bar"><i class="' + (i ? 'rest' : 'blue') + '" style="width:' + Math.round(100 * r[1][0] / r[1][1]) + '%"></i></span></div>'; }).join('') + '</div>'; };
    return { points: point('target', 'Tactics', 'Keep', 'plan', 'Cutting it back', two([['Cut-back', kind('C')], ['Near post', kind('N')]]), 'Reached an attacker first', page + '#tcrAsk', 'See every kind') +
      point('soccer-ball', 'Finishing', 'Work on', 'partial', 'Hitting the target', two([['On target', [all(1), all(0)]], ['Goals', [all(2), all(0)]]]), 'Of all shots in the drill', page + '#tcrAsk', 'See the shots') +
      point('users-three', 'Selection', 'Consider', 'trv-grey', 'Who starts on the left wing', two([['Player 14', by('P14')], ['Player 17', by('P17')]]), 'Deliveries that reached an attacker first', page + '#tcrMap', 'See who delivered'),
      players: who('P14', 'Start', 'plan', [['Reached an attacker first', say(by('P14'))], ['Shots on target', H.P14[1] + ' of ' + H.P14[0]], ['Goals', H.P14[2]]], page + '&who=P14#tcrMap', 'See the deliveries') +
      who('P05', 'Consider', 'trv-grey', [['Reached an attacker first', say(by('P05')) + ', the most'], ['Side', 'Right'], ['Cut-backs and far post', say(of_(function (d) { return d[0] === 'P05' && (d[2] === 'C' || d[2] === 'F'); }))]], page + '&who=P05#tcrMap', 'See the deliveries') +
      who('P18', 'Watch', 'trv-grey', [['Shots', H.P18[0] + ', joint most'], ['On target', H.P18[1]], ['Goals', H.P18[2] || 'None']], page + '#tcrFinish', 'See who finished') };
  }
  function weekend() {
    var w = G.weekend();
    return '<section class="page-section">' + head('What this means for the weekend', 'Three points from the ' + G.name + ', each with its evidence') + '<div class="grid">' + w.points + '</div></section>' +
      '<section class="page-section">' + head('Players to talk about', 'Before the line-up is set') + '<div class="grid">' + w.players + '</div></section>' +
      (G.more ? '<section class="page-section">' + head('The whole game', 'All ' + G.min + ' minutes, by topic') + '<div class="card tp-links">' + G.more.map(function (l) { return '<a class="tac-link" href="' + url(l[0]) + '">' + l[1] + ' <i class="ph ph-arrow-right" aria-hidden="true"></i></a>'; }).join('') + '</div></section>' : '');
  }

  var MAPS = [['support', 'Support'], ['shape', 'Shape'], ['passes', 'Open passes']];
  GAMES = {
    '10v10': { id: 'D2', name: '10v10', views: MAPS, w: 60, h: 45, left: true, min: 16, from: 8, len: 12, title: 'One sequence, two turnovers', sub: 'how each team reacted to losing the ball', steps: tenSteps, weekend: tenWeekend, more: [['pressing', 'Pressing'], ['shape', 'Team shape'], ['match', 'Shots and passing'], ['zones', 'Heat maps by zone']],
      clips: [{ id: 'c380', at: 380, img: 'back_pass', title: 'Back pass, the press comes late', sub: 'Team B' }, { id: 'c486', at: 486, img: 'p04_reception', title: 'Player 4 receives without looking', sub: 'Team B' }] },
    '11v11': { id: 'D3', name: '11v11', views: MAPS, w: 75, h: 55, left: false, min: 27, from: 230, len: 18, title: 'From the restart to a shot', sub: 'Team A builds up through five passes', steps: elevenSteps, weekend: elevenWeekend, more: [['buildup', 'Build-up'], ['shape', 'Shape and runs'], ['match', 'Shots and passing'], ['zones', 'Heat maps by zone']],
      clips: [{ id: 'c333', at: 333, img: 'buildup_lost', title: 'Build-up lost in the own third', sub: 'Team B' }, { id: 'c633', at: 633, img: 'back_lines', title: 'Both back lines at a coach stop', sub: 'Both teams' }] },
    crossing: { id: 'D4', name: 'crossing drill', half: true, views: [['marking', 'Marking'], ['box', 'In the box'], ['runs', 'Runs']], from: 252, len: 8, title: 'A cross from the left, and a goal', sub: 'how Player 19 got free in front of goal', steps: crossSteps, weekend: crossWeekend,
      clips: [{ id: 'c20', at: 20, img: 'cutback', title: 'Cut-back, attacker first', sub: 'From the right' }, { id: 'c629', at: 629, img: 'nearpost', title: 'Near post, defender first', sub: 'From the left' }] }
  };
  function play(k) { key = GAMES[k] ? k : '10v10'; G = GAMES[key]; S = G.steps(); step = 0; before = false; filter = 'all'; open = null; if (!G.views.some(function (v) { return v[0] === view; })) view = G.views[0][0]; mem = memo(key);
    S.forEach(function (s, i) { if (s.at === ask) step = i; }); ask = 0; }

  function html(k) { if (k !== key) play(k); return '<div class="tpr trv">' + sequence() + '<section class="page-section" id="trvNotes">' + notes() + '</section>' + weekend() + '</div>'; }
  function video() { var b = document.getElementById('trvSeq'); return b && b.querySelector('video'); }
  function mount(host) {
    window.BioVideo.mount(host); var v = video();
    v.addEventListener('timeupdate', function () { var t = G.from + v.currentTime, i = S.filter(function (s) { return s.at <= t + .01; }).length - 1; if (i !== step) { step = i; draw(); } });
    v.addEventListener('ended', function () { if (loop) v.play(); });
    v.currentTime = S[step].at - G.from; draw();
  }
  function go(i) { var v = video(); v.pause(); step = i; v.currentTime = S[i].at - G.from; draw(); }
  function again(sel) { document.getElementById('trvNotes').innerHTML = notes(); var b = sel && document.querySelector(sel); if (b) b.focus({ preventScroll: true }); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-trvstep],[data-trvskip],[data-trvloop],[data-trvview],[data-trvbefore],[data-trvfilter],[data-trvsave],[data-trvnote],[data-trvdone],[data-trvgo]'); if (!t) return; var d = t.dataset, id;
    if (d.trvstep) go(+d.trvstep);
    else if (d.trvgo) { go(+d.trvgo); document.getElementById('trvSeq').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (d.trvskip) video().currentTime += +d.trvskip;
    else if ('trvloop' in d) { loop = !loop; t.setAttribute('aria-pressed', loop); }
    else if (d.trvview) { view = d.trvview; draw(); document.querySelector('[data-trvview="' + view + '"]').focus({ preventScroll: true }); }
    else if ('trvbefore' in d) { before = !before; draw(); document.querySelector('[data-trvbefore]').focus({ preventScroll: true }); }
    else if (d.trvfilter) { filter = d.trvfilter; open = null; again('[data-trvfilter="' + filter + '"]'); }
    else if (d.trvsave) { id = d.trvsave; of(id).save = !of(id).save; keep(); again('[data-trvsave="' + id + '"]'); }
    else if (d.trvdone) { id = d.trvdone; of(id).done = !of(id).done; keep(); again('[data-trvdone="' + id + '"]'); }
    else if (d.trvnote) { id = d.trvnote; open = open === id ? null : id; again(open ? '[data-trvform] textarea' : '[data-trvnote="' + id + '"]'); }
  });
  document.addEventListener('submit', function (e) { var f = e.target.closest('[data-trvform]'); if (!f) return; e.preventDefault(); var id = f.dataset.trvform; of(id).note = f.querySelector('textarea').value.trim(); open = null; keep(); again('[data-trvnote="' + id + '"]'); });
  return { html: html, mount: mount, library: library, info: function (k) { var g = GAMES[k], s = g.steps(); return { title: g.title, len: g.len, img: s[s.length - 1].img }; }, memo: memo, save: save };
})();
