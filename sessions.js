/* Sessions · one practice session, in two parts.
   Session overview: what the squad did, who needs a look, each drill against a match. Drawn once, always
   the whole session. A drill card only jumps to the breakdown with that drill chosen.
   Performance breakdown: one selector (?drill=D1…D4, pinned while its section is on screen) sets everything
   inside it; the squad table also switches between load, movement and biomechanics (?show=). */
(function () {
  var F = MeridianFormat, B = window.BIO, S = B.session, U = window.BioUI, Fd = window.BioFindings, A = window.BioAttention, val = U.val, has = B.has, $ = function (id) { return document.getElementById(id); };
  U.setNav();
  var Q = new URLSearchParams(location.search), cur = Q.get('drill'); if (!B.DRILL[cur]) cur = 'all';
  var T = window.BIO_TACTICAL, show = ['load', 'movement', 'biomech', 'tactical'].indexOf(Q.get('show')) > -1 ? Q.get('show') : 'load', place = U.placeBack(), was = (place && place.state) || {}, role = was.role || 'all', sort = was.sort || null;
  /* which session: the design system's standard Select, one line per session. Only the name, on the button and in the list. Only the ones with data can be chosen */
  $('sessionPick').dataset.value = S.id;
  $('sessionPick').querySelector('.dd-menu').innerHTML = B.sessions.map(function (x) {
    return '<button class="dd-opt" type="button" data-value="' + x.id + '"' + (x.ready ? '' : ' disabled') + '>' + x.title + '</button>';
  }).join('');
  window.MeridianDropdown.init($('sessionPick'));
  /* the title says which session this is (the menu already says Sessions); its length is in the line right below, so it is not repeated here */
  $('pageTitle').textContent = S.title; document.title = document.title.replace(/^[^·]+/, S.title + ' ');
  $('pageSub').textContent = F.join(B.players.length + ' players', S.venue);
  function n0(v) { return has(v) ? F.num(v) : F.MISSING; }
  function n1(v) { return has(v) ? F.num(v, { dp: 1 }) : F.MISSING; }
  function data() { return B.players.map(function (p) { var m = B.movement(p, cur); return m ? { p: p, m: m, d: cur } : null; }).filter(Boolean); }
  function avg(list, k) { return B.mean(list.map(function (r) { return r.m[k]; })); }
  function best(list, f, low) { var R = list.filter(function (x) { return has(f(x)); }); return R.length ? R.reduce(function (a, b) { return (low ? f(b) < f(a) : f(b) > f(a)) ? b : a; }) : null; }

  /* ---- overview: the drills, in order, each measure as a bar. All per minute, because the drills run from 15 to
     30 minutes and a total would only reward the longest. One scale per measure, the same on all four cards. ---- */
  var SNAP = [
    { label: 'metres', dp: 0, get: function (m) { return m.mpm; } },
    { label: 'acc + dec', dp: 1, get: function (m) { return m.adMin; } },
    { label: 'm above 19.8 km/h', dp: 1, get: function (m) { return has(m.above) ? m.above / m.min : null; } },
    { label: 'changes of direction', dp: 2, get: function (m) { return has(m.cod) ? m.cod / m.min : null; } }
  ];
  function scaleTop(v) { var k = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12].filter(function (x) { return x * k >= v * 1.08; })[0] * k; }   // a round number with room above the tallest bar
  function renderDrills() {
    var V = SNAP.map(function (q) { return B.drills.map(function (d) { return B.mean(B.players.map(function (p) { var m = B.movement(p, d.id); return m ? q.get(m) : null; }).filter(has)); }); });
    var top = V.map(function (r) { return scaleTop(Math.max.apply(null, r)); });
    $('drillCards').innerHTML = B.drills.map(function (d, j) {
      return '<a class="card span-6 drill-card snap-card" href="index.html?drill=' + d.id + '#breakdown" data-drill="' + d.id + '"><span class="snap-head"><span class="row-title">' + d.name + '</span><span class="pill outline">' + d.min + ' min</span></span>' +
        '<span class="row-sub">' + d.goal + '</span><span class="snap">' + SNAP.map(function (q, i) {
          return '<span class="snap-m"><span class="snap-plot"><span class="snap-y" aria-hidden="true"><i>' + F.num(top[i], { dp: top[i] < 1 ? 1 : 0 }) + '</i><i>0</i></span><span class="snap-track"><span class="snap-bar" style="height:' + (100 * V[i][j] / top[i]).toFixed(1) + '%"><b>' + F.num(V[i][j], { dp: q.dp }) + '</b></span></span></span><span class="snap-k">' + q.label + '<small>per min</small></span></span>';
        }).join('') + '</span><span class="link drill-go">View drill breakdown<i class="ph ph-arrow-down-right"></i></span></a>';
    }).join('');
  }
  function renderSeg() {
    $('drillSeg').innerHTML = [{ id: 'all', name: 'Whole session' }].concat(B.drills).map(function (d) { return '<button class="tab' + (d.id === cur ? ' active' : '') + '" type="button" data-drill="' + d.id + '" aria-pressed="' + (d.id === cur) + '">' + d.name + '</button>'; }).join('');
  }

  /* the numbers of one drill, beside its video; or the averages of the whole session, beside the highs and lows */
  function renderKpis() {
    var L = data(), all = cur === 'all', t = best(L, function (r) { return r.m.topSpeed; });
    $('breakMain').classList.toggle('side', all);
    $('sumTitle').textContent = all ? 'Whole session' : B.DRILL[cur].name;
    $('tacLink').hidden = all; $('tacLink').href = 'tactical.html' + (all ? '' : '?drill=' + cur);
    $('sumNote').textContent = all ? 'Squad averages and individual extremes' : F.join(St.has(cur) ? B.DRILL[cur].key : B.DRILL[cur].format, L.length < B.players.length ? L.length + ' of ' + B.players.length + ' players' : null);
    var side = $('kpiSide'); $('kpis').hidden = all || !!side; $('kpis').innerHTML = ''; $('averages').hidden = !all; $('averages').innerHTML = all ? averages(L, t) : '';       // beside the video, unless key moments sit there
    if (all) return;
    $('kpis').className = St.has(cur) ? 'po' : 'kpis';
    if (St.has(cur)) { $('kpis').innerHTML = physical(L, t); return; }
    side.innerHTML = beside(L, t);
  }
  /* beside the video: the distance with its high-speed share in blue, then what the players did and the fastest of them */
  function beside(L, t) {
    var far = Math.round(avg(L, 'distance')), fast = Math.round(avg(L, 'above'));
    var row = function (icon, label, n, sub) { return '<li><i class="ph ph-' + icon + '" aria-hidden="true"></i><span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><b>' + n + '</b></li>'; };
    return '<div class="td-head"><h4 class="po-q">In this drill</h4><span>Average per player</span></div>' +
      '<div class="td-far"><p><b>' + F.num(far) + ' m</b>distance</p><div class="td-bar" aria-hidden="true"><i style="flex-grow:' + (far - fast) + '"></i>' + (fast ? '<i class="hi" style="flex-grow:' + fast + '"></i>' : '') + '</div>' +
        '<div class="td-hs"><i aria-hidden="true"></i>Above 19.8 km/h<span>' + (100 * fast / far).toFixed(1) + '%</span><b>' + F.num(fast) + ' m</b></div></div>' +
      '<ul class="td-list">' + row('arrows-left-right', 'Accelerations + decelerations', Math.round(avg(L, 'ad'))) + row('arrow-bend-up-right', 'Changes of direction', Math.round(avg(L, 'cod'))) + row('lightning', 'High-intensity cuts', n1(avg(L, 'hi'))) +
        row('gauge', 'Top speed', n1(t.m.topSpeed) + ' km/h', 'Fastest: ' + t.p.name) + '</ul>';
  }
  /* a drill with a story: the same six numbers as three questions. Blue is high-speed running, in the distance and on the speed gauge */
  function physical(L, t) {
    var far = Math.round(avg(L, 'distance')), fast = Math.round(avg(L, 'above')), BLOCKS = 38, blue = fast ? Math.max(1, Math.round(BLOCKS * fast / far)) : 0, HS = 19.8, MAX = 40;     // blue: high-speed share of the distance, to the nearest block
    var acts = [['Accelerations + decelerations', avg(L, 'ad'), 0, 'arrows-left-right'], ['Changes of direction', avg(L, 'cod'), 0, 'arrow-bend-up-right'], ['High-intensity cuts', avg(L, 'hi'), 1, 'lightning']], top = boardTop(Math.max.apply(null, acts.map(function (a) { return a[1]; })));
    /* the speed gauge: a half ring from 0 to 40 km/h, grey up to high speed, blue from there to the top speed */
    var v = t.m.topSpeed, mean = avg(L, 'topSpeed'), R = 75.68, C = 80.84;
    var pt = function (r, deg) { var x = Math.PI * deg / 180; return (C - r * Math.cos(x)).toFixed(2) + ' ' + (C - r * Math.sin(x)).toFixed(2); }, deg = function (s) { return 180 * Math.min(s, MAX) / MAX; };
    var arc = function (from, to, cls) { return to > from ? '<path class="' + cls + '" d="M' + pt(R, from) + 'A' + R + ' ' + R + ' 0 0 1 ' + pt(R, to) + '"/>' : ''; };
    var gauge = '<svg viewBox="0 0 161.68 80.84" aria-hidden="true">' + arc(0, 180, 'rest') + arc(0, deg(Math.min(v, HS)), 'low') + arc(deg(HS) + 2.25, deg(v), 'high') + '<path class="mean" d="M' + pt(67.1, deg(mean)) + 'L' + pt(84.3, deg(mean)) + '"/></svg>';
    return '<div class="sec-head"><h3 class="sec-title">Physical output</h3><span class="soft">' + F.join('Squad averages per player', B.DRILL[cur].min + ' min') + '</span></div><div class="grid">' +
      '<div class="card span-4 po-card hf"><div><h4 class="po-q">How far?</h4><span class="hf-sub">Average per player</span></div>' +
        '<div class="hf-total"><b>' + F.num(far) + '</b> m<span class="hf-sub">Total distance</span></div>' +
        '<div class="hf-blocks" aria-hidden="true">' + Array.from({ length: BLOCKS }, function (_, i) { return i < BLOCKS - blue ? '<i></i>' : '<i class="hi"></i>'; }).join('') + '</div>' +
        '<div class="hf-foot"><div><b>' + F.num(far - fast) + ' m</b><span><i></i>Lower speed</span></div><div><b>' + F.num(fast) + ' m</b><span><i class="hi"></i>High speed</span></div></div></div>' +
      '<div class="card span-4 po-card hf"><div><h4 class="po-q">How many actions?</h4><span class="hf-sub">Average per player</span></div><div class="ha-rows">' +
        acts.map(function (a) { return '<div class="ha-row"><i class="ph ph-' + a[3] + '" aria-hidden="true"></i><span>' + a[0] + '</span><b>' + (a[2] ? n1(a[1]) : Math.round(a[1])) + '</b><span class="ha-bar" aria-hidden="true"><i style="width:' + (100 * a[1] / top).toFixed(1) + '%"></i></span></div>'; }).join('') + '</div></div>' +
      '<div class="card span-4 po-card hf"><div><h4 class="po-q">How fast?</h4><span class="hf-sub">Fastest player</span></div>' +
        '<div class="hv-gauge">' + gauge + '<b>' + n1(v) + '</b><span>km/h</span></div>' +
        '<div class="hf-foot"><a class="hv-who" href="' + U.playerUrl(t.p.id) + '&g=running&s=load"><b>' + t.p.name + '</b><span>' + t.p.pos + '</span></a><div><b>' + n1(mean) + ' km/h</b><span><i class="hv-mean"></i>Squad average</span></div></div></div></div>';
  }
  function averages(L, t) {
    var dist = avg(L, 'distance'), fast = avg(L, 'above');
    var most = function (k) { return B.drills.reduce(function (m, d) { var f = function (x) { return B.mean(B.players.map(function (p) { var y = B.movement(p, x.id); return y ? y[k] : null; })); }; return f(d) > f(m) ? d : m; }); };
    var where = ['distance', 'above', 'ad', 'cod', 'hi'].map(most);
    var HS = 19.8, MAX = 40, at = function (v) { return (100 * v / MAX).toFixed(1) + '%'; }, top = t.m.topSpeed;
    /* each card says which drill added the most of its measures, in one line when one drill did; otherwise under each measure */
    var one = function (ix) { return ix.every(function (i) { return where[i] === where[ix[0]]; }); }, d1 = one([0, 1]), d2 = one([2, 3, 4]);
    var tail = function (ok, i) { return ok ? '' : '<small>most in ' + where[i].name + '</small>'; };
    var head = function (title, unit) { return '<div class="av-head"><span class="av-title">' + title + '</span><span class="av-unit">' + unit + '</span></div>'; };
    var row = function (n, label, i) { return '<div class="av-row"><span>' + label + tail(d2, i) + '</span><b>' + n + '</b></div>'; };
    return '<h4 class="sub-title">Squad averages</h4>' +
      '<div class="card av-card">' + head('Distance', 'm') + '<div class="av-pair">' +
        '<div><span class="av-k av-cap">Total</span><b class="av-n av-key">' + F.num(Math.round(dist)) + ' m<i class="lo" aria-hidden="true"></i></b><span class="av-k">Per player' + tail(d1, 0) + '</span></div>' +
        '<div class="av-r"><span class="av-s">Above ' + HS + ' km/h</span><b class="av-n av-key"><i aria-hidden="true"></i>' + Math.round(fast) + '</b><span class="av-s">' + (100 * fast / dist).toFixed(1) + '% of total' + tail(d1, 1) + '</span></div></div>' +
        '<div class="av-bar" aria-hidden="true"><span style="width:' + (100 * fast / dist).toFixed(1) + '%"></span></div>' +
        (d1 ? '<p class="av-note">' + where[0].name + ' added the most to every one of these</p>' : '') + '</div>' +
      '<div class="card av-card">' + head('Actions', 'per player') + '<div class="av-rows">' +
        row(Math.round(avg(L, 'ad')), 'Accelerations + decelerations', 2) + row(Math.round(avg(L, 'cod')), 'Changes of direction', 3) + row(n1(avg(L, 'hi')), 'High-intensity cuts', 4) + '</div>' +
        (d2 ? '<p class="av-note">' + where[2].name + ' added the most to all three</p>' : '') + '</div>' +
      '<div class="card av-card av-peak">' + head('Session peak speed', 'km/h') + '<span class="av-k">Fastest player</span><b class="av-n">' + n1(top) + '</b><span class="av-s">' + F.join(t.p.name, t.m.topSpeedIn && t.m.topSpeedIn.name) + '</span>' +
        '<div class="av-speed" aria-hidden="true"><span class="av-band" style="left:' + at(HS) + ';width:' + (100 * Math.max(0, top - HS) / MAX).toFixed(1) + '%"></span><i class="av-tick" style="left:' + at(HS) + '"></i><i class="av-tick top" style="left:' + at(Math.min(top, MAX)) + '"></i></div>' +
        '<div class="av-scale" aria-hidden="true"><i class="end">0</i><i class="at" style="left:' + at(HS) + '">' + HS + '</i><i class="at" style="left:' + at(Math.min(top, MAX)) + '">' + n1(top) + '</i>' + (MAX - top > 3 ? '<i class="end r">' + MAX + '</i>' : '') + '</div><p class="av-note av-key"><i aria-hidden="true"></i><span><b>High speed</b>, from ' + HS + ' km/h to the fastest player</span></p></div>';
  }

  /* ---- overview: the players who moved from their own normal; choosing one shows the comparison beside the list ---- */
  var LOOK = [], look = null, HUE = { outside: 'var(--status-review)', rtp: 'var(--status-partial)', better: 'var(--status-plan)' };
  function renderLook() {
    LOOK = B.players.map(A.of).filter(function (x) { return x.status !== 'normal'; }).sort(function (a, b) { return B.RANK[b.status] - B.RANK[a.status]; }).map(function (x) {
      var ch = B.changesOf(x.p); return Object.assign({ facts: [x.lead].concat(ch.filter(function (c) { return c !== x.lead; }).slice(0, 1)), rest: Math.max(0, ch.length - 2) }, x); });
    var num = function (c, v) { return v === c.normal ? U.norm(v, c.t.unit, c.t.dp) : val(v, c.t.unit, c.t.dp); }, fact = function (k, v) { return '<span class="nl-k">' + k + '</span><span class="nl-v">' + v + '</span>'; };
    $('look').innerHTML = '<div class="nl-list" role="group" aria-label="Players">' + LOOK.map(function (x) {
      var p = x.p, f = x.facts.map(function (c) { return fact(F.join(nameOf(c), c.side && (c.side === 'L' ? 'Left' : 'Right')), num(c, c.normal) + ' → ' + num(c, c.now)); });
      if (p.rtp) f.push(fact('Rehab stage', stageOf(B.weeksOf(p).slice(-1)[0])));
      return '<button class="card nl-card" type="button" data-look="' + p.id + '" style="--nl:' + HUE[x.status] + '"><span class="nl-top"><span class="nl-ava" aria-hidden="true">' + p.short + '</span><span class="nl-who"><b>' + p.name + '</b><span class="nl-pos">' + p.pos + '</span></span>' + U.tag(x.status) + '</span><span class="nl-facts">' + f.join('') + '</span></button>';
    }).join('') + '</div><div class="card nl-panel" id="lookPanel" aria-live="polite"></div>';
    $('lookCount').textContent = (B.players.length - LOOK.length) + ' players as usual';
    pickLook(LOOK.some(function (x) { return x.p.id === was.look; }) ? was.look : LOOK[0].p.id);
    renderMatch();
  }
  function nameOf(c) { return c.t.label.replace(': ', ' '); }
  function short(c) { return c.t.unit === '°' || c.t.unit === '%' ? c.t.unit : ''; }               // a longer unit goes in the line under the title, not on the bars
  function stageOf(w) { return w.stage.replace(/ \(.*/, '').replace(/ · (.)/, function (m, c) { return ' · ' + c.toUpperCase(); }); }
  /* the chosen player against their own normal: two bars per measure; a rehab stage, which is not a number, as its last steps */
  function pickLook(id) {
    look = id; var x = LOOK.filter(function (y) { return y.p.id === id; })[0], p = x.p, base = p.rtp ? 'Before injury' : 'Usual';
    [].forEach.call($('look').querySelectorAll('[data-look]'), function (b) { var on = b.dataset.look === id; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    var tile = function (title, sub, body) { return '<div class="nl-tile"><span class="row-title">' + title + '</span><span class="nl-sub">' + sub + '</span>' + body + '</div>'; };
    var bars = function (c) {
      var u = short(c), hi = Math.max(c.normal, c.now), top = c.t.unit === '%' ? 100 : [2, 4, 10, 20, 30, 40, 60, 80, 100, 120, 160, 200].filter(function (t) { return t >= hi * 1.05; })[0], bar = function (v, k, cls) {
        return '<span class="nl-col"><span class="nl-bar ' + cls + '" style="height:' + (100 * v / top).toFixed(1) + '%"><b>' + (v === c.normal ? U.norm(v, u, c.t.dp) : val(v, u, c.t.dp)) + '</b></span><span class="nl-x">' + k + '</span></span>'; };
      return '<div class="nl-plot"><span class="nl-grid" aria-hidden="true">' + [top, top / 2, 0].map(function (t) { return '<i><em>' + t + '</em></i>'; }).join('') + '</span>' + bar(c.normal, base, '') + bar(c.now, 'Today', 'now') + '</div>';
    };
    var steps = function () {
      return '<ol class="nl-steps">' + B.weeksOf(p).slice(-4).map(function (w) {
        var on = w.i === 0, k = stageOf(w).split(' · ');                            // "On-pitch rehab · Planned cuts 80%": the step leads, the phase it belongs to goes under it
        return '<li' + (on ? ' class="now" aria-current="step"' : '') + '><i' + (on ? '' : ' class="ph ph-check"') + ' aria-hidden="true"></i><span><b>' + (k[1] || k[0]) + '</b>' + (k[1] ? '<small>' + k[0] + '</small>' : '') + '</span><em>' + (on ? 'This week' : -w.i + (w.i === -1 ? ' week ago' : ' weeks ago')) + '</em></li>'; }).join('') + '</ol>'; };
    var P = $('lookPanel'); P.style.setProperty('--nl', HUE[x.status]);
    P.innerHTML = '<div class="nl-head"><div><span class="nl-name">' + p.name + '</span><span class="nl-sub">' + F.join(p.pos, p.rtp ? 'Compared with before the injury' : 'Compared with usual') + '</span></div>' + U.tag(x.status) + '</div><div class="nl-tiles">' +
      x.facts.map(function (c) { return tile(nameOf(c), F.join(c.side ? (c.side === 'L' ? 'Left leg' : 'Right leg') : c.t.where, short(c) ? null : c.t.unit), bars(c)); }).join('') + (p.rtp ? tile('Rehab stage', 'Last 4 weeks', steps()) : '') + '</div>' +
      '<a class="link drill-go nl-go" href="' + U.playerUrl(p.id) + '&s=' + x.open + x.at + '"><span>Open player session' + (x.rest ? '<small>' + x.rest + ' more ' + (x.rest === 1 ? 'change' : 'changes') + ' there</small>' : '') + '</span><i class="ph ph-arrow-down-right"></i></a>';
  }
  function renderMatch() {
    var M = [['distance', 'refMpm', 'Distance'], ['above', 'refHs', 'High-speed running'], ['ad', 'refAd', 'Accelerations + decelerations']].map(function (m) { return { label: m[2], rows: B.drills.map(function (d) { return { label: d.name, v: St.matchOf(d.id)(m[0], m[1]) }; }) }; });
    $('match').innerHTML = M.map(function (m) { return '<div class="card span-4 match-card"><span class="row-title">' + m.label + '</span>' + window.BioCharts.matchRows(m.rows) + '</div>'; }).join('');
    /* the takeaway: every measure no drill took to match rate, and the drill that came closest */
    var short = M.filter(function (m) { return m.rows.every(function (r) { return r.v < 100; }); }).map(function (m) { var c = m.rows.reduce(function (a, b) { return b.v > a.v ? b : a; }); return 'No drill reached match rate for ' + m.label.toLowerCase() + '. ' + c.label + ' came closest, at ' + c.v + '%.'; });
    $('matchSay').textContent = short.length ? short.join(' ') : 'At least one drill reached match rate on every measure.';
  }

  /* ---- highs and lows: how far apart the squad was, on one line per measure. Each end opens the player, or the rep itself ---- */
  function renderHighs() {
    var L = data(), all = cur === 'all';
    function rep(p, area, e, key) { return e ? U.repUrl(p.id, area, e.i, key) : U.playerUrl(p.id); }
    var here = function (r, k) { return r.m[k + 'In'] || B.DRILL[cur]; }, what = function (d, e) { return all ? F.join(d.short, e.what) : e.what; };     // inside a drill its name goes without saying
    function measure(label, unit, f, end, words) {
      var lo = best(L, f, true), hi = best(L, f); if (!lo) return '';
      return card(label, unit, Object.assign({ x: f(lo), word: words ? words[0] : 'Lowest', p: lo.p }, end(lo)), Object.assign({ x: f(hi), word: words ? words[1] : 'Highest', p: hi.p }, end(hi)));
    }
    /* three round ticks with both ends inside them: 24 · 28 · 32 */
    function ticks(lo, hi) { var h = [0.5, 1, 2, 4, 5, 8, 10, 15, 20, 25, 50, 100].filter(function (s) { return Math.floor(lo / s) * s + 2 * s >= hi; })[0], a = Math.floor(lo / h) * h; return [a, a + h, a + 2 * h]; }
    function card(label, unit, l, r) {
      var T = ticks(l.x, r.x), at = function (x) { return (100 * (x - T[0]) / (T[2] - T[0])).toFixed(1) + '%'; }, num = function (x) { return F.num(x, { dp: x % 1 ? 1 : 0 }).replace('-', '−'); };
      var who = function (e) { return F.join(e.p.name, e.p.pos); };
      var end = function (e, c, o) { return '<a class="rg-end' + c + (who(e).length < who(o).length ? ' keep' : '') + '" href="' + e.href + '"><span class="rg-word"><i class="rg-mk' + (c ? ' fill' : '') + '" aria-hidden="true"></i>' + e.word + '</span><b>' + e.n + '</b><span class="rg-who" title="' + who(e) + '">' + who(e) + '</span></a>'; };
      return '<div class="card ' + (all ? 'span-12' : 'span-4') + ' rg"><div class="rg-head"><span class="row-title">' + label + '</span><span class="pill outline">' + unit + '</span></div><div class="rg-ends">' + end(l, '', r) + end(r, ' r', l) + '</div>' +
        '<div class="rg-line" aria-hidden="true"><span style="left:' + at(l.x) + ';right:calc(100% - ' + at(r.x) + ')"></span><i class="rg-mk" style="left:' + at(l.x) + '"></i><i class="rg-mk fill" style="left:' + at(r.x) + '"></i></div><div class="rg-ticks" aria-hidden="true">' + T.map(function (x) { return '<i>' + num(x) + '</i>'; }).join('') + '</div>' +
        (l.foot || r.foot ? '<div class="rg-foot"><span>' + (l.foot || '') + '</span><span>' + (r.foot || '') + '</span></div>' : '') + '</div>';
    }
    var html = measure('Top speed', 'km/h', function (r) { return r.m.topSpeed; }, function (r) { var d = here(r, 'topSpeed'), e = Fd.runRep(r.p, d); return { n: n1(r.m.topSpeed), foot: what(d, e), href: rep(r.p, 'running', e, 'top_speed') }; }) +
      measure('Hardest braking', 'm/s²', function (r) { return has(r.m.maxDecel) ? -r.m.maxDecel : null; }, function (r) { var d = here(r, 'maxDecel'), e = Fd.stopRep(r.p, d); return { n: '−' + n1(r.m.maxDecel), foot: what(d, e), href: rep(r.p, 'decel', e, 'dec_peak') }; }, ['Strongest peak', 'Least intense peak']) +
      measure('Metres per minute', 'm/min', function (r) { return all ? r.m.avgMpm : r.m.mpm; }, function (r) { return { n: n0(all ? r.m.avgMpm : r.m.mpm), foot: all ? 'Whole session' : null, href: U.playerUrl(r.p.id) + (all ? '&g=running&s=load' : '&g=drills&s=drill-' + cur) }; });
    /* joint angles: the sheet's number for this drill, and the clip behind it */
    var areaOf = function (q) { return B.DEF[q] ? B.DEF[q].area : 'landing'; };
    function angles(label, q) {
      var R = []; L.forEach(function (r) { var x = Fd.quality(r.p, q, cur); if (x.pair) { if (has(x.l)) R.push({ p: r.p, v: x.l, leg: 'L', n: x.nL }); if (has(x.r)) R.push({ p: r.p, v: x.r, leg: 'R', n: x.nR }); } else if (has(x.v)) R.push({ p: r.p, v: x.v, n: x.n }); });
      if (R.length < 2) return '';
      var end = function (low) {
        var r = best(R, function (x) { return x.v; }, low), key = B.DEF[q] ? q : q + r.leg, e = Fd.furthest(r.p, key, { drill: B.DRILL[cur], leg: B.DEF[q] && r.leg });
        return { x: r.v, word: low ? 'Lowest' : 'Highest', p: r.p, n: val(r.v, '°', 0) + (r.leg ? ' ' + U.legWord(r.leg) : ''), foot: has(r.n) ? (r.p.rtp ? 'Before injury ' : 'Usual ') + U.norm(r.n, '°', 0) : null, href: rep(r.p, areaOf(q), e, key) };
      };
      return card(label, 'degrees', end(true), end(false));
    }
    /* only inside a drill: across a session the highest angle is often just that player's normal, and Who needs a look shows the real changes */
    if (!all) html += angles('Knee inward at foot plant', 'cut_in_knee') + angles('Knee inward on landing', 'lan_in') + angles('Knee bend when braking', 'dec_knee') + angles('Support-knee bend at ball contact', 'str_knee');
    $('highs').innerHTML = html;
    $('highsNote').textContent = all ? '' : 'Lowest and highest player · angles are averages';
  }

  /* ---- every player: load, movement or biomechanics, for the session or one drill ----
     A column reads a row {p, m, d}: d is 'all' or a drill, so the rows that open under a player use the same columns.
     head: the plain name (keeps the sorting when the drill changes) · hd: what the header shows · bar: draws a bar under the number ---- */
  var NUM = function (head, f, o) { return Object.assign({ head: head, get: f, text: n0 }, o || {}); };
  var UN = function (t) { return '<span class="vt-u">' + t + '</span>'; };                  // a unit keeps its own lower case
  function qOf(r, q) { return Fd.quality(r.p, q, r.d === 'all' ? null : r.d); }
  function columns() {
    var all = cur === 'all';
    if (show === 'load') return [NUM('Minutes', function (r) { return r.m.min; }, { hd: 'Min', quiet: true }), NUM('Distance, m', function (r) { return r.m.distance; }, { hd: 'Distance · ' + UN('m'), k: 'distance', bar: true }), NUM('m per min', function (r) { return r.d === 'all' ? r.m.avgMpm : r.m.mpm; }, { hd: UN('m') + ' / min' }),
      NUM('Above 19.8 km/h, m', function (r) { return r.m.above; }, { hd: 'Above 19.8 ' + UN('km/h · m'), k: 'above', bar: true }), NUM('Sprint, m', function (r) { return r.m.sprint; }, { hd: 'Sprint · ' + UN('m'), k: 'sprint', bar: true }),
      NUM('Accelerations', function (r) { return r.m.accels; }, { hd: 'Acc', tip: 'Accelerations', k: 'accels' }), NUM('Decelerations', function (r) { return r.m.decels; }, { hd: 'Dec', tip: 'Decelerations', k: 'decels' }), NUM('Acc + dec per min', function (r) { return r.d === 'all' ? r.m.avgAdMin : r.m.adMin; }, { hd: 'Acc + dec / min', text: function (v) { return has(v) ? v.toFixed(2) : F.MISSING; } })];
    if (show === 'movement') return [NUM('Changes of direction', function (r) { return r.m.cod; }, { k: 'cod', bar: true }), NUM('Planted left', function (r) { return r.m.plantL; }, { text: function (v) { return has(v) ? v + '%' : F.MISSING; }, hot: all ? 'plantL' : null }), NUM('High-intensity cuts', function (r) { return r.m.hi; }, { k: 'hi', bar: true }),
      NUM('Into cuts, km/h', function (r) { return r.m.cin; }, { hd: 'Into cuts · ' + UN('km/h'), text: n1 }), NUM('Out of cuts, km/h', function (r) { return r.m.cout; }, { hd: 'Out of cuts · ' + UN('km/h'), text: n1 }), NUM('Top speed, km/h', function (r) { return r.m.topSpeed; }, { hd: 'Top speed · ' + UN('km/h'), k: 'topSpeed', text: n1, bar: true }), NUM('Braking, m/s²', function (r) { return r.m.maxDecel; }, { hd: 'Braking · ' + UN('m/s²'), k: 'maxDecel', text: function (v) { return has(v) ? '−' + n1(v) : F.MISSING; } })];
    if (show === 'tactical') {                                                            // both games, from video: the same for every drill chosen
      var t = function (k) { return function (r) { var x = T.players[r.p.code]; return x ? x[k] : null; }; };
      return [NUM('Team', function (r) { var x = T.players[r.p.code]; return x ? (x.team === 'A' ? 1 : 2) : null; }, { text: function (v) { return v === 1 ? 'A' : v === 2 ? 'B' : F.MISSING; }, tip: 'Bib side in the 10v10 and 11v11' }),
        NUM('Passes', t('pass'), { k: 'pass', bar: true }), NUM('Passes complete, %', t('comp'), { hd: 'Complete · ' + UN('%'), text: function (v) { return has(v) ? v + '%' : F.MISSING; } }),
        NUM('Pressures', t('press'), { k: 'press', bar: true }), NUM('Scans per second', t('scans'), { hd: 'Scans · ' + UN('per s'), text: function (v) { return has(v) ? v.toFixed(2) : F.MISSING; } })];
    }
    var HEAD = { cut_in_knee: 'Knee inward at plant', cut_knee: 'Knee bend at plant', cut_trunk: 'Trunk lean at plant', dec_knee: 'Knee bend, braking', lan_in: 'Knee inward, landing', lan_knee: 'Knee bend, landing', str_knee: 'Support knee, ball contact', str_trunk: 'Trunk lean, ball contact', run_trunk: 'Trunk lean, top speed', run_step: 'Step length, L\u00a0−\u00a0R' };
    return bioKeys().map(function (q) {
      var x0 = Fd.quality(B.players[0], q);
      return { head: HEAD[q] + ', ' + x0.unit + (x0.pair ? ', left / right' : ''), hd: HEAD[q] + ' · ' + UN(x0.unit) + (x0.pair ? '<span class="vt-lr">left / right</span>' : ''), pair: x0.pair, q: q, get: function (r) { var x = qOf(r, q); return x.pair ? Math.max(has(x.l) ? x.l : -1, has(x.r) ? x.r : -1) : x.v; },
        html: function (r) { var x = qOf(r, q); return x.pair ? U.heatPair(x.l, x.r, x.nL, x.nR) : has(x.v) ? (q === 'run_step' ? U.signed(x.v, '', 0).trim() : U.heat(x.v, x.n)) : F.MISSING; } };
    });
  }
  function bioKeys() { var all = cur === 'all'; return Fd.QUALITY.filter(function (q) { return B.players.some(function (p) { var x = Fd.quality(p, q, all ? null : cur); return x.pair ? has(x.l) || has(x.r) : has(x.v); }) && !(all && (q === 'str_trunk' || q === 'cut_trunk' || q === 'lan_knee')); }); }
  function playerLink(p) { return U.playerUrl(p.id) + (show === 'tactical' ? '&g=tactical' : cur !== 'all' ? '&g=drills&s=drill-' + cur : show === 'biomech' ? '&g=biomech' + (Fd.forPlayer(p).some(function (s) { return s.id === 'cut'; }) ? '&s=cut' : '') : '&g=running&s=' + (show === 'load' && p.gps ? 'load' : 'movement')); }

  /* ---- the squad as position boards: one measure, ranked inside each position, on one scale. The table keeps every measure ---- */
  var view = was.view === 'table' ? 'table' : 'boards', meas = Object.assign({ load: 'above', movement: 'cod', biomech: 'cut_in_knee', tactical: 'press' }, was.meas);
  function one(id, name, sub, unit, f, o) { return Object.assign({ id: id, name: name, sub: sub, unit: unit, dp: 0, read: function (r) { var v = f(r); return { v: v }; } }, o || {}); }
  function measures() {
    var all = cur === 'all', m = function (k) { return function (r) { return r.m[k]; }; };
    if (show === 'load') return [one('above', 'High-speed running', 'Metres above 19.8 km/h', 'm', m('above'), { k: 'above', said: 'high-speed distance' }), one('distance', 'Distance', 'Metres covered', 'm', m('distance'), { k: 'distance', said: 'distance' }), one('mpm', 'Distance per minute', 'Metres for every minute played', 'm', function (r) { return all ? r.m.avgMpm : r.m.mpm; }),
      one('sprint', 'Sprinting', 'Metres above 25.2 km/h', 'm', m('sprint'), { k: 'sprint', said: 'sprint distance' }), one('accels', 'Accelerations', 'Number of accelerations', '', m('accels'), { k: 'accels', said: 'accelerations' }), one('decels', 'Decelerations', 'Number of decelerations', '', m('decels'), { k: 'decels', said: 'decelerations' }),
      one('adMin', 'Accelerations + decelerations', 'For every minute played', '', function (r) { return all ? r.m.avgAdMin : r.m.adMin; }, { dp: 2 })];
    if (show === 'movement') return [one('cod', 'Changes of direction', 'Number of changes of direction', '', m('cod'), { k: 'cod', said: 'changes of direction' }), one('hi', 'High-intensity cuts', 'Number of high-intensity cuts', '', m('hi'), { k: 'hi', said: 'high-intensity cuts' }), one('plantL', 'Cuts planted on the left', 'Share of all changes of direction', '%', m('plantL')),
      one('cin', 'Speed into cuts', 'Average, km/h', 'km/h', m('cin'), { dp: 1 }), one('cout', 'Speed out of cuts', 'Average, km/h', 'km/h', m('cout'), { dp: 1 }), one('topSpeed', 'Top speed', 'Fastest moment, km/h', 'km/h', m('topSpeed'), { dp: 1 }), one('maxDecel', 'Hardest braking', 'Strongest deceleration, m/s²', 'm/s²', m('maxDecel'), { dp: 1, minus: true })];
    if (show === 'tactical') { var tk = function (k) { return function (r) { var x = T.players[r.p.code]; return x ? x[k] : null; }; };
      return [one('press', 'Pressures', 'Both games, from video', '', tk('press')), one('scans', 'Scans before receiving', 'Per second, both games', '', tk('scans'), { dp: 2 }),
        one('comp', 'Passes complete', 'Share of passes, both games', '%', tk('comp')), one('pass', 'Passes', 'Attempted, both games', '', tk('pass'))]; }
    var NAME = { cut_in_knee: 'Knee inward at foot plant', cut_knee: 'Knee bend at foot plant', cut_trunk: 'Trunk lean at foot plant', dec_knee: 'Knee bend when braking', lan_in: 'Knee inward on landing', lan_knee: 'Knee bend on landing', str_knee: 'Support-knee bend at ball contact', str_trunk: 'Trunk lean at ball contact', run_trunk: 'Trunk lean at top speed', run_step: 'Step length, left minus right' };
    return bioKeys().map(function (q) {
      var x0 = Fd.quality(B.players[0], q);
      return { id: q, name: NAME[q], unit: x0.unit, dp: 0, bio: true, signed: q === 'run_step', sub: q === 'run_step' ? 'Centimetres, average' : 'Degrees, average' + (x0.pair ? ', on the leg furthest from usual' : ''), read: function (r) {
        var x = Fd.quality(r.p, q, all ? null : cur); if (!x.pair) return { v: x.v, n: q === 'run_step' ? null : x.n };
        var legs = [{ v: x.l, n: x.nL, leg: 'L' }, { v: x.r, n: x.nR, leg: 'R' }].filter(function (e) { return has(e.v); }), far = function (e) { return has(e.n) ? Math.abs(e.v - e.n) : -1; };
        return legs.sort(function (a, b) { return far(b) - far(a) || b.v - a.v; })[0] || { v: null }; } };
    });
  }
  function boardTop(v) { var k = Math.pow(10, Math.floor(Math.log10(v))); return Math.round([1, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 8, 10, 12].filter(function (x) { return x * k >= v * 1.03; })[0] * k * 100) / 100; }
  var select = U.select;
  function renderBoards() {
    var M = measures(), m = M.filter(function (x) { return x.id === meas[show]; })[0] || M[0], all = cur === 'all';
    var R = data().map(function (r) { return Object.assign({ p: r.p, m: r.m }, m.read(r)); }), V = R.filter(function (r) { return has(r.v); });
    var top = m.unit === '%' ? 100 : boardTop(Math.max.apply(null, V.map(function (r) { return Math.max(Math.abs(r.v), r.n || 0); })) || 1), at = function (v) { return (100 * Math.abs(v) / top).toFixed(1) + '%'; };
    var text = function (r) { return (m.minus ? '−' : '') + (m.signed ? U.signed(r.v, m.unit, 0) : val(r.v, m.unit, m.dp)) + (r.leg ? ' ' + U.legWord(r.leg) : ''); };
    select($('measPick'), m.id, M.map(function (x) { return [x.id, x.name]; })); $('boardTitle').textContent = m.name; $('boardSub').textContent = m.sub;
    $('boardScale').textContent = 'Same scale · 0–' + F.num(top, { dp: top % 1 ? 1 : 0 }) + (m.unit ? (m.unit === '°' || m.unit === '%' ? '' : ' ') + m.unit : '') + (V.some(function (r) { return has(r.n); }) ? ' · mark: usual' : '');
    $('boardGrid').innerHTML = Object.keys(B.roles).map(function (k) {
      var G = R.filter(function (r) { return r.p.role === k; }).sort(function (a, b) { return (has(b.v) ? Math.abs(b.v) : -1) - (has(a.v) ? Math.abs(a.v) : -1) || a.p.code.localeCompare(b.p.code); });
      return '<div class="card span-4 pb"><div class="pb-head"><span class="row-title">' + B.roles[k] + 's</span><span class="soft">' + G.length + (G.length === 1 ? ' player' : ' players') + '</span></div>' + G.map(function (r) {
        var st = B.statusOf(r.p), on = has(r.v);
        return '<a class="pb-row' + (st === 'outside' ? ' flag' : '') + '" href="' + playerLink(r.p) + '"><span class="pb-name">' + r.p.name + '</span><b' + (on ? '>' + text(r) : ' class="none">' + F.MISSING) + '</b><span class="pb-sub">' + r.p.pos.replace(', playing ', ' · ') + status(st) + '</span>' +
          (on ? '<span class="pb-bar" aria-hidden="true"><i style="width:' + at(r.v) + '"></i>' + (has(r.n) ? '<u style="left:' + at(r.n) + '"></u>' : '') + '</span>' : '<span class="pb-none">' + (show === 'load' && !r.p.gps ? 'No load data · ' + r.m.min + ' min' : 'Not measured') + '</span>') + '</a>';
      }).join('') + '</div>';
    }).join('');
    /* where most of it happened: one sentence for the whole squad */
    var say = '';
    if (all && m.k) {
      var n = {}; V.forEach(function (r) { var d = r.m[m.k + 'In']; if (d && r.v) n[d.id] = (n[d.id] || 0) + 1; });
      var best1 = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; })[0], of = V.filter(function (r) { return r.v; }).length;
      if (best1) say = B.DRILL[best1].name + ' added the most ' + m.said + ' for ' + (n[best1] === of ? 'every player with data.' : n[best1] + ' of the ' + of + ' players with data.');
    }
    $('boardNote').textContent = say; $('boardNote').hidden = !say;
  }
  function renderSquad() {
    renderTable(); renderBoards(); var b = view === 'boards';
    $('boards').hidden = !b; $('measPick').hidden = !b; $('tableBox').hidden = b;
    $('squadNote').textContent = show === 'tactical' ? 'Both games, 10v10 and 11v11' : cur === 'all' ? 'Whole session' : B.DRILL[cur].name;
    select($('viewPick'), view, [['boards', 'Position boards'], ['table', 'Full table']]);
  }

  /* ---- the squad as a table: every measure at once. Bars compare players inside one column, on that column's own scale,
     which stays the whole squad's when a position is chosen. The arrow opens a player's drills, in the same columns ---- */
  var opened = was.opened || [];
  function colTop(v) { var k = Math.pow(10, Math.floor(Math.log10(v || 1))); return [1, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10].filter(function (x) { return x * k >= v; })[0] * k; }
  function status(st) { return st === 'normal' ? '' : ' · <em class="' + U.LEVEL[st].badge + '">' + U.LEVEL[st].long + '</em>'; }
  function renderTable() {
    var all = cur === 'all' && show !== 'tactical', D = data(), L = D.filter(function (r) { return role === 'all' || r.p.role === role; }), C = columns();
    if (sort) { var c = C[sort.c]; L = L.slice().sort(function (a, b) { var x = c ? c.get(a) : a.p.code, y = c ? c.get(b) : b.p.code; if (c) { x = has(x) ? x : -Infinity; y = has(y) ? y : -Infinity; return (x - y) * sort.d; } return x.localeCompare(y) * sort.d; }); }
    C.forEach(function (c) { if (c.bar) c.top = colTop(Math.max.apply(null, D.map(function (r) { return c.get(r) || 0; }))); });
    $('squadHead').parentNode.classList.toggle('long', show !== 'load');
    $('squadHead').innerHTML = '<tr>' + [{ head: 'Player' }].concat(C).map(function (c, i) { var on = sort && sort.c === i - 1; return '<th class="sortable' + (i ? ' num' : '') + (c.bar ? ' has-bar' : '') + (on ? ' sorted' : '') + '" data-c="' + (i - 1) + '" tabindex="0"' + (c.tip ? ' data-tip="' + c.tip + '"' : '') + ' aria-sort="' + (on ? (sort.d > 0 ? 'ascending' : 'descending') : 'none') + '">' + (c.hd || c.head) + (on ? '<span class="sort-ic"><i class="ph ' + (sort.d > 0 ? 'ph-caret-up' : 'ph-caret-down') + '"></i></span>' : '') + '</th>'; }).join('') + (all ? '<th class="vt-act"><span class="vt-sr">Each drill</span></th>' : '') + '</tr>';
    $('squadBody').innerHTML = L.map(function (r) {
      var p = r.p, st = B.statusOf(p), isOpen = all && opened.indexOf(p.id) > -1;
      var row = '<tr class="clickable' + (st === 'outside' ? ' flag' : '') + (isOpen ? ' is-open' : '') + '" data-href="' + playerLink(p) + '" tabindex="0"><td><div class="cell-player"><span class="pc-ava">' + p.code + '</span><div><span class="pc-name">' + p.name + '</span><span class="pc-sub">' + p.pos.replace(', playing ', ' · ') + status(st) + '</span></div></div></td>' +
        C.map(function (c) {
          var v = c.get(r), hot = c.hot && !p.rtp && B.changesOf(p).some(function (x) { return x.key === c.hot; }), t = c.html ? c.html(r) : c.text(v);
          return '<td class="num' + (c.bar ? ' has-bar' : '') + (c.quiet ? ' quiet' : '') + '">' + (c.bar && has(v) ? '<b>' + t + '</b><span class="vt-bar" aria-hidden="true"><i style="width:' + (100 * v / c.top).toFixed(1) + '%"></i></span>' : hot ? '<b class="mr-out">' + t + '</b>' : t) + '</td>';
        }).join('') + (all ? '<td class="vt-act"><button class="icon-btn vt-open" type="button" data-open="' + p.id + '" aria-expanded="' + isOpen + '" aria-label="Each drill for ' + p.name + '"><i class="ph ph-caret-down"></i></button></td>' : '') + '</tr>';
      if (!isOpen) return row;
      return row + B.drillsOf(p).map(function (d, i, ds) {
        var x = { p: p, m: B.movement(p, d.id), d: d.id };
        return '<tr class="vt-sub' + (i === ds.length - 1 ? ' last' : '') + '"><td>' + d.name + '</td>' + C.map(function (c) { var t = c.html ? c.html(x) : c.text(c.get(x)); return '<td class="num">' + (c.k && r.m[c.k + 'In'] === d ? '<b>' + t + '</b>' : t) + '</td>'; }).join('') + '<td class="vt-act"></td></tr>';
      }).join('');
    }).join('') + '<tr class="squad-foot"><td>' + (role === 'all' ? 'Squad' : B.roles[role]) + ' median</td>' + C.map(function (c) {
      var md = function (f) { return B.median(L.map(f)); }; return '<td class="num">' + (c.pair ? U.pair(md(function (r) { return qOf(r, c.q).l; }), md(function (r) { return qOf(r, c.q).r; })) : c.q === 'run_step' ? U.signed(md(c.get), '', 0).trim() : c.text ? c.text(md(c.get)) : n0(md(c.get))) + '</td>'; }).join('') + (all ? '<td class="vt-act"></td>' : '') + '</tr>';
    var bio = show === 'biomech';
    $('heatKey').hidden = !bio;
    var tac = show === 'tactical';
    $('tableNote').textContent = bio ? 'A dash means not measured: too far from the camera.' : tac ? 'Both games (10v10 and 11v11), from video. U01 and the goalkeepers were not tracked for these.' : ''; $('tableNote').hidden = !bio && !tac;
    $('showSeg').innerHTML = [['load', 'Load'], ['movement', 'Movement'], ['biomech', 'Biomechanics'], ['tactical', 'Tactical']].map(function (c) { return '<button class="tab' + (show === c[0] ? ' active' : '') + '" type="button" data-show="' + c[0] + '" aria-pressed="' + (show === c[0]) + '">' + c[1] + '</button>'; }).join('');
    $('roleChips').innerHTML = [['all', 'All', B.players.length]].concat(Object.keys(B.roles).map(function (k) { return [k, B.roles[k] + 's', B.players.filter(function (p) { return p.role === k; }).length]; })).map(function (c) { return '<button class="fchip' + (role === c[0] ? ' active' : '') + '" type="button" data-role="' + c[0] + '" aria-pressed="' + (role === c[0]) + '">' + c[1] + ' · ' + c[2] + '</button>'; }).join('');
  }
  /* ---- what happened in the drill: its video; and, for a drill with a story, setup, moments, tempo, against a match ---- */
  var St = window.BioStory, story = St.bind($('storyVideo')), kneePick = St.bindKnee($('storyChange'), function () { return cur; }); kneePick.set(was.knee);
  function renderStory() {
    var on = St.has(cur), all = cur === 'all'; ['storySetup', 'storyEffort'].forEach(function (id) { $(id).hidden = !on; }); $('storyVideo').hidden = all;
    $('storySetup').innerHTML = on ? St.setup(cur) : ''; $('storyVideo').innerHTML = all ? '' : St.video(cur) + (on ? '' : '<div class="card span-4 td-card" id="kpiSide"></div>'); St.mount($('storyVideo')); $('storyEffort').innerHTML = on ? St.effort(cur) : ''; $('storyChange').hidden = !on; $('storyChange').innerHTML = on ? St.change(cur) : ''; if (on) story.reset();
  }
  function renderWhere() { var h = window.BioAtlas.heat(cur); $('wherePart').innerHTML = h; $('wherePart').hidden = !h; }
  var hasBest = window.BioAtlas.best($('bestChart'));
  function render() { renderSeg(); renderStory(); renderKpis(); renderHighs(); $('bestPart').hidden = cur !== 'all' || !hasBest; renderWhere(); renderSquad(); }
  function keep() { var q = (cur === 'all' ? '' : '&drill=' + cur) + (show === 'load' ? '' : '&show=' + show); history.replaceState(null, '', 'index.html' + (q ? '?' + q.slice(1) : '')); }
  /* the view, the position and, where the new drill has that column too, the sorting all stay as they were */
  function choose(id) {
    var head = sort && sort.c >= 0 ? columns()[sort.c].head : null; cur = id;
    if (head) { var c = columns().map(function (x) { return x.head; }).indexOf(head); sort = c < 0 ? null : { c: c, d: sort.d }; }
    keep(); render();
  }
  function focusSeg() { $('drillSeg').querySelector('.active').focus({ preventScroll: true }); }
  /* Switching inside the breakdown: the selector does not move, and the section being read (the one filling most
     of the screen) stays where it is, although every drill has a different length. A section the new drill does
     not have gives way to the breakdown summary. */
  function pick(id) {
    var bar = $('breakBar'), parts = [].slice.call(document.querySelectorAll('#breakdown [data-part]')), y = window.scrollY, top = function (el) { return el.getBoundingClientRect().top; };
    var line = bar.getBoundingClientRect().bottom, pinned = top(bar) < 1, at = null, off = 0, most = 0;
    if (pinned) {
      parts.forEach(function (p) { if (p.hidden) return; var r = p.getBoundingClientRect(), seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, line); if (seen > most) { most = seen; at = p; } });
      at = at || parts[parts.length - 1]; off = top(at) - line;
    }
    var whole = cur === 'all'; choose(id); focusSeg();
    if (pinned) {
      /* the whole session shows its averages and its highs and lows as one view: going in or out of it starts at the heading */
      if ((whole || id === 'all') && (at.id === 'sumPart' || at.id === 'highsPart')) { at = parts[0]; off = 0; }
      if (at.hidden) { at = parts[0]; off = 0; }                                          // parts[0] is the heading of the summary
      if (-off > at.offsetHeight - 120) { off = 0; if (at.id === 'sumPart') at = parts[0]; }                                          // read further down than this drill's section goes: start at its top
      y = Math.max(window.scrollY + top(at) - line - off, window.scrollY + top(parts[0]) - line);   // never back up into the overview
    }
    window.scrollTo({ top: y, behavior: 'instant' });
  }
  /* from a drill card: choose the drill, then go down to the breakdown */
  function open(id) {
    choose(id); focusSeg();
    $('breakdown').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  $('sessionLine').addEventListener('click', function (e) { var b = e.target.closest('[data-drill]'); if (b) open(b.dataset.drill); });
  $('drillCards').addEventListener('click', function (e) { var b = e.target.closest('[data-drill]'); if (b && !(e.metaKey || e.ctrlKey || e.shiftKey)) { e.preventDefault(); open(b.dataset.drill); } });
  $('look').addEventListener('click', function (e) { var b = e.target.closest('[data-look]'); if (b) pickLook(b.dataset.look); });
  $('drillSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-drill]'); if (b && b.dataset.drill !== cur) pick(b.dataset.drill); });
  $('showSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-show]'); if (b) { show = b.dataset.show; sort = null; keep(); renderSquad(); } });
  $('measPick').addEventListener('change', function (e) { meas[show] = e.detail.value; renderBoards(); });
  $('viewPick').addEventListener('change', function (e) { view = e.detail.value; renderSquad(); });
  $('roleChips').addEventListener('click', function (e) { var b = e.target.closest('[data-role]'); if (b) { role = b.dataset.role; renderTable(); } });
  function sortBy(e) { var th = e.target.closest('th[data-c]'); if (!th) return; var c = +th.dataset.c; sort = sort && sort.c === c ? { c: c, d: -sort.d } : { c: c, d: c < 0 ? 1 : -1 }; renderTable(); }
  $('squadHead').addEventListener('click', sortBy);
  $('squadHead').addEventListener('keydown', function (e) { if (e.key === 'Enter') sortBy(e); });
  function toggle(id) { var i = opened.indexOf(id); if (i < 0) opened.push(id); else opened.splice(i, 1); renderTable(); $('squadBody').querySelector('[data-open="' + id + '"]').focus({ preventScroll: true }); }
  function go(e) { var b = e.target.closest('[data-open]'); if (b) { if (e.type === 'click') toggle(b.dataset.open); return; } var tr = e.target.closest('tr[data-href]'); if (tr) location.href = tr.dataset.href; }
  $('squadBody').addEventListener('click', go);
  $('squadBody').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(e); });
  $('sessionLine').innerHTML = U.sessionCard(B.drills); renderDrills(); renderLook(); render();
  if (St.has(cur) && was.moment !== null && was.moment !== undefined) story.show(was.moment);
  U.keepPlace(function () { return { role: role, sort: sort, moment: St.has(cur) ? story.current() : null, look: look, view: view, meas: meas, opened: opened, knee: kneePick.current() }; });
  U.settle(place);
})();
