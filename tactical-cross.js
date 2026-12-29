window.TacCross = (function () {
  var F = MeridianFormat, B = window.BIO, U = window.BioUI, L = window.TAC_MAPS.deliveries, D = window.TacDraw, kind = 'all', who = new URLSearchParams(location.search).get('who');
  if (!L.some(function (d) { return d[0] === who; })) who = null;               // a link can open the map on one player (?who=P14)
  var KIND = [['C', 'Cut-back'], ['F', 'Far post'], ['S', 'In front of goal'], ['N', 'Near post']];
  /* shots, on target, goals */
  var SHOTS = { P09: [5, 3, 1], P18: [5, 2, 0], P12: [4, 0, 0], P16: [4, 1, 0], P14: [3, 3, 1], P13: [3, 2, 0], P19: [2, 1, 1], P17: [2, 1, 0], P08: [2, 0, 0] };
  /* the six pictures of Player 13, in the order of TAC_MAPS: each one shows what is recorded for that ball */
  var P13 = [[3, 'Pulled back from the byline'], [8, 'Headed at the far post'], [5, 'Met in front of goal'], [6, 'Gathered by the goalkeeper'], [9, 'Blocked by the first defender'], [7, 'Too long for the runner']];
  function player(c) { return B.players.filter(function (p) { return p.code === c; })[0]; }
  function pct(a, b) { return Math.round(100 * a / b); }
  function got(A) { return A.filter(function (d) { return d[3]; }).length; }
  function kindName(k) { return KIND.filter(function (x) { return x[0] === k; })[0][1]; }
  function sum(i) { return Object.keys(SHOTS).reduce(function (s, c) { return s + SHOTS[c][i]; }, 0); }
  function head(title, sub, right) { return '<div class="sec-head"><h3 class="sec-title">' + title + '</h3><span class="soft">' + sub + '</span>' + (right ? '<span class="snap-right">' + right + '</span>' : '') + '</div>'; }
  function foot(l, ls, r, rs) { return '<div class="hf-foot"><div><b>' + l + '</b><span>' + ls + '</span></div><div><b>' + r + '</b><span>' + rs + '</span></div></div>'; }

  /* ---- every delivery, and who played it ---- */
  function map() {
    var K = kind === 'all' ? L : L.filter(function (d) { return d[2] === kind; }), codes = {}; L.forEach(function (d) { codes[d[0]] = 1; });
    var rows = Object.keys(codes).map(function (c) { var m = K.filter(function (d) { return d[0] === c; }); return [c, got(m), m.length]; }).sort(function (a, b) { return b[1] - a[1] || a[2] - b[2] || a[0].localeCompare(b[0]); }), most = Math.max.apply(null, rows.map(function (r) { return r[2]; }));
    var now = K.filter(function (d) { return !who || d[0] === who; }), label = F.join(who && player(who).name, kind === 'all' ? 'Every kind' : kindName(kind));
    return head('Where the deliveries went', now.length ? F.join(label, got(now) + ' of ' + now.length + ' reached an attacker first') : F.join(label, 'none played')) + '<div class="tzn-ask"><div class="fchips" role="group" aria-label="Kind of delivery">' + [['all', 'All ' + L.length]].concat(KIND).map(function (k) { return '<button class="fchip' + (k[0] === kind ? ' active' : '') + '" type="button" data-tcrkind="' + k[0] + '" aria-pressed="' + (k[0] === kind) + '">' + k[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="grid"><div class="card span-8 at-card"><div class="rf-title"><span class="at-key tcr-key"><span><i class="yes"></i>Reached an attacker first</span><span><i class="ph ph-x"></i>Did not</span></span><span class="rf-dir">Attacking <i class="ph ph-arrow-up"></i></span></div><div class="tac-pitch tcr-pitch">' + D.crossing(L, function (d) { return now.indexOf(d) < 0; }) + '</div></div>' +
      '<div class="card span-4 lp tbd-who"><div class="lp-head"><h4 class="po-q">Who delivered?</h4>' + (who ? '<button class="tbd-all" type="button" data-tcrwho="">Show all</button>' : '<span>' + rows.length + ' players</span>') + '</div><div class="tbd-list tcr-list">' + rows.map(function (r) { var p = player(r[0]), dim = who && who !== r[0]; return '<button type="button" data-tcrwho="' + r[0] + '" aria-pressed="' + (r[0] === who) + '"><span class="tzn-name">' + p.name + '<small>' + p.pos + '</small></span><span class="am-bar"><i class="' + (dim ? 'rest' : 'blue') + ' trn-all" style="width:' + (100 * r[2] / most).toFixed(0) + '%"></i><i class="' + (dim ? 'rest' : 'blue') + '" style="width:' + (100 * r[1] / most).toFixed(0) + '%"></i></span><b>' + r[1] + '<em> of ' + r[2] + '</em></b></button>'; }).join('') + '</div>' +
      '<div class="am-foot"><b>Reached, of all deliveries</b><span>' + (kind === 'all' ? 'Every kind' : kindName(kind)) + '</span></div></div></div>';
  }

  /* ---- three questions ---- */
  function questions() {
    var g = got(L), side = function (s) { var A = L.filter(function (d) { return d[1] === s; }); return [got(A), A.length]; }, R = side('R'), Lf = side('L'), kinds = KIND.map(function (k) { var A = L.filter(function (d) { return d[2] === k[0]; }); return [k[1], got(A), A.length]; }).sort(function (a, b) { return b[1] / b[2] - a[1] / a[2]; });
    var bar = function (l, a, b, c) { return '<div class="am-row"><span>' + l + '</span><b>' + a + ' of ' + b + '</b><span class="am-bar"><i class="' + c + '" style="width:' + pct(a, b) + '%"></i></span></div>'; }, s = sum(0), t = sum(1), goals = sum(2);
    var step = function (l, n, c) { return '<div class="am-row"><span>' + l + '</span><b>' + n + '</b><span class="am-bar"><i class="' + c + '" style="width:' + pct(n, s) + '%"></i></span></div>'; }, scorers = Object.keys(SHOTS).filter(function (c) { return SHOTS[c][2]; }).length;
    return '<section class="page-section" id="tcrAsk">' + head('Deliveries and finishing', L.length + ' deliveries and ' + s + ' shots in 15 min') + '<div class="grid">' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Which delivery worked best?</h4><span class="hf-sub">Reached an attacker first</span><div class="hf-total"><b>' + pct(g, L.length) + '%</b>of all deliveries</div><div class="trv-pair tcr-rows">' + kinds.map(function (k, i) { return bar(k[0], k[1], k[2], i ? 'rest' : 'blue'); }).join('') + '</div>' + foot(g + ' of ' + L.length, 'All kinds', L.length - g, 'Defender or keeper first') + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">Did one side work better?</h4><span class="hf-sub">Reached an attacker first, by side</span><div class="hf-total"><b>' + (pct(R[0], R[1]) - pct(Lf[0], Lf[1])) + '</b>points better from the right</div><div class="trv-pair">' + bar('From the right', R[0], R[1], 'blue') + bar('From the left', Lf[0], Lf[1], 'rest') + '</div>' + foot(pct(R[0], R[1]) + '%', 'From the right', pct(Lf[0], Lf[1]) + '%', 'From the left') + '</div>' +
      '<div class="card span-4 po-card hf"><h4 class="po-q">What came of the shots?</h4><span class="hf-sub">Every shot in the drill</span><div class="hf-total"><b>' + pct(t, s) + '%</b>on target</div><div class="trv-pair">' + step('Shots', s, 'rest') + step('On target', t, 'blue') + step('Goals', goals, 'blue') + '</div>' + foot(goals + ' goals', scorers + ' different scorers', '1 in ' + Math.round(s / goals), 'Shots that went in') + '</div></div></section>';
  }

  /* ---- who finished: a block a shot ---- */
  function finish() {
    var C = Object.keys(SHOTS).sort(function (a, b) { return SHOTS[b][0] - SHOTS[a][0] || SHOTS[b][2] - SHOTS[a][2] || SHOTS[b][1] - SHOTS[a][1]; }), top = SHOTS[C[0]][0];
    return '<section class="page-section" id="tcrFinish">' + head('Who finished?', 'A block a shot, by player', '<span class="tmt-key tcr-shots"><span><i class="goal"></i>Goal</span><span><i class="on"></i>On target</span><span><i class="off"></i>Off target</span></span>') + '<div class="grid"><div class="card span-8 lp tcr-finish">' + C.map(function (c) { var p = player(c), v = SHOTS[c], b = ''; for (var i = 0; i < v[0]; i++) b += '<i class="' + (i < v[2] ? 'goal' : i < v[1] ? 'on' : 'off') + '"></i>';
        return '<a href="' + U.playerUrl(p.id) + '&g=tactical"><span class="nl-ava">' + c + '</span><span class="tzn-name">' + p.name + '<small>' + p.pos + '</small></span><span class="tcr-blocks" style="--n:' + top + '" aria-hidden="true">' + b + '</span><span>' + v[1] + ' of ' + v[0] + ' on target</span><b>' + (v[2] ? v[2] + (v[2] === 1 ? ' goal' : ' goals') : '–') + '</b></a>'; }).join('') + '</div>' +
      '<div class="span-4 at-split">' + [['cutback', 20, 'Cut-back, attacker first'], ['nearpost', 629, 'Near post, defender first']].map(function (c) { var cap = F.join(F.clock(c[1]), c[2]); return '<button class="card tac-clip tcr-clip" type="button" data-play="' + c[0] + '.jpg" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + c[0] + '.jpg" alt="" loading="lazy"><span class="play"><i class="ph-fill ph-play"></i></span></span><span class="trv-t"><span class="row-title">' + c[2] + '</span><span class="row-sub">' + F.clock(c[1]) + '</span></span></button>'; }).join('') + '</div></div></section>';
  }
  function one() {
    var A = L.filter(function (d) { return d[0] === 'P13'; }), p = player('P13');
    return '<section class="page-section">' + head(p.name + ', ball by ball', F.join(p.pos, got(A) + ' of ' + A.length + ' reached an attacker first'), '<a class="tac-golink" href="' + U.playerUrl(p.id) + '&g=tactical">Open ' + p.name + ' <i class="ph ph-arrow-right"></i></a>') + '<div class="tcr-six">' + A.map(function (d, i) { var img = 'p13_delivery_0' + P13[i][0] + '.jpg', cap = F.join(p.name, 'Delivery ' + (i + 1), kindName(d[2]), P13[i][1]); return '<button class="card tac-clip tcr-ball" type="button" data-play="' + img + '" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + img + '" alt="" loading="lazy"><span class="play"><i class="ph-fill ph-play"></i></span></span><span class="trv-t"><span class="tcr-top"><span class="row-title">' + (i + 1) + ' · ' + kindName(d[2]) + '</span><span class="tcr-res' + (d[3] ? ' yes' : '') + '">' + (d[3] ? 'Reached' : 'Not reached') + '</span></span><span class="row-sub">' + P13[i][1] + '</span></span></button>'; }).join('') + '</div></section>';
  }
  function html() { return '<div class="tpr"><section class="page-section" id="tcrMap">' + map() + '</section>' + questions() + finish() + one() + '</div>'; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tcrkind],[data-tcrwho]'); if (!t) return; var d = t.dataset, sel;
    if (d.tcrkind) { kind = d.tcrkind; sel = '[data-tcrkind="' + kind + '"]'; } else { sel = '[data-tcrwho="' + (d.tcrwho || who) + '"]'; who = !d.tcrwho || who === d.tcrwho ? null : d.tcrwho; }
    document.getElementById('tcrMap').innerHTML = map(); var b = document.querySelector(sel); if (b) b.focus({ preventScroll: true });
  });
  return { html: html, SHOTS: SHOTS };
})();
