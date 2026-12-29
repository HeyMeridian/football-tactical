window.TacScan = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, pos = 'all', who = 'P04', LOW = 0.05;
  /* usual = preseason, scans a second · each game: [receptions, seen by the camera, scans, seconds watched, received on the half-turn] */
  var P = {
    P01: [.38, [20, 12, 27, 67.5, 5], [25, 8, 21, 51.2, 1]], P02: [.41, [19, 13, 31, 79.1, 6], [20, 7, 17, 39.7, 0]], P03: [.34, [14, 7, 17, 43.3, 2], [27, 15, 37, 106.7, 5]], P04: [.27, [18, 6, 5, 33, 3], [25, 3, 3, 21, 3]],
    P05: [.31, [13, 8, 12, 40.9, 2], [16, 8, 18, 53.8, 3]], P06: [.31, [18, 10, 14, 54.2, 3], [15, 8, 18, 55.7, 2]], P07: [.29, [13, 4, 6, 23.1, 1], [15, 8, 15, 61.3, 1]], P08: [.55, [17, 6, 21, 35, 1], [27, 5, 20, 34.3, 3]],
    P09: [.47, [40, 31, 77, 180.3, 13], [25, 12, 37, 82.5, 6]], P10: [.52, [27, 13, 31, 60.8, 6], [28, 12, 36, 79, 5]], P11: [.24, [26, 5, 5, 27.5, 5], [25, 3, 4, 21.7, 1]], P12: [.36, [23, 12, 18, 55.6, 6], [25, 8, 21, 49.2, 3]],
    P13: [.3, [17, 10, 17, 53.9, 1], [23, 14, 38, 111.7, 4]], P14: [.3, [15, 9, 16, 52.9, 5], [19, 7, 15, 50.6, 5]], P15: [.31, [19, 11, 19, 61.5, 3], [19, 6, 17, 43.1, 2]], P16: [.2, [19, 8, 7, 37.2, 6], [14, 7, 11, 52.3, 1]],
    P17: [.29, [19, 11, 17, 59.9, 2], [26, 10, 21, 67.1, 4]], P18: [.26, [17, 14, 19, 80.8, 3], [30, 9, 19, 67.2, 1]], P19: [.27, [16, 10, 14, 57.5, 4], [28, 11, 14, 65.9, 1]]
  }, SEEN = [['10v10', 212, 386], ['11v11', 174, 453]];
  var POS = [['CB', 'Centre-backs', /centre-back/i], ['FB', 'Full-backs', /(left|right)-back/i], ['CM', 'Midfielders', /midfielder/i], ['W', 'Wingers', /winger/i], ['FW', 'Forwards', /striker|forward/i]], ALL = Object.keys(P);
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function group(c) { return POS.filter(function (g) { return g[2].test(player(c).pos); })[0][0]; }        // this app's own positions, so a player is the same everywhere
  function game(c, i) { return P[c][i][2] / P[c][i][3]; }
  function rate(c) { return (P[c][1][2] + P[c][2][2]) / (P[c][1][3] + P[c][2][3]); }
  function both(c, k) { return P[c][1][k] + P[c][2][k]; }
  function low(c) { return P[c][0] - rate(c) > LOW; }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function pct(a, b) { return Math.round(100 * a / b); }
  function n2(v) { return v.toFixed(2); }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }
  function order() { return ALL.slice().sort(function (a, b) { return rate(b) - rate(a); }); }

  /* ---- one who looks, one who does not ---- */
  function two() {
    var L = order(), T = [
      { c: 'P08', img: 'p08_scanning', title: 'Player 8 looks before the ball comes', line: 'Head turned away from the ball, to see who is behind', end: 'Looked', good: true, tag: 'the most' },
      { c: 'P04', img: 'p04_reception', at: 486, title: 'Player 4 receives without looking', line: 'No look before this pass, and the press comes from behind', end: 'No look', good: false, tag: 'the least' }];
    return head('Why a look matters', 'Know what is around you before the ball arrives') + '<div class="grid twv-two">' + T.map(function (w) {
      var cap = (w.at ? F.clock(w.at) + ' · ' : '') + w.title, first = w.good ? L[0] : L[L.length - 1];
      return '<div class="card span-6"><button class="tac-clip" type="button" data-play="' + w.img + '.jpg" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + w.img + '.jpg" alt=""><span class="play"><i class="ph-fill ph-play"></i></span></span></button>' +
        '<div class="trv-t"><span class="tcr-top"><span class="row-title">' + w.title + '</span><span class="tcr-res' + (w.good ? ' yes' : '') + '">' + w.end + '</span></span><span class="row-sub">' + (w.at ? '10v10, ' + F.clock(w.at) + ' · ' : '') + w.line + '</span></div>' +
        '<div class="trv-say"><span>Looks before receiving, both games</span><b>' + n2(rate(w.c)) + ' a second' + (first === w.c ? ', ' + w.tag : '') + '</b></div></div>'; }).join('') + '</div>';
  }

  /* ---- three questions ---- */
  function questions() {
    var mid = median(ALL.map(rate)), top = order()[0], G = POS.map(function (g) { return [g[1], median(ALL.filter(function (c) { return group(c) === g[0]; }).map(rate))]; }).sort(function (a, b) { return b[1] - a[1]; });
    var down = ALL.filter(low).sort(function (a, b) { return (rate(a) - P[a][0]) - (rate(b) - P[b][0]); }), seen = SEEN[0][1] + SEEN[1][1], all = SEEN[0][2] + SEEN[1][2], each = ALL.map(function (c) { return both(c, 1); });
    return '<section class="page-section" id="tscAsk">' + head('Who looks, and how often', 'Both games, ' + ALL.length + ' players') + '<div class="grid">' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Which positions look most?</h4><span class="hf-sub">Looks a second before receiving</span><div class="hf-total"><b>' + n2(mid) + '</b>a second, typical player</div><div class="trv-pair tcr-rows">' + G.map(function (g, i) { return '<div class="am-row"><span>' + g[0] + '</span><b>' + n2(g[1]) + '</b><span class="am-bar"><i class="' + (i ? 'rest' : 'blue') + '" style="width:' + pct(g[1], .6) + '%"></i></span></div>'; }).join('') + '</div>' + foot('Every ' + Math.round(1 / mid) + ' s', 'A typical player looks', n2(rate(top)), 'The most, ' + player(top).name) + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Who looked less than usual?</h4><span class="hf-sub">Against their own preseason</span><div class="hf-total"><b>' + down.length + ' of ' + ALL.length + '</b>players</div><div class="trv-pair">' + down.map(function (c) { return '<div class="am-row"><span>' + player(c).name + '</span><b>' + n2(rate(c)) + '<small class="tsc-was">usually ' + n2(P[c][0]) + '</small></b><span class="am-bar tsc-bar"><i class="blue" style="width:' + pct(rate(c), .6) + '%"></i><u style="left:' + pct(P[c][0], .6) + '%"></u></span></div>'; }).join('') + '</div>' + foot(ALL.length - down.length + ' of ' + ALL.length, 'Close to their usual', '<span class="tsc-line"></span>', 'Usual, preseason') + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">How much could we see?</h4><span class="hf-sub">Receptions close enough to read</span><div class="hf-total"><b>' + pct(seen, all) + '%</b>of receptions</div><div class="trv-pair">' + SEEN.map(function (g) { return '<div class="am-row"><span>' + g[0] + '</span><b>' + g[1] + ' of ' + g[2] + '</b><span class="am-bar"><i class="rest" style="width:' + pct(g[1], g[2]) + '%"></i></span></div>'; }).join('') + '</div>' + foot(Math.min.apply(null, each) + ' to ' + Math.max.apply(null, each), 'Seen per player', 'Not counted', 'The ones too far away') + '</div></div></section>';
  }

  /* ---- every player against their own usual, and the chosen one beside it ---- */
  function panel(c) {
    var p = player(c), d = rate(c) - P[c][0], say = low(c) ? 'Below their usual' : 'Close to their usual';
    return '<div class="kn-panel' + (low(c) ? ' out' : '') + '"><span class="eyebrow">' + p.name + ' · ' + p.pos + '</span><b class="kn-big">' + n2(rate(c)) + '</b><span class="kn-what">looks a second · ' + say.toLowerCase() + '</span><div class="kn-rows">' +
      [['Usually', n2(P[c][0])], ['10v10', n2(game(c, 1))], ['11v11', n2(game(c, 2))], ['Receptions seen', both(c, 1) + ' of ' + both(c, 0)]].map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + '</div><a class="kn-go" href="' + U.playerUrl(p.id) + '&g=tactical">Open ' + p.name + '<i class="ph ph-caret-right" aria-hidden="true"></i></a></div>';
  }
  function players() {
    var L = order().filter(function (c) { return pos === 'all' || group(c) === pos; }), n = L.length, mid = median(ALL.map(rate)), y = function (v) { return (100 * v / .66).toFixed(2); }, down = ALL.filter(low).map(function (c) { return player(c).name; }); if (L.indexOf(who) < 0) who = L[0];
    var open = document.querySelector('#tscAll'), plot = [0, .2, .4, .6].map(function (v) { return '<span class="kn-zero' + (v ? ' soft' : '') + '" style="bottom:' + y(v) + '%"></span><span class="kn-tick" style="bottom:' + y(v) + '%">' + v.toFixed(1) + '</span>'; }).join('') + '<span class="tpr-mid" style="bottom:' + y(mid) + '%"></span><span class="kn-tick who">Player</span>' + L.map(function (c, i) {
      var tip = player(c).name + ' · ' + n2(rate(c)) + ' a second · usually ' + n2(P[c][0]); return '<button type="button" class="kn-hit' + (low(c) ? ' out' : '') + (c === who ? ' on' : '') + '" data-tscwho="' + c + '" aria-pressed="' + (c === who) + '" data-tip="' + tip + '" aria-label="' + tip + '" style="left:' + (100 * i / n) + '%;width:' + (100 / n) + '%"><span class="kn-marks"><span class="kn-stem" style="bottom:0;height:' + y(rate(c)) + '%"></span><span class="tsc-usual" style="bottom:' + y(P[c][0]) + '%"></span><span class="kn-dot" style="bottom:' + y(rate(c)) + '%"></span></span><span class="kn-code"><i>' + c.replace(/^P0?/, '') + '</i></span></button>'; }).join('');
    return head('Every player against their usual', 'Looks a second before receiving, both games') + '<div class="card kn tpr-kn"><div class="kn-head"><div><h4 class="po-q">Looks before receiving</h4><span>Most first</span></div><div class="fchips" role="group" aria-label="Position">' + [['all', 'All']].concat(POS).map(function (g) { return '<button class="fchip' + (g[0] === pos ? ' active' : '') + '" type="button" data-tscpos="' + g[0] + '" aria-pressed="' + (g[0] === pos) + '">' + g[1] + '</button>'; }).join('') + '</div></div>' +
      '<p class="kn-say">' + down.join(' and ') + ' looked less than they usually do.</p><div class="kn-main"><div class="kn-plot">' + plot + '</div><div id="tscPanel" aria-live="polite">' + panel(who) + '</div></div>' +
      '<div class="kn-foot"><span class="tpr-leg"><i class="tsc-dot"></i>Both games</span><span class="tpr-leg"><i class="tsc-dot low"></i>More than ' + n2(LOW) + ' below usual</span><span class="tpr-leg"><i class="tsc-line"></i>Usual, preseason</span><span class="tpr-leg"><i class="dash"></i>Typical player, ' + n2(mid) + '</span><span>Few receptions seen, so check the clips first</span></div></div>' +
      '<details class="card ld-all tpr-all" id="tscAll"' + (open && open.open ? ' open' : '') + '><summary><span><b class="sub-title">Every number, and how it is counted</b><span class="row-sub">Looks, receptions seen and half-turns, ' + n + ' players</span></span><i class="ph ph-caret-down" aria-hidden="true"></i></summary><p class="tsc-how">A look is a turn of the head away from the ball in the 10 seconds before receiving it, or since the player’s last touch. On the half-turn: received with the hips open to the opponent’s goal. A 2020 study (Jordet et al.) found 0.44 looks a second, over a different window, so it is not a target.</p><div class="rpt-tablewrap"><table class="dtable"><thead><tr><th>Player</th>' +
      ['Looks a second', 'Usually', '10v10', '11v11', 'Receptions seen', 'On the half-turn'].map(function (h) { return '<th class="num">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + L.map(function (c) { var p = player(c); return '<tr><td><a class="tac-pl" href="' + U.playerUrl(p.id) + '&g=tactical">' + p.name + '</a> <span class="soft">' + p.pos + '</span></td>' + [n2(rate(c)), n2(P[c][0]), n2(game(c, 1)), n2(game(c, 2)), both(c, 1) + ' of ' + both(c, 0), both(c, 4) + ' of ' + both(c, 1)].map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>';
  }
  function html() { return '<div class="tpr tsc"><section class="page-section">' + two() + '</section>' + questions() + '<section class="page-section" id="tscPlayers">' + players() + '</section></div>'; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tscpos],[data-tscwho]'); if (!t) return; var d = t.dataset;
    if (d.tscpos) { pos = d.tscpos; document.getElementById('tscPlayers').innerHTML = players(); document.querySelector('[data-tscpos="' + pos + '"]').focus({ preventScroll: true }); }
    else { who = d.tscwho; [].forEach.call(document.querySelectorAll('[data-tscwho]'), function (b) { var on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); document.getElementById('tscPanel').innerHTML = panel(who); }
  });
  return { html: html, rate: rate, COUNT: ALL.length, LOW: function () { return ALL.filter(low); } };
})();
