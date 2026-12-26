/* work.js: the Projects page and what the four project pages share, plus the middles of DevFolio and EcoBit. Prefix wk.
   The middles of Emberhold and Titanic are in work2.js (WX). Every word comes from ../js/content.js */
'use strict';
/* 1 small tools */
const wkSeg = (t, a, b) => clamp((t - a) / (b - a)), wkEase = k => k * k * (3 - 2 * k);
const wkI = { play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', pause: '<path d="M8.500 6v12M15.500 6v12" stroke-width="3.200"/>', lock: '<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', eye: '<path d="M2.500 12C6 6 18 6 21.500 12 18 18 6 18 2.500 12z"/><circle cx="12" cy="12" r="3"/>' };
const wkIcon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${wkI[n]}</svg>`;
// a picture that opens in the viewer. i = its place in the gallery
const wkPic = (p, i, o = {}) => `<button type="button" class="shot tap wk-pic" data-view="${p.id}:${i}" ${o.attrs || ''} aria-label="Enlarge: ${esc(p.gallery[i][1])}">${img(p.gallery[i], o)}</button>`;

/* 2 the deck: a sideways row where the middle card stands forward and the others sink back.
   tabs = a row of buttons kept in step with it. The movement is tied to the finger, not timed */
const wkTabs = (names, label) => `<div class="wk-tabs" role="group" aria-label="${label}">${names.map((n, i) => `<button type="button" aria-pressed="${!i}">${esc(n)}</button>`).join('')}<i aria-hidden="true"></i></div>`;
function wkDeck(deck, tabs, at = 0) {
  const it = [...deck.children], bt = $$('button', tabs), bar = $('i', tabs); let on = -1, due = false, W = 1, B = [];
  const draw = () => { due = false; const x = clamp(deck.scrollLeft / W, 0, it.length - 1), n = Math.round(x), a = Math.floor(x), k = x - a;
    if (!RM) it.forEach((e, i) => { const d = clamp(i - x, -1, 1), s = e.firstElementChild; s.style.transform = `perspective(900px) translate3d(${d * -11}%,0,${Math.abs(d) * -130}px) rotateY(${d * -16}deg)`; if (s.classList.contains('art')) s.style.setProperty('--dk', (Math.abs(d) * .5).toFixed(3)); else s.style.opacity = 1 - Math.abs(d) * .45; $$('[data-drift]', s).forEach(q => q.style.transform = `translateX(${d * q.dataset.drift}px)`); });
    const p = B[a], q = B[Math.min(a + 1, B.length - 1)]; bar.style.transform = `translateX(${lerp(p[0], q[0], k)}px) scaleX(${lerp(p[1], q[1], k) / 100})`;
    if (n !== on) { on = n; bt.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); } };
  const size = () => { if (!deck.isConnected) return; W = it[1].offsetLeft - it[0].offsetLeft; B = bt.map(b => [b.offsetLeft, b.offsetWidth]); draw(); };
  size(); if (at) { deck.scrollLeft = at * W; draw(); } new ResizeObserver(size).observe(deck); document.fonts?.ready.then(size);
  deck.addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(draw); } }, { passive: true });
  bt.forEach((b, i) => b.onclick = () => deck.scrollTo({ left: i * W, behavior: RM ? 'auto' : 'smooth' }));
}

/* 3 Projects */
let wkLast = '';   // the project last opened, so going back finds its panel open
// one project as a card: used for "Next project"
const wkCard = p => `<a class="wk-card art" href="#${p.id}" style="--hue:${HUE[p.id]}"><span class="wk-c1"><b>${esc(p.name)}</b><span>${esc(p.kind)}</span></span><span class="wk-gap" aria-hidden="true"></span><span class="shot" data-shot="${p.id}">${img(p.gallery[0], { sizes: '88vw' })}</span>
  <span class="wk-c2"><span><b>${p.mark[0]}</b>${esc(p.mark[1])}</span>${icon('arrow')}</span></a>`;
// Projects: four panels on one screen, each on its own moving picture. Scrolling opens them one after the other
const wkPanel = (p, open) => `<li class="wp${open ? ' open' : ''}" data-p="${p.id}" style="--hue:${HUE[p.id]}"><h2><button type="button" class="wp-h" aria-expanded="${open}" aria-controls="wp-${p.id}"><span class="wp-n"><b>${esc(p.name)}</b><span>${esc(p.kind)}</span></span><i class="wp-x" aria-hidden="true"></i></button></h2>
  <div class="wp-b" id="wp-${p.id}"><div><a href="#${p.id}" aria-label="Open ${esc(p.name)}"${open ? '' : ' tabindex="-1"'}><span class="shot" data-shot="${p.id}">${img(p.gallery[0], { sizes: '88vw', eager: true })}</span>
    <span class="wp-f"><span class="wp-k"><b>${p.mark[0]}</b>${esc(p.mark[1])}</span><span class="btn hued has"><span>Open</span><i class="bd" aria-hidden="true">${icon('arrow')}</i><i class="bf" aria-hidden="true"></i></span></span></a></div></div></li>`;
// the page stands still while you scroll and the panels hand over to each other: x = 0 the first is open, 1 the second. One closes exactly as much as the next opens
PAGE.projects = {
  title: 'Projects',
  html: () => `<section class="wp-stage"><div class="wp-pin"><div class="wp-move"><h1>Projects</h1><ul class="wp-all">${S.projects.map((p, i) => wkPanel(p, !i)).join('')}</ul></div></div></section>`,
  at: () => { const i = S.projects.findIndex(p => p.id === wkLast); return i > 0 ? i * $('.wp-pin').clientHeight * .55 : 0; },      // back from a project: its panel is the open one
  mount(r) {
    const st = $('.wp-stage', r), pin = $('.wp-pin', r), move = $('.wp-move', r), n = S.projects.length, L = $$('.wp', r).map(el => ({ el, box: $('.wp-b', el), head: $('.wp-h', el), a: $('a', el), x: $('.wp-x', el), h: 0 })); let step = 1, over = 0, was = -1, open = 0;
    const set = x => { if (x === was) return; was = x; const at = Math.round(x);
      L.forEach((l, i) => { const o = clamp(1 - Math.abs(x - i)); l.box.style.height = (o * l.h).toFixed(1) + 'px'; l.box.style.visibility = o > .02 ? 'visible' : 'hidden'; l.a.style.opacity = clamp((o - .3) / .5).toFixed(3); l.x.style.opacity = clamp(1 - o * 2).toFixed(3); l.x.style.transform = `rotate(${(o * 90).toFixed(1)}deg)`; });
      move.style.transform = `translateY(${(-over * x / (n - 1)).toFixed(1)}px)`;
      if (at !== open) { open = at; L.forEach((l, i) => { l.el.classList.toggle('open', i === at); l.head.setAttribute('aria-expanded', i === at); l.a.tabIndex = i === at ? 0 : -1; }); } };
    const size = () => { const H = pin.clientHeight; step = H * .55; st.style.height = H + step * (n - 1) + 'px'; L.forEach(l => l.h = l.box.firstElementChild.offsetHeight); over = Math.max(0, move.offsetHeight - L.reduce((s, l) => s + l.box.offsetHeight, 0) + Math.max(...L.map(l => l.h)) + parseFloat(getComputedStyle($('#tabs')).height) + 24 - H); was = -1; };
    size(); fx(st, (p, y) => { const k = clamp(-y / step, 0, n - 1), i = Math.floor(k), f = k - i; set(RM ? Math.round(k) : i + wkEase(clamp((f - .22) / .56))); }); FX.at(-1).size = size;      // each panel stays open for a moment before it hands over
    Cards.put(L.map(l => ({ el: l.el, id: l.el.dataset.p, title: $('.wp-n', l.el), tall: () => l.head.offsetHeight + l.box.firstElementChild.offsetHeight })));
    // a tap still works: a closed panel scrolls to its place, the open one leads to its project
    L.forEach((l, i) => l.head.onclick = () => i === open ? l.a.click() : scrollTo({ top: st.offsetTop + i * step, behavior: RM ? 'auto' : 'smooth' }));
  },
};

/* 4 shared parts of a project page */
const wkFilm = p => { const f = p.film; return `<button type="button" class="wk-film" data-shot="${p.id}" aria-label="Play the film: ${esc(f[2])}"><video muted loop playsinline preload="none" poster="${up(f[4])}"><source src="${up(f[3].replace('.mp4', '-av1.mp4'))}" type='video/mp4; codecs="av01.0.08M.08"'><source src="${up(f[3])}" type="video/mp4"></video><span class="wk-state" aria-hidden="true"><span>${wkIcon('play')}Play</span><span>${wkIcon('pause')}Pause</span></span></button>`; };
// plays only while it is on screen, and stays paused if you paused it
function wkFilmOn(b, p) {
  const v = $('video', b); let mine = false; v.muted = true;
  v.onplay = v.onpause = () => { b.classList.toggle('play', !v.paused); b.setAttribute('aria-label', `${v.paused ? 'Play' : 'Pause'} the film: ${p.film[2]}`); };
  b.onclick = () => { if (v.paused) { mine = false; v.play().catch(() => {}); } else { mine = true; v.pause(); } };
  new IntersectionObserver(a => { if (a.at(-1).intersectionRatio >= .4) { if (!mine && !RM) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }, { threshold: [0, .4] }).observe(b);
}
const wkTop = p => `<header class="wk-top"><div class="wk-in"><p class="wk-type rise">${esc(p.type)}<span>${esc(p.tag)}</span></p><h1 class="wk-name wk-n-${p.id}"><span>${esc(p.name)}</span></h1><p class="lead rise" style="--i:2">${md(p.lead)}</p></div></header>
  <section class="wk-hero">${p.film ? wkFilm(p) + `<p class="wk-cap">${esc(p.film[2])}</p>` : wkPic(p, 0, { eager: true, attrs: `data-shot="${p.id}"` }) + '<p class="wk-cap">Tap a picture to enlarge it</p>'}</section>`;
// ten seconds: who, why, how much. A row that only repeats a number below is left out
const wkRead = p => { const g = p.glance || p.numbers; return `<section class="sec wk-read"><dl>${p.meta.filter(([, v]) => !g.some(n => v.startsWith(n[0]))).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <p class="wk-why rise${p.why ? '' : ' long'}">${md(p.why || p.problem)}</p><ul class="nums">${g.map(([n, t], i) => `<li class="rise" style="--i:${i % 2}"><b class="count">${n}</b><span>${esc(t)}</span></li>`).join('')}</ul></section>`; };
const wkInside = p => `<section class="sec"><h2>What’s inside</h2><div class="fold wk-fold">${p.features.map(([t, d], i) => `<details${i ? '' : ' open'}><summary>${esc(t)}${icon('plus')}</summary><p>${esc(d)}</p></details>`).join('')}</div></section>`;
const wkStrip = (p, set) => `<section class="sec"><h2>${p.film ? 'More screens' : 'The screens'}</h2><ul class="strip wk-strip">${set.map(i => `<li>${wkPic(p, i, { sizes: '82vw' })}<p>${esc(p.gallery[i][1])}</p></li>`).join('')}</ul></section>`;
const wkNext = p => { const n = S.projects[(S.projects.indexOf(p) + 1) % S.projects.length]; return `<section class="sec">${p.note ? `<p class="wk-note">${esc(p.note)}</p>` : ''}<h2 class="wk-nh">Next project</h2>${wkCard(n)}</section>`; };
// the project's own moving picture stands behind the whole page: full strength at the top, quieter once you read on. The next project's card gets its own
const wkBack = (r, p) => { const bg = $('#pgbg'), el = $('.wk-card.art', r); Cards.put([{ el: bg, id: p.id, page: true, title: $('.wk-in', r) }, { el, id: el.hash.slice(1), title: $('.wk-c1', el) }]);
  fx($('.wk-top', r), (_, y, f) => bg.style.opacity = lerp(1, .42, clamp(-y / (f.h * .7))).toFixed(3)); };

/* 5 how it is put together: a chain read from top to bottom. The numbers are drawn: one tick, one check each */
const WK_G = {   // small drawings, 84 by 84, the same ones as on the desktop site
  sheet: '<path class="b" d="M18 6h34l16 16v56H18z"/><path class="l" d="M52 6v16h16M28 52h30M28 62h22"/><path class="h" d="M28 34h26"/>',
  grid: '<rect class="b on" x="8" y="10" width="31" height="29" rx="6"/><rect class="b" x="46" y="10" width="31" height="29" rx="6"/><rect class="b" x="8" y="46" width="31" height="29" rx="6"/><rect class="b" x="46" y="46" width="31" height="29" rx="6"/>',
  disks: '<path class="b" d="M12 16v52c0 6 13 11 30 11s30-5 30-11V16"/><ellipse class="b on" cx="42" cy="16" rx="30" ry="10"/><path class="l" d="M12 33c0 6 13 11 30 11s30-5 30-11M12 51c0 6 13 11 30 11s30-5 30-11"/>',
  star: '<path class="b on" d="M42 8l10.500 21.500 23.500 3.400-17 16.600 4 23.500L42 62 21 73l4-23.500L8 32.900l23.500-3.400z"/>',
  check: '<rect class="b" x="10" y="10" width="64" height="64" rx="14"/><path class="h" d="M27 43l11 11 21-24"/>',
  cube: '<path class="b" d="M42 6l32 18v36L42 78 10 60V24z"/><path class="l" d="M10 24l32 18 32-18M42 42v36"/><path class="h" d="M26 15l32 18"/>',
  flame: '<path class="b on" d="M44 6c4 15 24 22 24 44a26 26 0 0 1-52 0c0-13 8-18 11-28 7 4 9 9 9 15 7-8 9-18 8-31z"/><path class="h" d="M42 72c-7 0-11-5-11-11 0-7 7-9 10-17 6 6 12 10 12 17 0 6-4 11-11 11z"/>',
  bars: '<path class="l" d="M8 76h68"/><path class="b" d="M14 76V48h12v28M36 76V30h12v46"/><path class="b on" d="M58 76V12h12v64"/>',
};
const wkMap = p => { const m = p.map, gi = p.gallery.findIndex(g => g[0] === m.from[0]), n = +m.core[0], ln = '<i class="wk-ln" aria-hidden="true"><i></i></i>', two = (t, u) => `<h3>${esc(t)}</h3><p>${esc(u)}</p>`;
  return `<section class="sec wk-map"><h2>${esc(m.head)}</h2><div class="wk-from">${wkPic(p, gi)}${two(m.from[1], m.from[2])}</div>${ln}
    <div class="wk-gate"><span>${wkIcon(m.gate[0])}</span>${two(m.gate[1], m.gate[2])}</div>${ln}
    <div class="wk-core"><div class="wk-ring"><svg viewBox="0 0 220 220" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<path d="M110 6v24" transform="rotate(${(i / n * 360).toFixed(2)} 110 110)"/>`).join('')}</svg><p><b class="count">${n}</b>${esc(m.core[1])}</p></div>${two(m.core[2], m.core[3])}</div>${ln}
    <ul class="wk-to">${m.to.map(([g, t, u]) => `<li class="rise"><svg viewBox="0 0 84 84" aria-hidden="true">${WK_G[g]}</svg><div>${two(t, u)}</div></li>`).join('')}</ul>${ln}
    ${m.ticks ? `<div class="wk-ticks" style="--c:${m.ticks[0] % 9 > 2 ? 9 : 8}"><h3>${esc(m.ticks[1])}</h3><div aria-hidden="true">${`<i>${icon('check')}</i>`.repeat(m.ticks[0])}</div></div>` : `<p class="wk-loop">${icon('turn')}<span>${esc(m.loop)}</span></p>`}</section>`; };
function wkMapOn(r) {
  $$('.wk-ln', r).forEach(l => fx(l, (p, y, f) => l.firstChild.style.transform = `scaleY(${RM ? 1 : wkSeg(vh * .74 - y, 0, f.h)})`));
  const lit = (box, set) => box && fx(box, (p, y, f) => { const n = RM ? set.length : Math.round(wkSeg(vh * .82 - y, 0, f.h) * set.length); if (box._n !== n) { box._n = n; set.forEach((e, i) => e.classList.toggle('lit', i < n)); } });
  lit($('.wk-ring', r), $$('.wk-ring path', r)); lit($('.wk-ticks', r), $$('.wk-ticks i', r));
}

/* 6 DevFolio: a résumé is read, becomes a site, and leaves as a zip. Pinned, and driven by the scroll */
const WK_T = [5, 2, 3, 4];   // the four templates, by place in the gallery
const wkCv = ['Skills', 'Education', 'Projects'].map((t, i) => `<div class="bk b${i}"><i class="hl"></i><div class="pa"><b>${t}</b>${'<i></i>'.repeat([2, 2, 4][i])}</div><div class="si"><b>${t}</b><div>${'<i></i>'.repeat([5, 1, 2][i])}</div></div></div>`).join('');
const wkDev = p => `<section class="wk-flow${RM ? ' still' : ''}"><div class="wk-pin"><h2>How it works</h2><div class="wk-cv" aria-hidden="true"><div class="wk-page"><i class="pp"></i><i class="ws"></i><i class="ub"></i><div class="nm"><i></i><i></i></div>${wkCv}</div><span class="wk-zip">${icon('down')}.zip</span></div>
    <div class="wk-prog" aria-hidden="true"><i></i><i></i><i></i></div><ol>${p.flow.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol></div></section>
  <section class="sec wk-tpl"><h2>One résumé, four sites</h2><ul class="wk-deck">${WK_T.map(i => `<li>${wkPic(p, i, { sizes: '84vw' })}</li>`).join('')}</ul>${wkTabs(WK_T.map(i => p.gallery[i][1].replace(' template', '')), 'Show a template')}</section>`;
function wkDevOn(r) {
  wkDeck($('.wk-deck', r), $('.wk-tabs', r));
  const s = $('.wk-flow', r), pin = $('.wk-pin', s), cv = $('.wk-page', s), bk = $$('.bk', cv), li = $$('li', s), pg = $$('.wk-prog i', s), zip = $('.wk-zip', s), ws = $('.ws', cv), ub = $('.ub', cv), nm = $('.nm', cv), ns = [...nm.children];
  const parts = bk.map(b => [$('.hl', b), $('.pa', b), $('.si', b)]), A = [27, 56, 85], Z = [38, 107, 62]; let on = -1;   // how far down each block sits on the résumé, and on the site (percent of the width)
  const draw = t => {
    const m = wkEase(wkSeg(t, .46, .62)), e = wkEase(wkSeg(t, .74, .86)), tilt = wkSeg(t, 0, .5);
    cv.style.transform = `perspective(1000px) rotateY(${lerp(-13, 0, tilt)}deg) rotateZ(${lerp(-3, 0, tilt)}deg) scale(${lerp(1, .94, e)})`;
    ws.style.transform = `translateY(${lerp(101, 0, wkEase(wkSeg(t, .36, .5)))}%)`; ub.style.transform = `translateY(${lerp(-100, 0, wkEase(wkSeg(t, .56, .7)))}%)`; nm.style.transform = `translate(9cqw,${lerp(10, 17, m)}cqw) scale(${lerp(1, 1.3, m)})`; ns[1].style.opacity = wkSeg(t, .47, .5);
    parts.forEach(([hl, pa, si], i) => { const h = wkEase(wkSeg(t, .04 + i * .09, .14 + i * .09)), k = wkEase(wkSeg(t, .47 + i * .03, .62 + i * .03)); hl.style.transform = `scaleX(${h})`; hl.style.opacity = 1 - k; pa.style.opacity = 1 - wkSeg(k, .1, .55); si.style.opacity = wkSeg(k, .45, .95); bk[i].style.transform = `translate(6cqw,${lerp(A[i], Z[i], k)}cqw)`; });
    zip.style.transform = `translate(-50%,${lerp(70, 0, e)}%) scale(${lerp(.6, 1, e)})`; zip.style.opacity = e;
    pg.forEach((b, i) => b.style.setProperty('--k', wkSeg(t, [0, .37, .7][i], [.37, .7, .96][i])));
    const n = t < .37 ? 0 : t < .7 ? 1 : 2; if (n !== on) { on = n; li.forEach((x, i) => x.classList.toggle('now', i === n)); } };
  if (RM) draw(.36); else fx(s, (p, y, f) => draw(clamp(-y / (f.h - pin.offsetHeight))));
}

/* 7 EcoBit: its own learning path, walked with the thumb. Each stop ticks as the walker gets there */
const WK_E = [[1, [2]], [2, [1, 4]], [3, [3]], [4, [5]], [0, [6]]];   // feature, pictures
const wkEco = p => `<section class="sec wk-eco"><h2>Inside EcoBit</h2><div class="wk-path"><svg class="wk-road" aria-hidden="true"><path/></svg><div class="wk-clip" aria-hidden="true"><svg class="wk-road go"><path/></svg></div><i class="wk-you" aria-hidden="true"></i>
  <ol>${WK_E.map(([f, g], i) => `<li class="${i % 2 ? 'r' : ''}"><div class="wk-stop"><span class="wk-node" aria-hidden="true"><b>${i + 1}</b>${icon('check')}${'<i></i>'.repeat(6)}</span><div><h3>${esc(p.features[f][0])}</h3><p>${esc(p.features[f][1])}</p></div></div>${g.map(x => wkPic(p, x)).join('')}</li>`).join('')}</ol></div></section>`;
function wkEcoOn(r) {
  const el = $('.wk-path', r), clip = $('.wk-clip', el), go = $('.go', el), you = $('.wk-you', el), node = $$('.wk-node', el), li = $$('li', el); let H = 1, W = 0, N = [], X = [];
  const size = () => { const b = el.getBoundingClientRect(), y0 = b.top; W = b.width;
    N = node.map(n => { const q = n.getBoundingClientRect(); return [q.left - b.left + q.width / 2, q.top - y0 + q.height / 2]; }); const Z = li.map(l => l.getBoundingClientRect().bottom - y0);
    let d = `M${N[0][0]} ${N[0][1]}`; N.slice(1).forEach(([x, y], i) => { const g = (y - Z[i]) * .85; d += `V${Z[i]}C${N[i][0]} ${Z[i] + g} ${x} ${y - g} ${x} ${y}`; });
    H = Math.ceil(N.at(-1)[1]) + 30; $$('.wk-road', el).forEach(s => { s.setAttribute('width', W); s.setAttribute('height', H); s.firstChild.setAttribute('d', d); }); clip.style.height = H + 'px';
    const path = go.firstChild, L = path.getTotalLength(); X = Array.from({ length: 401 }, (_, i) => { const q = path.getPointAtLength(L * i / 400); return [q.x, q.y]; }); };
  size(); new ResizeObserver(() => { if (el.isConnected && Math.abs(el.getBoundingClientRect().height - el._h) > 1) { size(); measure(); } el._h = el.getBoundingClientRect().height; }).observe(el);
  // the road only ever goes down, so it can be uncovered by sliding a window over it: no repainting
  fx(el, (p, y) => { const at = vh * .6 - y, Y = RM ? H : clamp(at, N[0][1], N.at(-1)[1]), q = RM ? N.at(-1) : X.find(a => a[1] >= Y - .5) || X.at(-1);
    clip.style.transform = `translateY(${Y - H}px)`; go.style.transform = `translateY(${H - Y}px)`; you.style.transform = `translate(${q[0]}px,${q[1]}px)`; node.forEach((n, i) => n.classList.toggle('got', RM || at >= N[i][1] - 4)); });
}

/* 8 the pages. WX (work2.js) holds the middles of Emberhold and Titanic */
const WK_M = { devfolio: [wkDev, wkDevOn], ecobit: [wkEco, wkEcoOn] };
const wkRest = p => p.rest || (p.id === 'titanic' ? [1, 2, 3, 4, 5] : []);   // DevFolio and EcoBit have shown all of theirs by then
S.projects.forEach(p => PAGE[p.id] = {
  title: p.name,
  html: () => `${wkTop(p)}${wkRead(p)}${WK_M[p.id] ? WK_M[p.id][0](p) : WX[p.id].html(p)}${p.map ? wkMap(p) : ''}${wkInside(p)}${wkRest(p).length ? wkStrip(p, wkRest(p)) : ''}${wkNext(p)}`,
  mount(r) { wkLast = p.id; if (p.film) wkFilmOn($('.wk-film', r), p); if (WK_M[p.id]) WK_M[p.id][1](r); else WX[p.id].mount(r, p); if (p.map) wkMapOn(r); wkBack(r, p); },
});
