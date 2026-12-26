/* work2.js: the middles of the Emberhold and Titanic pages. WX[id] = { html: p => sections, mount(root, p) {} }, placed by work.js.
   Everything is prefixed wx. Looks are in css/work2.css */
'use strict';
const WX = {};

/* 1 Emberhold */
// a card with two sides: the concept in front, the game behind. Both pictures stay whole; the caption strip takes up the height that is left
function wxCard(p, [title, text, a, b], n) {
  const early = !/concept/i.test(p.gallery[a][1]);   // the last pair starts from a first version, not a concept
  const names = [early ? 'First version' : 'My concept', early ? 'Now, in 3D' : 'In the game'];
  const side = (i, k) => `<span class="wx-side ${k ? 'wx-back' : 'wx-front'}">${img(p.gallery[i])}<span class="wx-cap"><b>${names[k]}</b><span>${icon('flip')}Tap to flip</span></span></span>`;
  return `<li class="wx-pair rise"><h3>${esc(title)}</h3><p>${esc(text)}</p>
    <div class="wx-flip" data-a="${a}" data-b="${b}" data-names="${names.join('|')}" data-title="${esc(title)}">
      <button type="button" class="wx-card"><span class="wx-turn">${side(a, 0)}${side(b, 1)}</span></button>
      <button type="button" class="wx-big">${icon('plus')}Enlarge</button>
    </div></li>`;
}
// k = 0 to 1 through the scene. Days 18 and 21 get more room than the rest, so they are not scrolled past
const wxDay = k => k < .6 ? 1 + k / .6 * 17 : k < .84 ? 18 + (k - .6) / .24 * 3 : 21;

WX.emberhold = {
  html: p => `<section class="sec wx-cold"><div class="wx-stick">
      <div class="wx-sky" aria-hidden="true"><i class="wx-warm"></i><i class="wx-ice"></i><i class="wx-orb"></i><i class="wx-frost"></i><i class="wx-dawn"></i><canvas></canvas></div>
      <div class="wx-scene"><h2>Survive twenty days</h2>
        <div class="wx-now" aria-hidden="true"><span class="wx-d">Day</span><b class="wx-n">1</b><span class="wx-what"><span>The storm</span><span>Dawn</span></span></div>
        <div class="wx-temp" aria-hidden="true"><b>−20°</b><i><i></i></i><b>−110°</b></div>
        <div class="wx-days"><p>From −20° to −110°</p><ol><li>Day 1</li><li>Day 18, the storm</li><li>Day 21, dawn</li></ol></div>
      </div></div></section>
    <section class="sec"><h2 class="rise">What you have to work with</h2><ul class="wx-play">${p.play.map(([n, name, line], i) => `<li class="rise"><b class="count">${n}</b><div><h3>${esc(name)}</h3><p>${esc(line)}</p></div></li>`).join('')}</ul></section>
    <section class="sec"><h2 class="rise">Concept to game</h2><ul class="wx-pairs">${p.story.map((s, i) => wxCard(p, s, i)).join('')}</ul></section>`,
  mount(root) { wxCold($('.wx-cold', root)); $$('.wx-flip', root).forEach((f, i) => wxFlip(f, i === 0)); },
};

// the cold: scrolling moves the days. Only transforms and opacity change, plus a small canvas of embers that turn to snow
function wxCold(sec) {
  if (!sec || RM) return;                             // still version: css shows the three days as a plain list
  const q = s => $(s, sec), num = q('.wx-n'), [stormT, dawnT] = $$('.wx-what span', sec), [t0, t1] = $$('.wx-temp b', sec), level = q('.wx-temp i i');
  const warm = q('.wx-warm'), ice = q('.wx-ice'), orb = q('.wx-orb'), frost = q('.wx-frost'), dawn = q('.wx-dawn');
  const now = { cold: 0, storm: 0, dawn: 0 }; let day = 1;
  // layers never go fully to 0, so the phone prepares them before they are needed and the scroll does not stutter
  fx(sec, (_, y, f) => {
    const k = clamp(-y / (f.h - Math.min(vh, sec.firstElementChild.offsetHeight))), d = wxDay(k), n = Math.floor(d + .001), c = clamp((d - 1) / 19);
    now.cold = c; now.storm = clamp((d - 17) / 1.2) * (1 - clamp((k - .8) / .08)); now.dawn = clamp((k - .82) / .12);
    warm.style.opacity = 1 - c; ice.style.opacity = Math.max(.004, c); orb.style.transform = `scale(${lerp(1, .3, c)})`; orb.style.opacity = lerp(1, .55, c);
    frost.style.opacity = Math.max(.004, c * (1 - now.dawn * .5)); frost.style.transform = `scale(${lerp(1.7, 1, c)})`; dawn.style.opacity = Math.max(.004, now.dawn); dawn.style.transform = `translateY(${(1 - now.dawn) * 30}%)`;
    level.style.transform = `translateY(${clamp((d - 1) / 20) * 96 - 100}%)`; t0.style.opacity = lerp(1, .65, c); t1.style.opacity = lerp(.65, 1, c);
    stormT.style.opacity = n >= 18 && n < 21 ? 1 : 0; dawnT.style.opacity = n >= 21 ? 1 : 0;
    if (n !== day) { const up = n > day; day = n; num.textContent = n; num.animate([{ transform: `translateY(${up ? 9 : -9}%)`, opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' }); }
  });
  wxSnow(q('canvas'), now);
}
// embers rise while it is warm, snow falls when it is cold, and the storm blows it sideways
function wxSnow(cv, now) {
  const g = cv.getContext('2d'), r = Math.min(devicePixelRatio || 1, 1.5), bits = Array.from({ length: 64 }, () => ({ x: Math.random(), y: Math.random(), z: .4 + Math.random() * .6, a: Math.random() * 6.28 }));
  let w = 0, h = 0, on = false, last = 0;
  const frame = t => {
    if (!on || !cv.isConnected) return; const dt = Math.min(40, t - last) / 16.7; last = t;
    const { cold: c, storm: s } = now, vy = lerp(-.9, 1.1, c), few = lerp(.45, 1, Math.max(c * .8, s));
    g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.strokeStyle = `rgb(${lerp(255, 226, c) | 0} ${lerp(168, 242, c) | 0} ${lerp(80, 255, c) | 0})`;
    bits.forEach((b, i) => {
      if (i > bits.length * few) return; const vx = Math.sin(t / 1400 + b.a) * .35 - s * 9 * b.z, dy = vy * b.z * (1 + s * 1.6);
      b.x = (b.x + vx * dt / w + 1) % 1; b.y = (b.y + dy * dt / h + 1) % 1; const x = b.x * w, y = b.y * h;
      g.globalAlpha = b.z * lerp(.85, .75, c) * Math.min(1, b.y * 6, (1 - b.y) * 6); g.lineWidth = b.z * 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - vx * 2.2 * s + .01, y - dy * 2.2 * s); g.stroke();
    });
    requestAnimationFrame(frame);
  };
  new ResizeObserver(() => { w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); }).observe(cv);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(frame); } }).observe(cv);
}
function wxFlip(box, first) {
  const card = $('.wx-card', box), turn = $('.wx-turn', box), big = $('.wx-big', box), names = box.dataset.names.split('|'), title = box.dataset.title; let deg = 0;
  const say = () => { const k = deg / 180 % 2; box.classList.toggle('wx-over', !!k); card.setAttribute('aria-label', `${title}. Showing: ${names[k]}. Flip to: ${names[1 - k]}`); big.dataset.view = `emberhold:${k ? box.dataset.b : box.dataset.a}`; big.setAttribute('aria-label', `Enlarge ${title}: ${names[k]}`); };
  card.onclick = () => { deg += 180; turn.style.transform = `rotateY(${deg}deg)`; say(); }; say();
  // the first card lifts one edge once, to show that it turns
  if (first && !RM) { const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (!deg) turn.animate([{ transform: 'none' }, { transform: 'rotateY(26deg)', offset: .45 }, { transform: 'none' }], { duration: 1100, delay: 350, easing: 'cubic-bezier(.45,0,.2,1)' }); }, { threshold: .85 }); io.observe(card); }
}

/* 2 Titanic */
const wxRows = [['w', 1, 94, 91], ['w', 2, 76, 70], ['w', 3, 144, 72], ['m', 1, 122, 45], ['m', 2, 108, 17], ['m', 3, 347, 47]];   // sex, class, passengers, survivors
const wxSplits = {
  all: ['Everyone', [['Everyone', () => true]]],
  sex: ['By sex', [['Women', r => r[0] === 'w'], ['Men', r => r[0] === 'm']]],
  cls: ['By class', [['1st class', r => r[1] === 1], ['2nd class', r => r[1] === 2], ['3rd class', r => r[1] === 3]]],
};
const wxSum = f => wxRows.filter(f).reduce((s, r) => [s[0] + r[2], s[1] + r[3]], [0, 0]);
const wxLabels = id => wxSplits[id][1].map(([name, f]) => { const [n, s] = wxSum(f); return `<li><b>${Math.round(s / n * 100)}%</b><span>${name === 'Everyone' ? 'survived' : name}</span><span class="sub">${s} of ${n}</span></li>`; }).join('');

WX.titanic = {
  html: p => {
    const rule = p.features[2], take = p.features[5], acc = p.numbers[1][0], auc = p.numbers[2];
    const lane = (k, name, line) => `<li><div class="wx-lane"><i></i><b aria-hidden="true">${acc}</b></div><h3>${name}</h3><p>${line}</p></li>`;
    return `<section class="sec wx-people"><h2 class="rise">891 passengers, one dot each</h2>
      <ul class="wx-key"><li><i></i>Survived</li><li><i></i>Died</li></ul>
      <canvas class="wx-dots" role="img" aria-label="891 dots, one per passenger. 342 survived."></canvas>
      <ul class="wx-sum" data-n="1" aria-live="polite">${wxLabels('all')}</ul>
      <div class="seg" role="group" aria-label="Group the passengers">${Object.entries(wxSplits).map(([id, [t]]) => `<button type="button" data-wx="${id}" aria-pressed="${id === 'all'}">${t}</button>`).join('')}</div></section>
    <section class="sec wx-duel"><h2 class="rise">One simple rule against a trained model</h2><p class="lead rise">Accuracy: how often each one is right.</p>
      <ul class="wx-race"><li class="wx-tie" aria-hidden="true"><span>A tie</span></li>${lane(0, 'The rule', '“Women survive, men don’t”')}${lane(1, 'The model', esc(p.meta[2][1]))}</ul>
      <p class="vh">Both reach ${acc} accuracy. It is a tie.</p>
      <p class="lead rise">${esc(take[1])}</p>
      <p class="wx-facts">Scored on unseen passengers with five-fold cross-validation. ${esc(auc[1])} ${auc[0]}.</p></section>`;
  },
  mount(root) { wxPeople($('.wx-people', root)); wxRace($('.wx-race', root)); },
};

function wxPeople(sec) {
  if (!sec) return;
  const cv = $('canvas', sec), g = cv.getContext('2d'), sum = $('.wx-sum', sec), tabs = $$('[data-wx]', sec), GAP = 18, r = Math.min(devicePixelRatio || 1, 2);
  const dots = wxRows.flatMap(row => Array.from({ length: row[2] }, (_, i) => ({ row, ok: i < row[3], x: 0, y: 0, s: 0, k: Math.random() }))); dots.forEach(d => d.sort = Math.random());
  let w = 0, h = 0, id = 'all', started = false, touched = false, raf = 0, t0 = 0, mode = '';
  // where every dot goes: one column per group, filled from the bottom, survivors first. The biggest group sets the dot size
  function place() {
    const gs = wxSplits[id][1], cw = (w - GAP * (gs.length - 1)) / gs.length, sets = gs.map(([, f]) => dots.filter(d => f(d.row)).sort((a, b) => b.ok - a.ok || a.sort - b.sort)), most = Math.max(...sets.map(s => s.length));
    let cols = 5; while (Math.ceil(most / cols) * (cw / cols) > h) cols++; const step = cw / cols;
    sets.forEach((s, i) => s.forEach((d, j) => { d.tx = i * (cw + GAP) + (j % cols + .5) * step; d.ty = h - (Math.floor(j / cols) + .5) * step; d.ts = step * (d.ok ? .4 : .36); d.late = Math.floor(j / cols) / Math.ceil(most / cols); }));
  }
  function paintDots() { g.clearRect(0, 0, w, h); for (const ok of [false, true]) { g.fillStyle = ok ? '#66cdeb' : '#65779a'; g.beginPath(); for (const d of dots) if (d.ok === ok && d.s > .05) { g.moveTo(d.x + d.s, d.y); g.arc(d.x, d.y, d.s, 0, 6.2832); } g.fill(); } }
  const rest = () => { dots.forEach(d => { d.x = d.tx; d.y = d.ty; d.s = d.ts; }); paintDots(); };
  function run(m) { mode = m; t0 = performance.now(); dots.forEach(d => { d.fx = d.x; d.fy = d.y; d.fs = d.s; }); cancelAnimationFrame(raf); raf = requestAnimationFrame(step); }
  function step(t) {
    if (!cv.isConnected) return; let moving = false; const fill = mode === 'fill';
    for (const d of dots) {
      const k = clamp((t - t0 - (fill ? d.late * 900 + d.k * 160 : d.k * 260 + d.late * 160)) / (fill ? 460 : 820)); if (k < 1) moving = true;
      if (fill) { const e = 1 - (1 - k) ** 3; d.x = d.tx; d.y = d.ty - (1 - e) * 26; d.s = d.ts * e; }
      else { const e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, up = Math.sin(k * Math.PI) * (d.k - .5) * 46; d.x = lerp(d.fx, d.tx, e); d.y = clamp(lerp(d.fy, d.ty, e) + up, 3, h - 3); d.s = lerp(d.fs, d.ts, e); }
    }
    paintDots(); if (moving) raf = requestAnimationFrame(step); else { raf = 0; if (fill && !touched) setTimeout(() => { if (!touched && cv.isConnected) pick('sex'); }, 900); }
  }
  function pick(to) {
    if (to === id) return; id = to; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.wx === id)); sum.dataset.n = wxSplits[id][1].length; sum.innerHTML = wxLabels(id);
    if (!RM) $$('li', sum).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 320 + i * 90, fill: 'backwards', easing: 'cubic-bezier(.16,1,.3,1)' }));
    place(); if (RM) rest(); else run('move');
  }
  tabs.forEach(b => b.onclick = () => { touched = true; if (!started) { started = true; place(); rest(); } pick(b.dataset.wx); });
  const start = () => { if (started) return; started = true; if (RM) rest(); else run('fill'); };
  new ResizeObserver(() => { const nw = cv.clientWidth, nh = cv.clientHeight; if (!nw || (nw === w && nh === h)) return; w = nw; h = nh; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); place(); if (started && !raf) rest(); }).observe(cv);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && w) { io.disconnect(); start(); } }, { threshold: .35 }); io.observe(cv);
}

// two bars race and trade the lead, then stop at exactly the same height
function wxRace(ul) {
  if (!ul) return; const lanes = $$('.wx-lane', ul), end = parseFloat($('b', lanes[0]).textContent);
  const set = (l, v) => { l.firstElementChild.style.transform = `translateY(${100 - v}%)`; l.lastElementChild.style.transform = `translateY(${-v / 100 * l.clientHeight}px)`; l.lastElementChild.textContent = v.toFixed(1) + '%'; };
  const done = () => { lanes.forEach(l => set(l, end)); ul.classList.add('wx-done'); };
  if (RM) { requestAnimationFrame(done); return; } lanes.forEach(l => set(l, 0));
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now(), D = 2300;
    (function f(t) { if (!ul.isConnected) return; const k = clamp((t - t0) / D), e2 = 1 - (1 - k) ** 2.4, sway = Math.sin(k * Math.PI * 3) * 9 * (1 - k); if (k >= 1) return done(); set(lanes[0], clamp(end * e2 + sway, 0, end)); set(lanes[1], clamp(end * e2 - sway, 0, end)); requestAnimationFrame(f); })(t0);
  }, { threshold: .6 }); io.observe(lanes[0]);
  new ResizeObserver(() => { if (ul.classList.contains('wx-done')) done(); }).observe(ul);
}
