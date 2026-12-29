window.TacOverview = (function () {
  var B = window.BIO, U = window.BioUI, P = window.TacPress, O = window.TacBuild, R = window.TacRuns, W = window.TacWaves.KIND, C = window.TacCross.SHOTS, S = window.TacScan, V = window.TacReview, D = window.TAC_MAPS.deliveries;
  function pct(a, b) { return Math.round(100 * a / b); }
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function url(q) { return 'tactical.html?drill=' + q; }
  function shots(i) { return Object.keys(C).reduce(function (s, c) { return s + C[c][i]; }, 0); }
  function reached(test) { var A = D.filter(test || function () { return true; }); return [A.filter(function (d) { return d[3]; }).length, A.length]; }
  function by(c) { return reached(function (d) { return d[0] === c; }); }
  function of(v) { return v[0] + ' of ' + v[1]; }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function team(t) { return '<span class="tac-dot ' + t.toLowerCase() + '"></span>Team ' + t; }

  /* ---- did each drill work? ---- */
  function drills(badge) {
    var waves = W[0].n + W[1].n, T = P.TEAMS, X = {
      D1: { k: 'warmup', img: 'carrier_draws', q: 'Drew a defender', rows: [['All waves', [W[0].n, waves], 'blue']], more: [W[0].goal + W[1].goal, 'goals in ' + waves + ' waves'] },
      D2: { k: '10v10', img: 'counterpress', q: 'Pressed within 5 s', rows: ['A', 'B'].map(function (t) { return [team(t), [T[t].pressed, T[t].lost], t.toLowerCase()]; }), more: [pct(T.A.won + T.B.won, T.A.lost + T.B.lost) + '%', 'won back within 8 s'] },
      D3: { k: '11v11', img: 'buildup_final', q: 'Got past halfway', rows: ['A', 'B'].map(function (t) { return [team(t), [O.OUT[t].out, O.OUT[t].n], t.toLowerCase()]; }), more: [O.LIVE[1][2] + ' min', 'of coach stops'] },
      D4: { k: 'crossing', img: 'cutback', q: 'Reached an attacker', rows: [['All deliveries', reached(), 'blue']], more: [shots(2), 'goals from ' + shots(0) + ' shots'] }
    };
    return '<section class="page-section">' + head('Did each drill work?', 'Worked = more than half of the attempts, for both teams') + '<div class="tov-four">' + B.drills.map(function (d) {
      var x = X[d.id]; return '<a class="card tov-drill" href="' + url(d.id) + '#tacSub"><span class="thumb"><img src="frames/' + x.img + '.jpg" alt=""></span><span class="tov-top"><span class="row-title">' + d.name + '</span>' + badge(x.k) + '</span><span class="row-sub">' + x.q + '</span><span class="tov-rows">' +
        x.rows.map(function (r) { return '<span class="am-row"><span>' + r[0] + '</span><b>' + pct(r[1][0], r[1][1]) + '%</b><span class="am-bar"><i class="' + r[2] + '" style="width:' + pct(r[1][0], r[1][1]) + '%"></i></span></span>'; }).join('') + '</span><span class="tov-more"><b>' + x.more[0] + '</b> ' + x.more[1] + '</span></a>'; }).join('') + '</div></section>';
  }

  /* ---- what went well, what to work on ---- */
  function points() {
    var T = P.TEAMS, line = P.CUES[0], cut = reached(function (d) { return d[2] === 'C'; }), near = reached(function (d) { return d[2] === 'N'; }), runs = [R.total(2), R.total(1)], low = S.LOW();
    var well = [
      ['Team A presses the touchline pass', of(line[1]), pct(line[1][0], line[1][1]), 'Team B ' + of(line[2]), 'D2&a=pressing#tpCues'],
      ['Team A wins more balls back', of([T.A.won, T.A.lost]), pct(T.A.won, T.A.lost), 'Within 8 s · Team B ' + of([T.B.won, T.B.lost]), 'D2&a=pressing#tpPress'],
      ['Drawing a defender brings more goals', of([W[0].goal, W[0].n]), pct(W[0].goal, W[0].n), 'Without it ' + of([W[1].goal, W[1].n]), 'D1&a=waves#twvAsk'],
      ['Cut-backs reach an attacker', of(cut), pct(cut[0], cut[1]), 'Near post ' + of(near), 'D4&a=deliveries#tcrAsk']];
    var work = [
      ['Team B is slow to press', T.B.first + ' s', pct(T.B.first, 3), 'After losing the ball · Team A ' + T.A.first + ' s', 'D2&a=pressing#tpPress'],
      ['Runs in behind get no pass', of(runs), pct(runs[0], runs[1]), 'Runs found, 11v11', 'D3&a=shape#trnRuns'],
      ['Shots miss the target', of([shots(1), shots(0)]), pct(shots(1), shots(0)), 'On target, crossing', 'D4&a=deliveries#tcrAsk'],
      [low.map(function (c) { return player(c).name; }).join(' and ') + ' look less', of([low.length, S.COUNT]), pct(low.length, S.COUNT), 'Players below their usual', 'scanning#tscAsk']];
    var card = function (title, cls, tag, L, bar) { return '<div class="card span-6 tov-list"><div class="tov-top"><h4 class="po-q">' + title + '</h4><span class="badge ' + cls + '">' + tag + '</span></div>' + L.map(function (p) { return '<a href="' + url(p[4]) + '"><span class="tov-t">' + p[0] + '</span><b>' + p[1] + '</b><i class="ph ph-caret-right" aria-hidden="true"></i><span class="am-bar"><i class="' + bar + '" style="width:' + p[2] + '%"></i></span><small>' + p[3] + '</small></a>'; }).join('') + '</div>'; };
    return '<section class="page-section">' + head('What to take from it', 'Open a line to see where it comes from') + '<div class="grid">' + card('Went well', 'plan', 'Keep', well, 'blue') + card('Needs work', 'partial', 'Work on', work, 'rest') + '</div></section>';
  }

  /* ---- the players of the three reviews ---- */
  function people() {
    var m = P.MOMENTS[0], runs = R.BEHIND.P16, L = [
      ['P11', 'Start', 'plan', 'Ball back in ' + /([\d.]+) s/.exec(m.title)[1] + ' s', url('D2&a=pressing&clip=' + m.at + '#tpVideo')],
      ['P16', 'Start', 'plan', runs[1] + ' runs in behind, the most', url('D3&a=shape#trnRuns')],
      ['P14', 'Start', 'plan', of(by('P14')) + ' reached an attacker', url('D4&a=deliveries&who=P14#tcrMap')],
      ['P13', 'Manage', 'partial', 'Hardest stop of the session', U.playerUrl('p13') + '&g=running&s=movement'],
      ['P05', 'Consider', 'trv-grey', of(by('P05')) + ' reached an attacker', url('D4&a=deliveries&who=P05#tcrMap')],
      ['P04', 'Watch', 'trv-grey', S.rate('P04').toFixed(2) + ' looks a second, the least', url('scanning#tscPlayers')],
      ['P18', 'Watch', 'trv-grey', C.P18[0] + ' shots, ' + (C.P18[2] || 'no') + ' goal', url('D4&a=deliveries#tcrFinish')]];
    return '<section class="page-section">' + head('Players to talk about', 'Before the line-up is set') + '<div class="tov-four">' + L.map(function (r) { var p = player(r[0]); return '<a class="card tov-who" href="' + r[4] + '"><span class="nl-top"><span class="nl-ava">' + r[0] + '</span><span class="nl-who"><b>' + p.name + '</b><span class="nl-pos">' + p.pos + '</span></span></span><span class="tov-fact">' + r[3] + '</span><span class="badge ' + r[2] + '">' + r[1] + '</span></a>'; }).join('') +
      '<a class="card tov-who tov-all" href="players.html"><i class="ph ph-users-three" aria-hidden="true"></i><span class="row-title">Every player</span><span class="tac-go">Open Players <i class="ph ph-arrow-right" aria-hidden="true"></i></span></a></div></section>';
  }

  /* ---- the reviews and the library ---- */
  function watch() {
    var G = [['D2', '10v10'], ['D3', '11v11'], ['D4', 'crossing']], pics = ['back_pass', 'early_release', 'nearpost', 'run_behind'];
    return '<section class="page-section">' + head('Watch it back', 'Step by step, then what it means for the weekend') + '<div class="tov-four">' + G.map(function (g) { var i = V.info(g[1]); return '<a class="card tcl-tile" href="' + url(g[0] + '&a=review#trvSeq') + '"><span class="thumb"><img src="frames/' + i.img + '.jpg" alt=""><span class="play"><i class="ph-fill ph-play"></i></span><span class="dur">' + i.len + ' s</span></span><span class="trv-t"><span class="row-title">' + i.title + '</span><span class="row-sub">' + B.DRILL[g[0]].name + '</span></span></a>'; }).join('') +
      '<a class="card tcl-tile" href="' + url('clips#tacMain') + '"><span class="thumb tov-mosaic">' + pics.map(function (f) { return '<img src="frames/' + f + '.jpg" alt="">'; }).join('') + '</span><span class="trv-t"><span class="row-title">All ' + window.TacClips.COUNT + ' clips</span><span class="row-sub">Every drill</span></span></a></div></section>';
  }
  function html(badge) { return '<div class="tpr trv tov"><h2 class="tov-say">Team A pressed together. Team B reacted late.</h2>' + drills(badge) + points() + people() + watch() + '</div>'; }
  return { html: html };
})();
