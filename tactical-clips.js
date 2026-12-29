window.TacClips = (function () {
  var F = MeridianFormat, B = window.BIO, R = window.TacReview, DRILL = [['D1', 'warmup'], ['D2', '10v10'], ['D3', '11v11'], ['D4', 'crossing']];
  /* where a clip is explained: the view opens on that very moment (&clip=, or the part of the page that shows it) */
  var GO = {
    'D1c1101': ['waves#twvTwo', '3v2 waves'], 'D1c1199': ['waves#twvTwo', '3v2 waves'],
    'D2c12': ['pressing&clip=12#tpVideo', 'Pressing'], 'D2c15': ['pressing&clip=15#tpVideo', 'Pressing'], 'D2c380': ['pressing&clip=380#tpVideo', 'Pressing', 'Not closed down within 2 s'], 'D2c486': [null, 'Scanning', 'The press comes from behind'],
    'D3c333': ['buildup&clip=333#tbdOne', 'Build-up', 'Lost to a tackle after 4 passes'], 'D3c633': ['shape#trnClips', 'Shape and runs', 'Where each line stood when play stopped'],
    'D4c20': ['deliveries#tcrFinish', 'Deliveries'], 'D4c629': ['deliveries#tcrFinish', 'Deliveries']
  }, LOOK = ['D2c486', 'D3c333'];                              // worth a review: the old library's own marks
  var L = []; DRILL.forEach(function (d) {
    var own = d[0] === 'D1' ? window.TacWaves.TWO.map(function (w) { return { id: 'c' + w.at, at: w.at, img: w.img, title: w.title, sub: w.end, line: w.line }; }) : R.library(d[1]);
    own.forEach(function (c) { var k = d[0] + c.id, g = GO[k] || ['review&clip=' + c.at + '#trvSeq', 'Tactical review']; L.push({ key: k, id: c.id, drill: d[0], game: d[1], at: c.at, img: c.img, title: c.title, sub: c.sub, line: c.line || g[2], look: LOOK.indexOf(k) > -1, href: 'tactical.html?drill=' + (g[0] ? d[0] + '&a=' + g[0] : 'scanning#tacMain'), go: g[1] }); });
  });
  var drill = 'all', state = 'all', on = L[0].key, open = false;
  function of(c) { var m = R.memo(c.game); return m[c.id] || (m[c.id] = {}); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clip(k) { return L.filter(function (c) { return c.key === k; })[0]; }
  function pool() { return L.filter(function (c) { return drill === 'all' || c.drill === drill; }); }
  function shown() { return pool().filter(function (c) { return state === 'all' || (state === 'todo' ? !of(c).done : of(c).save); }); }
  function chips(attr, O, now, label) { return '<div class="fchips" role="group" aria-label="' + label + '">' + O.map(function (x) { return '<button class="fchip' + (x[0] === now ? ' active' : '') + '" type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (x[0] === now) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }

  function bar() {
    var P = pool(), n = function (f) { return P.filter(f).length; };
    return chips('tcldrill', [['all', 'All drills']].concat(B.drills.map(function (d) { return [d.id, d.name]; })), drill, 'Drill') +
      chips('tclstate', [['all', 'All ' + P.length], ['todo', 'To review ' + n(function (c) { return !of(c).done; })], ['saved', 'Saved ' + n(function (c) { return of(c).save; })]], state, 'Which clips');
  }
  function tile(c) {
    var m = of(c), marks = (m.save ? '<i class="ph-fill ph-bookmark-simple" aria-label="Saved"></i>' : '') + (m.note ? '<i class="ph-fill ph-note-pencil" aria-label="Has a note"></i>' : '') + (m.done ? '<i class="ph-fill ph-check-circle" aria-label="Reviewed"></i>' : '');
    return '<button class="card tcl-tile' + (c.key === on ? ' on' : '') + '" type="button" data-tcl="' + c.key + '" aria-pressed="' + (c.key === on) + '"><span class="thumb"><img src="frames/' + c.img + '.jpg" alt="" loading="lazy"><span class="dur">' + F.clock(c.at) + '</span></span><span class="trv-t"><span class="row-title">' + c.title + '</span><span class="tcl-sub"><span class="row-sub">' + c.sub + '</span>' + (marks ? '<span class="tcl-marks">' + marks + '</span>' : c.look ? '<span class="tcl-look">Worth a review</span>' : '') + '</span></span></button>';
  }
  function list() {
    var S = shown(); if (!S.length) return '<div class="card"><p class="trv-none">' + (state === 'saved' ? 'No saved clips. Choose Save on a clip to keep it here.' : 'Every clip is reviewed.') + '</p></div>';
    return B.drills.map(function (d) { var G = S.filter(function (c) { return c.drill === d.id; }); return !G.length ? '' : '<div class="tcl-group"><div class="tcl-head"><h3 class="sub-title">' + d.name + '</h3><span class="row-sub">' + G.length + (G.length === 1 ? ' clip' : ' clips') + '</span></div><div class="tcl-tiles">' + G.map(tile).join('') + '</div></div>'; }).join('');
  }
  function side() {
    var c = clip(on), m = of(c), S = shown(), i = S.indexOf(c), cap = F.join(F.clock(c.at), c.title);
    var btn = function (k, v, icon, a, b) { return '<button class="btn sm trv-on" type="button" data-tcldo="' + k + '" aria-pressed="' + !!v + '"><i class="ph' + (v ? '-fill' : '') + ' ph-' + icon + '" aria-hidden="true"></i>' + (v ? b : a) + '</button>'; }, step = function (n, icon, label) { return '<button class="icon-btn" type="button" data-tclstep="' + n + '" aria-label="' + label + '"' + (i < 0 || !S[i + n] ? ' disabled' : '') + '><i class="ph ph-caret-' + icon + '" aria-hidden="true"></i></button>'; };
    return '<div class="tcl-top"><span class="eyebrow">' + F.join(B.DRILL[c.drill].name, F.clock(c.at)) + '</span><span class="tcl-step">' + step(-1, 'left', 'Previous clip') + '<span>' + (i < 0 ? '–' : i + 1) + ' of ' + S.length + '</span>' + step(1, 'right', 'Next clip') + '</span></div>' +
      '<button class="tac-clip" type="button" data-play="' + c.img + '.jpg" data-cap="' + cap + '" aria-label="Watch ' + cap + '"><span class="thumb"><img src="frames/' + c.img + '.jpg" alt=""><span class="play"><i class="ph-fill ph-play"></i></span></span></button>' +
      '<div class="trv-t"><h3 class="po-q">' + c.title + '</h3><span class="row-sub">' + F.join(c.sub, c.line) + '</span>' + (c.look ? '<span class="badge review">Worth a review</span>' : '') + (m.note && !open ? '<p>' + esc(m.note) + '</p>' : '') +
      (open ? '<form data-tclform><textarea class="input" rows="3" maxlength="280" aria-label="Note on ' + c.title + '" placeholder="Note for the staff">' + esc(m.note || '') + '</textarea><div class="cluster"><button class="btn sm primary" type="submit">Save note</button><button class="btn sm" type="button" data-tcldo="note">Cancel</button></div></form>' : '') + '</div>' +
      '<div class="cluster">' + btn('save', m.save, 'bookmark-simple', 'Save', 'Saved') + btn('note', m.note, 'note-pencil', 'Add a note', 'Edit note') + btn('done', m.done, 'check-circle', 'Mark reviewed', 'Reviewed') + '</div>' +
      '<a class="tac-go" href="' + c.href + '">See it in ' + c.go + ' <i class="ph ph-arrow-right" aria-hidden="true"></i></a>';
  }
  function html() {
    if (shown().indexOf(clip(on)) < 0 && shown().length) on = shown()[0].key;
    return '<div class="sec-head"><h2 class="sec-title">Clips</h2><span class="soft">' + L.length + ' tactical moments from the session, drill by drill</span></div><div class="tpr trv tcl"><div class="tcl-bar" id="tclBar">' + bar() + '</div><div class="grid"><div class="span-8" id="tclList">' + list() + '</div><div class="span-4"><div class="card tcl-side" id="tclSide" aria-live="polite">' + side() + '</div></div></div></div>';
  }
  function put(sel) { ['Bar', 'List', 'Side'].forEach(function (k) { document.getElementById('tcl' + k).innerHTML = { Bar: bar, List: list, Side: side }[k](); }); var b = sel && document.querySelector(sel); if (b) b.focus({ preventScroll: true }); }
  function first() { var S = shown(); open = false; if (S.length && S.indexOf(clip(on)) < 0) on = S[0].key; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tcl],[data-tcldrill],[data-tclstate],[data-tcldo],[data-tclstep]'); if (!t) return; var d = t.dataset;
    if (d.tcl) { on = d.tcl; open = false; put('[data-tcl="' + on + '"]'); }
    else if (d.tcldrill) { drill = d.tcldrill; first(); put('[data-tcldrill="' + drill + '"]'); }
    else if (d.tclstate) { state = d.tclstate; first(); put('[data-tclstate="' + state + '"]'); }
    else if (d.tclstep) { var S = shown(), n = S[S.indexOf(clip(on)) + +d.tclstep]; if (n) { on = n.key; open = false; put('[data-tclstep="' + d.tclstep + '"]'); document.querySelector('[data-tcl="' + on + '"]').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }
    else if (d.tcldo === 'note') { open = !open; put(open ? '[data-tclform] textarea' : '[data-tcldo="note"]'); }
    else { var c = clip(on), m = of(c); m[d.tcldo] = !m[d.tcldo]; R.save(c.game); put('[data-tcldo="' + d.tcldo + '"]'); }
  });
  document.addEventListener('submit', function (e) { var f = e.target.closest('[data-tclform]'); if (!f) return; e.preventDefault(); var c = clip(on); of(c).note = f.querySelector('textarea').value.trim(); open = false; R.save(c.game); put('[data-tcldo="note"]'); });
  return { html: html, COUNT: L.length };
})();
