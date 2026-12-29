(function () {
  var F = MeridianFormat, B = window.BIO, S = B.session, U = window.BioUI, $ = function (id) { return document.getElementById(id); };

  /* ---- the four drills ---- */
  var KEY = { D1: 'warmup', D2: '10v10', D3: '11v11', D4: 'crossing' };
  var INFO = {      // the pitch, minutes and ball in play come from drillstory.js (setup), as on Sessions
    warmup:   { part: '19 players and 2 goalkeepers' },
    '10v10':  { part: '20 players and 2 goalkeepers' },
    '11v11':  { part: '20 players and 2 goalkeepers' },
    crossing: { part: '18 players and 2 goalkeepers' }
  };
  var ANA = {
    warmup:   [['waves', '3v2 waves', dashWaves]],
    '10v10':  [['pressing', 'Pressing', dashPressing], ['shape', 'Team shape', dashTeamShape], ['match', 'Match analysis', dashGame], ['zones', 'Zone maps', dashWhere], ['review', 'Tactical review', seeAgain]],
    '11v11':  [['buildup', 'Build-up', dashOut], ['shape', 'Shape & off-ball runs', dashShapeRuns], ['match', 'Match analysis', dashGame], ['zones', 'Zone maps', dashWhere], ['review', 'Tactical review', seeAgain]],
    crossing: [['deliveries', 'Deliveries & finishing', dashCross], ['review', 'Tactical review', seeAgain]]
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
  function src(k) { return k !== 'testing' ? '' : '<span class="pill outline tac-src">' + { gps: 'GPS', video: 'Video', both: 'GPS + video', testing: 'In testing' }[k] + '</span>'; }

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
  /* warm-up: its own file, tactical-waves.js (v2) */
  function dashWaves() { return window.TacWaves.html(); }

  /* pressing: its own file, tactical-press.js (v2) */
  function dashPressing() { return window.TacPress.html(); }

  /* 10v10 tactical review: its own file, tactical-review.js (v2), for both games and the crossing drill */
  function seeAgain(k) { return window.TacReview.html(k); }
  /* 10v10 zone maps: its own file, tactical-zones.js (v2), for both games */
  function dashWhere(k) { return window.TacZones.html(k); }
  /* 10v10 match analysis: its own file, tactical-match.js (v2), for both games */
  function dashGame(k) { return window.TacMatch.html(k); }
  /* 10v10 team shape: its own file, tactical-shape.js (v2) */
  function dashTeamShape() { return window.TacShape.html(); }
  /* 11v11 shape and runs: its own file, tactical-runs.js (v2), on top of tactical-shape.js */
  function dashShapeRuns() { return window.TacRuns.html(); }

  /* 11v11 build-up: its own file, tactical-build.js (v2) */
  function dashOut() { return window.TacBuild.html(); }

  /* crossing: its own file, tactical-cross.js (v2) */
  function dashCross() { return window.TacCross.html(); }

  /* scanning (both games): its own file, tactical-scan.js (v2) */
  function scanning() {
    return '<div class="sec-head"><h2 class="sec-title">Scanning before receiving</h2>' + src('testing') + '<span class="soft">10v10 and 11v11 · A look away from the ball, before it arrives</span></div>' + window.TacScan.html();
  }

  /* clips: its own file, tactical-clips.js (v2) */
  function clips() { return window.TacClips.html(); }

  /* the overview: its own file, tactical-overview.js (v2) */
  function overview() { return window.TacOverview.html(badge); }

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
      sub = '<div class="sec-head"><h2 class="sec-title">' + d.name + '</h2><span class="soft">' + d.min + ' min · ' + INFO[k].part + '</span></div>' + window.BioStory.setup(cur) + goal(k, d) +
        '<div class="tabs" role="tablist">' + list.map(function (x) { return '<button class="tab' + (x === a ? ' active' : '') + '" type="button" role="tab" aria-selected="' + (x === a) + '" data-ana="' + x[0] + '">' + (x[0] === 'review' ? '<i class="ph ph-film-slate"></i>' : '') + x[1] + '</button>'; }).join('') + '</div>';
      main = a[2](k);
    }
    $('tacSub').innerHTML = sub;
    $('tacMain').innerHTML = main;
    if ($('tpVideo')) window.TacPress.mount($('tacMain'));
    if ($('trvSeq')) window.TacReview.mount($('tacMain'));
    $('tacMain').dataset.view = KEY[cur] ? ana : cur;
    var q = cur === 'overview' ? '' : 'drill=' + cur + (KEY[cur] && ana ? '&a=' + ana : '');
    history.replaceState(null, '', 'tactical.html' + (q ? '?' + q : '') + (document.getElementById(location.hash.slice(1)) ? location.hash : ''));
  }

  /* ---- clicks: the selector, the analyses and the clips ---- */
  function rerender(keepY) { var y = window.scrollY; render(); if (keepY) window.scrollTo({ top: y, behavior: 'instant' }); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-drill],[data-ana],[data-play],[data-toast]');
    if (!t || e.target.closest('a')) return;
    var ds = t.dataset;
    if (ds.drill && t.closest('#drillSeg')) { cur = ds.drill; ana = null; render(); return; }
    if (ds.drill && t.closest('#sessionLine')) { cur = ds.drill; ana = null; render(); $('tacBar').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (ds.ana) { ana = ds.ana; rerender(true); return; }
    if (ds.play) { openStill(ds.play, ds.cap); return; }
    if (ds.toast) MeridianToast.show(ds.toast.replace(/\s*·\s*illustrative/i, ''), { type: 'info' });
  });

  /* a clip's still, large, until the session video is cut into clips */
  function openStill(img, cap) {
    if (img === '' || img === undefined || !/\.jpg$/.test(img)) { MeridianToast.show('Clip playback comes with the session video', { type: 'info' }); return; }
    var o = document.createElement('div'); o.className = 'tac-still'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', cap || 'Clip');
    o.innerHTML = '<figure><img src="frames/' + img + '" alt=""><figcaption>' + (cap || '') + '</figcaption></figure><button class="icon-btn" type="button" aria-label="Close"><i class="ph ph-x"></i></button>';
    var close = function () { o.remove(); document.removeEventListener('keydown', esc); }, esc = function (e) { if (e.key === 'Escape') close(); };
    o.addEventListener('click', function (e) { if (e.target === o || e.target.closest('.icon-btn')) close(); });
    document.addEventListener('keydown', esc); document.body.appendChild(o);
  }

  /* back-line height: the hover read-out, one 3-minute bin at a time */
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
  /* a link from another page can name the section it is about (#tpCues): go there once the page is drawn */
  function toPart() { var part = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (part) part.scrollIntoView({ block: 'start' }); }
  toPart(); window.addEventListener('load', toPart);
})();
