/* Mayes Maths & More — finding a topic, and special tasks a grown-up sets for a child.
   OM.findTopics(words, {year}) searches every topic the app teaches: Years 1 to 11, Pip's Trick Box and the 11+ camp.
   A special task is a short round on one topic, kept on the child's own record (p.tasks), so it travels with them
   when their file moves to another device. */
(function (G) {
  'use strict';
  var OM = G.OM;
  // where a topic lives, in words a grown-up recognises
  OM.topicPlace = function (o) {
    var c = OM.CURRICULUM['Y' + o.year], r = c && c.regions.filter(function (x) { return x.id === o.region; })[0];
    var y = o.year === 'TR' ? 'Pip’s Trick Box' : o.year === 'XP' ? '11+ Training Camp' : 'Year ' + o.year;
    return y + (r && o.year !== 'TR' ? ' · ' + r.name : '');
  };
  function plain(s) { return String(s || '').replace(/<[^>]*>/g, ' ').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+]+/g, ' '); }
  var index = null;
  function build() {
    index = Object.keys(OM.objectiveIndex).map(function (id) {
      var o = OM.objectiveIndex[id], c = OM.CURRICULUM['Y' + o.year], r = c && c.regions.filter(function (x) { return x.id === o.region; })[0];
      if (!o.gens || !o.gens.length) return null;
      var extra = o.year === 'TR' ? 'trick box tricks mental maths shortcut' : o.year === 'XP' ? '11+ eleven plus entrance nvr non verbal reasoning' : 'year ' + o.year + ' y' + o.year;
      return { o: o, title: ' ' + plain(o.title) + ' ', words: ' ' + plain([o.title, (o.vocab || []).join(' '), o.statement, o.focus, r && r.name, r && r.strand, extra, o.id].join(' ')) + ' ' };
    }).filter(Boolean);
  }
  // simple word stems, so "fraction" finds "fractions" and "multiplying" finds "multiply"
  function stem(w) { return w.length > 4 ? w.replace(/(ing|ies|es|s|ed)$/, '') : w; }
  OM.findTopics = function (text, opts) {
    if (!index) build();
    opts = opts || {};
    var STOP = { the: 1, a: 1, an: 1, of: 1, and: 1, to: 1, in: 1, on: 1, with: 1, for: 1, how: 1 };
    var words = plain(text).split(' ').filter(function (w) { return w && !STOP[w]; }), want = opts.year;
    // "year 3" or "y3" in the search picks the year
    var ym = plain(text).match(/\b(?:year|y) ?(\d{1,2})\b/);
    if (ym && !want) { want = +ym[1]; words = plain(text).replace(ym[0], ' ').split(' ').filter(function (w) { return w && !STOP[w]; }); }
    var out = [];
    index.forEach(function (e) {
      if (want && String(e.o.year) !== String(want)) return;
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = stem(words[i]);
        if (e.words.indexOf(' ' + w) < 0) return; // every word must be found
        score += e.title.indexOf(' ' + w) >= 0 ? 3 : 1;
      }
      out.push({ o: e.o, score: score });
    });
    var order = function (o) { return o.year === 'TR' ? 20 : o.year === 'XP' ? 21 : o.year; };
    var near = opts.near || 0; // topics in the child's own year come first
    var away = function (o) { return order(o) === near ? 0 : 1; };
    out.sort(function (a, b) { return b.score - a.score || away(a.o) - away(b.o) || order(a.o) - order(b.o); });
    return out.map(function (x) { return x.o; });
  };

  // ---------- special tasks on a child's record ----------
  var T = OM.tasks = {
    open: function (p) { return (p.tasks || []).filter(function (t) { return !t.done && OM.objectiveIndex[t.obj]; }); },
    add: function (p, objId, n, note, from) {
      p.tasks = p.tasks || [];
      var t = { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), obj: objId, n: n || 10, note: note || '', set: Date.now(), from: from || 'home', done: null };
      p.tasks.push(t); if (p.tasks.length > 60) p.tasks = p.tasks.slice(-60);
      return t;
    },
    get: function (p, id) { return (p.tasks || []).filter(function (t) { return t.id === id; })[0]; },
    remove: function (p, id) { p.tasks = (p.tasks || []).filter(function (t) { return t.id !== id; }); },
    finish: function (p, id, right, total) { var t = T.get(p, id); if (t && !t.done) { t.done = Date.now(); t.right = right; t.total = total; } return t; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
