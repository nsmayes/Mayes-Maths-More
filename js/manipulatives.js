/* Mayes Maths & More — hands-on maths for Years 1 to 3: things children move themselves, the way they would in class.
   Aids beside a question (the child's own working; the answer still goes in the usual box):
     ten frame (number bonds), base-ten blocks (place value, and exchanging in column addition and subtraction),
     arrays (times tables) and a purse (counting coins and counting up for change).
   Answers made by hand (marked like any other answer):
     set the clock, make an amount with coins, build a pictogram or bar chart.
   Shading fractions of a shape and completing a symmetric pattern use the shading grid (widgets.js); this file adds
   their questions for Years 1 and 2, and "Show me how" for every shading grid.
   Each one has "Show me how", which does it step by step, the way a child should. */
(function (G) {
  'use strict';
  var OM = G.OM, V = OM.V, K = OM.kit, W = OM.W, C = V.colors, doc = G.document;
  var M = OM.manip = {};

  // ---------- shared pieces ----------
  function foot(start) { return '<div class="nl-foot"><div class="mp-sayrow">' + OM.sayStatusBtn() + '<p class="nl-status mp-status">' + start + '</p></div><span class="nl-tools mp-tools"></span></div>'; }
  function status(root, words) { var s = root.querySelector('.mp-status'); if (s) s.textContent = words; }
  function sfx() { if (OM.sfx && OM.sfx.tap) OM.sfx.tap(); }
  function busy(root) { return root.classList.contains('mp-busy'); }
  // a step-by-step player: steps are functions run one after another; it stops if the question is left or replayed
  function play(root, steps, wait, done) {
    var token = {}; root.mpToken = token; root.classList.add('mp-busy');
    var i = 0;
    (function next() {
      if (root.mpToken !== token || !root.isConnected) return;
      if (i >= steps.length) { root.classList.remove('mp-busy'); root.mpToken = null; if (done) done(); return; }
      steps[i++](); G.setTimeout(next, typeof wait === 'function' ? wait(i) : wait);
    })();
  }
  function btn(act, words, extra) { return '<button type="button" class="btn ghost small mp-btn" data-mp="' + act + '"' + (extra || '') + '>' + words + '</button>'; }
  // a coin drawn on its own, sized a little like the real thing: copper 1p and 2p, silver 5p to 50p (20p and 50p
  // with seven sides), and the gold £1 and two-colour £2
  function coinSVG(p, w) {
    var size = { 1: .72, 2: .9, 5: .66, 10: .86, 20: .78, 50: .94, 100: .86, 200: 1 }[p] || .8, R = 22 * size, fill = p <= 2 ? '#c8763f' : p <= 50 ? '#d7dbe0' : p === 100 ? '#e6b93c' : '#d7dbe0', edge = p <= 2 ? '#8d4a22' : p <= 50 ? '#8b939c' : '#a8801c', shape;
    if (p === 20 || p === 50) { var pts = []; for (var i = 0; i < 7; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 7; pts.push((24 + Math.cos(a) * R).toFixed(1) + ',' + (24 + Math.sin(a) * R).toFixed(1)); } shape = '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + edge + '" stroke-width="2" stroke-linejoin="round"/>'; }
    else shape = '<circle cx="24" cy="24" r="' + R + '" fill="' + fill + '" stroke="' + edge + '" stroke-width="2"/>' + (p === 200 ? '<circle cx="24" cy="24" r="' + R * .62 + '" fill="#e6b93c" stroke="#a8801c" stroke-width="1"/>' : '');
    var label = p >= 100 ? '£' + p / 100 : p + 'p';
    return '<svg viewBox="0 0 48 48" width="' + (w || 50) + '" height="' + (w || 50) + '" aria-hidden="true">' + shape + '<text x="24" y="28.5" text-anchor="middle" font-size="' + (label.length > 2 ? 11 : 13) + '" font-weight="700" fill="' + (p <= 2 ? '#fff' : '#2d2a26') + '" font-family="inherit">' + label + '</text></svg>';
  }
  function pence(p) { return p >= 100 ? '£' + (p % 100 ? (p / 100).toFixed(2) : p / 100) : p + 'p'; }
  M.handlers = {};
  M.players = {};
  if (doc) doc.addEventListener('click', function (e) {
    var el = e.target; if (!el || !el.closest) return;
    var b = el.closest('[data-mp]'); if (!b) return;
    var root = b.closest('.manip'); if (!root || busy(root) || root.mpDragged) return;
    var h = M.handlers[root.getAttribute('data-type')]; if (!h) return;
    e.preventDefault(); h(root, b.getAttribute('data-mp'), b); sfx();
  });

  // =====================================================================================================
  // 1. TEN FRAME: number bonds to 10 and 20. "fill": tap the empty spaces; "take": tap counters to take them away.
  V.tenFrame = function (o) {
    return '<div class="manip mp-frame" data-type="frame" data-total="' + o.total + '" data-given="' + o.given + '" data-mode="' + o.mode + '"><div class="mp-pic"></div>' +
      foot(o.mode === 'take' ? 'Tap counters to take ' + o.given + ' away.' : 'Tap the empty spaces to fill the frame.') + '</div>';
  };
  function frameDraw(root) {
    var d = root.dataset, tot = +d.total, given = +d.given, take = d.mode === 'take', on = root.mpOn || (root.mpOn = []), counted = root.mpCount || (root.mpCount = []), h = '';
    var gone = take ? on.length : 0, counting = take && gone === given;
    for (var f = 0; f < tot / 10; f++) {
      h += '<div class="tf">';
      for (var c = 0; c < 10; c++) {
        var i = f * 10 + c, mine = on.indexOf(i) >= 0, full = take ? !mine : (i < given || mine), n = counted.indexOf(i);
        h += '<button type="button" class="tf-cell' + (full ? ' full' : '') + (take && mine ? ' gone' : '') + (!take && mine ? ' added' : '') + (!take && i < given ? ' given' : '') + (n >= 0 ? ' counted' : '') + '" data-mp="cell" data-i="' + i + '" aria-label="' + (full ? (n >= 0 ? 'counted ' + (n + 1) : 'counter') : 'empty space') + '">' + (n >= 0 ? '<b>' + (n + 1) + '</b>' : '') + '</button>';
      }
      h += '</div>';
    }
    root.querySelector('.mp-pic').innerHTML = h;
    var added = on.length;
    if (take) {
      var left = tot - gone;
      // first take the counters away, then count the ones that are left by tapping each one
      status(root, gone > given ? 'You have taken away too many: tap one to put it back.' :
        !counting ? (gone ? 'You have taken away ' + gone + '. Take away ' + (given - gone) + ' more.' : 'Tap counters to take ' + given + ' away.') :
        !counted.length ? 'You have taken away ' + given + '. Now count the counters that are left: tap each one.' :
        counted.length < left ? 'You have counted ' + counted.length + '. Keep going.' : 'You counted every counter that is left. Write how many in the box.');
    }
    else status(root, given + added === tot ? 'The frame is full! Count the blue counters you added.' : added ? 'You have added ' + added + '. Keep going until it is full.' : 'Tap the empty spaces to fill the frame.');
    root.querySelector('.mp-tools').innerHTML = added || counted.length ? btn('clear', 'Start again') : '';
  }
  M.handlers.frame = function (root, act, b) {
    var on = root.mpOn || (root.mpOn = []), counted = root.mpCount || (root.mpCount = []), d = root.dataset, take = d.mode === 'take';
    if (act === 'clear') { root.mpOn = []; root.mpCount = []; }
    else if (act === 'cell') {
      var i = +b.getAttribute('data-i'), k = on.indexOf(i);
      if (!take) { if (i < +d.given) return; if (k >= 0) on.splice(k, 1); else on.push(i); }
      else if (k >= 0) { on.splice(k, 1); root.mpCount = []; } // put a counter back
      else if (on.length < +d.given) on.push(i); // still taking away
      else { var c = counted.indexOf(i); if (c < 0) counted.push(i); else counted.splice(c, 1); } // counting what is left
    }
    frameDraw(root);
  };
  M.players.frame = function (root, done) {
    var d = root.dataset, tot = +d.total, given = +d.given, take = d.mode === 'take', steps = [];
    root.mpOn = []; root.mpCount = []; frameDraw(root);
    steps.push(function () { status(root, take ? 'Start with ' + tot + '. Take away ' + given + ', then count what is left.' : 'Start with ' + given + '. Count on as you fill each space.'); });
    if (take) {
      for (var k = 0; k < given; k++) (function (k) { steps.push(function () { root.mpOn.push(tot - 1 - k); frameDraw(root); status(root, (k + 1) + ' taken away…'); }); })(k);
      steps.push(function () { status(root, 'Now count the counters that are left.'); });
      for (var j = 0; j < tot - given; j++) (function (j) { steps.push(function () { root.mpCount.push(j); frameDraw(root); status(root, String(j + 1)); }); })(j);
      steps.push(function () { status(root, tot + ' take away ' + given + ' leaves ' + (tot - given) + '.'); });
    } else {
      for (var m = 0; m < tot - given; m++) (function (m) { steps.push(function () { root.mpOn.push(given + m); frameDraw(root); status(root, String(given + m + 1)); }); })(m);
      steps.push(function () { frameDraw(root); status(root, given + ' and ' + (tot - given) + ' make ' + tot + '.'); });
    }
    play(root, steps, tot > 10 ? 450 : 650, done);
  };

  // =====================================================================================================
  // 2 and 7. BASE-TEN BLOCKS. "build": make a number with hundreds, tens and ones. "add": put two numbers together and
  // exchange 10 ones for a ten (and 10 tens for a hundred). "sub": take one number away, exchanging a ten for 10 ones when needed.
  V.blocks = function (o) {
    return '<div class="manip mp-blocks" data-type="blocks" data-mode="' + o.mode + '" data-a="' + (o.a || 0) + '" data-b="' + (o.b || 0) + '" data-n="' + (o.n || 0) + '"><div class="mp-pic"></div>' + foot('') + '</div>';
  };
  function digits3(n) { return { h: Math.floor(n / 100), t: Math.floor(n / 10) % 10, o: n % 10 }; }
  function blocksInit(root) {
    var d = root.dataset, a = digits3(+d.a), b = digits3(+d.b), mk = function (n, tag) { var r = []; for (var i = 0; i < n; i++) r.push({ c: tag, x: 0 }); return r; };
    if (d.mode === 'build') root.mp = { h: [], t: [], o: [] };
    else if (d.mode === 'add') root.mp = { h: mk(a.h, 'a').concat(mk(b.h, 'b')), t: mk(a.t, 'a').concat(mk(b.t, 'b')), o: mk(a.o, 'a').concat(mk(b.o, 'b')) };
    else root.mp = { h: mk(a.h, 'a'), t: mk(a.t, 'a'), o: mk(a.o, 'a') };
  }
  function htoWords(h, t, o, withH) { var w = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); }; return (withH ? w(h, 'hundred', 'hundreds') + ', ' : '') + w(t, 'ten', 'tens') + ' and ' + w(o, 'one', 'ones'); }
  function live(arr) { return arr.filter(function (p) { return !p.x; }).length; }
  function blocksValue(s) { return live(s.h) * 100 + live(s.t) * 10 + live(s.o); }
  function blocksDraw(root, hl) {
    if (!root.mp) blocksInit(root);
    var d = root.dataset, s = root.mp, mode = d.mode, big = Math.max(+d.a, +d.b, +d.n) >= 100 || s.h.length, cols = big ? ['h', 't', 'o'] : ['t', 'o'], names = { h: 'Hundreds', t: 'Tens', o: 'Ones' }, h = '<div class="bk-mat">';
    cols.forEach(function (k) {
      h += '<div class="bk-col bkc-' + k + (hl === k ? ' hl' : '') + '"><div class="bk-head">' + names[k] + '</div><div class="bk-pieces">';
      s[k].forEach(function (p, i) { h += '<button type="button" class="bk bk-' + k + (p.c === 'b' ? ' other' : '') + (p.x ? ' gone' : '') + (p.fresh ? ' fresh' : '') + '" data-mp="piece" data-k="' + k + '" data-i="' + i + '" aria-label="' + names[k].toLowerCase().slice(0, -1) + (p.x ? ', taken away' : '') + '"></button>'; p.fresh = false; });
      h += '</div><div class="bk-count">' + live(s[k]) + '</div></div>';
    });
    root.querySelector('.mp-pic').innerHTML = h + '</div>';
    var tools = '', v = blocksValue(s), lv = { h: live(s.h), t: live(s.t), o: live(s.o) };
    if (mode === 'build') {
      tools = (big ? btn('addh', '+ hundred') : '') + btn('addt', '+ ten') + btn('addo', '+ one') + (v ? btn('clear', 'Start again') : '');
      status(root, v ? 'You have made ' + v + ': ' + htoWords(lv.h, lv.t, lv.o, big) + '. Tap a block to take it off.' : 'Use the buttons to make ' + d.n + ' with blocks.');
    } else if (mode === 'add') {
      tools = (lv.o >= 10 ? btn('upo', 'Swap 10 ones for a ten') : '') + (lv.t >= 10 ? btn('upt', 'Swap 10 tens for a hundred') : '') + btn('clear', 'Start again');
      status(root, lv.o >= 10 ? 'There are ' + lv.o + ' ones. Swap 10 ones for a ten.' : lv.t >= 10 ? 'There are ' + lv.t + ' tens. Swap 10 tens for a hundred.' : 'All the blocks together make ' + v + '.');
    } else {
      var b = digits3(+d.b), gone = { h: s.h.filter(function (p) { return p.x; }).length, t: s.t.filter(function (p) { return p.x; }).length, o: s.o.filter(function (p) { return p.x; }).length };
      tools = (lv.t ? btn('downt', 'Swap a ten for 10 ones') : '') + (lv.h ? btn('downh', 'Swap a hundred for 10 tens') : '') + btn('clear', 'Start again');
      var need = [], over = [], doneAll = true, nm = { h: ['hundred', 'hundreds'], t: ['ten', 'tens'], o: ['one', 'ones'] };
      ['h', 't', 'o'].forEach(function (k) { var left = b[k] - gone[k]; if (left > 0) { doneAll = false; need.push(left + ' ' + nm[k][left === 1 ? 0 : 1]); } if (left < 0) over.push(nm[k][1]); });
      var tip = b.o - gone.o > lv.o ? ' Not enough ones? Swap a ten for 10 ones.' : b.t - gone.t > lv.t ? ' Not enough tens? Swap a hundred for 10 tens.' : '';
      status(root, over.length ? 'You have taken away too many ' + over.join(' and ') + '. Tap one to put it back.' : doneAll ? 'You have taken away ' + d.b + '. What is left is ' + v + '.' : 'Take away ' + d.b + ': tap ' + (need.length > 1 ? need.slice(0, -1).join(', ') + ' and ' + need[need.length - 1] : need[0]) + ' to take them away.' + tip);
    }
    root.querySelector('.mp-tools').innerHTML = tools;
  }
  function swapUp(s, from, to) { var n = 0; s[from] = s[from].filter(function (p) { if (!p.x && n < 10) { n++; return false; } return true; }); s[to].push({ c: 'a', x: 0, fresh: true }); }
  function swapDown(s, from, to) { for (var i = s[from].length - 1; i >= 0; i--) if (!s[from][i].x) { s[from].splice(i, 1); break; } for (var k = 0; k < 10; k++) s[to].push({ c: 'a', x: 0, fresh: true }); }
  M.handlers.blocks = function (root, act, b) {
    var s = root.mp, mode = root.dataset.mode;
    if (act === 'clear') blocksInit(root);
    else if (act === 'addh') s.h.push({ c: 'a', x: 0, fresh: true });
    else if (act === 'addt') s.t.push({ c: 'a', x: 0, fresh: true });
    else if (act === 'addo') s.o.push({ c: 'a', x: 0, fresh: true });
    else if (act === 'upo') swapUp(s, 'o', 't');
    else if (act === 'upt') swapUp(s, 't', 'h');
    else if (act === 'downt') swapDown(s, 't', 'o');
    else if (act === 'downh') swapDown(s, 'h', 't');
    else if (act === 'piece') {
      var k = b.getAttribute('data-k'), i = +b.getAttribute('data-i');
      if (mode === 'build') s[k].splice(i, 1);
      else if (mode === 'sub') s[k][i].x = s[k][i].x ? 0 : 1;
      else return;
    }
    blocksDraw(root, act === 'upo' ? 't' : act === 'upt' ? 'h' : act === 'downt' ? 'o' : act === 'downh' ? 't' : null);
  };
  M.players.blocks = function (root, done) {
    var d = root.dataset, mode = d.mode, steps = [], say = function (w) { return function () { status(root, w); }; };
    blocksInit(root); blocksDraw(root);
    if (mode === 'build') {
      var n = digits3(+d.n);
      steps.push(say('Make ' + d.n + ': ' + htoWords(n.h, n.t, n.o, n.h > 0) + '.'));
      ['h', 't', 'o'].forEach(function (k) { for (var i = 0; i < n[k]; i++) steps.push(function () { root.mp[k].push({ c: 'a', x: 0, fresh: true }); blocksDraw(root, k); }); });
      steps.push(function () { blocksDraw(root); status(root, htoWords(n.h, n.t, n.o, n.h > 0) + ' make ' + d.n + '.'); });
    } else if (mode === 'add') {
      steps.push(say('Put ' + d.a + ' and ' + d.b + ' together, then start with the ones.'));
      var s0 = digits3(+d.a), s1 = digits3(+d.b), ones = s0.o + s1.o, tens = s0.t + s1.t + (ones >= 10 ? 1 : 0);
      if (ones >= 10) steps.push(say('There are ' + ones + ' ones. Swap 10 ones for a ten.'), function () { swapUp(root.mp, 'o', 't'); blocksDraw(root, 't'); });
      if (tens >= 10) steps.push(say('There are ' + tens + ' tens. Swap 10 tens for a hundred.'), function () { swapUp(root.mp, 't', 'h'); blocksDraw(root, 'h'); });
      steps.push(function () { blocksDraw(root); status(root, d.a + ' + ' + d.b + ' = ' + blocksValue(root.mp) + '.'); });
    } else {
      var a = digits3(+d.a), b = digits3(+d.b), cur = { h: a.h, t: a.t, o: a.o };
      steps.push(say('Start with ' + d.a + '. Take away ' + d.b + ', starting with the ones.'));
      [['o', 't', 'ones', 'ten'], ['t', 'h', 'tens', 'hundred']].forEach(function (x) {
        var k = x[0], up = x[1];
        if (b[k] > cur[k]) {
          steps.push(say('Not enough ' + x[2] + ' to take away ' + b[k] + '. Swap a ' + x[3] + ' for 10 ' + x[2] + '.'));
          steps.push(function () { swapDown(root.mp, up, k); blocksDraw(root, k); });
          cur[k] += 10; cur[up] -= 1;
        }
        for (var i = 0; i < b[k]; i++) steps.push(function () { var arr = root.mp[k]; for (var j = arr.length - 1; j >= 0; j--) if (!arr[j].x) { arr[j].x = 1; break; } blocksDraw(root, k); });
        cur[k] -= b[k];
      });
      for (var i = 0; i < b.h; i++) steps.push(function () { var arr = root.mp.h; for (var j = arr.length - 1; j >= 0; j--) if (!arr[j].x) { arr[j].x = 1; break; } blocksDraw(root, 'h'); });
      steps.push(function () { blocksDraw(root); status(root, d.a + ' − ' + d.b + ' = ' + blocksValue(root.mp) + '.'); });
    }
    play(root, steps, function (i) { return i === 1 ? 1600 : 650; }, done);
  };

  // =====================================================================================================
  // 3. ARRAYS: build a times table fact a row at a time, and turn it round to see it is the same the other way.
  V.arrayBuild = function (o) {
    return '<div class="manip mp-array" data-type="array" data-each="' + o.each + '" data-rows="' + o.rows + '" data-mode="' + o.mode + '"><div class="mp-pic"></div>' + foot('') + '</div>';
  };
  function arrayDraw(root) {
    var d = root.dataset, each = +d.each, n = root.mpRows || 0, turned = root.mpTurned, R = turned ? each : n, Cc = turned ? n : each, h = '<div class="ar-grid" style="grid-template-columns:repeat(' + Math.max(1, Cc) + ',auto)">';
    for (var r = 0; r < R; r++) for (var c = 0; c < Cc; c++) h += '<span class="ar-dot' + ((turned ? c : r) === n - 1 && root.mpFresh ? ' fresh' : '') + '"></span>';
    root.querySelector('.mp-pic').innerHTML = n ? h + '</div>' : '';
    root.mpFresh = false;
    var counts = []; for (var i = 1; i <= n; i++) counts.push(i * each);
    status(root, !n ? (d.mode === 'div' ? 'Add rows of ' + each + ' until you reach ' + (d.rows * each) + '.' : 'Tap "Add a row" to build ' + d.rows + ' rows of ' + each + '.') :
      turned ? each + ' rows of ' + n + ' is still ' + n * each + '. It is the same the other way round.' : n + ' row' + (n === 1 ? '' : 's') + ' of ' + each + ': ' + counts.join(', ') + '.');
    root.querySelector('.mp-tools').innerHTML = (n < 12 && !turned ? btn('add', 'Add a row of ' + each) : '') + (n && !turned ? btn('less', 'Take a row away') : '') + (n ? btn('turn', turned ? 'Turn it back' : 'Turn it round') : '');
  }
  M.handlers.array = function (root, act) {
    if (act === 'add') { root.mpRows = (root.mpRows || 0) + 1; root.mpFresh = true; }
    else if (act === 'less') root.mpRows = Math.max(0, (root.mpRows || 0) - 1);
    else if (act === 'turn') root.mpTurned = !root.mpTurned;
    arrayDraw(root);
  };
  M.players.array = function (root, done) {
    var d = root.dataset, each = +d.each, rows = +d.rows, steps = [];
    root.mpRows = 0; root.mpTurned = false; arrayDraw(root);
    steps.push(function () { status(root, d.mode === 'div' ? 'Make rows of ' + each + ' and count in ' + each + 's until you reach ' + rows * each + '.' : 'Make ' + rows + ' rows of ' + each + ', counting in ' + each + 's.'); });
    for (var i = 0; i < rows; i++) steps.push(function () { root.mpRows++; root.mpFresh = true; arrayDraw(root); });
    steps.push(function () { arrayDraw(root); status(root, d.mode === 'div' ? rows * each + ' makes ' + rows + ' rows of ' + each + ', so ' + rows * each + ' ÷ ' + each + ' = ' + rows + '.' : rows + ' rows of ' + each + ' make ' + rows * each + ', so ' + rows + ' × ' + each + ' = ' + rows * each + '.'); });
    play(root, steps, function (i) { return i === 1 ? 1500 : 650; }, done);
  };

  // =====================================================================================================
  // 4. PURSE: "count": put the coins in the purse one at a time and count on. "change": start at the price and add coins
  // until you reach what was paid. "make" (an answer): put coins in the purse to make an amount.
  var TRAY = [1, 2, 5, 10, 20, 50, 100, 200];
  V.purse = function (o) {
    return '<div class="manip mp-purse" data-type="purse" data-mode="' + o.mode + '" data-coins="' + (o.coins || []).join(',') + '" data-cost="' + (o.cost || 0) + '" data-paid="' + (o.paid || 0) + '" data-target="' + (o.target || 0) + '"><div class="mp-pic"></div>' + foot('') + '</div>';
  };
  function purseDraw(root) {
    var d = root.dataset, mode = d.mode, inn = root.mpIn || (root.mpIn = []), sum = inn.reduce(function (s, x) { return s + x; }, 0), h = '';
    if (mode === 'count') {
      var all = d.coins.split(',').map(Number), used = inn.slice(), left = [];
      all.forEach(function (c) { var k = used.indexOf(c); if (k >= 0) used.splice(k, 1); else left.push(c); });
      h += '<div class="pu-tray"><span class="pu-lbl">Coins: drag them into the purse, or tap them</span>' + left.map(function (c) { return '<button type="button" class="pu-coin" data-mp="put" data-c="' + c + '" aria-label="Put ' + pence(c) + ' in the purse">' + coinSVG(c) + '</button>'; }).join('') + (left.length ? '' : '<em>All in the purse</em>') + '</div>';
    } else {
      h += '<div class="pu-tray"><span class="pu-lbl">' + (mode === 'change' ? 'Coins to count up with: drag or tap' : 'Coins: drag them into the purse, or tap them') + '</span>' + TRAY.filter(function (c) { return mode !== 'change' || c <= +d.paid; }).map(function (c) { return '<button type="button" class="pu-coin" data-mp="put" data-c="' + c + '" aria-label="Add ' + pence(c) + '">' + coinSVG(c) + '</button>'; }).join('') + '</div>';
    }
    h += '<div class="pu-purse"><span class="pu-lbl">' + (mode === 'change' ? 'The change: coins that count up from ' + pence(+d.cost) + ' to ' + pence(+d.paid) : 'In the purse') + '</span><div class="pu-in">' +
      (inn.length ? inn.map(function (c, i) { return '<button type="button" class="pu-coin in" data-mp="out" data-i="' + i + '" aria-label="Take ' + pence(c) + ' out">' + coinSVG(c, 46) + '</button>'; }).join('') : '<em>Empty</em>') + '</div></div>';
    root.querySelector('.mp-pic').innerHTML = h;
    if (mode === 'count') status(root, inn.length ? 'Counting on: ' + inn.map(function (c, i) { return pence(inn.slice(0, i + 1).reduce(function (s, x) { return s + x; }, 0)); }).join(', ') + '.' : 'Put the coins in the purse, biggest first, and count on.');
    else if (mode === 'change') {
      var at = +d.cost + sum, paid = +d.paid;
      status(root, !inn.length ? 'The price is ' + pence(+d.cost) + '. Add coins to count up from ' + pence(+d.cost) + ' to ' + pence(paid) + '. The coins you add are the change.' :
        at > paid ? 'Counting up: ' + pence(+d.cost) + ' + ' + inn.map(pence).join(' + ') + ' = ' + pence(at) + '. That is more than ' + pence(paid) + ': take a coin out.' :
        at === paid ? 'You counted up from ' + pence(+d.cost) + ' to ' + pence(paid) + '. Now add up the coins in the purse: that is the change.' :
        'Counting up: ' + pence(+d.cost) + ' + ' + inn.map(pence).join(' + ') + ' = ' + pence(at) + '. Keep going to ' + pence(paid) + '.');
    }
    else status(root, inn.length ? 'In the purse: ' + inn.map(pence).join(' + ') + ' = ' + pence(sum) + '.' : 'Tap coins to put them in the purse.');
    root.querySelector('.mp-tools').innerHTML = inn.length ? btn('clear', 'Empty the purse') : '';
    if (root.mpChange) root.mpChange();
  }
  // dragging a coin with a finger, pen or mouse: from the tray into the purse, or from the purse back out
  if (doc) (function () {
    var drag = null;
    doc.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      var coin = e.target.closest && e.target.closest('.mp-purse .pu-coin'); if (!coin) return;
      var root = coin.closest('.manip'); if (!root || busy(root) || root.classList.contains('locked') || (root.closest('.widget') && root.closest('.widget').classList.contains('locked'))) return;
      drag = { root: root, coin: coin, from: coin.classList.contains('in') ? 'purse' : 'tray', x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    });
    doc.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (dx * dx + dy * dy < 64) return;
        drag.moved = true;
        var r = drag.coin.getBoundingClientRect();
        drag.ghost = drag.coin.cloneNode(true); drag.ghost.className = 'pu-ghost'; drag.ghost.style.width = r.width + 'px'; drag.ghost.style.height = r.height + 'px';
        doc.body.appendChild(drag.ghost); drag.coin.style.opacity = '.3'; drag.root.classList.add('mp-dragging');
      }
      e.preventDefault();
      drag.ghost.style.transform = 'translate(' + (e.clientX - drag.ghost.offsetWidth / 2) + 'px,' + (e.clientY - drag.ghost.offsetHeight / 2) + 'px)';
      var over = doc.elementFromPoint(e.clientX, e.clientY), purse = drag.root.querySelector('.pu-purse');
      purse.classList.toggle('over', !!(over && over.closest && over.closest('.pu-purse') === purse));
    }, { passive: false });
    function end(e, cancel) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null;
      if (!d.moved) return; // a tap: the click does the work
      d.root.mpDragged = true; G.setTimeout(function () { d.root.mpDragged = false; }, 60);
      if (d.ghost) d.ghost.remove(); d.coin.style.opacity = ''; d.root.classList.remove('mp-dragging');
      var purse = d.root.querySelector('.pu-purse'); purse.classList.remove('over');
      if (cancel) return;
      var over = doc.elementFromPoint(e.clientX, e.clientY), inPurse = !!(over && over.closest && over.closest('.pu-purse') === purse), inTray = !!(over && over.closest && over.closest('.pu-tray') && d.root.contains(over));
      if (d.from === 'tray' && inPurse) M.handlers.purse(d.root, 'put', d.coin);
      else if (d.from === 'purse' && (inTray || !d.root.contains(over))) M.handlers.purse(d.root, 'out', d.coin);
      else return;
      sfx();
    }
    doc.addEventListener('pointerup', function (e) { end(e, false); });
    doc.addEventListener('pointercancel', function (e) { end(e, true); });
  })();
  M.handlers.purse = function (root, act, b) {
    if (root.classList.contains('locked')) return;
    var inn = root.mpIn || (root.mpIn = []);
    if (act === 'put') { if (inn.length < 15) inn.push(+b.getAttribute('data-c')); }
    else if (act === 'out') inn.splice(+b.getAttribute('data-i'), 1);
    else if (act === 'clear') root.mpIn = [];
    purseDraw(root);
  };
  // the fewest coins that make an amount
  function fewest(amount, from) { var out = [], left = amount; (from || TRAY).slice().sort(function (a, b) { return b - a; }).forEach(function (c) { while (left >= c) { out.push(c); left -= c; } }); return out; }
  // counting up for change: to the next 10p, then the next pound or the total
  function countUp(cost, paid) { var out = [], at = cost; while (at < paid) { var nextTen = Math.min(paid, Math.ceil((at + 1) / 10) * 10), gap = at % 10 ? nextTen - at : paid - at; var c = fewest(gap)[0]; out.push(c); at += c; } return out; }
  M.players.purse = function (root, done) {
    var d = root.dataset, mode = d.mode, list = mode === 'count' ? d.coins.split(',').map(Number).sort(function (a, b) { return b - a; }) : mode === 'change' ? countUp(+d.cost, +d.paid) : root.mpAnswer || fewest(+d.target), steps = [];
    root.mpIn = []; purseDraw(root);
    steps.push(function () { status(root, mode === 'count' ? 'Start with the biggest coin, then count on.' : mode === 'change' ? 'Count up from the price, ' + pence(+d.cost) + ', to the money paid, ' + pence(+d.paid) + '. First to the next 10p, then the rest.' : 'Make ' + pence(+d.target) + ' with coins.'); });
    list.forEach(function (c) { steps.push(function () { root.mpIn.push(c); purseDraw(root); }); });
    if (mode === 'change') steps.push(function () { status(root, 'Counting up from ' + pence(+d.cost) + ' to ' + pence(+d.paid) + ' takes ' + list.map(pence).join(' + ') + ' = ' + pence(+d.paid - +d.cost) + '. The change is ' + pence(+d.paid - +d.cost) + '.'); });
    if (mode === 'count') steps.push(function () { status(root, 'Altogether: ' + pence(list.reduce(function (s, x) { return s + x; }, 0)) + '.'); });
    play(root, steps, function (i) { return i === 1 ? 1500 : 800; }, done);
  };

  // =====================================================================================================
  // 5. CLOCK (an answer): drag the long hand round (the short hand moves with it), or the short hand to change the hour.
  function clockFace(mins, o) {
    var b = '<circle cx="100" cy="100" r="92" fill="#fff" stroke="' + (C.wood || '#8a5a3a') + '" stroke-width="7"/>';
    for (var i = 0; i < 60; i++) { var a = i * Math.PI / 30, big = i % 5 === 0; b += V.line(100 + Math.sin(a) * (big ? 76 : 82), 100 - Math.cos(a) * (big ? 76 : 82), 100 + Math.sin(a) * 87, 100 - Math.cos(a) * 87, { w: big ? 2.5 : 1 }); }
    for (i = 1; i <= 12; i++) { var aa = i * Math.PI / 6; b += V.t(100 + Math.sin(aa) * 62, 100 - Math.cos(aa) * 62 + 1, String(i), { size: 17, weight: 'bold' }); }
    var mA = (mins % 60) * 6, hA = (mins % 720) / 2;
    b += '<g class="ck-hour" transform="rotate(' + hA + ' 100 100)"><line x1="100" y1="108" x2="100" y2="54" stroke="' + C.ink + '" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="54" r="16" fill="transparent" class="ck-grab" data-hand="h"/></g>';
    b += '<g class="ck-min" transform="rotate(' + mA + ' 100 100)"><line x1="100" y1="112" x2="100" y2="22" stroke="' + C.berry + '" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="24" r="17" fill="transparent" class="ck-grab" data-hand="m"/></g>';
    b += '<circle cx="100" cy="100" r="6" fill="' + C.ink + '"/>';
    return V.svg(200, 200, b, ' class="ck-face"');
  }
  W.custom = W.custom || {};
  W.custom.clock = function (box, I, q, ctl) {
    var step = I.step || 5, mins = I.start === undefined ? 0 : I.start;
    box.innerHTML = '<div class="manip mp-clock" data-type="clockset"><div class="mp-pic"></div><div class="ck-btns">' +
      '<button type="button" class="btn ghost small" data-ck="-60">− hour</button><button type="button" class="btn ghost small" data-ck="' + -step + '">− ' + step + ' min</button>' +
      '<button type="button" class="btn ghost small" data-ck="' + step + '">+ ' + step + ' min</button><button type="button" class="btn ghost small" data-ck="60">+ hour</button></div>' +
      '<div class="mp-sayrow">' + OM.sayStatusBtn() + '<p class="nl-status mp-status">Drag the long hand to the minutes, and the short hand to the hour.</p></div></div>';
    var root = box.querySelector('.manip'), pic = root.querySelector('.mp-pic');
    function set(v) { mins = ((Math.round(v / step) * step) % 720 + 720) % 720; root.mpMins = mins; pic.innerHTML = clockFace(mins); }
    root.mpSet = set; set(mins);
    root.querySelector('.ck-btns').addEventListener('click', function (e) { var b = e.target.closest('[data-ck]'); if (!b || box.classList.contains('locked') || busy(root)) return; set(mins + +b.getAttribute('data-ck')); sfx(); });
    var drag = null;
    function angle(e) { var r = pic.querySelector('svg').getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); return (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360; }
    pic.addEventListener('pointerdown', function (e) {
      if (box.classList.contains('locked') || busy(root)) return;
      var g = e.target.closest('.ck-grab'), hand = g ? g.getAttribute('data-hand') : 'm'; // a press anywhere on the face moves the long hand
      drag = { hand: hand, id: e.pointerId }; e.preventDefault(); move(e);
    });
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var a = angle(e);
      if (drag.hand === 'm') { var m = Math.round(a / 6 / step) * step % 60, old = mins % 60, h = Math.floor(mins / 60); if (old >= 45 && m < 15) h++; else if (old < 15 && m >= 45) h--; set(h * 60 + m); }
      else { var hr = Math.floor(a / 30), cur = mins % 60; set(hr * 60 + cur); }
    }
    doc.addEventListener('pointermove', function (e) { if (drag) { e.preventDefault(); move(e); } }, { passive: false });
    doc.addEventListener('pointerup', function (e) { if (drag && e.pointerId === drag.id) { drag = null; sfx(); } });
    ctl.get = function () { return root.mpMins; };
    ctl.reveal = function (done) { // "Show me how": sweep the long hand from 12 o'clock round to the time
      var target = q.check.mins % 720, steps = [], from = Math.floor(target / 60) * 60;
      set(from); status(root, 'First the short hand: ' + (from / 60 || 12) + '. Then count the minutes round with the long hand.');
      for (var m = from + step; m <= target; m += step) (function (m) { steps.push(function () { set(m); status(root, (m - from) + ' minutes past ' + (from / 60 || 12) + '.'); }); })(m);
      steps.push(function () { status(root, 'That shows ' + (q.check.words || OM.time12(target, false)) + '.'); });
      play(root, steps, target - from > 20 ? 250 : 700, done);
    };
  };

  // =====================================================================================================
  // 8. CHARTS (an answer): build a pictogram (tap + and − on each row) or a bar chart (tap a level, or + and −).
  W.custom.chart = function (box, I, q, ctl) {
    var vals = I.cats.map(function () { return 0; }), step = I.step || 1, max = I.max;
    box.innerHTML = '<div class="manip mp-chart" data-type="chart"><div class="mp-pic"></div><div class="mp-sayrow">' + OM.sayStatusBtn() + '<p class="nl-status mp-status"></p></div></div>';
    var root = box.querySelector('.manip');
    function draw() {
      var h = '';
      if (I.kind === 'picto') {
        h += '<table class="pc-tab"><tbody>' + I.cats.map(function (c, i) {
          var icons = ''; for (var k = 0; k < vals[i] / step; k++) icons += '<span class="pc-icon">' + (I.icon || '☺') + '</span>';
          return '<tr><th>' + c + '</th><td class="pc-row">' + (icons || '<em>none yet</em>') + '</td><td class="pc-btns"><button type="button" class="btn ghost small" data-ch="' + i + '" data-d="-1" aria-label="One less on ' + c + '">−</button><button type="button" class="btn ghost small" data-ch="' + i + '" data-d="1" aria-label="One more on ' + c + '">+</button></td></tr>';
        }).join('') + '</tbody></table><p class="pc-key">Key: <span class="pc-icon">' + (I.icon || '☺') + '</span> = ' + step + ' ' + (step === 1 ? I.unit1 || 'child' : I.unit || 'children') + '</p>';
      } else {
        var levels = max / step;
        h += '<div class="bc-wrap"><div class="bc-axis">' + Array.from({ length: levels + 1 }, function (_, k) { return '<span>' + (max - k * step) + '</span>'; }).join('') + '</div><div class="bc-plot" style="--levels:' + levels + '">';
        I.cats.forEach(function (c, i) {
          h += '<div class="bc-col"><div class="bc-hits">';
          for (var k = levels; k >= 1; k--) h += '<button type="button" class="bc-hit" data-ch="' + i + '" data-v="' + k * step + '" aria-label="' + c + ': ' + k * step + '"></button>';
          h += '</div><div class="bc-bar" style="height:' + (vals[i] / max * 100) + '%"></div></div>';
        });
        h += '</div></div><div class="bc-names">' + I.cats.map(function (c, i) { return '<div><b>' + c + '</b><span><button type="button" class="btn ghost small" data-ch="' + i + '" data-d="-1" aria-label="Lower ' + c + '">−</button><button type="button" class="btn ghost small" data-ch="' + i + '" data-d="1" aria-label="Raise ' + c + '">+</button></span></div>'; }).join('') + '</div>';
      }
      root.querySelector('.mp-pic').innerHTML = h;
      status(root, I.kind === 'picto' ? 'Tap + to add a picture to a row, and − to take one away.' : 'Tap a level in each column to draw the bar, or use + and −.');
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ch]'); if (!b || box.classList.contains('locked') || busy(root)) return;
      var i = +b.getAttribute('data-ch');
      if (b.hasAttribute('data-v')) vals[i] = +b.getAttribute('data-v') === vals[i] ? 0 : +b.getAttribute('data-v');
      else vals[i] = Math.max(0, Math.min(max, vals[i] + step * +b.getAttribute('data-d')));
      draw(); sfx();
    });
    draw();
    ctl.get = function () { return vals.slice(); };
    ctl.reveal = function (done) {
      var want = q.check.values, steps = [];
      vals = vals.map(function () { return 0; }); draw();
      want.forEach(function (v, i) { for (var k = step; k <= v; k += step) (function (i, k) { steps.push(function () { vals[i] = k; draw(); status(root, I.cats[i] + ': ' + (I.kind === 'picto' ? k / step + ' picture' + (k / step === 1 ? '' : 's') + ' = ' + k : k) + '.'); }); })(i, k); });
      steps.push(function () { status(root, 'Each ' + (I.kind === 'picto' ? 'row' : 'bar') + ' now matches the table.'); });
      play(root, steps, 380, done);
    };
  };

  // =====================================================================================================
  // "Show me how" for the shading grid: shade the squares one at a time
  M.revealGrid = function (box, q, done) {
    var cells = (q.check.cells || q.check.example || []).slice(), steps = [], clear = box.querySelector('.clear');
    if (clear) clear.click();
    box.classList.add('mp-busy');
    cells.forEach(function (k) { steps.push(function () { var c = box.querySelector('.cell[data-k="' + k + '"]'); if (c && !c.classList.contains('on')) c.click(); }); });
    var fake = { classList: box.classList, isConnected: true, querySelector: function () { return null; } };
    Object.defineProperty(fake, 'isConnected', { get: function () { return box.isConnected; } });
    play(fake, steps, 420, function () { box.classList.remove('mp-busy'); if (done) done(); });
  };

  // every hands-on picture and answer that "Show me how" can play, for the question on screen
  var oldPlay = OM.playVisual;
  OM.playVisual = function (scope, done, q) {
    var root = scope.querySelector('.vis-wrap .manip');
    if (root && M.players[root.getAttribute('data-type')]) { root.scrollIntoView({ block: 'nearest' }); M.players[root.getAttribute('data-type')](root, done); return true; }
    var w = scope.querySelector('#qin .widget');
    if (q && w && w.mpReveal) { w.scrollIntoView({ block: 'nearest' }); w.mpReveal(done); return true; }
    if (q && w && q.input.type === 'tapgrid') { w.scrollIntoView({ block: 'nearest' }); M.revealGrid(w, q, done); return true; }
    return oldPlay ? oldPlay(scope, done) : false;
  };
  // pictures drawn when they arrive on screen (they start empty, so nothing is given away)
  M.drawAll = function (scope) {
    [].forEach.call((scope || doc).querySelectorAll('.manip:not([data-drawn])'), function (root) {
      var t = root.getAttribute('data-type'); root.setAttribute('data-drawn', '');
      if (t === 'frame') frameDraw(root); else if (t === 'blocks') blocksDraw(root); else if (t === 'array') arrayDraw(root); else if (t === 'purse') purseDraw(root);
    });
  };
  if (doc && G.MutationObserver) new G.MutationObserver(function () { M.drawAll(); }).observe(doc.documentElement, { childList: true, subtree: true });
  M.frameDraw = frameDraw; M.blocksDraw = blocksDraw; M.arrayDraw = arrayDraw; M.purseDraw = purseDraw;

  // the purse as an answer: "make 35p with coins"
  W.custom.coins = function (box, I, q, ctl) {
    box.innerHTML = V.purse({ mode: 'make', target: I.target });
    var root = box.querySelector('.manip'); M.purseDraw(root); root.setAttribute('data-drawn', '');
    ctl.get = function () { return (root.mpIn || []).slice(); };
    ctl.reveal = function (done) { root.mpAnswer = q.check.example; M.players.purse(root, done); };
  };

  // =====================================================================================================
  // The questions. Aids are added to existing questions; new questions use the answers made by hand.
  var S = function (text, html) { return { text: text, html: html || '' }; };
  function addTo(genId, fn) { var g = OM.gens[genId]; if (!g) throw new Error('manipulatives.js: no generator ' + genId); var make = g.make; g.make = function (r, L) { var q = make(r, L); fn(q, L); return q; }; }
  function addGen(def) { K.gen(def); var o = OM.objectiveIndex[def.objective]; if (o && o.gens.indexOf(def.id) < 0) o.gens.push(def.id); }

  // 1. ten frame beside number bonds to 10 and 20
  addTo('y1Bonds', function (q) { var p = q.params; q.visual = V.tenFrame({ total: p.tot, given: p.a, mode: /−/.test(q.prompt) ? 'take' : 'fill' }); q.hint = /−/.test(q.prompt) ? 'Take ' + p.a + ' counters away from the frame and count what is left.' : 'Fill the empty spaces in the frame and count how many you added.'; });
  // 2. blocks beside tens and ones, and hundreds, tens and ones
  addTo('y2PlaceValue', function (q, L) { if (L > 1) q.visual = V.blocks({ mode: 'build', n: q.params.n }); });
  addTo('y3PlaceValue', function (q, L) { if (L < 3) q.visual = (q.visual || '') + V.blocks({ mode: 'build', n: q.params.n }); });
  // 3. arrays beside the 2, 5, 10, 3, 4 and 8 times tables
  addTo('y2Tables', function (q, L) { var p = q.params; if (p.k === 'mul') q.visual = V.arrayBuild({ each: p.b, rows: p.a, mode: 'mul' }); if (p.k === 'div') q.visual = V.arrayBuild({ each: p.b, rows: p.a / p.b, mode: 'div' }); });
  addTo('y3Tables', function (q) { var p = q.params; q.visual = V.arrayBuild({ each: p.t, rows: p.k, mode: p.form === 'mul' ? 'mul' : 'div' }); });
  // 4. the purse beside counting coins and change
  addTo('y1Coins', function (q) { if (q.params.k === 'sum') q.visual = V.purse({ mode: 'count', coins: q.params.list }); });
  addTo('y2Money', function (q) { if (!q.params.pounds) q.visual = V.purse({ mode: 'count', coins: q.params.list }); });
  addTo('y2Change', function (q) { if (q.params.k === 'change') q.visual = V.purse({ mode: 'change', cost: q.params.cost, paid: q.params.paid }); });
  addTo('y3Money', function (q) { if (q.params.paid) q.visual = V.purse({ mode: 'change', cost: q.params.cost, paid: q.params.paid }); });
  // 7. blocks beside column addition and subtraction, for exchanging
  addTo('y3ColAdd', function (q) { q.visual = V.blocks({ mode: 'add', a: q.params.a, b: q.params.b }); });
  addTo('y3ColSub', function (q) { q.visual = V.blocks({ mode: 'sub', a: q.params.a, b: q.params.b }); });

  // 4. make an amount with coins (an answer)
  addGen({ id: 'y2MakeAmount', objective: 'Y2-M-04', title: 'Make an amount with coins',
    make: function (r, L) {
      var target = L === 1 ? r.int(3, 20) : L === 2 ? r.int(21, 60) : r.int(61, 100), three = L === 3 && r.chance(0.5), ex = fewest(target, [1, 2, 5, 10, 20, 50]);
      if (three) { var tries = 0; do { target = r.int(25, 95); ex = fewest(target, [1, 2, 5, 10, 20, 50]); tries++; } while (ex.length !== 3 && tries < 200); }
      return { prompt: 'Put coins in the purse to make <b>' + target + 'p</b>' + (three ? ' using exactly <b>3 coins</b>' : '') + '.', input: { type: 'coins', target: target }, check: { kind: 'coins', target: target, count: three ? 3 : 0, example: ex },
        answerText: ex.map(pence).join(' + '), hint: three ? 'Start with the biggest coin that fits, then the next biggest.' : 'Start with the biggest coin that is not more than ' + target + 'p, then count on.', params: { target: target, three: three },
        solution: [S('Start with the biggest coin that fits, and count on.'), S(ex.map(pence).join(' + ') + ' = ' + target + 'p.', V.coins(ex))] };
    },
    verify: function (q) { var p = q.params; return K.sum(q.check.example) === p.target && (!p.three || q.check.example.length === 3); } });

  // 5. set the clock (an answer)
  function setClock(id, obj, mk) {
    addGen({ id: id, objective: obj, title: 'Set the clock',
      make: function (r, L) {
        var t = mk(r, L), mins = (t.h % 12) * 60 + t.m, words = OM.clockWords ? OM.clockWords(t.h, t.m) : OM.time12(mins, false);
        return { prompt: 'Move the hands to show <b>' + (t.digital ? OM.time12(mins, false) : words) + '</b>.', input: { type: 'clock', step: t.step }, check: { kind: 'clock', mins: mins, words: words },
          answerText: words, hint: t.m === 0 ? 'O’clock: the long hand points straight up at 12.' : t.m === 30 ? 'Half past: the long hand points down at 6. The short hand is halfway to the next number.' : 'The long hand counts the minutes: each number is 5 minutes.',
          params: { h: t.h, m: t.m }, solution: [S('The short hand points to the hour, ' + t.h + (t.m ? ' (just past it)' : '') + '. The long hand points to ' + (t.m ? t.m / 5 || 12 : 12) + (t.step === 1 && t.m % 5 ? ' (and on a little)' : '') + '.', V.clock(t.h, t.m))] };
      },
      verify: function (q) { return q.check.mins === (q.params.h % 12) * 60 + q.params.m; } });
  }
  setClock('y1SetClock', 'Y1-M-04', function (r, L) { return { h: r.int(1, 12), m: L === 1 ? 0 : L === 2 ? 30 : r.pick([0, 30]), step: 30 }; });
  setClock('y2SetClock', 'Y2-M-07', function (r, L) { return { h: r.int(1, 12), m: L === 1 ? r.pick([0, 15, 30, 45]) : 5 * r.int(1, 11), step: 5 }; });
  setClock('y3SetClock', 'Y3-M-04', function (r, L) { return { h: r.int(1, 12), m: L < 3 ? 5 * r.int(0, 11) : r.int(1, 59), step: L < 3 ? 5 : 1, digital: true }; });

  // 6. shade a fraction of a shape (the shading grid)
  var FR_SHAPES = { 2: [[2, 1], [4, 1], [2, 2], [4, 2], [6, 1], [3, 2], [6, 2], [2, 3]], 3: [[3, 1], [3, 2], [6, 1], [3, 3], [6, 2]], 4: [[4, 1], [2, 2], [4, 2], [8, 1], [4, 3], [2, 4]] };
  function shadeFrac(id, obj, fracs) {
    addGen({ id: id, objective: obj, title: 'Shade a fraction of a shape',
      make: function (r, L) {
        var f = r.pick(fracs(L)), dims = r.pick(FR_SHAPES[f[1]]), cells = dims[0] * dims[1], count = cells / f[1] * f[0], ex = [];
        for (var y = 0; y < dims[1]; y++) for (var x = 0; x < dims[0]; x++) if (ex.length < count) ex.push(x + ',' + y);
        var name = f[0] === 1 ? { 2: 'half', 3: 'third', 4: 'quarter' }[f[1]] : null, words = name ? '<b>one ' + name + '</b>' : '<b>' + K.fr(f[0], f[1]) + '</b>';
        return { prompt: 'Tap squares to shade ' + words + ' of the shape.', input: { type: 'tapgrid', cols: dims[0], rows: dims[1] }, check: { kind: 'cellsRule', rule: 'fractionCount', count: count, total: cells, example: ex },
          answerText: count + ' of the ' + cells + ' squares shaded', hint: 'There are ' + cells + ' squares. Split them into ' + f[1] + ' equal groups: ' + cells / f[1] + ' in each. Shade ' + f[0] + ' group' + (f[0] > 1 ? 's' : '') + '.', params: { f: f, cells: cells, count: count },
          accept: ['any ' + count + ' of the squares'], solution: [S(cells + ' squares ÷ ' + f[1] + ' = ' + cells / f[1] + ' in each equal part.'), S('Shade ' + f[0] + ' part' + (f[0] > 1 ? 's' : '') + ': ' + count + ' squares.', V.gridShape(ex.map(function (k) { return k.split(',').map(Number); }), { cols: dims[0], rows: dims[1] }))] };
      },
      verify: function (q) { var p = q.params, s = 0; for (var i = 0; i < p.f[0]; i++) s += p.cells / p.f[1]; return s === q.check.count; } });
  }
  shadeFrac('y1ShadeHalf', 'Y1-F-01', function () { return [[1, 2]]; });
  shadeFrac('y1ShadeQuarter', 'Y1-F-02', function () { return [[1, 4]]; });
  shadeFrac('y2ShadeFrac', 'Y2-F-01', function (L) { return L === 1 ? [[1, 2], [1, 3], [1, 4]] : L === 2 ? [[1, 3], [1, 4], [2, 4]] : [[2, 3], [3, 4], [2, 4]]; });
  OM.cellRules.fractionCount = function (cells, c) {
    if (cells.length === c.count) return { ok: true, notes: [] };
    return { ok: false, notes: ['You shaded ' + cells.length + ' square' + (cells.length === 1 ? '' : 's') + '. This fraction needs ' + c.count + ' of the ' + c.total + ' squares.'] };
  };

  // 8. build a pictogram (Year 2) or a bar chart (Year 3) from a table
  var CH_SETS = [['apples', 'bananas', 'pears', 'grapes'], ['cats', 'dogs', 'fish', 'rabbits'], ['red', 'blue', 'green', 'yellow'], ['football', 'swimming', 'tennis', 'netball']];
  function table(cats, vals, head) { return '<table class="data-table"><thead><tr><th>' + head + '</th><th>Number</th></tr></thead><tbody>' + cats.map(function (c, i) { return '<tr><td>' + c + '</td><td>' + vals[i] + '</td></tr>'; }).join('') + '</tbody></table>'; }
  addGen({ id: 'y2MakePictogram', objective: 'Y2-S-01', title: 'Make a pictogram',
    make: function (r, L) {
      var cats = r.pick(CH_SETS).slice(0, L === 1 ? 3 : 4), key = L === 3 ? 2 : 1, vals = cats.map(function () { return key * r.int(1, L === 1 ? 5 : 6); });
      return { prompt: 'Make the pictogram match the table. ' + (key === 1 ? 'Each picture stands for 1.' : 'Each picture stands for <b>2</b>.'), visual: table(cats, vals, 'Favourite'), input: { type: 'chart', kind: 'picto', cats: cats, step: key, max: key * 8, unit1: 'vote', unit: 'votes' },
        check: { kind: 'chart', values: vals }, answerText: cats.map(function (c, i) { return c + ' ' + vals[i] / key + ' picture' + (vals[i] / key === 1 ? '' : 's'); }).join(', '), hint: key === 1 ? 'Add one picture for each vote.' : 'Each picture is 2 votes, so count in 2s: 6 votes is 3 pictures.', params: { vals: vals, key: key },
        solution: [S(key === 1 ? 'One picture for each vote.' : 'Each picture is 2, so halve each number.'), S(cats.map(function (c, i) { return c + ': ' + vals[i] / key; }).join(', ') + '.', V.pictogram({ cats: cats, values: vals, key: key, unit: key === 1 ? 'vote' : 'votes' }))] };
    },
    verify: function (q) { var p = q.params; return q.check.values.every(function (v, i) { return v === p.vals[i] && v % p.key === 0; }); } });
  addGen({ id: 'y3MakeBarChart', objective: 'Y3-S-01', title: 'Draw a bar chart',
    make: function (r, L) {
      var cats = r.pick(CH_SETS), step = L === 1 ? 1 : L === 2 ? 2 : 5, vals = cats.map(function () { return step * r.int(1, L === 1 ? 10 : 8); }), max = step * (L === 1 ? 10 : 8);
      return { prompt: 'Draw the bars to show the table. The scale goes up in <b>' + step + 's</b>.', visual: table(cats, vals, 'Choice'), input: { type: 'chart', kind: 'bar', cats: cats, step: step, max: max },
        check: { kind: 'chart', values: vals }, answerText: cats.map(function (c, i) { return c + ' ' + vals[i]; }).join(', '), hint: 'Find each number on the scale, then draw the bar up to it.' + (step > 1 ? ' The scale counts in ' + step + 's.' : ''), params: { vals: vals, step: step },
        solution: [S('Read each number from the table and draw the bar up to that number on the scale.'), S(cats.map(function (c, i) { return c + ': ' + vals[i]; }).join(', ') + '.')] };
    },
    verify: function (q) { var p = q.params; return q.check.values.every(function (v, i) { return v === p.vals[i] && v % p.step === 0; }); } });

  // 9. complete a symmetric pattern (Year 2, a vertical mirror line)
  addGen({ id: 'y2CompleteSym', objective: 'Y2-G-01', title: 'Complete the symmetric pattern',
    make: function (r, L) {
      var k = L === 1 ? 2 : L === 2 ? r.int(3, 4) : r.int(4, 6), cells = OM.polyomino(r, k, 3, 4), fixed = cells.map(function (c) { return c[0] + ',' + c[1]; }), mirror = { type: 'v', at: 3 };
      var answer = cells.map(function (c) { return (5 - c[0]) + ',' + c[1]; });
      return { prompt: 'Tap the squares to make the pattern <b>symmetrical</b> about the dashed line.', input: { type: 'tapgrid', cols: 6, rows: 4, fixed: fixed, mirror: mirror, side: 'right' }, check: { kind: 'cells', cells: answer },
        answerText: 'the mirror image shown in the solution', hint: 'Each square needs a partner the same distance from the line on the other side.', params: { fixed: fixed },
        solution: [S('Each green square is copied the same distance on the other side of the line.'), S('The finished pattern:', V.gridShape(cells, { cols: 6, rows: 4, mirror: mirror, extra: answer.map(function (x) { return x.split(',').map(Number); }) }))] };
    },
    verify: function (q) { var f = q.params.fixed; return q.check.cells.length === f.length && q.check.cells.every(function (k) { var x = +k.split(',')[0], y = +k.split(',')[1]; return f.indexOf((5 - x) + ',' + y) >= 0; }); } });
})(typeof window !== 'undefined' ? window : globalThis);
