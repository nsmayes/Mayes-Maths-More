/* Learn with Pip — characters: the owl tutor, the Cat King and his guards (inline SVG).
   Flat, rounded shapes with soft two-tone shading; no outlines except where they carry expression (eyes, brows). */
(function (G) {
  'use strict';
  var OM = G.OM;
  var INK = '#15292a', BEAK = '#ffb020', BEAK_D = '#e08a00';
  // [body, shade, face and belly]
  OM.OWL_COLOURS = { brown: ['#8d5d3d', '#6b4329', '#f4e4c9'], grey: ['#7f8996', '#5e6773', '#eef1f4'], snowy: ['#ece6da', '#c9bfac', '#ffffff'], ginger: ['#d9822b', '#ad6118', '#fde8cc'] };

  // hats are drawn for a head whose top is at y = 25 (the owl); animals move and shrink them to fit their own head
  var HATS = {
    acorn: '<path d="M30 26 Q60 0 90 26 Z" fill="#9a6232"/><path d="M30 26 Q60 16 90 26" stroke="#7a4a22" stroke-width="3" fill="none"/><rect x="57" y="2" width="6" height="10" rx="3" fill="#5a3818"/>',
    party: '<path d="M60 -12 L45 22 Q60 27 75 22 Z" fill="#c0434b"/><path d="M50 12 Q60 15 70 12" stroke="#fff" stroke-width="3" fill="none"/><circle cx="60" cy="-12" r="5" fill="#ffc53d"/>',
    wizard: '<path d="M66 -15 L38 24 L84 24 Z" fill="#4a5fd6"/><ellipse cx="60" cy="24" rx="32" ry="6" fill="#3647ad"/><path d="M58 4 l2 4 l4 .6 l-3 2.8 l.7 4 l-3.7 -2 l-3.7 2 l.7 -4 l-3 -2.8 l4 -.6 z" fill="#ffc53d"/>',
    leaves: '<path d="M28 28 Q30 10 44 20 Q48 2 60 14 Q72 2 76 20 Q90 10 92 28 Q60 22 28 28 Z" fill="#3e9a5c"/><path d="M44 20 L48 26 M60 14 L60 23 M76 20 L72 26" stroke="#2f7a5f" stroke-width="2" stroke-linecap="round"/>',
    explorer: '<ellipse cx="60" cy="25" rx="40" ry="7" fill="#b89462"/><path d="M38 25 Q40 4 60 4 Q80 4 82 25 Z" fill="#d3b27e"/><rect x="38" y="18" width="44" height="5" rx="2" fill="#6b4329"/>'
  };
  OM.HAT = function (name) { return HATS[name] || ''; };

  // Pip grows up with the child, in the same four stages as their animal (OM.tierForYear):
  //   little (Years 1-2): a fluffy owlet, round and downy, with a big head, big eyes and tiny ear nubs
  //   mid (Years 3-4):    the Pip everyone knows
  //   big (Years 5-6):    a taller young owl, longer ear tufts and wings, more chest feathers
  //   pro (Years 7-11):   a grown-up owl, tall and sleek, with wise brow feathers and a barred chest
  var AGES = {
    little: { outline: 'M35 24 L43 31 Q60 25 77 31 L85 24 Q107 42 105 72 Q105 108 85 121 Q60 131 35 121 Q15 108 15 72 Q13 42 35 24 Z',
      ears: 'M35 24 L43 31 Q39 32 37 35 Z M85 24 L77 31 Q81 32 83 35 Z', face: 'translate(0 8) scale(1.04) translate(-2.3 -2)', eyeR: 15.5, pupil: 9.6,
      wingL: 'M21 74 Q11 94 25 112 Q33 98 31 76 Z', wingR: 'M99 74 Q109 94 95 112 Q87 98 89 76 Z', bellyR: [27, 23], marks: [], beak: 0.85 },
    mid: { outline: 'M27 6 L42 24 Q60 17 78 24 L93 6 Q104 30 102 58 Q103 100 84 118 Q60 130 36 118 Q17 100 18 58 Q16 30 27 6 Z',
      ears: 'M27 6 L42 24 Q36 26 33 30 Z M93 6 L78 24 Q84 26 87 30 Z', face: '', eyeR: 14, pupil: 8.5,
      wingL: 'M22 66 Q8 92 24 114 Q34 96 31 68 Z', wingR: 'M98 66 Q112 92 96 114 Q86 96 89 68 Z', bellyR: [25, 23], marks: [[50, 89], [62, 89], [56, 99], [68, 99], [62, 109]], beak: 1 },
    big: { outline: 'M28 -1 L42 22 Q60 15 78 22 L92 -1 Q104 28 101 58 Q102 100 84 118 Q60 129 36 118 Q18 100 19 58 Q16 28 28 -1 Z',
      ears: 'M28 -1 L42 22 Q36 24 33 29 Z M92 -1 L78 22 Q84 24 87 29 Z', face: 'translate(0 -1)', eyeR: 13.5, pupil: 8.2,
      wingL: 'M22 64 Q6 92 22 118 Q34 98 31 66 Z', wingR: 'M98 64 Q114 92 98 118 Q86 98 89 66 Z', bellyR: [24, 24], marks: [[50, 87], [62, 87], [44, 97], [56, 97], [68, 97], [50, 107], [62, 107]], beak: 1.05 },
    pro: { outline: 'M30 -9 L42 20 Q60 13 78 20 L90 -9 Q104 24 100 58 Q101 100 84 118 Q60 128 36 118 Q19 100 20 58 Q16 24 30 -9 Z',
      ears: 'M30 -9 L42 20 Q36 22 34 28 Z M90 -9 L78 20 Q84 22 86 28 Z', face: 'translate(0 -2)', eyeR: 12.5, pupil: 7.6,
      wingL: 'M23 62 Q4 92 21 121 Q35 98 32 64 Z', wingR: 'M97 62 Q116 92 99 121 Q85 98 88 64 Z', bellyR: [23, 25], marks: [[44, 84], [56, 84], [68, 84], [50, 93], [62, 93], [74, 93], [44, 102], [56, 102], [68, 102], [50, 111], [62, 111]], beak: 1.1 }
  };
  OM.owlSVG = function (o) {
    o = o || {};
    var col = OM.OWL_COLOURS[o.colour || 'brown'] || OM.OWL_COLOURS.brown, mood = o.mood || 'happy', size = o.size || 120;
    var body = col[0], shade = col[1], face = col[2], A = AGES[o.tier] || AGES.mid, R = A.eyeR, P = A.pupil;
    var eyes;
    if (mood === 'happy' || mood === 'cheer') {
      eyes = '<circle cx="43" cy="52" r="' + R + '" fill="#fff"/><circle cx="77" cy="52" r="' + R + '" fill="#fff"/>' +
        '<path d="M35 55 Q43 45 51 55" stroke="' + INK + '" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M69 55 Q77 45 85 55" stroke="' + INK + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    } else {
      var dx = mood === 'think' ? 3 : 0, dy = mood === 'think' ? -3 : mood === 'sad' ? 2 : 0;
      eyes = '<g class="blink"><circle cx="43" cy="52" r="' + R + '" fill="#fff"/><circle cx="77" cy="52" r="' + R + '" fill="#fff"/>' +
        '<circle cx="' + (43 + dx) + '" cy="' + (52 + dy) + '" r="' + P + '" fill="' + INK + '"/><circle cx="' + (77 + dx) + '" cy="' + (52 + dy) + '" r="' + P + '" fill="' + INK + '"/>' +
        '<circle cx="' + (46 + dx) + '" cy="' + (48.5 + dy) + '" r="' + (P > 9 ? 3.6 : 3) + '" fill="#fff"/><circle cx="' + (80 + dx) + '" cy="' + (48.5 + dy) + '" r="' + (P > 9 ? 3.6 : 3) + '" fill="#fff"/>' +
        (o.tier === 'little' ? '<circle cx="' + (40 + dx) + '" cy="' + (56 + dy) + '" r="1.6" fill="#fff"/><circle cx="' + (74 + dx) + '" cy="' + (56 + dy) + '" r="1.6" fill="#fff"/>' : '') + '</g>';
      if (mood === 'sad') eyes += '<path d="M32 39 L51 34 M88 39 L69 34" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
      if (mood === 'think') eyes += '<path d="M67 33 Q77 27 88 33" stroke="' + INK + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    }
    // a grown-up owl has brow feathers sweeping up to the ear tufts: wise, not cross
    if (o.tier === 'pro') eyes += '<path d="M30 38 Q40 33 54 37 M90 38 Q80 33 66 37" stroke="' + shade + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var wings = mood === 'cheer'
      ? '<path class="flap-l" d="M24 70 Q4 54 6 28 Q24 40 32 62 Z" fill="' + shade + '"/><path class="flap-r" d="M96 70 Q116 54 114 28 Q96 40 88 62 Z" fill="' + shade + '"/>'
      : '<path class="wing-l" d="' + A.wingL + '" fill="' + shade + '"/><path class="wing-r" d="' + A.wingR + '" fill="' + shade + '"/>';
    // longer wings carry flight-feather stripes as Pip grows
    if (mood !== 'cheer' && (o.tier === 'big' || o.tier === 'pro')) wings += '<path d="M15 96 L26 92 M17 106 L27 101 M105 96 L94 92 M103 106 L93 101" stroke="' + body + '" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>';
    var belly = '<ellipse cx="60" cy="' + (o.tier === 'little' ? 99 : 97) + '" rx="' + A.bellyR[0] + '" ry="' + A.bellyR[1] + '" fill="' + face + '"/>';
    A.marks.forEach(function (c) { belly += '<path d="M' + (c[0] - 4) + ' ' + c[1] + ' l4 3.5 l4 -3.5" stroke="' + shade + '" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>'; });
    // an owlet is all fluff: soft down on the chest and a fuzzy edge instead of feathers
    if (o.tier === 'little') {
      [[50, 92], [60, 88], [70, 92], [55, 102], [65, 102], [60, 112]].forEach(function (c) { belly += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.6" fill="' + shade + '" opacity=".22"/>'; });
      [[17, 84], [16, 96], [20, 108], [103, 84], [104, 96], [100, 108]].forEach(function (c) { belly += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="4.5" fill="' + body + '"/>'; });
    }
    var hat = o.hat ? OM.HAT(o.hat) : '';
    var gear = '';
    if (o.tier === 'big') gear = '<path d="M30 104 Q60 82 92 68" stroke="#7a4a22" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="18" y="98" width="24" height="20" rx="5" fill="#9a6232"/><path d="M18 104 H42" stroke="#7a4a22" stroke-width="2.5"/>' +
      (o.hat ? '' : '<path d="M26 30 Q60 18 94 30" stroke="#3d2a1a" stroke-width="5" fill="none"/><circle cx="46" cy="27" r="9" fill="#9fd8ef" stroke="#c9a227" stroke-width="3.5"/><circle cx="74" cy="27" r="9" fill="#9fd8ef" stroke="#c9a227" stroke-width="3.5"/><circle cx="43" cy="24" r="2.5" fill="#fff" opacity=".8"/><circle cx="71" cy="24" r="2.5" fill="#fff" opacity=".8"/>');
    // pro: Pip becomes mission control, with a headset and microphone
    if (o.tier === 'pro') gear = (o.hat ? '' : '<path d="M28 46 Q60 2 92 46" stroke="#26323a" stroke-width="5" fill="none" stroke-linecap="round"/>') +
      '<rect x="86" y="40" width="12" height="20" rx="5" fill="#26323a"/><rect x="88" y="43" width="8" height="14" rx="3" fill="#2ec4b6"/><path d="M92 58 Q90 76 72 78" stroke="#26323a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="70" cy="78" r="4" fill="#2ec4b6"/>';
    if (o.tier === 'little') gear = '<circle cx="28" cy="76" r="7" fill="#ff8a7a" opacity=".35"/><circle cx="92" cy="76" r="7" fill="#ff8a7a" opacity=".35"/><path d="M58 28 Q54 18 62 16 Q58 22 64 26" stroke="' + shade + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    var scarf = o.scarf ? '<path d="M25 74 Q60 90 95 74 L95 83 Q60 99 25 83 Z" fill="' + o.scarf + '"/><path d="M76 86 L84 110 Q78 112 72 108 Z" fill="' + o.scarf + '"/>' : '';
    var glasses = o.glasses ? '<circle cx="43" cy="52" r="16" fill="none" stroke="' + INK + '" stroke-width="3"/><circle cx="77" cy="52" r="16" fill="none" stroke="' + INK + '" stroke-width="3"/><path d="M59 51 L61 51" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' : '';
    return '<svg class="owl char ' + mood + ' ' + (o.cls || '') + '" style="--d:-' + (Math.random() * 5).toFixed(2) + 's" viewBox="0 -16 120 150" width="' + size + '" height="' + size * 1.25 + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="60" cy="129" rx="30" ry="4" fill="' + INK + '" opacity=".12"/>' +
      '<g class="breathe">' + (o.tier === 'little' ? '<g transform="translate(60 126) scale(.88) translate(-60 -126)">' : '') + wings +
      '<path d="' + A.outline + '" fill="' + body + '"/>' +
      '<path d="' + A.ears + '" fill="' + shade + '" opacity=".6"/>' +
      (o.tier === 'pro' ? '<path d="M36 6 L40 16 M84 6 L80 16 M50 20 L52 26 M70 20 L68 26" stroke="' + shade + '" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>' : '') +
      belly + scarf + '<g' + (A.face ? ' transform="' + A.face + '"' : '') + '>' +
      '<path d="M60 40 Q50 30 40 32 Q24 34 24 52 Q24 70 42 70 Q54 70 60 62 Q66 70 78 70 Q96 70 96 52 Q96 34 80 32 Q70 30 60 40 Z" fill="' + face + '"/>' +
      '<circle cx="31" cy="67" r="5" fill="#ff8a7a" opacity=".35"/><circle cx="89" cy="67" r="5" fill="#ff8a7a" opacity=".35"/>' +
      eyes + glasses + '<g' + (A.beak !== 1 ? ' transform="translate(60 66) scale(' + A.beak + ') translate(-60 -66)"' : '') + '>' +
      '<path d="M54.5 62 Q60 59 65.5 62 Q63 70 60 74 Q57 70 54.5 62 Z" fill="' + BEAK + '"/><path d="M57 67 Q60 69 63 67" stroke="' + BEAK_D + '" stroke-width="1.5" fill="none" stroke-linecap="round"/></g></g>' +
      '<ellipse cx="47" cy="124" rx="8" ry="4.5" fill="' + BEAK + '"/><ellipse cx="73" cy="124" rx="8" ry="4.5" fill="' + BEAK + '"/>' + gear + hat + (o.tier === 'little' ? '</g>' : '') + '</g></svg>';
  };

  OM.GUARD_FURS = [['#d59a5a', '#a8713a'], ['#8a8f96', '#62676e'], ['#e8e0d0', '#bcb3a0'], ['#3d3a3a', '#232121'], ['#c98e56', '#8f5f30'], ['#a3a3b8', '#7b7b92'], ['#e0a3b0', '#b87988'], ['#6b8fb3', '#4d6f91']];
})(typeof window !== 'undefined' ? window : globalThis);
