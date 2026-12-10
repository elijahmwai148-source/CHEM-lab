/* Nexora Free Bench: 2D drag-and-drop lab. No libraries. Everything lives inside #nxb.
   To add an experiment, add one object to EXP (need, rules, label, run). */
(function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg', R = document.getElementById('nxb');
if (!R) return;
var $ = function (s) { return R.querySelector(s); };
var svg = $('#nxb-svg'), L = $('#nxb-pieces'), FX = $('#nxb-fx'), say = $('#nxb-say'), rd = $('#nxb-read'),
    act = $('#nxb-act'), aux = $('#nxb-aux'), tray = $('#nxb-tray'), tabs = $('#nxb-tabs'), clr = $('#nxb-reset');
var G = 430, CANCEL = {}, P = [], uid = 0, drag = null, busy = false, epoch = 0, cur = null, TT = {};

/* ---------- apparatus: size (w,h), clip shape, liquid area, drawing. Origin = bottom centre ---------- */
var gl = 'class="gl"';
var D = {
  stand: { n: 'Retort stand', w: 100, h: 320, draw: '<rect x="-45" y="-8" width="90" height="8" rx="3" fill="#777"/><rect x="-3" y="-320" width="6" height="312" fill="#888"/><rect x="0" y="-262" width="52" height="5" fill="#888"/><rect x="-4" y="-266" width="12" height="13" rx="2" fill="#e8933a"/>' },
  burette: { n: 'Burette', w: 30, h: 190, liq: { x: -7, w: 14, y0: -24, h: 160 }, draw: '<rect x="-9" y="-190" width="18" height="170" ' + gl + '/><rect x="-14" y="-24" width="28" height="5" rx="2" fill="#e8933a"/><path d="M-4,-19 L4,-19 L0,0Z" fill="#6fa0ad"/>' },
  flask: { n: 'Conical flask', w: 90, h: 110, clip: 'M-12,-110 L12,-110 L12,-70 L45,0 L-45,0 L-12,-70Z', draw: '<path d="M-12,-110 L12,-110 L12,-70 L45,0 L-45,0 L-12,-70Z" ' + gl + '/>' },
  beaker: { n: 'Beaker', w: 70, h: 90, clip: 'M-35,-90 L-35,0 L35,0 L35,-90Z', draw: '<path d="M-35,-90 L-35,0 L35,0 L35,-90" ' + gl + '/>' },
  funnel: { n: 'Funnel', w: 70, h: 72, sh: 26, sb: -24, clip: 'M-35,-72 L35,-72 L4,-24 L4,0 L-4,0 L-4,-24Z', draw: '<polygon points="-35,-72 35,-72 4,-24 4,0 -4,0 -4,-24" ' + gl + '/>' },
  paper: { n: 'Filter paper', w: 48, h: 40, draw: '<polygon points="-24,-40 24,-40 0,0" fill="#fff" stroke="#bbb"/>' },
  tripod: { n: 'Tripod and gauze', w: 100, h: 90, draw: '<path d="M-45,-90 L-52,0 M45,-90 L52,0" stroke="#666" stroke-width="4" fill="none"/><rect x="-48" y="-94" width="96" height="5" fill="#9a9a9a"/>' },
  burner: { n: 'Bunsen burner', w: 36, h: 55, draw: '<rect x="-18" y="-6" width="36" height="6" rx="2" fill="#555"/><rect x="-5" y="-55" width="10" height="50" fill="#8a8a8a"/>',
    x: '<g class="fm" style="display:none"><path d="M0,-55 C-9,-65 -6,-75 0,-82 C6,-75 9,-65 0,-55Z" fill="#4aa3ff"/><path d="M0,-57 C-4,-64 -3,-70 0,-74 C3,-70 4,-64 0,-57Z" fill="#e8933a"/></g>' },
  rbflask: { n: 'Round-bottom flask', w: 80, h: 120, clip: 'M-12,-120 L12,-120 L12,-78 A40,40 0 1 1 -12,-78Z', draw: '<path d="M-12,-120 L12,-120 L12,-78 A40,40 0 1 1 -12,-78Z" ' + gl + '/>' },
  condenser: { n: 'Condenser', w: 140, h: 60, draw: '<polygon points="-60,-60 60,-13 60,5 -60,-42" ' + gl + '/><line x1="-70" y1="-55" x2="70" y2="0" stroke="#6fa0ad" stroke-width="4"/>' },
  thermo: { n: 'Thermometer', w: 12, h: 100, draw: '<rect x="-3" y="-100" width="6" height="96" rx="3" fill="#fff" stroke="#999"/><circle cx="0" cy="-3" r="5" fill="#e53935"/>', x: '<rect class="mc" x="-1.5" width="3" fill="#e53935"/>' },
  dish: { n: 'Evaporating dish', w: 70, h: 22, clip: 'M-35,-22 A35,22 0 0 0 35,-22Z', draw: '<path d="M-35,-22 A35,22 0 0 0 35,-22Z" ' + gl + '/>' }
};

/* ---------- helpers ---------- */
function mk(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (p || FX).appendChild(e); return e; }
function setR(r, x, y, w, h, c) { r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', w); r.setAttribute('height', Math.max(0, h)); r.setAttribute('fill', c); }
function pt(e) { var m = svg.getScreenCTM(), p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return m ? p.matrixTransform(m.inverse()) : p; }
function msg(t) { say.textContent = t; }
function lp(a, b, t) { return a + (b - a) * t; }
function at(a, b, dx, dy, tx, ty) { return Math.abs(a.x - b.x - dx) < tx && Math.abs(a.y - b.y - dy) < ty; }
function C() { var c = {}; P.forEach(function (p) { c[p.t] = c[p.t] || p; }); return c; }

function render(p) {
  var d = D[p.t], q = d.liq || { x: -d.w / 2 + 2, w: d.w - 4, y0: 0, h: d.h }, g = p.g, h1 = q.h * p.f, sh = (d.sh || 12) * p.sd;
  setR(g.querySelector('.a'), q.x, q.y0 - h1, q.w, h1, p.c);
  setR(g.querySelector('.s'), q.x, (d.sb || 0) - sh, q.w, sh, p.sc);
  var fm = g.querySelector('.fm'); if (fm) fm.style.display = p.on ? '' : 'none';
  var mc = g.querySelector('.mc'); if (mc) { var hh = p.temp * 0.8; mc.setAttribute('y', -4 - hh); mc.setAttribute('height', hh); }
  g.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') rotate(' + p.rot + ')');
}
function S(p, o) { for (var k in o) p[k] = o[k]; render(p); }
function add(t, x, y) {
  var d = D[t], g = mk('g', { 'class': 'nxb-p' }, L), p = { t: t, x: x, y: y, rot: 0, f: 0, c: '#9ad2e8', sd: 0, sc: '#b08a5a', on: false, temp: 0, g: g, id: ++uid };
  g.dataset.id = p.id;
  g.innerHTML = (d.clip ? '<clipPath id="nc' + p.id + '"><path d="' + d.clip + '"/></clipPath>' : '') +
    '<rect x="' + (-d.w / 2) + '" y="' + (-d.h) + '" width="' + d.w + '" height="' + d.h + '" fill="transparent"/>' +
    '<g' + (d.clip ? ' clip-path="url(#nc' + p.id + ')"' : '') + '><rect class="a"/><rect class="s"/></g>' + d.draw + (d.x || '');
  P.push(p); render(p); return p;
}
function rm(p) { p.g.remove(); P.splice(P.indexOf(p), 1); }
function clampP(p) { p.x = Math.max(30, Math.min(870, p.x)); p.y = Math.max(60, Math.min(G, p.y)); }

/* ---------- animation ---------- */
function T(ms, f) {
  var e = epoch;
  return new Promise(function (ok, no) {
    var s = performance.now();
    (function t(n) { if (e !== epoch) return no(CANCEL); var k = Math.min(1, (n - s) / ms); f(k); k < 1 ? requestAnimationFrame(t) : ok(); })(s);
  });
}
function puff(x, y) { var e = mk('circle', { cx: x + Math.random() * 20 - 10, cy: y, r: 5 + Math.random() * 4, fill: '#cfd8dc', 'class': 'nxb-puff' }); setTimeout(function () { e.remove(); }, 1500); }
function drop(x, y1, y2) { var e = mk('circle', { cx: x, cy: y1, r: 3, fill: '#7fc3df', 'class': 'nxb-drop', style: '--d:' + (y2 - y1) + 'px' }); setTimeout(function () { e.remove(); }, 600); }
function temp(c, v) { if (c.thermo) S(c.thermo, { temp: v }); rd.textContent = 'Temperature: ' + Math.round(v) + ' °C'; }
function launch(fn) {
  if (busy) return; busy = true; act.disabled = true; var e = epoch;
  fn().catch(function (x) { if (x !== CANCEL) throw x; }).then(function () { if (e === epoch) { busy = false; act.disabled = false; } });
}
function reset() {
  epoch++; busy = false; act.disabled = false; clearInterval(TT.iv); TT = { vol: 0 }; FX.innerHTML = '';
  P.forEach(function (p) { if (p.ox !== undefined) { p.x = p.ox; p.y = p.oy; delete p.ox; } S(p, { rot: 0, f: 0, sd: 0, on: false, temp: 0 }); });
  rd.textContent = ''; act.textContent = cur.label; msg('Liquids reset. Build or change your setup.');
}

/* ---------- titration (tap toggles) ---------- */
function prep(c) { if (TT.on) return; TT = { on: 1, vol: 0, c: c }; S(c.burette, { f: 1, c: '#bfe3f2' }); S(c.flask, { f: 0.2, c: '#eef6f9' }); }
function tv(dv) {
  var c = TT.c, v = TT.vol = Math.min(40, TT.vol + dv);
  S(c.burette, { f: 1 - v / 50 });
  S(c.flask, { f: 0.2 + v * 0.004, c: v < 24.8 ? '#eef6f9' : v < 25.4 ? '#f8c8dc' : '#e91e8c' });
  rd.textContent = 'Volume used: ' + v.toFixed(2) + ' cm³';
  drop(c.burette.x, c.burette.y - 8, c.flask.y - c.flask.h * 0.9);
  if (v >= 40) { clearInterval(TT.iv); TT.open = 0; act.textContent = 'Open tap'; msg('The burette is empty. Press Reset liquids.'); }
}

/* ---------- experiments: add new ones here ---------- */
var EXP = [
  { id: 'tit', n: 'Titration', label: 'Open tap', toggle: 1, need: ['stand', 'burette', 'flask'],
    intro: 'Titration: clamp the burette to the stand and put the conical flask under it.',
    rules: [
      [function (c) { return at(c.burette, c.stand, 48, -165, 55, 80); }, 'The burette must be clamped to the retort stand. Move it next to the stand’s arm.'],
      [function (c) { return at(c.flask, c.burette, 0, 165, 50, 80); }, 'Put the conical flask directly under the burette tip, or the solution will spill.']],
    run: function (c) {
      if (TT.open) {
        TT.open = 0; clearInterval(TT.iv); act.textContent = 'Open tap'; var v = TT.vol;
        msg(v < 24.8 ? 'Closed too early. It is still colourless. Open the tap again and go slowly near 24 cm³.' :
            v < 25.4 ? 'End point! The pale pink stays. Titre = ' + v.toFixed(2) + ' cm³. Reset liquids and repeat for a second result.' :
            'Overshot. Deep pink means too much alkali. Reset and use single drops near the end.');
        return;
      }
      prep(c); TT.open = 1; act.textContent = 'Close tap'; msg('Tap open. Watch the colour and close the tap at the end point.');
      TT.iv = setInterval(function () { tv(0.25); }, 100);
    } },
  { id: 'dis', n: 'Simple distillation', label: 'Start heating', need: ['tripod', 'burner', 'rbflask', 'thermo', 'condenser', 'beaker'],
    intro: 'Simple distillation: separate water from salt water.',
    rules: [
      [function (c) { return at(c.burner, c.tripod, 0, 0, 45, 35); }, 'Put the burner directly under the tripod.'],
      [function (c) { return at(c.rbflask, c.tripod, 0, -90, 45, 40); }, 'Stand the round-bottom flask on the tripod gauze.'],
      [function (c) { return at(c.thermo, c.rbflask, 0, -105, 45, 35); }, 'The thermometer bulb belongs at the neck of the flask, level with the condenser, not in the liquid.'],
      [function (c) { return at(c.condenser, c.rbflask, 70, -57, 50, 45); }, 'Connect the condenser to the neck of the flask.'],
      [function (c) { return at(c.beaker, c.condenser, 70, 147, 50, 55); }, 'Put a beaker under the open end of the condenser.']],
    run: async function (c) {
      S(c.rbflask, { f: 0.6, c: '#d6ecf7' }); S(c.burner, { on: true }); msg('Heating. Watch the thermometer.');
      await T(4000, function (k) { temp(c, 25 + 75 * k); if (Math.random() < 0.1) puff(c.rbflask.x, c.rbflask.y - 100); });
      msg('100 °C and steady. The water boils, the vapour condenses in the condenser and drips into the beaker.');
      var ex = c.condenser.x + 70, ey = c.condenser.y;
      await T(6000, function (k) { S(c.rbflask, { f: 0.6 - 0.45 * k }); S(c.beaker, { f: 0.45 * k }); if (Math.random() < 0.25) drop(ex, ey, c.beaker.y - 30); });
      S(c.burner, { on: false }); msg('Done. Pure water is in the beaker. The salt stays behind in the flask.');
    } },
  { id: 'fil', n: 'Filtration', label: 'Pour the mixture', need: ['funnel', 'paper', 'beaker', 'flask'],
    intro: 'Filtration: separate sand from salt water.',
    rules: [
      [function (c) { return at(c.funnel, c.beaker, 0, -80, 50, 40); }, 'Rest the funnel on top of the beaker so the stem is inside it.'],
      [function (c) { return at(c.paper, c.funnel, 0, -18, 40, 40); }, 'Place the filter paper inside the funnel.'],
      [function (c) { return Math.hypot(c.flask.x - c.funnel.x, c.flask.y - c.funnel.y) < 300; }, 'Keep the conical flask with the mixture close to the funnel.']],
    run: async function (c) {
      var f = c.flask, u = c.funnel, b = c.beaker, x0 = f.x, y0 = f.y, tx = u.x - 100, ty = u.y - 44;
      f.ox = x0; f.oy = y0; S(f, { f: 0.8, c: '#c9b27c' });
      await T(700, function (k) { S(f, { x: lp(x0, tx, k), y: lp(y0, ty, k), rot: 70 * k }); });
      msg('Filtration: water and salt pass through the paper. The sand is too big and stays on it.');
      var s = mk('line', { x1: tx + 103, y1: ty - 38, x2: u.x, y2: u.y - 72, stroke: '#c9b27c', 'stroke-width': 4 });
      await T(3500, function (k) { S(f, { f: 0.8 * (1 - k) }); S(u, { f: 0.45 * Math.sin(Math.PI * k), sd: k }); S(b, { f: 0.5 * k, c: '#bfe4f2' }); if (Math.random() < 0.3) drop(u.x, u.y, b.y - 30); });
      s.remove();
      await T(600, function (k) { S(f, { x: lp(tx, x0, k), y: lp(ty, y0, k), rot: 70 * (1 - k) }); });
      delete f.ox; msg('The sand is the residue. The clear liquid in the beaker is the filtrate.');
    } },
  { id: 'eva', n: 'Evaporation and crystallisation', label: 'Start heating', need: ['tripod', 'burner', 'dish'],
    intro: 'Evaporation and crystallisation: get salt crystals from salt water.',
    rules: [
      [function (c) { return at(c.burner, c.tripod, 0, 0, 45, 35); }, 'Put the burner directly under the tripod.'],
      [function (c) { return at(c.dish, c.tripod, 0, -90, 45, 40); }, 'Stand the evaporating dish on the tripod gauze.']],
    run: async function (c) {
      var d = c.dish; S(d, { f: 0.9, c: '#d6ecf7', sc: '#fff', sd: 0 }); S(c.burner, { on: true });
      msg('Evaporation: the water leaves as steam. The salt cannot evaporate.');
      await T(5000, function (k) { S(d, { f: 0.9 - 0.6 * k }); rd.textContent = 'Temperature: ' + Math.round(25 + 75 * Math.min(1, k * 2)) + ' °C'; if (Math.random() < 0.2) puff(d.x, d.y - 20); });
      S(c.burner, { on: false }); msg('Heat off. Let it cool slowly so larger crystals form.');
      await T(3500, function (k) { S(d, { f: 0.3 * (1 - k), sd: k, sc: '#ffffff' }); });
      msg('Crystallisation: salt crystals are left in the dish.');
    } }
];

/* ---------- checking ---------- */
function check(x) {
  var c = C(), i;
  for (i = 0; i < x.need.length; i++) if (!c[x.need[i]]) return 'I can’t see a ' + D[x.need[i]].n.toLowerCase() + '. Drag one from the tray.';
  for (i = 0; i < x.rules.length; i++) if (!x.rules[i][0](c)) return x.rules[i][1];
  return null;
}
function live() { if (busy || !cur) return; var m = check(cur); msg(m ? 'Next: ' + m : 'Setup looks good! Press “' + cur.label + '”.'); }

/* ---------- drag and drop ---------- */
Object.keys(D).forEach(function (t) {
  var b = document.createElement('button'); b.className = 'nxb-card'; b.textContent = D[t].n;
  b.onpointerdown = function (e) {
    if (busy) return; e.preventDefault();
    var q = pt(e), p = add(t, q.x, q.y); clampP(p); render(p);
    drag = { p: p, dx: 0, dy: 0, fresh: 1, moved: 0, sx: e.clientX, sy: e.clientY };
  };
  tray.appendChild(b);
});
svg.addEventListener('pointerdown', function (e) {
  if (busy) return; var g = e.target.closest('.nxb-p'); if (!g) return;
  var p = P.filter(function (x) { return x.id == g.dataset.id; })[0], q = pt(e);
  drag = { p: p, dx: p.x - q.x, dy: p.y - q.y, moved: 0, sx: e.clientX, sy: e.clientY }; L.appendChild(g); e.preventDefault();
});
svg.addEventListener('dblclick', function (e) {
  if (busy) return; var g = e.target.closest('.nxb-p'); if (!g) return;
  rm(P.filter(function (x) { return x.id == g.dataset.id; })[0]); live();
});
window.addEventListener('pointermove', function (e) {
  if (!drag) return; var q = pt(e), p = drag.p;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = 1;
  p.x = q.x + drag.dx; p.y = q.y + drag.dy; clampP(p); render(p);
});
window.addEventListener('pointerup', function (e) {
  if (!drag) return; var p = drag.p, r = tray.getBoundingClientRect();
  if (drag.fresh && !drag.moved) { p.x = 120 + Math.random() * 600; p.y = G; }
  else if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { rm(p); drag = null; live(); return; }
  if (Math.abs(p.y - G) < 14) p.y = G;
  render(p); L.appendChild(p.g); drag = null; live();
});

/* ---------- buttons and tabs ---------- */
act.onclick = function () {
  var m = check(cur); if (m) { msg('Wait! ' + m); return; }
  if (cur.toggle) cur.run(C()); else launch(function () { return cur.run(C()); });
};
aux.onclick = function () {
  if (cur.id !== 'tit' || busy) return; var m = check(cur); if (m) { msg('Wait! ' + m); return; }
  prep(C()); tv(0.05); if (TT.vol >= 24.8 && TT.vol < 25.4) msg('Pale pink. That is the end point!');
};
clr.onclick = function () { reset(); };
function select(x) {
  cur = x; reset(); aux.style.display = x.id === 'tit' ? '' : 'none';
  tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.id === x.id); });
  msg(x.intro); setTimeout(live, 0);
  say.textContent = x.intro + ' ' + (check(x) ? 'Next: ' + check(x) : '');
}
EXP.forEach(function (x) {
  var b = document.createElement('button'); b.textContent = x.n; b.dataset.id = x.id; b.onclick = function () { select(x); }; tabs.appendChild(b);
});
select(EXP[0]);
if (typeof NAV !== 'undefined' && NAV.register) NAV.register({ id: 'free-bench', title: 'Free Bench', mount: function () {}, unmount: function () {} });
})();
