/* Tactical · one practice session read tactically, taken from the old Pitch session page (its drill analyses,
   scanning and staff focus) plus the Como copy's extras (match analysis, zone maps, the tactical review room).
   One selector for the page (?drill=overview|D1…D4|scanning); a drill has a second row of analyses (&a=).
   The drawings live in tactical-data.js, unchanged; this file lays them out in this app's cards, tables and tabs. */
(function () {
  var F = MeridianFormat, B = window.BIO, S = B.session, U = window.BioUI, $ = function (id) { return document.getElementById(id); };

  /* ---- the four drills, in the old page's keys (its drawings read state.tacDrill etc.) ---- */
  var KEY = { D1: 'warmup', D2: '10v10', D3: '11v11', D4: 'crossing' };
  var INFO = {
    warmup:   { size: 'half-pitch', part: '19 GPS players + 2 goalkeepers' },
    '10v10':  { size: '60 × 45 m',  part: '19 + U01 + 2 GK', live: 79 },
    '11v11':  { size: '75 × 55 m',  part: '19 + U01 + 2 GK', live: 66 },
    crossing: { size: 'half-pitch', part: '18 + 2 GK' }
  };
  var ANA = {
    warmup:   [['waves', '3v2 waves', dashWaves]],
    '10v10':  [['pressing', 'Pressing', dashPressing], ['shape', 'Team shape', dashTeamShape], ['match', 'Match analysis', dashMatch], ['zones', 'Zone maps', dashZones], ['review', 'Tactical review', review]],
    '11v11':  [['buildup', 'Build-up', dashBuildup], ['shape', 'Shape & off-ball runs', dashShapeRuns], ['match', 'Match analysis', dashMatch], ['zones', 'Zone maps', dashZones], ['review', 'Tactical review', review]],
    crossing: [['deliveries', 'Deliveries & finishing', dashDeliveries], ['review', 'Tactical review', review]]
  };

  /* ---- where we are: the overview, a drill (and its analysis) or scanning ---- */
  var Q = new URLSearchParams(location.search), cur = Q.get('drill');
  if (cur !== 'scanning' && cur !== 'clips' && !KEY[cur]) cur = 'overview';
  var ana = Q.get('a') || null;

  /* ---- header, as on Sessions ---- */
  $('sessionPick').dataset.value = S.id;
  $('sessionPick').querySelector('.dd-menu').innerHTML = B.sessions.map(function (x) {
    return '<button class="dd-opt" type="button" data-value="' + x.id + '"' + (x.ready ? '' : ' disabled') + '>' + x.title + '</button>';
  }).join('');
  window.MeridianDropdown.init($('sessionPick'));
  $('pageTitle').textContent = S.title; document.title = document.title.replace(/^[^·]+/, S.title + ' ');
  $('pageSub').textContent = F.join(B.players.length + ' players', S.venue);
  $('sessionLine').innerHTML = U.sessionCard(B.drills);

  /* ================= small parts, in this app's components ================= */
  var ICON = { 'arrow-left': 'arrow-left', play: 'play', 'rotate-ccw': 'arrow-counter-clockwise', 'rotate-cw': 'arrow-clockwise', 'chevron-down': 'caret-down', repeat: 'repeat', maximize: 'corners-out',
    'maximize-2': 'arrows-out', info: 'info', bookmark: 'bookmark-simple', plus: 'plus', 'message-square': 'chat-centered-text', 'arrow-right': 'arrow-right', target: 'target', activity: 'pulse',
    users: 'users', 'clipboard-list': 'clipboard-text', clapperboard: 'film-slate' };
  /* the old page's Lucide icons, drawn as this app's Phosphor icons */
  function phos(html) {
    return html.replace(/<i data-lucide="([a-z0-9-]+)"[^>]*><\/i>/g, function (m, n) { return '<i class="ph ph-' + (ICON[n] || n) + '"></i>'; })
      .replace(/class="ph"/g, 'class="tr-ph"')                       // a passage's header row: "ph" is Phosphor's icon class here
      .replace(/class="pcard"/g, 'class="card"');                    // the old card is this app's card
  }
  function src(k) { return '<span class="pill outline tac-src">' + { gps: 'GPS', video: 'Video', both: 'GPS + video', testing: 'In testing' }[k] + '</span>'; }
  function card(title, body, o) {
    o = o || {};
    return '<div class="card tac-card' + (o.cls ? ' ' + o.cls : '') + '">' + (title ? '<div class="tac-ch"><h3 class="sub-title">' + title + '</h3>' + (o.right || '') + '</div>' : '') +
      (o.sub ? '<p class="tac-cs">' + o.sub + '</p>' : '') + body + '</div>';
  }
  function note(t) { return '<p class="chart-note">' + t + '</p>'; }
  /* a table: head = [[label, 'num'?]…], rows = [[cell…]…]; o.sum = the index of a total row, o.on(row) = the row to pick out */
  function table(head, rows, o) {
    o = o || {};
    return '<div class="tac-tw"><table class="dtable tac-t"><thead><tr>' + head.map(function (h) { return '<th' + (h[1] ? ' class="num"' : '') + '>' + h[0] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r, i) { return '<tr' + (i === o.sum ? ' class="tac-sum"' : o.on && o.on(r) ? ' class="tac-on"' : '') + '>' + r.map(function (c, j) { return '<td' + (head[j] && head[j][1] ? ' class="num"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function kpis(list) {
    return '<div class="card tac-kpis">' + list.map(function (k) { return '<div class="kpi"><div class="kpi-num">' + uw(k[0]) + '</div><div class="kpi-label">' + k[1] + '</div>' + (k[2] ? '<div class="kpi-sub">' + k[2] + '</div>' : '') + '</div>'; }).join('') + '</div>';
  }
  function grid(cls, parts) { return '<div class="tac-grid ' + cls + '">' + parts.join('') + '</div>'; }
  /* a clip: the still, a play button, its time and what happens */
  function clip(img, time, title, who, tag, tagCls) {
    return '<button class="tac-clip" type="button" data-play="' + img + '" data-cap="' + ((time ? time + ' · ' : '') + title).replace(/<[^>]+>/g, '') + '"><span class="thumb"><img src="frames/' + img + '" alt="" loading="lazy">' +
      '<span class="play"><i class="ph-fill ph-play"></i></span>' + (time ? '<span class="dur">' + time + '</span>' : '') + '</span>' +
      '<span class="tac-clipm"><span class="row-title">' + (time ? time + ' · ' : '') + title + '</span>' + (who ? '<span class="row-sub">' + who + '</span>' : '') +
      (tag ? '<span class="badge ' + (tagCls || 'plan') + '">' + tag + '</span>' : '') + '</span></button>';
  }
  function hbars(rows, max, o) {
    o = o || {};
    return '<div class="tac-hb">' + rows.map(function (r) {
      return '<div class="tac-hbr' + (o.on && o.on(r) ? ' on' : '') + '"><span class="tac-hbn">' + (o.name ? o.name(r) : r[0]) + '</span><span class="tac-hbt">' +
        '<span class="tac-hbf" style="width:' + (r[1] / max * 100).toFixed(1) + '%"></span>' + (o.mark != null ? '<i class="tac-hbm" style="left:' + (o.mark / max * 100).toFixed(1) + '%"></i>' : '') +
        '</span><span class="tac-hbv">' + (o.fmt ? o.fmt(r[1]) : r[1]) + '</span></div>';
    }).join('') + '</div>';
  }
  function chips(attr, opts, on) { return '<div class="fchips">' + opts.map(function (x) { return '<button class="fchip' + (x[0] === on ? ' active' : '') + '" type="button" data-' + attr + '="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function teamChips(attr, on) { return chips(attr, [['A', '<span class="tac-dot a"></span>Team A'], ['B', '<span class="tac-dot b"></span>Team B']], on); }
  function legend() { return '<div class="tac-legend"><span><i class="a"></i>Team A</span><span><i class="b"></i>Team B</span></div>'; }
  function pl(n) { var code = 'P' + n, p = B.players.filter(function (x) { return x.code === code; })[0]; return p ? '<a class="tac-pl" href="' + U.playerUrl(p.id) + '&g=tactical">' + code + '</a>' : code; }

  /* ================= what the coach wanted, and did it work? =================
     The goal is the drill's own (data.js, as on Sessions); how = the coaching detail from the review room. The verdict follows one rule for
     every drill: it worked when it came off in more than half of the attempts, for both teams where there are two. A coach's own target replaces it */
  var M = window.TAC_MAPS, D = window.TacDraw;
  function regains(t) { return M.turnovers[t].filter(function (e) { return e[2] === 'won'; }); }
  function high(t) { var w = regains(t); return w.filter(function (e) { return e[3] > 30; }).length + ' of ' + w.length; }                      // won back past halfway (60 m pitch)
  var GOAL = {
    warmup:   { rates: [34 / 51], say: 'The carrier drew a defender in 34 of 51 waves (67%). Those waves ended in a goal 35% of the time, the others 12%.' },
    '10v10':  { rates: [17 / 24, 12 / 26], say: 'Team A pressed within 5 seconds after 17 of 24 turnovers (71%), Team B after only 12 of 26 (46%). Quick regains in the opponent’s half: Team A ' + high('A') + ', Team B ' + high('B') + '.' },
    '11v11':  { rates: [9 / 15, 10 / 14], say: 'Team A got past halfway in 9 of 15 build-ups from the goalkeeper (60%), Team B in 10 of 14 (71%). 10 fast runs went in behind.' },
    crossing: { rates: [24 / 38], say: '24 of 38 deliveries reached an attacker first (63%), for 30 shots and 3 goals.' }
  };
  function verdict(k) { var r = GOAL[k].rates, n = r.filter(function (x) { return x > 0.5; }).length; return n === r.length ? ['plan', 'Worked'] : n ? ['partial', 'Partly'] : ['review', 'Not yet']; }
  function badge(k) { var v = verdict(k); return '<span class="badge ' + v[0] + '">' + v[1] + '</span>'; }
  function goal(k, d) {
    return '<div class="card tac-goal"><figure>' + D.drill(k) + '<figcaption>' + d.format + '</figcaption></figure><div><span class="eyebrow">What the coach wanted</span><p class="tac-gt">' + d.goal + '</p>' + (k !== 'warmup' ? '<p class="tac-body">' + TACTICAL[k].objective + '</p>' : '') + '</div>' +
      '<div><span class="eyebrow">Did it work?</span><p class="tac-gv">' + badge(k) + '</p><p class="tac-body">' + GOAL[k].say + '</p><p class="chart-note">Worked = more than half of the attempts' + (GOAL[k].rates.length > 1 ? ', for both teams' : '') + '.</p></div></div>';
  }

  /* ================= the drill analyses ================= */
  function ciBar(label, pct, lo, hi, frac) {
    return '<div class="tac-ci"><span class="tac-cil">' + label + '</span><span class="tac-cit"><span class="tac-cif" style="width:' + pct + '%"></span><span class="tac-ciw" style="left:' + lo + '%;width:' + (hi - lo) + '%"></span><span class="tac-cid" style="left:' + pct + '%"></span></span>' +
      '<span class="tac-civ"><b>' + pct + '%</b><span>' + frac + ' · ' + lo + '–' + hi + '%</span></span></div>';
  }
  function dashWaves() {
    var chart = '<p class="tac-say"><i class="ph ph-chart-bar"></i>Drawing a defender was linked with more goals.</p><p class="tac-say warn"><i class="ph ph-warning"></i>Small sample, so this could still be chance.</p>' +
      ciBar('Drew defender, then passed', 35, 21, 52, '12/34') + ciBar('Released early or carried', 12, 3, 34, '2/17') +
      '<div class="tac-ciax"><span></span><span class="tac-ciaxs"><i>0%</i><i>50%</i><i>100%</i></span><span></span></div>' +
      '<div class="tac-legend"><span><i class="bar"></i>Goal rate</span><span><i class="ci"></i>Likely range</span></div>' +
      table([['Wave type'], ['Waves', 1], ['Goals', 1], ['Shots', 1], ['Lost', 1]], [['Drew defender', 34, 12, 21, 9], ['Released early / carried', 17, 2, 7, 9]]) +
      note('51 waves in one warm-up. A typical wave lasted 7.9 s, with 6.7 s to the shot.');
    var clips = '<div class="tac-clips">' + clip('carrier_draws.jpg', '18:21', 'Pass after drawing defender') + clip('early_release.jpg', '16:59', 'Early release') + '</div>';
    return grid('g-hero', [card('3v2 wave outcomes', chart, { right: src('video') }), card('Related clips', clips, { right: '<span class="soft">2</span>' })]);
  }

  /* the press, player by player: who joined it, how quickly each one reacted, and who won the ball */
  function pressPlayers() {
    var P = window.BIO_TACTICAL.press, t = state.pressTeam || 'all', all = Object.keys(P).map(function (c) { return Object.assign({ code: c }, P[c]); }).sort(function (a, b) { return a.react - b.react; });
    var L = all.filter(function (p) { return t === 'all' || p.team === t; }), top = 2, slow = L[L.length - 1], most = L.slice().sort(function (a, b) { return b.in5 - a.in5; })[0];
    var team = function (x) { return median(all.filter(function (p) { return p.team === x; }).map(function (p) { return p.react; })).toFixed(2); };
    var who = function (p) { return p.code[0] === 'P' ? pl(p.code.slice(1)) : p.code; };
    var fact = function (l, p, v) { return '<div><span class="eyebrow">' + l + '</span><b>' + who(p) + '</b><span>' + v + ' · Team ' + p.team + '</span></div>'; };
    return card('Who pressed, and how quickly', '<div class="tac-ctl">' + chips('pressteam', [['all', 'Both teams'], ['A', '<span class="tac-dot a"></span>Team A'], ['B', '<span class="tac-dot b"></span>Team B']], t) + '</div>' +
      '<div class="tac-facts">' + fact('Quickest to react', L[0], L[0].react.toFixed(2) + ' s') + fact('Slowest to react', slow, slow.react.toFixed(2) + ' s') + fact('Most presses within 5 s', most, most.in5) + '</div>' +
      table([['Player'], ['Team'], ['Reaction, seconds'], ['Pressed within 5 s', 1], ['All presses', 1], ['Closing speed', 1], ['Ball won back', 1]], L.map(function (p) {
        return [who(p), '<span class="tac-dot ' + p.team.toLowerCase() + '"></span>' + p.team, '<span class="tac-rx"><span class="tac-hbt"><span class="tac-hbf" style="width:' + (p.react / top * 100).toFixed(1) + '%"></span></span><b>' + p.react.toFixed(2) + '</b></span>', p.in5, p.n, p.speed.toFixed(1) + ' m/s', p.won];
      })) + note('Reaction: from losing the ball to the first burst toward the player on it. Typical player: Team A ' + team('A') + ' s, Team B ' + team('B') + ' s. Several players can press after one turnover.'),
      { right: '<a class="tac-golink" href="index.html?show=tactical#breakdown">Both games, in Sessions <i class="ph ph-arrow-right"></i></a>', sub: '10v10 only, quickest first' });
  }
  function wonBack() {
    var t = state.wonTeam || 'A', L = M.turnovers[t], w = regains(t), q = w.map(function (e) { return e[5]; }).sort(function (a, b) { return a - b; });
    var f = function (l, v, x) { return '<div><span class="eyebrow">' + l + '</span><b>' + v + '</b><span>' + x + '</span></div>'; };
    return card('Where the ball was won back', '<div class="tac-ctl">' + teamChips('wonteam', t) + '</div><div class="tac-pitch">' + D.turnovers(L) + '<span class="tac-dir">Team ' + t + ' attacks &rarr;</span></div>' +
      '<div class="tac-legend"><span><i class="tk won"></i>Won back within 8 s</span><span><i class="tk pressed"></i>Pressed, not won</span><span><i class="ph ph-x tk"></i>Nobody pressed in 5 s</span></div>' +
      '<div class="tac-facts">' + f('Won back', w.length + ' of ' + L.length, 'turnovers, within 8 s') + f('In the opponent’s half', high(t), 'the shaded side') + f('Quickest', q[0].toFixed(1) + ' s', 'from losing it') + '</div>', { right: src('video') });
  }
  function dashPressing() {
    var tiles = kpis([['29 / 50', 'Pressed in 5 s', '58%'], ['18 / 50', 'Won back ≤ 8 s', '36%'], ['1.6 / 2.4 s', 'Time to first pressure', 'Team A / Team B']]);
    var team = card('After losing possession', table([['Team'], ['Turnovers', 1], ['Pressed', 1], ['Won after press', 1], ['All recoveries', 1]],
      [['A', 24, '17 (71%)', '8 (33%)', '11 (46%)'], ['B', 26, '12 (46%)', '4 (15%)', '7 (27%)'], ['Both', 50, '29 (58%)', '12 (24%)', '18 (36%)']], { sum: 2 }) +
      note('One game, so the gap between the teams could be chance.'), { right: src('video') });
    var km = card('Key moments', '<div class="tac-clips">' + clip('counterpress.jpg', '00:12', 'Counterpress and recover', 'Team A · P11 · Ball back in 3.4 s', 'Positive example', 'plan') +
      clip('no_pressure.jpg', '00:15', 'No pressure in 5 s', 'Team B · Clip 5 · No pressure within 5 s of the turnover.', 'Teaching moment', 'partial') + '</div>', { right: '<span class="soft">2 of 13 clips</span>' });
    var cues = card('When to press', table([['Pass that should trigger it'], ['Team A', 1], ['Team B', 1]],
      [['Touchline pass', '3 / 4 (75%)', '1 / 11 (9%)'], ['Back pass ≥8 m', '6 / 24 (25%)', '4 / 25 (16%)'], ['Square back-line pass', '1 / 5 (20%)', '0 / 5 (0%)'], ['Total', '10 / 33 (30%)', '5 / 41 (12%)']], { sum: 3 }),
      { sub: 'How often the receiver was put under pressure within 2 s of the pass arriving.' });
    var ctx = card('Chances to press, taken', '<div class="tac-big"><div><b class="pri">29 of 50</b><span>turnovers pressed within 5 s</span><small>58%</small></div><div><b>15 of 74</b><span>trigger passes were pressed</span><small>20%</small></div></div>');
    var rows = card('Passing', '<div class="tac-big three"><div><b>336</b><span>passes</span></div><div><b>85%</b><span>complete</span></div><div><b>62%</b><span>under pressure</span></div></div>');
    return tiles + grid('g-hero', [team, km]) + grid('g-hero', [wonBack(), '<div class="tac-stack">' + cues + ctx + rows + '</div>']) + pressPlayers();
  }

  /* team shape: the same average positions, metrics and table on 10v10 and 11v11 */
  /* team shape: 10v10 as on the old page; 11v11 its own (keepers in, scaled to its pitch: tactical-data.js SHAPE11) */
  function shapeMetrics() {
    var m = shapeOf(state.shapeTeam, state.poss);
    return '<div class="tac-sm">' + ['Length', 'Width', 'Defence–midfield', 'Midfield–attack', 'Back-line depth'].map(function (l, i) { return '<div><span class="eyebrow">' + l + '</span><b>' + uw(m[i].toFixed(1) + ' m') + '</b></div>'; }).join('') + '</div>';
  }
  function shapeTable() {
    var rows = []; ['A', 'B'].forEach(function (t) { [['out', 'without ball'], ['in', 'with ball']].forEach(function (ph) { rows.push([t + ', ' + ph[1]].concat(shapeOf(t, ph[0]).map(function (v) { return v.toFixed(1); }))); }); });
    return table([[''], ['Length', 1], ['Width', 1], ['Defence–<br>midfield', 1], ['Midfield–<br>attack', 1], ['Back-line<br>depth', 1]], rows,
      { on: function (r) { return r[0] === state.shapeTeam + (state.poss === 'out' ? ', without ball' : ', with ball'); } });
  }
  function shapeToggles() {
    return '<div class="tac-ctl"><span class="tac-ctll">Team</span>' + teamChips('shapeteam', state.shapeTeam) + '<span class="tac-ctll">Possession</span>' + chips('poss', [['out', 'Without ball'], ['in', 'With ball']], state.poss) + '</div>';
  }
  function positions(right) { return card('Average positions', '<div class="tac-pitch">' + pitchMap(state.poss) + '</div>' + shapeMetrics(), { right: (right || '') + src('video') }); }
  function dashTeamShape() {
    return shapeToggles() + grid('g-hero', [positions(), card('Team shape averages, metres', shapeTable() + note('Both teams stay compact without the ball and spread out with it. Back-line depth: from the deepest defender to the highest.'))]);
  }
  function dashShapeRuns() {
    var back = card('Back-line height', '<div class="tac-line">' + backlineChart() + '</div>' + legend(), { sub: 'Metres from own goal, every 3 minutes.' });
    var runs = [['Run ahead', 26], ['In behind', 10], ['Overlap', 5], ['Support', 5], ['Pulling half-space', 4], ['Cross receiver', 2], ['Underlap', 2]];
    var off = card('Fast runs without the ball', hbars(runs, 26) + '<div class="tac-clips two">' + clip('run_behind.jpg', '03:54', 'Clip 8 · Run in behind') + clip('back_lines.jpg', '10:33', 'Clip 9 · Back lines at coach stop') + '</div>', { sub: 'Above 19.8 km/h', right: '<span class="soft">Count</span>' });
    return shapeToggles() + grid('g-hero', [positions('<span class="soft">Average, not a single moment</span>'), back]) +
      grid('g-2', [card('Shape summary (average positions)', shapeTable() + note('On the bigger 75 × 55 m pitch. Back-line depth: from the deepest defender to the highest.'), { sub: 'Team shape averages, metres' }), off]);
  }

  var GK = [['03:50', 'A', 'Coach restart', 0, 'P05 · RB', 5, 'Final third', 'Shot', '', 'buildup_final.jpg'], ['04:18', 'B', 'Goal kick', 5, 'U01 · LCB', 11, 'Middle third', 'Ball out', '', 'buildup_lost.jpg'],
    ['05:33', 'B', 'Save', 4, 'P09 · LCM', 4, 'Own third', 'Lost (tackle)', '6', 'run_behind.jpg'], ['07:57', 'A', 'Coach restart', 0, 'P01 · RCB', 3, 'Middle third', 'Ball out', '', 'cutback.jpg'],
    ['09:39', 'A', 'Goal kick', 5, 'P01 · RCB', 1, 'Own third', 'Lost', '', 'p04_reception.jpg'], ['11:40', 'B', 'Coach restart', 0, 'P06 · LB', 2, 'Own third', 'Lost', '', 'p06_reception.jpg']];
  /* tempo: how much of the drill was football. The same numbers as the Sessions 11v11 story; here as the context for the build-up */
  function tempo() {
    var whole = B.mean(B.players.map(function (p) { var m = B.movement(p, 'D3'); return m && B.has(m.distance) ? m.distance / m.min : null; }).filter(B.has));
    return card('Tempo <span class="soft">27 min</span>', '<div class="tac-bip"><span class="live" style="width:66%">Live 17.9 min · 66%</span><span class="stop" style="width:20%">Coach stops</span><span class="dead" style="width:14%"></span></div>' +
      '<div class="tac-bipx"><span>0:00</span><span>9:00</span><span>18:00</span><span>27:00</span></div>' +
      '<div class="tac-tempo">' + [['112 m/min', 'Live (17.9 min)', 'live'], ['42 m/min', 'Stopped (9.1 min)', 'stop'], [F.num(whole, { dp: 1 }) + ' m/min', 'Whole drill (27 min)', 'whole']].map(function (r) { return '<div class="' + r[2] + '"><b>' + uw(r[0]) + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>' +
      note('6 coach stops · longest 66 s.'), { right: src('video') });
  }
  function dashBuildup() {
    var prog = card('Progression', table([['Team'], ['Build-ups past halfway'], ['Line-breaking passes']], [['<b>A</b>', '9 / 15', '24'], ['<b>B</b>', '10 / 14', '16']]) + note('From goal kicks only: A 0 of 2, B 3 of 4.'), { right: src('video') });
    var gkTeam = state.gkTeam || 'all', rows = GK.filter(function (r) { return gkTeam === 'all' || r[1] === gkTeam; });
    var on = rows.indexOf(GK[state.gkOn || 0]) > -1 ? GK[state.gkOn || 0] : rows[0], at = GK.indexOf(on);
    var ledger = card('Goalkeeper build-ups', '<div class="tac-ctl">' + chips('gkteam', [['all', 'Both teams'], ['A', '<span class="tac-dot a"></span>Team A'], ['B', '<span class="tac-dot b"></span>Team B']], gkTeam) + '</div>' +
      '<div class="tac-bu"><div class="tac-pitch">' + D.buildup(M.buildups[at], on[7], on[1].toLowerCase()) + '<span class="tac-dir">Team ' + on[1] + ' attacks &rarr;</span></div>' +
      '<dl>' + [['Started', on[0] + ' · ' + on[2]], ['First pass', on[4]], ['Opponents in first third', on[3]], ['Passes', on[5]], ['Reached', on[6]], ['Ended', on[7]]].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') +
      '<div><button class="btn sm" type="button" data-play="' + on[9] + '" data-cap="' + on[0] + ' · ' + on[7] + '"><i class="ph-fill ph-play"></i>Watch it</button></div></dl></div>' +
      table([[''], ['Time'], ['Team'], ['Start'], ['Opponents in first third', 1], ['First pass'], ['Passes', 1], ['Reached'], ['Outcome']], rows.map(function (r) {
        return ['<button class="tac-gkthumb" type="button" data-play="' + r[9] + '" data-cap="' + r[0] + ' · ' + r[7] + '" aria-label="Play ' + r[0] + '"><img src="frames/' + r[9] + '" alt="" loading="lazy"><i class="ph-fill ph-play"></i></button>', '<button class="tac-pickrow" type="button" data-gkon="' + GK.indexOf(r) + '">' + r[0] + '</button>',
          '<span class="tac-dot ' + r[1].toLowerCase() + '"></span>' + r[1], r[2], r[3], r[4], r[5], r[6], r[7]];
      }), { on: function (r) { return r[1].indexOf('data-gkon="' + at + '"') > -1; } }) + note(rows.length + ' of 15 starts shown. Choose one to see it drawn.'), { cls: 'tac-rows-pick' });
    return grid('g-hero', [tempo(), prog]) + ledger + lineBreaks();
  }
  /* line-breaking passes: every one drawn, and who played them (counts from the workbook) */
  function lineBreaks() {
    var t = state.lineTeam || 'A', L = M.lines[t], by = {}; L.forEach(function (p) { by[p[0]] = (by[p[0]] || 0) + 1; });
    var who = Object.keys(by).sort(function (a, b) { return by[b] - by[a] || a.localeCompare(b); }), on = by[state.linePl] ? state.linePl : null, top = by[who[0]];
    var bars = '<div class="tac-hb">' + who.map(function (c) { return '<button class="tac-hbr pick' + (c === on ? ' sel' : on ? ' dim' : '') + '" type="button" data-linepl="' + c + '" aria-pressed="' + (c === on) + '"><span class="tac-hbn">' + c + '</span><span class="tac-hbt"><span class="tac-hbf" style="width:' + (100 * by[c] / top).toFixed(1) + '%"></span></span><span class="tac-hbv">' + by[c] + '</span></button>'; }).join('') + '</div>';
    return grid('g-hero', [card('Line-breaking passes', '<div class="tac-ctl">' + teamChips('lineteam', t) + '</div><div class="tac-pitch">' + D.lines(L, on, t.toLowerCase()) + '<span class="tac-dir">Team ' + t + ' attacks &rarr;</span></div>', { right: src('video'), sub: 'Passes that go through the opponent’s midfield or back line and are received behind it' }),
      card('Who played them', bars + note('Choose a player to see only their passes.'), { right: '<span class="soft">' + L.length + ' passes</span>' })]);
  }

  var ZN = { C: 'Cut-back', F: 'Far post', S: 'In front of goal', N: 'Near post' };
  function share(L) { return L.filter(function (d) { return d[3]; }).length + ' of ' + L.length; }
  function dashDeliveries() {
    var L = M.deliveries, z = state.crossZone || 'all', on = state.crossPl || null;
    var tiles = kpis([['38', 'Total crosses and cut-backs'], ['24 · 63%', 'Reached an attacker first'], ['30', 'Shots', '13 on target'], ['3', 'Goals']]);
    var map = card('Where deliveries went', '<div class="tac-ctl">' + chips('crosszone', [['all', 'All']].concat(['C', 'F', 'S', 'N'].map(function (k) { return [k, ZN[k]]; })), z) + '</div>' +
      '<div class="tac-pitch">' + D.crossing(L, function (d) { return (z !== 'all' && d[2] !== z) || (on && d[0] !== on); }) + '</div>' +
      '<div class="tac-legend"><span><i class="tk yes"></i>Reached an attacker first</span><span><i class="ph ph-x tk"></i>Did not</span></div>' +
      '<div class="tac-facts four">' + ['C', 'F', 'S', 'N'].map(function (k) { return '<div><span class="eyebrow">' + ZN[k] + '</span><b>' + share(L.filter(function (d) { return d[2] === k; })) + '</b><span>reached an attacker</span></div>'; }).join('') + '</div>', { right: src('video') });
    var by = {}; L.forEach(function (d) { (by[d[0]] = by[d[0]] || []).push(d); });
    var rate = function (c) { return by[c].filter(function (d) { return d[3]; }).length / by[c].length; };
    var who = Object.keys(by).sort(function (a, b) { return rate(b) - rate(a) || by[b].length - by[a].length || a.localeCompare(b); });
    var crosser = card('By crosser', table([['Player'], ['Side'], ['Deliveries', 1], ['Reached', 1], ['Share', 1]], who.map(function (c) {
      return ['<button class="tac-pickrow" type="button" data-crosspl="' + c + '">' + c + '</button>', by[c][0][1] === 'R' ? 'Right' : 'Left', by[c].length, by[c].filter(function (d) { return d[3]; }).length, Math.round(100 * rate(c)) + '%'];
    }), { on: function (r) { return on && r[0].indexOf('data-crosspl="' + on + '"') > -1; } }) + note('Choose a player to see only their deliveries on the map.'), { right: src('video'), cls: 'tac-rows-pick' });
    var seq = ''; for (var i = 1; i <= by.P13.length; i++) seq += clip('p13_delivery_0' + i + '.jpg', '', 'Delivery ' + i);
    var p13 = card(pl('13') + ' · Delivery sequence', '<div class="tac-seq">' + seq + '</div>', { sub: share(by.P13) + ' reached an attacker first' });
    return tiles + grid('g-hero', [map, crosser]) + p13;
  }

  function dashMatch(k) {
    var t = state.netTeam || 'A', net = passNetwork(t, k), xg = xgRace(k), pp = ppdaBars(k);
    var left = card('Passing network', '<div class="tac-ctl">' + teamChips('netteam', t) + '</div><div class="tac-pitch">' + net.svg + '<span class="tac-dir">' + (t === 'A' ? 'Team A attacks &rarr;' : '&larr; Team B attacks') + '</span></div>' +
      note(net.passes + ' completed passes across ' + net.links + ' pairs who found each other 3 times or more. Most involved: ' + (isNaN(+net.hub) ? 'the goalkeeper' : 'P' + net.hub) + '.'),
      { right: src('video'), sub: 'Bigger circle = more involved · thicker line = more passes between the two · positions with the ball' });
    var right = card('Quality of chances', '<div class="tac-ms"><div><b class="a">' + xg.a.toFixed(2) + '</b><span>Team A expected goals · ' + xg.sa + ' shots · ' + xg.ga + ' goals</span></div><div><b class="b">' + xg.b.toFixed(2) + '</b><span>Team B expected goals · ' + xg.sb + ' shots · ' + xg.gb + ' goal' + (xg.gb === 1 ? '' : 's') + '</span></div></div>' +
      '<div class="tac-line">' + xg.svg + '</div>' + legend() + note('Expected goals (xG): how likely each shot was to go in, added up.'),
      { right: src('video'), sub: 'Builds up through the drill · circles = goals' });
    var bottom = card('How hard they pressed, over time', '<div class="tac-ms"><div><b class="a">' + pp.a + '</b><span>passes allowed by Team A</span></div><div><b class="b">' + pp.b + '</b><span>passes allowed by Team B</span></div></div>' +
      '<div class="tac-line">' + pp.svg + '</div>' + legend() + note('Also known as PPDA. Counted while the opponent is building up.'),
      { right: '<span class="soft">Fewer = harder press</span>', sub: 'Passes the opponent got to make before a tackle, interception or foul' });
    return grid('g-hero', [left, right]) + bottom;
  }

  /* zone maps: presses and lost balls are counted per team; shots, recoveries and touches keep the old page's shading */
  function dashZones(k) {
    var mets = ZONEMETRICS(), m = mets.filter(function (x) { return x.k === state.zoneMetric; })[0] || mets[0], id = k === '11v11' ? 'D3' : 'D2', size = id === 'D3' ? [75, 55] : [60, 45], t = state.zoneTeam || 'A';
    var body, say, scale;
    if (m.set) {
      var g = M[m.set][id][t], z = D.zones(g, zoneHue(m.hue), size[0], size[1]), all = 0, opp = 0; g.forEach(function (r) { r.forEach(function (v, i) { all += v; if (i > 2) opp += v; }); });
      body = '<div class="tac-pitch">' + z.svg + '<span class="tac-dir">Team ' + t + ' attacks &rarr;</span></div>'; scale = [z.top, all + ' in all, Team ' + t];
      say = m.set === 'presses' ? 'Team ' + t + ' made ' + opp + ' of its ' + all + ' presses (' + Math.round(100 * opp / all) + '%) in the opponent’s half.' : 'Team ' + t + ' lost the ball ' + all + ' times, ' + (all - opp) + ' of them in its own half, where a loss is most dangerous.';
    } else { body = '<div class="tac-pitch">' + zoneGrid(m, k) + '<span class="tac-dir">Attacking direction &rarr;</span></div>'; scale = [m.max + m.unit, m.n]; say = m.note; }
    var map = card('Where it happens', '<div class="tac-ctl">' + chips('zonemetric', mets.map(function (x) { return [x.k, x.name]; }), m.k) + '</div>' + (m.set ? '<div class="tac-ctl">' + teamChips('zoneteam', t) + '</div>' : '') + body +
      '<div class="tac-zl"><span class="tac-zs"><span>0</span><i style="background:linear-gradient(90deg,rgba(' + zoneHue(m.hue) + ',.06),rgb(' + zoneHue(m.hue) + '))"></i><span>' + scale[0] + '</span></span><span class="soft">' + m.name + ' per zone' + (scale[1] ? ' · ' + scale[1] : '') + '</span></div>', { right: src(m.src) });
    return grid('g-hero', [map, card('What it says', '<p class="tac-body">' + say + '</p>' + note('Compare drills only when their zones are the same size.'))]);
  }

  /* the tactical review room: the old page's own layout (tactical-data.js), in this app's icons */
  function review(k) { state.tacDrill = k; return '<div class="tac-review">' + phos(tacticalReview()) + '</div>'; }

  /* ================= scanning (both games) ================= */
  /* from the old page's squad: scans per second and position, per player */
  /* scans per player from tactical-players.js; the position group from this app's own positions, so a player is the same position on every page */
  function group(pos) { return /centre-back/i.test(pos) ? 'CB' : /-back/i.test(pos) ? 'FB' : /midfielder/i.test(pos) ? 'CM' : /winger/i.test(pos) ? 'W' : 'FW'; }
  var SCANS = {}; B.players.forEach(function (p) { var x = window.BIO_TACTICAL.players[p.code]; if (x) SCANS[p.code.slice(1)] = [x.scans, group(p.pos)]; });
  var POS = [['CB', 'Centre-backs'], ['FB', 'Full-backs'], ['CM', 'Midfielders'], ['W', 'Wingers'], ['FW', 'Forwards']];
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function scanning() {
    var pos = state.scanPos || 'all';
    var rows = Object.keys(SCANS).filter(function (n) { return pos === 'all' || SCANS[n][1] === pos; }).map(function (n) { return [n, SCANS[n][0]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var bars = card('Scans per second', hbars(rows, 0.6, { mark: 0.32, on: function (r) { return r[0] === '04'; }, name: function (r) { return pl(r[0]); }, fmt: function (v) { return v.toFixed(2); } }),
      { sub: 'Squad median, readable players: 0.32 (dashed).' });
    var byPos = card('By position', table([['Position'], ['Scans per second', 1], ['Players', 1]], POS.map(function (g) {
        var v = Object.keys(SCANS).filter(function (n) { return SCANS[n][1] === g[0]; }).map(function (n) { return SCANS[n][0]; });
        return [g[1], v.length ? median(v).toFixed(2) : '—', v.length];
      }).sort(function (a, b) { return b[1] - a[1]; }), { on: function (r) { return POS.some(function (g) { return g[0] === pos && g[1] === r[0]; }); } }) + note('Median of the players in each position.') +
      '<div class="tac-clips">' + clip('p04_reception.jpg', '08:06', 'P04 · 0 scans before this reception', '10v10 · 08:06 · Clip 12') + '</div>');
    return '<div class="sec-head"><h2 class="sec-title">Scanning before receiving</h2>' + src('testing') + '<span class="soft">Both games. The camera could read 62% of receptions in the 10v10 and 43% in the 11v11, so this is a partial view.</span></div>' +
      '<div class="tac-ctl"><span class="tac-ctll">Position</span>' + chips('scanpos', [['all', 'All positions']].concat(POS), pos) + '</div>' +
      grid('g-2', [bars, byPos]) +
      grid('g-2', [card('How this is counted', '<p class="tac-body">Head turns away from the ball in the 10 seconds before receiving it, or since the player’s last touch. Only players the camera could read at least 6 times.</p>'),
        card('How it compares', '<p class="tac-body">A 2020 study (Jordet et al.) found 0.44 per second, measured over a different window. Not a target.</p>')]);
  }

  /* ================= clips: the session's tactical moments in one list (the old Review library, without the
     two that are about movement and data capture: P08's hurdle hops and P13's hardest stop) ================= */
  var CLIPS = [
    { n: 1, drill: 'D1', time: '18:21', moment: 'Draw defender, pass, goal', img: 'carrier_draws.jpg', a: 'waves' },
    { n: 2, drill: 'D1', time: '16:59', moment: 'Early release, defenders win', img: 'early_release.jpg', a: 'waves' },
    { n: 4, drill: 'D2', time: '00:12', moment: 'Counterpress, recover in 3.4s', img: 'counterpress.jpg', a: 'pressing' },
    { n: 5, drill: 'D2', time: '00:15', moment: 'No pressure within 5s', img: 'no_pressure.jpg', a: 'pressing' },
    { n: 12, drill: 'D2', time: '08:06', moment: 'P04 reception after 0 scans', img: 'p04_reception.jpg', go: 'drill=scanning', review: true },
    { n: 7, drill: 'D3', time: '03:50', moment: 'Build-up reaches final third', img: 'buildup_final.jpg', a: 'buildup' },
    { n: 8, drill: 'D3', time: '03:54', moment: 'Run in behind', img: 'run_behind.jpg', a: 'shape' },
    { n: 6, drill: 'D3', time: '05:33', moment: 'Build-up lost in own third', img: 'buildup_lost.jpg', a: 'buildup', review: true },
    { n: 9, drill: 'D3', time: '10:33', moment: 'Back lines at coach stop', img: 'back_lines.jpg', a: 'shape' },
    { n: 10, drill: 'D4', time: '00:20', moment: 'Cut-back, attacker first', img: 'cutback.jpg', a: 'deliveries' },
    { n: 11, drill: 'D4', time: '10:29', moment: 'Near post, defender first', img: 'nearpost.jpg', a: 'deliveries' }
  ];
  function clips() {
    var f = state.clipDrill || 'all', L = CLIPS.filter(function (c) { return f === 'all' || c.drill === f; }), on = CLIPS.filter(function (c) { return c.n === state.clipOn; })[0] || L[0];
    var list = card('', chips('clipdrill', [['all', 'All drills']].concat(B.drills.map(function (d) { return [d.id, d.name]; })), f) +
      table([['Drill'], ['Time'], ['Moment'], ['']], L.map(function (c) {
        return ['<span class="tac-cr" data-clipon="' + c.n + '">' + B.DRILL[c.drill].name + '</span>', '<span class="soft">' + c.time + '</span>', c.moment, c.review ? '<span class="badge review">Worth a review</span>' : ''];
      }), { on: function (r) { return on && r[0].indexOf('data-clipon="' + on.n + '"') > -1; } }), { cls: 'tac-lib' });
    var pick = on ? card(on.moment, '<button class="tac-big-clip" type="button" data-play="' + on.img + '" data-cap="' + on.time + ' · ' + on.moment + '"><span class="thumb"><img src="frames/' + on.img + '" alt=""><span class="play"><i class="ph-fill ph-play"></i></span></span></button>' +
      '<p class="tac-body">Video · ' + B.DRILL[on.drill].name + ' ' + on.time + ' · Clip ' + on.n + '</p>' +
      '<a class="tac-go" href="tactical.html?' + (on.go || 'drill=' + on.drill + '&a=' + on.a) + '">See it in its analysis <i class="ph ph-arrow-right"></i></a>') : '';
    return '<div class="sec-head"><h2 class="sec-title">Clips</h2><span class="soft">' + CLIPS.length + ' tactical moments from the session, drill by drill</span></div>' + grid('g-hero', [list, pick]);
  }

  /* ================= the overview ================= */
  var FOCUS = [
    { ic: 'chart-bar', t: 'Coach stops', d: '5.5 min of coach stops', go: 'drill=D3&a=buildup', cta: 'Open 11v11 tempo' },
    { ic: 'users', t: 'Pressing', d: 'Team B pressed after 46% of turnovers', go: 'drill=D2&a=pressing', cta: 'Open pressing' },
    { ic: 'record', t: 'Build-up', d: '6 of 15 lost before midfield', go: 'drill=D3&a=buildup', cta: 'Open build-up' },
    { ic: 'eye', t: 'Scanning', d: 'Check P04 and P11', go: 'drill=scanning', cta: 'Open scanning' }
  ];
  function overview() {
    var obs = '<section class="page-section"><div class="sec-head"><h2 class="sec-title">Coaching observations</h2><span class="soft">What the staff should look at first</span><a class="snap-right tac-golink" href="tactical.html?drill=clips">Open the ' + CLIPS.length + '-clip library <i class="ph ph-arrow-right"></i></a></div>' +
      grid('g-4', FOCUS.map(function (f) { return '<a class="card tac-focus" href="tactical.html?' + f.go + '"><span class="tac-fic"><i class="ph ph-' + f.ic + '"></i></span><span class="row-title">' + f.t + '</span><span class="tac-fd">' + f.d + '</span><span class="tac-go">' + f.cta + ' <i class="ph ph-arrow-right"></i></span></a>'; })) + '</section>';
    var promo = '<section class="page-section"><div class="sec-head"><h2 class="sec-title">Tactical review</h2><span class="soft">Video, the tactical view and the review passages, then what it means for the weekend</span></div>' +
      '<div class="card tac-promo"><span class="tac-pz"><i class="ph ph-film-slate"></i></span><div class="tac-pm"><span class="eyebrow">Tactical review · 10v10</span><span class="tac-pt">React together after losing possession</span>' +
      '<span class="row-sub">See the shape, the press and the gap behind — then what to change in tactics, load and selection.</span></div><div class="tac-pb">' +
      ['D2', 'D3', 'D4'].map(function (id, i) { return '<a class="btn' + (i ? '' : ' primary') + '" href="tactical.html?drill=' + id + '&a=review"><i class="ph ph-film-slate"></i>' + B.DRILL[id].name + '</a>'; }).join('') + '</div></div></section>';
    var drills = '<section class="page-section"><div class="sec-head"><h2 class="sec-title">Four drills</h2><span class="soft">Open a drill for its tactical analysis</span></div>' +
      grid('g-2', B.drills.map(function (d) {
        var k = KEY[d.id];
        return '<a class="card tac-drill" href="tactical.html?drill=' + d.id + '"><span class="snap-head"><span class="row-title">' + d.name + '</span><span class="pill outline">' + d.min + ' min</span></span><span class="row-sub">' + d.goal + '</span>' +
          '<span class="tac-dv">' + badge(k) + '<span>' + GOAL[k].say + '</span></span><span class="tac-dm"><span class="eyebrow">Available analysis</span><span>' + ANA[k].map(function (a) { return a[1]; }).join(' · ') + '</span></span><span class="tac-go">Open drill <i class="ph ph-arrow-right"></i></span></a>';
      })) + '</section>';
    return obs + promo + drills;
  }

  /* ================= drawing the page ================= */
  function render() {
    $('drillSeg').innerHTML = [['overview', 'Overview']].concat(B.drills.map(function (d) { return [d.id, d.name]; }), [['scanning', 'Scanning'], ['clips', 'Clips']]).map(function (c) {
      return '<button class="tab' + (cur === c[0] ? ' active' : '') + '" type="button" data-drill="' + c[0] + '">' + c[1] + '</button>';
    }).join('');
    var sub = '', main;
    if (cur === 'overview') main = overview();
    else if (cur === 'scanning') main = scanning();
    else if (cur === 'clips') main = clips();
    else {
      var k = KEY[cur], d = B.DRILL[cur], list = ANA[k], a = list.filter(function (x) { return x[0] === ana; })[0] || list[0]; ana = a[0];
      state.tacDrill = k;
      sub = '<div class="sec-head"><h2 class="sec-title">' + d.name + '</h2><span class="soft">' + d.min + ' min · ' + INFO[k].size + ' · ' + INFO[k].part + (INFO[k].live ? ' · ball live ' + INFO[k].live + '%' : '') + '</span></div>' + goal(k, d) +
        '<div class="tabs" role="tablist">' + list.map(function (x) { return '<button class="tab' + (x === a ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (x === a) + '" data-ana="' + x[0] + '">' + (x[0] === 'review' ? '<i class="ph ph-film-slate"></i>' : '') + x[1] + '</button>'; }).join('') + '</div>';
      main = a[2](k);
    }
    $('tacSub').innerHTML = sub;
    $('tacMain').innerHTML = main;
    $('tacMain').dataset.view = KEY[cur] ? ana : cur;
    var q = cur === 'overview' ? '' : 'drill=' + cur + (KEY[cur] && ana ? '&a=' + ana : '');
    history.replaceState(null, '', 'tactical.html' + (q ? '?' + q : '') + location.hash);
  }

  /* ---- clicks: the selector, the analyses, the old page's toggles and the review room's controls ---- */
  function rerender(keepY) { var y = window.scrollY; render(); if (keepY) window.scrollTo({ top: y, behavior: 'instant' }); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-drill],[data-ana],[data-shapeteam],[data-poss],[data-netteam],[data-zonemetric],[data-gkteam],[data-pressteam],[data-wonteam],[data-lineteam],[data-linepl],[data-crosszone],[data-zoneteam],.tac-rows-pick tbody tr,[data-scanpos],[data-clipdrill],[data-clipon],.tac-lib tbody tr,[data-taclens],[data-tacpassage],[data-tactrails],[data-tacguides],[data-taccompare],[data-play],[data-toast]');
    if (!t || e.target.closest('a')) return;
    var ds = t.dataset;
    if (ds.drill && t.closest('#drillSeg')) { cur = ds.drill; ana = null; render(); return; }
    if (ds.drill && t.closest('#sessionLine')) { cur = ds.drill; ana = null; render(); $('tacBar').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (ds.ana) { ana = ds.ana; rerender(true); return; }
    if (ds.shapeteam) { state.shapeTeam = ds.shapeteam; return rerender(true); }
    if (ds.poss) { state.poss = ds.poss; return rerender(true); }
    if (ds.netteam) { state.netTeam = ds.netteam; return rerender(true); }
    if (ds.zonemetric) { state.zoneMetric = ds.zonemetric; return rerender(true); }
    if (ds.gkteam) { state.gkTeam = ds.gkteam; return rerender(true); }
    if (ds.wonteam) { state.wonTeam = ds.wonteam; return rerender(true); }
    if (ds.zoneteam) { state.zoneTeam = ds.zoneteam; return rerender(true); }
    if (ds.lineteam) { state.lineTeam = ds.lineteam; state.linePl = null; return rerender(true); }
    if (ds.linepl) { state.linePl = state.linePl === ds.linepl ? null : ds.linepl; return rerender(true); }
    if (ds.crosszone) { state.crossZone = ds.crosszone; return rerender(true); }
    var pick = t.matches('.tac-rows-pick tr') ? t.querySelector('.tac-pickrow').dataset : null;
    if (pick && pick.gkon) { state.gkOn = +pick.gkon; return rerender(true); }
    if (pick && pick.crosspl) { state.crossPl = state.crossPl === pick.crosspl ? null : pick.crosspl; return rerender(true); }
    if (ds.pressteam) { state.pressTeam = ds.pressteam; return rerender(true); }
    if (ds.scanpos) { state.scanPos = ds.scanpos; return rerender(true); }
    if (ds.clipdrill) { state.clipDrill = ds.clipdrill; state.clipOn = null; return rerender(true); }
    var row = t.matches('tr') ? t.querySelector('[data-clipon]') : ds.clipon ? t : null; if (row) { state.clipOn = +row.dataset.clipon; return rerender(true); }
    if (ds.taclens) { state.tacLens = ds.taclens; return rerender(true); }
    if (ds.tacpassage != null) { state.tacPassage = +ds.tacpassage; return rerender(true); }
    if ('tactrails' in ds) { state.tacTrails = !state.tacTrails; return rerender(true); }
    if ('tacguides' in ds) { state.tacGuides = !state.tacGuides; return rerender(true); }
    if ('taccompare' in ds) { state.tacCompare = !state.tacCompare; return rerender(true); }
    if (ds.play) { openStill(ds.play, ds.cap); return; }
    if (ds.toast) MeridianToast.show(ds.toast.replace(/\s*·\s*illustrative/i, ''), { type: 'info' });
  });
  document.addEventListener('change', function (e) { if (e.target.matches('[data-tacfocus]')) { state.tacFocus = e.target.value; rerender(true); } });

  /* a clip's still, large, until the session video is cut into clips */
  function openStill(img, cap) {
    if (img === '' || img === undefined || !/\.jpg$/.test(img)) { MeridianToast.show('Clip playback comes with the session video', { type: 'info' }); return; }
    var o = document.createElement('div'); o.className = 'tac-still'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', cap || 'Clip');
    o.innerHTML = '<figure><img src="frames/' + img + '" alt=""><figcaption>' + (cap || '') + '</figcaption></figure><button class="icon-btn" type="button" aria-label="Close"><i class="ph ph-x"></i></button>';
    var close = function () { o.remove(); document.removeEventListener('keydown', esc); }, esc = function (e) { if (e.key === 'Escape') close(); };
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('.icon-btn')) close(); });
    document.addEventListener('keydown', esc); document.body.appendChild(o);
  }

  /* back-line height: the old page's hover read-out, one 3-minute bin at a time */
  document.addEventListener('mousemove', function (e) {
    var svg = e.target.closest && e.target.closest('.linechart'); if (!svg) return;
    var z = e.target.closest('.lc-zone'), g = svg.querySelector('.lc-guide'), ha = svg.querySelector('.lc-hdot.la'), hb = svg.querySelector('.lc-hdot.lb'), tp = svg.querySelector('.lc-tip');
    if (!z) { [g, ha, hb, tp].forEach(function (x) { x.style.display = 'none'; }); return; }
    var cx = +z.dataset.cx; g.setAttribute('x1', cx); g.setAttribute('x2', cx); g.style.display = '';
    ha.setAttribute('cx', cx); ha.setAttribute('cy', z.dataset.ya); hb.setAttribute('cx', cx); hb.setAttribute('cy', z.dataset.yb); ha.style.display = hb.style.display = '';
    var w = 86, x = Math.min(Math.max(cx - w / 2, 24), 320 - 6 - w), y = Math.min(+z.dataset.ya, +z.dataset.yb) - 44; if (y < 6) y = Math.max(+z.dataset.ya, +z.dataset.yb) + 10;
    tp.querySelector('.lc-tipbg').setAttribute('x', x); tp.querySelector('.lc-tipbg').setAttribute('y', y); tp.querySelector('.lc-tipbg').setAttribute('width', w); tp.querySelector('.lc-tipbg').setAttribute('height', 36);
    [['.lc-tipt', z.dataset.t + ' min', 12], ['.lc-tipa', 'A ' + z.dataset.a + ' m', 22], ['.lc-tipb', 'B ' + z.dataset.b + ' m', 31]].forEach(function (r) { var el = tp.querySelector(r[0]); el.textContent = r[1]; el.setAttribute('x', x + 8); el.setAttribute('y', y + r[2]); });
    tp.style.display = '';
  });
  document.addEventListener('mouseleave', function (e) { if (e.target.classList && e.target.classList.contains('linechart')) e.target.querySelectorAll('.lc-guide,.lc-hdot,.lc-tip').forEach(function (x) { x.style.display = 'none'; }); }, true);

  render();
})();
