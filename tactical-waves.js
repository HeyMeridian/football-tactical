window.TacWaves = (function () {
  var F = MeridianFormat;
  /* n waves · goal · shot (goals included) · lost · range: where the goal rate most likely lies, in % */
  var KIND = [
    { name: 'Drew a defender', cls: 'blue', n: 34, goal: 12, shot: 21, lost: 9, range: [21, 52] },
    { name: 'Passed early or ran on', cls: 'rest', n: 17, goal: 2, shot: 7, lost: 9, range: [3, 34] }
  ], ALL = 51, MIN = 12, SHOT = 6.7, WAVE = 7.9;
  /* x from the middle of the goal, depth from the goal line, as in Crossing. Everyone stands where Sessions has them for the same two pictures (SPOTS in
     drillstory.js). a = attackers, the one on the ball first; b = defenders, goalkeeper first, then the nearest; from, to = the pass; ball = in the picture */
  var TWO = [
    { at: 1101, img: 'carrier_draws', who: 'Players 3, 8 and 9', title: 'Draws a defender, then passes', line: 'Both defenders move across, so the left is free', end: 'Goal', good: true,
      a: [[-4, 27.5], [-17, 25], [14, 21.5]], b: [[-.6, 3], [2.6, 24.4], [4.6, 12.4]], from: [-.4, 26.6], to: [-15.4, 24.8], ball: [-.4, 26.6] },
    { at: 1199, img: 'early_release', who: 'Players 11, 15 and 17', title: 'Passes too early', line: 'The defender has time to read the pass', end: 'Ball lost', good: false,
      a: [[-9.4, 23.2], [9, 19.5], [19, 13.6]], b: [[2.4, 2.8], [1, 14.4], [5.4, 8.4]], from: [-8.6, 22.4], to: [.2, 14.9], ball: [-1.6, 15.8] }
  ];
  function pct(a, b) { return Math.round(100 * a / b); }
  function sum(k) { return KIND.reduce(function (s, x) { return s + x[k]; }, 0); }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }

  /* ---- two waves, two choices ---- */
  function map(w) {
    var dot = function (cls, r) { return function (p) { return '<circle class="' + cls + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/>'; }; };
    return '<svg class="mm-svg" viewBox="-35 -2.6 70 33.6" role="img" aria-label="The half pitch from above at ' + F.clock(w.at) + '"><g class="mm-lines"><path d="M-34 31V0H34V31"/><rect x="-20.15" y="0" width="40.3" height="16.5"/><rect x="-9.15" y="0" width="18.3" height="5.5"/><path d="M-7.3 16.5A9.15 9.15 0 0 0 7.3 16.5M-3.66 0V-1.6H3.66V0"/></g>' +
      '<path class="mm-pass" d="M' + w.from.join(' ') + 'L' + w.to.join(' ') + '"/>' + w.b.map(dot('mm-dot other', 1.15)).join('') + w.a.slice(1).map(dot('mm-dot own', 1.15)).join('') + '<g class="trv-me on">' + dot('', 1.6)(w.a[0]) + '</g>' + dot('mm-ball', .75)(w.ball) + dot('mm-ring', 1.35)(w.ball) + '</svg>';
  }
  function two() {
    return head('Why it pays to draw a defender', 'The same 3v2, two choices', '<span class="mm-key twv-key"><span><i class="own"></i>Attackers (blue)</span><span><i class="other"></i>Defenders (red)</span><span><i class="ball"></i>Ball</span></span>') + '<div class="grid st-side twv-two">' + TWO.map(function (w) {
      var cap = F.join(F.clock(w.at), w.title, w.end), gap = Math.hypot(w.from[0] - w.b[1][0], w.from[1] - w.b[1][1]).toFixed(1) + ' m';
      return '<div class="card span-6"><button class="tac-clip" type="button" data-play="' + w.img + '.jpg" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + w.img + '.jpg" alt=""><span class="play"><i class="ph-fill ph-play"></i></span></span></button>' +
        '<div class="trv-t"><span class="tcr-top"><span class="row-title">' + w.title + '</span><span class="tcr-res' + (w.good ? ' yes' : '') + '">' + w.end + '</span></span><span class="row-sub">' + w.line + '</span></div>' + map(w) +
        '<div class="trv-say"><span>Distance to the first defender</span><b>' + gap + '</b></div><span class="row-sub">' + F.join(F.clock(w.at), w.who) + '</span></div>'; }).join('') + '</div>';
  }

  /* ---- three questions ---- */
  function questions() {
    var d = KIND[0], e = KIND[1], s = ''; for (var i = 0; i < ALL; i++) s += '<i class="' + (i < d.n ? 'hi' : '') + '"></i>';
    var pair = function (k) { return '<div class="trv-pair">' + KIND.map(function (x) { return '<div class="am-row"><span>' + x.name + '</span><b>' + x[k] + ' of ' + x.n + '</b><span class="am-bar"><i class="' + x.cls + '" style="width:' + pct(x[k], x.n) + '%"></i></span></div>'; }).join('') + '</div>'; };
    return '<section class="page-section" id="twvAsk">' + head('Did it work?', ALL + ' waves in ' + MIN + ' min') + '<div class="grid">' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Did they draw a defender?</h4><span class="hf-sub">A block a wave</span><div class="hf-total"><b>' + pct(d.n, ALL) + '%</b>of waves</div><div class="hf-blocks twv-blocks" aria-hidden="true">' + s + '</div>' + foot(d.n + ' of ' + ALL, d.name, e.n, e.name) + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Did it bring more goals?</h4><span class="hf-sub">Waves that ended in a goal</span><div class="hf-total"><b>' + (pct(d.goal, d.n) - pct(e.goal, e.n)) + '</b>points more after drawing one</div>' + pair('goal') + foot(sum('goal') + ' of ' + ALL, 'All waves', 'Small sample', 'Could still be chance') + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Did they keep the ball?</h4><span class="hf-sub">Waves that lost it before a shot</span><div class="hf-total"><b>' + (pct(e.lost, e.n) - pct(d.lost, d.n)) + '</b>points fewer after drawing one</div>' + pair('lost') + foot(sum('lost') + ' of ' + ALL, 'Lost the ball', sum('shot') + ' of ' + ALL, 'Got a shot away') + '</div></div></section>';
  }

  /* ---- every wave, and how long one took ---- */
  function every() {
    var END = [['goal', 'Goal'], ['on', 'Shot, no goal'], ['off', 'Ball lost'], ['none', 'Other']], at = function (v) { return 10 * v + '%'; };
    return '<section class="page-section" id="twvAll">' + head('How every wave ended', 'A block a wave', '<span class="tmt-key tcr-shots twv-ends">' + END.map(function (x) { return '<span><i class="' + x[0] + '"></i>' + x[1] + '</span>'; }).join('') + '</span>') + '<div class="grid"><div class="card span-8 twv-every">' + KIND.map(function (x) {
      var N = [x.goal, x.shot - x.goal, x.lost, x.n - x.shot - x.lost], b = N.map(function (v, i) { return new Array(v + 1).join('<i class="' + END[i][0] + '"></i>'); }).join('');
      return '<div><div class="twv-top"><span>' + x.name + '</span><b>' + x.n + ' waves</b></div><span class="tcr-blocks" style="--n:' + KIND[0].n + '" aria-hidden="true">' + b + '</span><span class="row-sub">' + F.join(N[0] + ' goals', N[1] + ' more shots', N[2] + ' lost', N[3] + ' other') + '</span></div>'; }).join('') + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">How long did a wave take?</h4><span class="hf-sub">A typical wave</span><div class="hf-total"><b>' + WAVE + ' s</b>from start to end</div><div class="tpr-speed twv-time"><div class="lp-track"><span class="run" style="left:0;width:' + at(SHOT) + '"></span><span class="pt a" style="left:' + at(SHOT) + '"><em>Shot · ' + SHOT + ' s</em></span><span class="pt b" style="left:' + at(WAVE) + '"><em>End</em></span></div><div class="tpr-axis"><span>0</span><span>Seconds</span><span>10</span></div></div>' +
      foot(ALL + ' waves', 'In ' + MIN + ' min', 'Every ' + Math.round(60 * MIN / ALL) + ' s', 'A new wave') + '</div></div>' +
      '<details class="card ld-all tpr-all"><summary><span><b class="sub-title">Every number</b><span class="row-sub">Both kinds of wave, with the likely range of the goal rate</span></span><i class="ph ph-caret-down" aria-hidden="true"></i></summary><div class="rpt-tablewrap"><table class="dtable"><thead><tr><th>Kind of wave</th>' + ['Waves', 'Goals', 'Goal rate', 'Likely range', 'Shots', 'Ball lost'].map(function (h) { return '<th class="num">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      KIND.map(function (x) { return '<tr><td>' + x.name + '</td>' + [x.n, x.goal, pct(x.goal, x.n) + '%', x.range[0] + ' to ' + x.range[1] + '%', x.shot, x.lost].map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details></section>';
  }
  function html() { return '<div class="tpr"><section class="page-section" id="twvTwo">' + two() + '</section>' + questions() + every() + '</div>'; }
  return { html: html, TWO: TWO, KIND: KIND };
})();
