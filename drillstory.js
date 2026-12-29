/* ============================================================================
   The player of each drill, and the story of one drill, on the Sessions page
   ----------------------------------------------------------------------------
   .video(id)    every drill: the design-system player over its pictures (stillvideo.js, stills.js). A drill in STORY
                 also gets its timeline and key moments
   .mount(host)  starts the player after .video() is on the page. It opens on the first moment, so the picture, the map, the list and the timeline agree from the start
   .setup(id)    how it was set up                                                        (STORY only)
   .effort(id)   live play against stoppages, and the squad against a match               (STORY only)
   .change(id)   every player's average knee inward in this drill: how far it is from their own normal, with the
                 chosen player's figures beside it. .bindKnee(host, drill) makes the choice work   (STORY only)

   Moments are the named reps in data.js, so their numbers always match the player's page.
   ============================================================================ */
window.BioStory = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, C = window.BioCharts, val = U.val, has = B.has;
  var P = window.BioStills;
  /* tempo and split: minutes and movement rates that add up to the drill's own metres per minute. Which ones are demo values is in the README.
     Players on the half-pitch maps of 3v2 and crossing are the ones in the picture */
  var STORY = {
    D1: {
      setup: [['ph-timer', 'Played', '18 min activation, 12 min 3v2'], ['ph-rectangle', 'Pitch', 'Half-pitch'], ['ph-users-three', 'Players', '19 + 2 goalkeepers'], ['ph-repeat', 'Waves', '51 of 3v2']],
      blocks: [18, 12], half: true, size: [52.5, 68], corner: [52.5, 0],
      split: { title: 'Activation and 3v2', centre: ['live', 'in 3v2'], parts: [['live', '3v2 waves', 12], ['coach', 'Activation', 18]], sum: ['Typical wave', '7.9 s'],
        low: ['Activation', 44], high: ['3v2', 72], foot: ['51 waves of 3v2', 'Movement rate up 64% after activation'] },
      beside: landings,
      measure: { area: 'landing', legs: ['L', 'R'], key: function (g) { return 'lan_in' + g; }, title: 'Knee inward on landing', events: 'landings' },
      moments: [
        { p: 'p17', area: 'landing', key: 'lan_inL', title: 'Hurdle hop, left knee 15° inward', text: function (e) { return 'Right knee ' + val(e.vals.lan_inR, '°', 0) + ' · left knee usually ' + U.norm(B.rowOf(B.byId('p17'), 'lan_inL').normalFor('L'), '°', 0); } },
        { p: 'p16', area: 'running', key: 'top_speed', title: 'Fastest carry into the 3v2', text: function (e) { return val(e.vals.top_speed, 'km/h', 1) + ' · straight at the first defender'; } },
        { p: 'p08', area: 'cut', key: 'cut_out', title: 'Support run, cut to get free', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn'; } }
      ]
    },
    D2: {
      setup: [['ph-timer', 'Played', '4 × 4 min, 1.5 min rest'], ['ph-rectangle', 'Pitch', '60 × 45 m'], ['ph-users-three', 'Space', '123 m² per player'], ['ph-soccer-ball', 'Ball in play', '79%']],
      blocks: 4, size: [60, 45], corner: [22.5, 11.5],
      tempo: { live: 12.6, coach: 2.1, other: 1.3, liveRate: 120, stoppedRate: 44, stops: 4, longest: 41 },
      moments: [
        { p: 'p10', area: 'decel', key: 'dec_peak', title: 'Hardest stop of the drill', text: function (e) { return '−' + val(e.vals.dec_peak, 'm/s²', 1) + ' · knee bend ' + val(e.vals.dec_knee, '°', 0); } },
        { p: 'p05', area: 'cut', key: 'cut_in_knee', title: 'Counterpress cut, right knee 23° inward', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn · knee usually ' + U.norm(B.rowOf(B.byId('p05'), 'cut_in_knee').normalFor('R'), '°', 0); } },
        { p: 'p01', area: 'running', key: 'top_speed', title: 'Fastest run of the drill', text: function (e) { return val(e.vals.top_speed, 'km/h', 1) + ' · back to press the ball carrier'; } },
        { p: 'p13', area: 'cut', key: 'cut_out', title: 'Sharp turn to lose a marker', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn'; } }
      ]
    },
    D3: {
      setup: [['ph-timer', 'Played', '3 × 9 min, 2 min rest'], ['ph-rectangle', 'Pitch', '75 × 55 m'], ['ph-users-three', 'Space', '188 m² per player'], ['ph-soccer-ball', 'Ball in play', '66%']],
      blocks: 3, size: [75, 55], corner: [15, 6.5],
      tempo: { live: 17.9, coach: 5.5, other: 3.6, liveRate: 112, stoppedRate: 42, stops: 6, longest: 66 },
      moments: [
        { p: 'p17', area: 'cut', key: 'cut_in_knee', title: 'One cut on the left leg, knee 26° inward', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn'; } },
        { p: 'u01', area: 'cut', key: 'cut_in_knee', title: 'Sharp cut on the way back from injury', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn, right foot planted'; } },
        { p: 'p13', area: 'decel', key: 'dec_peak', title: 'Hardest stop of the session', text: function (e) { return '23.7 → 6.1 km/h in 0.96 s · −' + val(e.vals.dec_peak, 'm/s²', 1); } },
        { p: 'p03', area: 'cut', key: 'cut_out', title: 'High-intensity cut, quick out of it', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn'; } }
      ]
    },
    D4: {
      setup: [['ph-timer', 'Played', '4 waves from each side'], ['ph-rectangle', 'Pitch', 'Half-pitch'], ['ph-users-three', 'Each wave', '3 attackers + a trailing runner'], ['ph-soccer-ball', 'Crosses', '38']],
      blocks: 2, half: true, size: [52.5, 68], corner: [52.5, 0],
      split: { title: 'Runs and recovery', centre: ['live', 'running'], parts: [['live', 'Running the waves', 4.5], ['coach', 'Walking back', 7.2], ['other', 'Waiting', 3.3]], sum: ['Recovery in total', '10.5 min'],
        low: ['Recovery', 24], high: ['Running', 104], foot: ['8 waves, 4 from each side', 'Recovery per wave · 79 s'] },
      beside: ownBest,
      measure: { area: 'strike', legs: [null], key: function () { return 'str_knee'; }, title: 'Support-knee bend at ball contact', events: 'strikes', who: function (p) { var s = p.data.drills.D4; return !!(s && s.strikes); } },
      moments: [
        { p: 'p19', area: 'cut', key: 'cut_out', title: 'High-intensity cut on a near-post run', text: function (e) { return speeds(e) + ' · ' + e.angle + '° turn'; } },
        { p: 'p03', area: 'decel', key: 'dec_peak', title: 'Hardest stop, arriving for the cut-back', text: function (e) { return '−' + val(e.vals.dec_peak, 'm/s²', 1) + ' · strongest braking of the drill'; } },
        { p: 'p17', area: 'running', key: 'top_speed', title: 'Fastest run of the session', text: function (e) { return val(e.vals.top_speed, 'km/h', 1) + ' · ' + Math.round(100 * e.vals.top_speed / B.byId('p17').data.session.peak) + '% of own best'; } },
        { p: 'p13', area: 'strike', key: 'str_knee', title: 'Cross from the right', text: function (e) { return 'Support knee bent ' + val(e.vals.str_knee, '°', 0) + ' · usually ' + U.norm(B.rowOf(B.byId('p13'), 'str_knee').normalFor(), '°', 0); } }
      ]
    }
  };
  /* Where everyone was at each key moment, for the moment map: metres on the pitch of the drill (size), own team attacking right, its left side at the top.
     The workbook has no positions. The PICTURE of the moment decides: everyone in it was placed against its pitch lines (own team = red bibs in 11v11, blue in 10v10, as in the close-ups), and those it
     does not show stand where they normally would, outside the frame. The goal in it is always the own goal: on its left (u01, p13) the map lies like the
     picture; on its right (p17, p03; p10, p01 in 10v10) the map is drawn turned half round (turn), so the goal is on the same side in both. A new picture needs a new entry here, and the same spot in MOMENTS (data.js), which the
     Movement pitch reads too. own / other: goalkeeper first, then who is in the picture, then who is not · ball · pass: where it came from · way: which way play is moving */
  var SPOTS = {
    D1: {
      p17: { at: [29, 27], to: [24.5, 38.4], way: 0, gear: [[28.1, 29.3], [27.1, 31.9], [26.1, 34.5], [25.1, 37]], own: [[50, 33.5], [32.1, 16], [31.3, 18.4], [30.5, 20.8], [32.5, 47], [31.8, 49.6], [30.9, 52.2], [28.5, 48.2], [27.7, 51], [15.5, 13], [14.8, 15.6], [13.9, 18.2], [11.5, 14.2], [10.7, 17], [14.5, 45], [13.8, 47.6], [12.9, 50.2], [10.5, 46.2], [9.7, 49]], other: [] },
      p16: { at: [25, 30], from: [14.5, 23], out: 4.6, way: 1, ball: [25.9, 33.6], own: [[27.5, 17], [31, 48]], other: [[49.5, 33.4], [28.1, 36.6], [40.1, 38.6]] },
      p08: { from: [26.7, 50.6], out: 5, way: 1, ball: [36.7, 32.4], pass: [30.1, 25.4], own: [[29.3, 24.6], [38.9, 53]], other: [[49.7, 36.4], [38.1, 35], [44.1, 39.4]] }
    },
    D2: {
      p10: { turn: true, at: [25.6, 20.8], from: [31.6, 14], way: -1, ball: [22.4, 19.4], pass: [17.4, 30.2], own: [[2.5, 23], [31.5, 23.5], [34.5, 9.5], [20, 15.5], [14.5, 17], [12, 23], [19.4, 26.6], [22.5, 33], [30.5, 34.5], [41, 27]], other: [[57.5, 22.5], [20.8, 21.4], [27.4, 29.8], [24, 38.5], [16.4, 32], [8.5, 19], [9.5, 10.5], [15.5, 6], [38, 16], [40.5, 35], [46, 23]] },
      p05: { from: [13.5, 38.7], out: 5, way: 1, ball: [26, 29.6], pass: [18, 12.6], own: [[2.5, 22.5], [12.3, 29.6], [11.2, 23.4], [25.3, 15.7], [32.5, 26.6], [29, 7], [39, 5.5], [42, 35], [45, 15], [48.5, 26]], other: [[57.5, 22.5], [25, 31.2], [13.6, 17.6], [17.1, 10.8], [34.4, 17.3], [36, 41], [12, 37.6], [43, 23], [47, 9.5], [49.5, 34], [40.5, 29.5]] },
      p01: { turn: true, at: [20.2, 7.8], from: [31, 13], out: 4.4, way: -1, ball: [14.6, 3], pass: [23.4, 17.6], own: [[2.5, 22.5], [21.5, 13], [27.5, 16.5], [26, 30], [19.5, 23.4], [13.2, 23.6], [13.2, 13.2], [10.2, 17], [38, 21], [42, 32]], other: [[57.5, 22.5], [16, 3.6], [28.6, 7.4], [31.5, 26.5], [24.4, 19.4], [23, 37], [16.4, 19.8], [14, 31.4], [6.4, 11.2], [41, 13], [46, 26]] },
      p13: { from: [38.8, 41], out: 4.6, way: 1, ball: [47.6, 40.8], pass: [49.6, 42.6], own: [[2.5, 22.5], [50.2, 43], [17.7, 30.7], [23, 32.6], [12.6, 23.6], [13.3, 18.6], [33, 8], [45, 10], [51.5, 21], [30, 15]], other: [[57.5, 22.5], [36.6, 29.4], [24.4, 29.6], [19.1, 24.1], [30.4, 25], [18.8, 19.3], [48.5, 30], [54, 18], [44, 21.5], [37.5, 12.5], [49.5, 8.5]] }
    },
    D3: {
    p17: { turn: true, from: [39.6, 2.2], out: 6, way: -1, ball: [25.6, 15], pass: [28.4, 14.5], own: [[2.8, 27.5], [32, 31], [28.3, 25], [22, 37], [22, 21], [15.5, 16], [20, 7.6], [42, 45.5], [53, 28], [48, 18.5]], other: [[72, 27.5], [29, 47], [36.8, 27], [33.4, 20.8], [24, 41.5], [17.5, 23.5], [20.8, 12.4], [29.6, 14.4], [44, 6.6], [56, 35.5], [57, 20]] },
    u01: { from: [16.4, 46.6], out: 5.5, way: -1, ball: [11.3, 35.2], pass: [8.3, 23.8], own: [[5, 30.6], [17.6, 49.6], [7.5, 21.6], [12.4, 21.8], [15.5, 10.5], [23, 40], [23.5, 31.6], [37, 44.5], [33.5, 15], [45, 28.5]], other: [[70, 27.5], [14.1, 34.2], [17.6, 30], [18.6, 23.6], [28.6, 41.6], [26.6, 50], [36.5, 27.5], [48, 20], [49, 35.5], [41.5, 8.5], [46, 48]] },
    p13: { at: [25, 50.6], from: [41.5, 50.8], way: -1, ball: [26.4, 47.2], pass: [33.6, 45.8], own: [[2.5, 28.5], [20.4, 37.2], [13, 43.6], [17.8, 19.8], [16, 8], [31, 27], [37, 17.5], [40, 35.5], [42, 7.5], [52, 27.5]], other: [[72, 27.5], [27.7, 44], [32.5, 38.8], [24.6, 34], [13.8, 26.4], [14.4, 22.4], [8.8, 29.5], [13.4, 38.6], [55, 20], [54, 37], [46, 47]] },
    p03: { turn: true, from: [31.4, 3.2], out: 6, way: 1, ball: [34.7, 17.5], pass: [35.3, 24.8], own: [[2.6, 28], [31.8, 17], [24.5, 11.5], [17.5, 32.5], [23, 41.5], [35.5, 26.4], [52, 7.5], [49, 36], [54, 47.5], [61, 28]], other: [[72, 27.5], [19, 18.5], [15.8, 25.3], [29.6, 8.6], [31.5, 33.5], [38.6, 22.6], [37, 40.5], [62, 20], [63, 36], [55, 13.5], [56.5, 42.5]] }
    },
    D4: {
      p19: { from: [36.8, 32], out: 4.4, way: 1, ball: [50.9, 20.6], pass: [51.6, 16.4], own: [[51.5, 15.4], [39.9, 37.4], [34.5, 41.5]], other: [[51.6, 32.2], [49.5, 23], [48.1, 35.4], [45.3, 37], [42.5, 33.4], [36.1, 21.6]] },
      p03: { at: [41.7, 39.4], from: [33.5, 31], way: 1, ball: [44.7, 45.6], pass: [44.3, 48.2], own: [[44.1, 49.2], [35.5, 29.6], [30.5, 42]], other: [[51.1, 35.2], [46.7, 37], [41.5, 33.4], [40.1, 28.6], [32.1, 51.6]] },
      p17: { at: [42.1, 30.6], from: [30.9, 22.6], out: 4, way: 1, ball: [49.5, 43.8], pass: [50.9, 52.6], own: [[51.1, 54], [43.5, 24.6]], other: [[49.5, 37], [48.1, 29.6], [44.1, 20.6], [37.5, 21.8], [32.1, 44]] },
      p13: { at: [35.3, 55], from: [28.5, 59.4], way: 1, ball: [41.1, 48], pass: [35.3, 55], own: [[37.9, 32], [31.5, 17.6]], other: [[49.7, 33.4], [39.1, 35.4], [36.5, 23], [32.1, 45.6], [23.9, 32.6], [24.9, 46]] }
    }
  };
  function speeds(e) { return F.num(e.vals.cut_in, { dp: 1 }) + ' → ' + val(e.vals.cut_out, 'km/h', 1); }
  function momentsOf(id) {
    return STORY[id].moments.map(function (m) {
      var p = B.byId(m.p), e = B.eventsOf(p, m.area).filter(function (x) { return (x.star || x.shown) && x.drill.id === id; })[0];
      return Object.assign({ who: p, e: e, at: e.at, time: e.time, image: P.of(m.area, e), line: m.text(e), href: U.repUrl(p.id, m.area, e.i, m.key) }, m);
    });
  }

  function setup(id) { return '<div class="rpt-cond story-setup">' + STORY[id].setup.map(function (s) { return '<span><i class="ph ' + s[0] + '"></i><b>' + s[1] + '</b> ' + s[2] + '</span>'; }).join('') + '</div>'; }

/* o.still: room for a key moment's picture over the player */
  function player(id, o) { var h = window.BioVideo.html({ set: P.reel(id), len: 60, alt: B.DRILL[id].name + ' video' }); return o && o.still ? h.replace('</div></div>', '<img class="st-still" alt="" hidden></div></div>') : h; }
  function mount(host) { window.BioVideo.mount(host); }

  function video(id) {
    if (!STORY[id]) return '<div class="card span-8 story-video">' + player(id) + '</div>';
    var s = STORY[id], d = B.DRILL[id], M = momentsOf(id), pos = function (t) { return (100 * t / d.min).toFixed(2) + '%'; }, blocks = '', from = 0;
    (s.blocks.length ? s.blocks : Array.apply(null, Array(s.blocks)).map(function () { return d.min / s.blocks; })).forEach(function (len, k, all) { blocks += '<span class="st-block"' + (s.blocks.length ? ' style="flex-grow:' + len + '"' : '') + '><em>' + F.clock(from * 60) + '</em></span>'; from += len; });
    return '<div class="card span-8 story-video" data-story="' + id + '">' + player(id, { still: true }) +
      '<div class="st-line"><div class="st-blocks">' + blocks + '</div>' + M.map(function (m, i) {
        return '<button class="st-mark' + (i && m.at - M[i - 1].at < d.min * 0.03 ? ' up' : '') + '" type="button" data-moment="' + i + '" style="left:' + pos(m.at) + '" data-tip="' + m.time + ' · ' + m.who.name + ' · ' + m.title + '" aria-label="' + m.time + ', ' + m.who.name + ', ' + m.title + '">' + (i + 1) + '</button>'; }).join('') + '<span class="st-end">' + F.clock(d.min * 60) + '</span></div>' +
      '<div class="st-cap"></div></div>' +
      '<div class="card span-4 st-side"><div class="mm" aria-live="polite"></div><div class="st-list"><span class="eyebrow">Key moments</span>' + M.map(function (m, i) {
        return '<button class="st-row" type="button" data-moment="' + i + '" aria-pressed="false"><span class="st-no">' + (i + 1) + '</span><span class="st-body"><span class="row-title">' + m.title + '</span><span class="row-sub">' + F.join(m.time, m.who.name, m.who.pos) + '</span></span></button>'; }).join('') + '</div></div>';
  }

  /* ---- the moment map: the pitch of the drill from above, at the chosen moment. Own team light, the other team grey, the chosen player blue with the
     moment's number; the blue line is the run into the cut and out of it (a stop ends in a bar), the thin tails show where everyone came from.
     With no moment chosen it shows where all of them happened ---- */
  var W = 75, H = 55;                                        // every pitch is drawn 75 wide, so players, lines and numbers look the same size on each; H follows its shape (mapOf)
  function spotsOf(id, m) {                                  // SPOTS in the units of the drawing. data.js counts metres on a full pitch; the drill's own pitch starts at its corner
    var q = STORY[id], k = W / (q.half ? q.size[1] : q.size[0]), s = SPOTS[id][m.p], up = function (p) { return p && [+(p[0] * k).toFixed(2), +(p[1] * k).toFixed(2)]; };
    return { turn: s.turn, way: s.way, out: s.out * k, at: up(s.at || [m.e.x - q.corner[0], m.e.y - q.corner[1]]), from: up(s.from), to: up(s.to), ball: up(s.ball), pass: up(s.pass), gear: s.gear && s.gear.map(up), own: s.own.map(up), other: s.other.map(up) };
  }
  function n1(v) { return v.toFixed(1); }
  /* half a real pitch, for the drills played towards one goal: metres from the halfway line and from the left side, turned so the goal is at the top */
  function halfField() {
    var k = W / 68, x = function (v) { return (v * k).toFixed(2); }, box = function (deep, wide) { return '<rect x="' + x(52.5 - deep) + '" y="' + x(34 - wide / 2) + '" width="' + x(deep) + '" height="' + x(wide) + '"/>'; };
    return '<g class="mm-lines"><rect width="' + x(52.5) + '" height="' + W + '"/>' + box(16.5, 40.3) + box(5.5, 18.3) + '<rect x="' + x(52.5) + '" y="' + x(30.34) + '" width="' + x(1.4) + '" height="' + x(7.32) + '"/>' +
      '<path d="M0 ' + x(24.85) + 'A' + x(9.15) + ' ' + x(9.15) + ' 0 0 1 0 ' + x(43.15) + 'M' + x(36) + ' ' + x(26.7) + 'A' + x(9.15) + ' ' + x(9.15) + ' 0 0 0 ' + x(36) + ' ' + x(41.3) + '"/></g>';
  }
  function field() {
    var box = function (x, w, h) { return '<rect x="' + x + '" y="' + (H - h) / 2 + '" width="' + w + '" height="' + h + '"/>'; };
    return '<g class="mm-lines"><rect width="' + W + '" height="' + H + '"/><path d="M' + W / 2 + ' 0V' + H + '"/><circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="7"/>' + box(0, 12, 31) + box(W - 12, 12, 31) + box(0, 4, 15) + box(W - 4, 4, 15) + box(-1.5, 1.5, 6) + box(W, 1.5, 6) + '</g>';
  }
  function badge(p, i, on, turn) { return '<g class="mm-me' + (on ? ' on' : '') + '" data-moment="' + i + '"><circle class="hit" cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="4.5"/><circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="2.3"/><text x="' + n1(p[0]) + '" y="' + n1(p[1]) + '"' + (turn ? ' transform="rotate(' + turn + ' ' + n1(p[0]) + ' ' + n1(p[1]) + ')"' : '') + '>' + (i + 1) + '</text></g>'; }
  function runOf(m, s, p) {                                  // in along the way the player was facing, out along the new line: the same turn as on the Movement pitch
    var a, b, e, tip = function (t) { return n1(e[0] - 1.9 * Math.cos(b + t)) + ' ' + n1(e[1] - 1.9 * Math.sin(b + t)); };
    if (s.to) { b = Math.atan2(s.to[1] - p[1], s.to[0] - p[0]); e = s.to; return 'M' + p.map(n1).join(' ') + 'L' + e.map(n1).join(' ') + 'M' + tip(0.6) + 'L' + e.map(n1).join(' ') + 'L' + tip(-0.6); }     // hops over the hurdles
    if (m.area === 'strike') return 'M' + s.from.map(n1).join(' ') + 'L' + p.map(n1).join(' ');     // the run-up; the ball goes on from there
    if (m.area === 'running') { b = Math.atan2(p[1] - s.from[1], p[0] - s.from[0]); e = [p[0] + s.out * Math.cos(b), p[1] + s.out * Math.sin(b)]; return 'M' + s.from.map(n1).join(' ') + 'L' + e.map(n1).join(' ') + 'M' + tip(0.6) + 'L' + e.map(n1).join(' ') + 'L' + tip(-0.6); }     // a run goes straight on
    if (!has(m.e.face)) { var l = Math.hypot(p[0] - s.from[0], p[1] - s.from[1]), u = [(p[0] - s.from[0]) / l, (p[1] - s.from[1]) / l], q = [p[0] + u[0] * 3.1, p[1] + u[1] * 3.1]; return 'M' + s.from.map(n1).join(' ') + 'L' + p.map(n1).join(' ') + 'M' + n1(q[0] - u[1] * 2) + ' ' + n1(q[1] + u[0] * 2) + 'L' + n1(q[0] + u[1] * 2) + ' ' + n1(q[1] - u[0] * 2); }
    a = m.e.face * Math.PI / 180; b = a + (m.e.dir === 'L' ? -1 : 1) * m.e.angle * Math.PI / 180; e = [p[0] + s.out * Math.cos(b), p[1] + s.out * Math.sin(b)];
    return 'M' + s.from.map(n1).join(' ') + 'Q' + n1(p[0] - 4.5 * Math.cos(a)) + ' ' + n1(p[1] - 4.5 * Math.sin(a)) + ' ' + p.map(n1).join(' ') + 'L' + e.map(n1).join(' ') + 'M' + tip(0.6) + 'L' + e.map(n1).join(' ') + 'L' + tip(-0.6);
  }
  function mapOf(id, i) {
    var M = momentsOf(id), m = has(i) ? M[i] : null, s = m && spotsOf(id, m), p = m && s.at, inner = '', key, half = STORY[id].half, spin = half ? 90 : s && s.turn ? 180 : 0; H = half ? W * 52.5 / 68 : W * STORY[id].size[1] / STORY[id].size[0];
    var up = function (g) { return half ? '<g transform="translate(0 ' + H.toFixed(2) + ') rotate(-90)">' + g + '</g>' : g; };
    if (m) {
      var dots = function (L, cls) { return L.map(function (d, k) { var t = k && s.way ? 2.2 + (k * 7 % 5) * 0.45 : 0, v = ((k * 3 % 5) - 2) * 0.5; return (t ? '<path class="mm-tail ' + cls + '" d="M' + d.join(' ') + 'l' + n1(-s.way * t) + ' ' + n1(v) + '"/>' : '') + '<circle class="mm-dot ' + cls + '" cx="' + d[0] + '" cy="' + d[1] + '" r="1.25"/>'; }).join(''); };
      inner = (s.gear ? '<path class="mm-gear" d="' + s.gear.map(function (g) { return 'M' + n1(g[0] + 1.3) + ' ' + n1(g[1] + 0.5) + 'l-2.6 -1'; }).join('') + '"/>' : '') + (s.pass ? '<path class="mm-pass" d="M' + s.pass.join(' ') + 'L' + s.ball.join(' ') + '"/>' : '') + dots(s.other, 'other') + dots(s.own, 'own') + '<path class="mm-run" d="' + runOf(m, s, p) + '"/>' + (!s.ball ? '' : '<circle class="mm-ball" cx="' + s.ball[0] + '" cy="' + s.ball[1] + '" r=".85"/><circle class="mm-ring" cx="' + s.ball[0] + '" cy="' + s.ball[1] + '" r="1.6"/>') + badge(p, i, true, spin);
      if (s.turn) inner = '<g transform="rotate(180 ' + W / 2 + ' ' + H / 2 + ')">' + inner + '</g>';
      key = [['me', m.who.name], ['own', 'Own team'], ['other', 'Other team'], ['ball', 'Ball'], ['gear', 'Hurdle']].filter(function (k) { return k[0] === 'other' ? s.other.length : k[0] === 'ball' ? s.ball : k[0] === 'gear' ? s.gear : true; }).map(function (k) { return '<span><i class="' + k[0] + '"></i>' + k[1] + '</span>'; }).join('');
    } else { inner = M.map(function (x, k) { return badge(spotsOf(id, x).at, k, false, half ? 90 : 0); }).join(''); key = '<span>Choose a moment to see the pitch at that time</span>'; }
    return '<div class="mm-head"><span class="eyebrow">Moment map</span><span class="mm-dir">' + (m ? m.time + ' · ' : '') + (s && s.gear ? 'Activation' : half ? 'Own team attacks <i class="ph ph-arrow-up" aria-hidden="true"></i>' : s && s.turn ? '<i class="ph ph-arrow-left" aria-hidden="true"></i> Own team attacks' : 'Own team attacks <i class="ph ph-arrow-right" aria-hidden="true"></i>') + '</span></div>' +
      '<svg class="mm-svg" viewBox="-3 -2 ' + (W + 6) + ' ' + (H + 4) + '" role="img" aria-label="' + (m ? 'The pitch from above at ' + m.time + ': ' + m.who.name + ', both teams and the ball' : 'Where the ' + M.length + ' key moments happened') + '">' + up((half ? halfField() : field()) + inner) + '</svg><div class="mm-key">' + key + '</div>';
  }

  function matchOf(id) {                                     // the squad against its own match reference, per minute
    var G = B.players.filter(function (p) { return p.gps && B.movement(p, id); }), L = G.map(function (p) { return B.movement(p, id); }), min = B.sum(L.map(function (m) { return m.min; }));
    return function (f, ref) { return Math.round(100 * (B.sum(L.map(function (m) { return m[f]; })) / min) / B.mean(B.players.filter(function (p) { return p.gps; }).map(function (p) { return p.data.session[ref]; }))); };
  }
  function againstMatch(rows) {                              // one full-width bar a row; the match rate is a tick on each, on one line down the card
    var top = Math.max(125, 25 * Math.ceil(Math.max.apply(null, rows.map(function (r) { return r.v; })) / 25));
    var under = rows.filter(function (r) { return r.v < 100; }).length, off = function (r) { return Math.abs(r.v - 100); }, near = Math.min.apply(null, rows.map(off));
    var say = under === rows.length ? 'Below match rate on all ' + rows.length : under ? 'Below match rate on ' + under + ' of ' + rows.length : 'At or above match rate on all ' + rows.length;
    return bars('Against a match, per minute', 'Match', rows, top, say, 'Closest · ' + rows.filter(function (r) { return off(r) === near; }).map(function (r) { return r.label; }).join(', '));
  }
  function bars(title, line, rows, top, say, tail) {          // one full-width bar a row, with a line at 100%
    var at = function (v) { return (100 * v / top).toFixed(2) + '%'; };
    return '<div class="card span-6 lp"><div class="lp-head"><h4 class="po-q">' + title + '</h4></div>' +
      '<div class="am-plot"><span class="am-match" style="left:' + at(100) + '">' + line + ' 100%</span><i class="am-line" style="left:' + at(100) + '" aria-hidden="true"></i>' +
        rows.map(function (r) { return '<div class="am-row"><span>' + r.label + '</span><b>' + r.v + '%</b><span class="am-bar"><i style="width:' + at(r.v) + '"></i><em style="left:' + at(100) + '"></em></span></div>'; }).join('') + '</div>' +
      '<div class="am-foot"><b>' + say + '</b><span>' + tail + '</span></div></div>';
  }
  function effort(id) {
    var q = STORY[id], t = q.tempo, o = q.split || { title: 'Live play and stoppages', centre: ['live', 'ball live'], parts: [['live', 'Ball live', t.live], ['coach', 'Coach stops', t.coach], ['other', 'Other stoppages', t.other]],
      sum: ['Stopped in total', F.num(t.coach + t.other, { dp: 1 }) + ' min'], low: ['Stopped', t.stoppedRate], high: ['Live', t.liveRate], foot: [t.stops + ' coach stops', 'Longest coach stop · ' + t.longest + ' s'] };
    return splitCard(id, o) + (q.beside || beside)(id);
  }
  function beside(id) { var pct = matchOf(id); return againstMatch([{ label: 'Distance', v: pct('distance', 'refMpm') }, { label: 'High-speed running', v: pct('above', 'refHs') }, { label: 'Accelerations + decelerations', v: pct('ad', 'refAd') }]); }
  /* crossing: how close the fastest players came to their own best speed. On the shell of the match card */
  function ownBest(id) {
    var R = B.players.map(function (p) { var m = B.movement(p, id), best = p.data.session.peak; return m && has(m.topSpeed) && has(best) ? { p: p, v: 100 * m.topSpeed / best, s: m.topSpeed } : null; }).filter(Boolean).sort(function (a, b) { return b.v - a.v; });
    var fast = R.slice().sort(function (a, b) { return b.s - a.s; })[0], near = R.filter(function (r) { return r.v >= 90; }).length;
    return bars('Closest to their own best speed', 'Own best', R.slice(0, 3).map(function (r) { return { label: F.join(r.p.name, r.p.pos), v: Math.round(r.v) }; }), 125, near + ' of ' + R.length + ' players reached 90% of their best', 'Fastest · ' + fast.p.name + ', ' + val(fast.s, 'km/h', 1));
  }
  /* warm-up: the two legs beside each other in every landing */
  function landings(id) {
    var S = B.players.map(function (p) { var s = p.data.drills[id]; return s && has(s.liL) ? { p: p, s: s } : null; }).filter(Boolean), avg = function (k) { return B.mean(S.map(function (x) { return x.s[k]; })); };
    var wide = S.slice().sort(function (a, b) { return Math.abs(b.s.liL - b.s.liR) - Math.abs(a.s.liL - a.s.liR); })[0], same = Math.abs(avg('liL') - avg('liR')) < 2 && Math.abs(avg('lkL') - avg('lkR')) < 2, n = B.sum(S.map(function (x) { return x.s.lands; }));
    var pair = function (title, l, r, top) {
      return '<div class="ll-pair"><span>' + title + '</span>' + [['Left', avg(l)], ['Right', avg(r)]].map(function (x) { return '<div class="am-row"><span>' + x[0] + '</span><b>' + val(x[1], '°', 0) + '</b><span class="am-bar"><i style="width:' + (100 * x[1] / top).toFixed(1) + '%"></i></span></div>'; }).join('') + '</div>'; };
    return '<div class="card span-6 lp"><div class="lp-head"><h4 class="po-q">Landing on each leg</h4><span>' + F.join('Squad average', n + ' landings') + '</span></div>' + pair('Knee inward', 'liL', 'liR', 20) + pair('Knee bend', 'lkL', 'lkR', 60) +
      '<div class="am-foot"><b>' + (same ? 'Both legs landed alike' : 'The legs landed differently') + '</b><span>Widest gap · ' + wide.p.name + ', ' + Math.abs(wide.s.liL - wide.s.liR) + '° inward</span></div></div>';
  }
  function splitCard(id, t) {
    var whole = B.mean(B.players.map(function (p) { var m = B.movement(p, id); return m && has(m.distance) ? m.distance / m.min : null; }));
    /* Where the minutes went (the ring), then how much the squad moved in them (the line, 0 to the live rate). Blue is the ball in play; stoppages are greys */
    var parts = t.parts, all = B.sum(parts.map(function (p) { return p[2]; })), liveRate = t.high[1], stoppedRate = t.low[1];
    var R = 45, C2 = 2 * Math.PI * R, gap = C2 / 90, done = 0;                        /* 4° of space between two arcs */
    var top = Math.max(liveRate, stoppedRate, whole), at = function (v) { return 'calc((100% - 7px) * ' + (v / top).toFixed(4) + ')'; };     /* the highest dot ends flush with the line */
    var ring = parts.map(function (p) { var len = C2 * p[2] / all, o = '<circle class="' + p[0] + '" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + Math.max(0.5, len - gap).toFixed(2) + ' ' + C2.toFixed(2) + '" stroke-dashoffset="' + (-done - gap / 2).toFixed(2) + '"><title>' + p[1] + ' · ' + Math.round(100 * p[2] / all) + '%</title></circle>'; done += len; return o; }).join('');
    return '<div class="card span-6 lp"><div class="lp-head"><h4 class="po-q">' + t.title + '</h4><span>' + B.DRILL[id].min + '-minute drill</span></div>' +
        '<div class="lp-time"><div class="lp-ring"><svg viewBox="0 0 100 100" aria-hidden="true">' + ring + '</svg><span><b>' + Math.round(100 * parts[0][2] / all) + '%</b>' + t.centre[1] + '</span></div>' +
        '<div class="lp-keys">' + parts.map(function (p) { return '<div><i class="' + p[0] + '"></i><span>' + p[1] + '</span><b>' + F.num(p[2], { dp: 1 }) + ' min</b></div>'; }).join('') + '<div class="lp-sum"><span>' + t.sum[0] + '</span><b>' + t.sum[1] + '</b></div></div></div>' +
        '<div class="lp-move"><span>Movement rate · m/min</span><div class="lp-track"><span class="run" style="left:' + at(stoppedRate) + ';width:calc((100% - 7px) * ' + ((liveRate - stoppedRate) / top).toFixed(4) + ')"></span><span class="whole" style="left:' + at(whole) + '"><em>Whole drill · ' + Math.round(whole) + '</em></span>' +
          '<span class="pt stop" style="left:' + at(stoppedRate) + '"><em>' + t.low[0] + ' · ' + stoppedRate + '</em></span><span class="pt live" style="left:' + at(liveRate) + '"><em>' + t.high[0] + ' · ' + liveRate + '</em></span></div></div>' +
        '<div class="lp-foot"><b>' + t.foot[0] + '</b><span>' + t.foot[1] + '</span></div></div>';
  }

  /* ---- the squad on one measure: how far each player is from their own normal, on the leg furthest from it.
     Inside the band is measurement noise. Choosing a player puts their figures in the panel beside it; it opens on
     whoever is furthest out. The change is the two rounded angles on screen, so the sum in the panel always works ---- */
  var CUT = { area: 'cut', legs: ['L', 'R'], key: function () { return 'cut_in_knee'; }, title: 'Knee inward at foot plant', events: 'cuts' }, knee = {};                       // the chosen player, per drill: each opens on its own furthest out
  function measureOf(id) { return STORY[id].measure || CUT; }                       // what the drill asks most of: cuts, landings or ball strikes
  function kneeRows(id) {
    var M = measureOf(id);
    return B.players.filter(M.who || function () { return true; }).map(function (p) {
      var best = null;
      M.legs.forEach(function (g) { var k = M.key(g), v = B.drillValue(p, B.DEF[k], id, g), n = B.rowOf(p, k).normalFor(g); if (has(v) && has(n) && (!best || Math.abs(v - n) > Math.abs(best.raw))) best = { g: g, v: v, n: n, raw: v - n }; });
      if (best) { best.by = Math.round(best.v) - parseInt(U.norm(best.n, '°', 0), 10); best.out = Math.abs(best.raw) >= B.NOISE; }
      return { p: p, b: best };
    });
  }
  function delta(v) { return v ? U.signed(v, '°', 0) : '0°'; }
  function kneePanel(id, r) {
    var M = measureOf(id), key = M.key(r.b.g), b = r.b, p = r.p, e = window.BioFindings.furthest(p, key, { drill: B.DRILL[id], leg: b.g });
    return '<div class="kn-panel' + (b.out ? ' out' : '') + '"><span class="eyebrow">' + F.join(p.name, b.g && U.legWord(b.g) + ' leg') + '</span><b class="kn-big">' + delta(b.by) + '</b><span class="kn-what">' + (p.rtp ? 'Change from before the injury' : 'Change from usual') + '</span>' +
      '<div class="kn-rows"><div><span>' + (p.rtp ? 'Before the injury' : 'Usual') + '</span><b>' + U.norm(b.n, '°', 0) + '</b></div><div><span>Drill average</span><b>' + val(b.v, '°', 0) + '</b></div></div>' +
      '<a class="kn-go" href="' + U.repUrl(p.id, M.area, e.i, key) + '">View measured ' + M.events + '<i class="ph ph-caret-right" aria-hidden="true"></i></a></div>';
  }
  function change(id) {
    var M = measureOf(id), rows = kneeRows(id), N = B.NOISE, seen = rows.filter(function (r) { return r.b; }), gone = rows.filter(function (r) { return !r.b; }), out = seen.filter(function (r) { return r.b.out; });
    /* The scale is the band and a little over; a side with a player beyond the band also gets room for their number */
    var side = function (s) { return Math.max.apply(null, [N + 1].concat(out.map(function (r) { return s * r.b.by + 3; }))); }, hi = side(1), lo = -side(-1), y = function (v) { return 100 * (v - lo) / (hi - lo); }, n = rows.length;
    var short = function (p) { return p.code.replace(/^P0?/, ''); }, back = rows.filter(function (r) { return r.p.rtp; }).map(function (r) { return r.p.code; }).join(', ');
    var pick = seen.filter(function (r) { return r.p.id === knee[id]; })[0] || seen.slice().sort(function (a, b) { return Math.abs(b.b.raw) - Math.abs(a.b.raw); })[0]; knee[id] = pick.p.id;
    var names = function (L) { return L.map(function (r) { return r.p.name; }).join(' and '); };
    var plot = '<span class="kn-band" style="bottom:' + y(-N) + '%;height:' + (y(N) - y(-N)) + '%"></span>' + '<span class="kn-zero" style="bottom:' + y(0) + '%"></span>' + [N, 0, -N].map(function (v) { return '<span class="kn-tick" style="bottom:' + y(v) + '%">' + delta(v) + '</span>'; }).join('') + '<span class="kn-tick who">Player</span>' +
      rows.map(function (r, i) {
        var b = r.b, x = 'left:' + (100 * i / n) + '%;width:' + (100 / n) + '%'; if (!b) return '<span class="kn-hit none" style="' + x + '"><span class="kn-marks"><span class="kn-dot" style="bottom:' + y(0) + '%"></span></span><span class="kn-code" title="' + r.p.name + ' · Not measured"><i>' + short(r.p) + '</i></span></span>';
        var tip = r.p.name + ' · ' + (b.g ? U.legWord(b.g) + ' leg · ' : '') + val(b.v, '°', 0) + ', ' + U.normWord(r.p).toLowerCase() + ' ' + U.norm(b.n, '°', 0) + ' · ' + delta(b.by);
        return '<button type="button" class="kn-hit' + (b.out ? ' out' : '') + (r === pick ? ' on' : '') + '" data-knee="' + r.p.id + '" aria-pressed="' + (r === pick) + '" data-tip="' + tip + '" aria-label="' + tip + '" style="' + x + '"><span class="kn-marks"><span class="kn-stem" style="bottom:' + Math.min(y(0), y(b.by)) + '%;height:' + Math.abs(y(b.by) - y(0)) + '%"></span><span class="kn-dot" style="bottom:' + y(b.by) + '%"></span>' +
          (b.out ? '<b class="kn-num' + (b.by < 0 ? ' below' : '') + '" style="bottom:' + y(b.by) + '%">' + delta(b.by) + '</b>' : '') + '</span><span class="kn-code"><i>' + short(r.p) + '</i></span></button>';
      }).join('');
    return '<div class="card kn"><div class="kn-head"><div><h3 class="po-q">' + M.title + '</h3><span>' + B.DRILL[id].name + ' · Change from usual, ' + (M.who ? 'for the ' + rows.length + ' players who struck the ball' : 'on each player’s most changed leg') + '</span></div><span>' + seen.length + ' measured' + (gone.length ? ' · ' + gone.length + ' not measured' : '') + '</span></div>' +
      '<p class="kn-say">' + (!out.length ? 'Everyone is inside the shaded band.' : (out.length === 1 ? 'Only ' : '') + names(out) + (out.length === 1 ? ' is' : ' are') + ' beyond the shaded band.') + '</p>' +
      '<div class="kn-main"><div class="kn-plot">' + plot + '</div><div id="kneePanel" aria-live="polite">' + kneePanel(id, pick) + '</div></div>' +
      '<div class="kn-foot"><span class="kn-key"><i></i>Measurement noise, ±' + N + '°</span>' + (gone.length ? '<span class="kn-key none"><i></i>Not measured</span>' : '') + '<span>Usual: average from 7 to 4 weeks ago' + (back ? ', or before the injury for ' + back : '') + '</span></div></div>';
  }
  function bindKnee(host, drill) {
    host.addEventListener('click', function (ev) {
      var h = ev.target.closest('[data-knee]'); if (!h) return; knee[drill()] = h.dataset.knee;
      [].forEach.call(host.querySelectorAll('[data-knee]'), function (x) { var on = x === h; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      host.querySelector('#kneePanel').innerHTML = kneePanel(drill(), kneeRows(drill()).filter(function (r) { return r.p.id === h.dataset.knee; })[0]);
    });
    return { current: function () { return knee; }, set: function (v) { knee = v && typeof v === 'object' ? v : {}; } };
  }

  function bind(host) {
    var cur = null;
    function show(i) {
      var box = host.querySelector('[data-story]'); if (!box) return; var id = box.dataset.story, m = i === null ? null : momentsOf(id)[i], img = box.querySelector('.st-still');
      cur = i;
      if (m) { box.querySelector('video').pause(); img.src = m.image; } img.hidden = !m; host.querySelector('.mm').innerHTML = mapOf(id, i);
      box.querySelector('.st-cap').innerHTML = m
        ? '<div><span class="row-title">' + m.title + '</span><span class="row-sub">' + F.join(m.time, m.who.name, m.line) + '</span></div><div class="cluster"><button class="btn sm" type="button" data-whole>Back to the video</button><a class="btn sm primary" href="' + m.href + '">Open ' + m.who.name + '</a></div>'
        : '';
      [].forEach.call(host.querySelectorAll('[data-moment]'), function (b) { var on = m && +b.dataset.moment === i; b.classList.toggle('active', !!on); if (b.classList.contains('st-row')) b.setAttribute('aria-pressed', !!on); });
    }
    host.addEventListener('play', function () { if (cur !== null) show(null); }, true);       // playing leaves a key moment's picture
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-moment]');
      if (b) { var i = +b.dataset.moment; show(cur === i && b.classList.contains('st-row') ? null : i); return; }
      if (e.target.closest('[data-whole]')) show(null);
    });
    return { reset: function () { show(0); }, show: show, current: function () { return cur; } };
  }
  return { has: function (id) { return !!STORY[id]; }, matchOf: matchOf, setup: setup, video: video, mount: mount, effort: effort, change: change, bindKnee: bindKnee, bind: bind };
})();
