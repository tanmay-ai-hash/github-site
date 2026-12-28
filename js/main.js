/* main.js: header and menus, smooth scroll, canvas, pointer, frame loop, router, dialogs, start */
'use strict';
$('#top').innerHTML = `<div class="shbar"><a class="logo" href="#top" aria-label="Home">TS</a><nav aria-label="Main"><i class="shpill" aria-hidden="true"></i>
  <a href="#projects">Projects</a><a href="#learning">Learning</a><a href="#resume">Résumé</a><a href="#contact">Contact</a><a class="rv btn btn-d" href="#recruiter">${btRoll('Recruiter view')}<span class="bf" aria-hidden="true"></span></a></nav><button type="button" class="mb" data-menu aria-haspopup="dialog">Menu</button></div>`;
// phone: four actions within reach of a thumb, and a full-screen menu
$('#bar2').innerHTML = `<a href="#projects">Projects</a><a href="#resume">Résumé</a><button type="button" data-mail>Email</button><a class="rv btn btn-d" href="#recruiter">Recruiter view</a>`;
$('#menu .box').innerHTML = `<button type="button" class="x" data-close>Close</button><div class="big">${[['top', 'Home'], ['recruiter', 'Recruiters'], ['projects', 'Projects'], ['learning', 'Learning'], ['resume', 'Résumé'], ['contact', 'Contact']].map(([h, t], i) => `<a href="#${h}" style="--i:${i}">${t}</a>`).join('')}</div>
  <div class="more">${ext(C.linkedin, 'LinkedIn')}${ext(C.github, 'GitHub')}${ext(C.credly, 'Credly')}${navigator.share ? '<button type="button" data-share>Share this site</button>' : ''}</div>`;
$('#foot').innerHTML = `<div class="wrap"><div class="ftc"><p></p><div>${btn('f', 'Email', 'data-mail')}${btn('f', 'LinkedIn', `href="${esc(C.linkedin)}" target="_blank" rel="noopener"`, 'ext')}</div></div><div class="end"><i class="shpill" aria-hidden="true"></i><span>© ${new Date().getFullYear()} ${esc(P.name)}</span>
  <nav aria-label="Footer"><a href="#projects">Projects</a><a href="#learning">Learning</a><a href="#resume">Résumé</a><a href="#recruiter">Recruiter view</a>${ext(C.github, 'GitHub')}${ext(C.linkedin, 'LinkedIn')}</nav><button type="button" data-top>Back to top</button></div></div>`;
$('.lbar').innerHTML = `<span id="lbt"></span><span id="lbn" class="num"></span>${btn('f', 'Previous<kbd class="kbd" aria-hidden="true">←</kbd>', 'data-step="-1"')}${btn('f', 'Next<kbd class="kbd" aria-hidden="true">→</kbd>', 'data-step="1"')}${btn('f', '', 'data-turn hidden')}${btn('f', 'Close<kbd class="kbd" aria-hidden="true">Esc</kbd>', 'data-close')}`;
$('#count').innerHTML = `<i class="shspin">${'<b></b>'.repeat(12)}</i>`;
// one glass pill slides between the links of a bar: to the one under the pointer or in focus, else to the current page. The header and the footer each have one
const PILLS = [['#top nav', 'a:not(.rv)'], ['.end', 'a,button']].map(([h, links]) => ({ host: $(h), pill: $(h + ' .shpill'), links }));
function pillTo(b, a) {
  const { host, pill, links } = b; a = a && a.matches(links) ? a : $$(links, host).find(e => e.hasAttribute('aria-current')); const was = pill.classList.contains('on');
  pill.classList.toggle('on', !!a); if (!a) return;
  if (!was) pill.style.transition = 'opacity .2s';      // coming back from hidden: appear in place, don't fly in from the last link
  pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop + a.offsetHeight / 2}px)`;
  if (!was) { pill.offsetWidth; pill.style.transition = ''; }
}
const shMove = () => PILLS.forEach(b => pillTo(b));
for (const b of PILLS) {
  for (const n of ['pointerover', 'focusin']) b.host.addEventListener(n, e => { const a = e.target.closest('a,button'); if (a) pillTo(b, a); });
  b.host.addEventListener('pointerleave', () => pillTo(b)); b.host.addEventListener('focusout', () => pillTo(b));
}

/* 3 smooth scroll: the page and the canvas move in the same frame, so nothing drifts apart */
const maxY = () => root.scrollHeight - innerHeight;
const modal = () => $('.modal:not([hidden])');
addEventListener('wheel', e => {
  if (!sc.on || e.ctrlKey || modal() || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault(); sc.tw = null;
  sc.goal = clamp(sc.goal + e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), 0, limit);
}, { passive: false });
function jump(y) { sc.tw = null; scrollTo(0, y); sc.cur = sc.goal = sc.last = scrollY; }
function glide(y) { y = clamp(y, 0, maxY()); if (RM) return jump(y); sc.tw = { a: scrollY, b: y, t: 0, d: clamp(Math.abs(y - scrollY) / 2600, .7, 1.5) }; }
function scrollTick(dt) {
  const y = scrollY;
  if (Math.abs(y - sc.last) > 1.5 && !sc.tw) sc.cur = sc.goal = y;      // keyboard, scrollbar, touch
  if (sc.tw) {
    const w = sc.tw; w.t = Math.min(1, w.t + dt / w.d);
    const e = w.t < .5 ? 8 * w.t ** 4 : 1 - (-2 * w.t + 2) ** 4 / 2;
    sc.cur = sc.goal = w.a + (w.b - w.a) * e; if (w.t >= 1) sc.tw = null;
    scrollTo(0, sc.cur);
  } else if (sc.on && Math.abs(sc.goal - sc.cur) > .2) { sc.cur = damp(sc.cur, sc.goal, 8.5, dt); if (Math.abs(sc.goal - sc.cur) <= .2) sc.cur = sc.goal; scrollTo(0, sc.cur); }
  return sc.last = scrollY;
}
addEventListener('pointerdown', () => sc.tw = null, { passive: true });

/* 4 layout + graphics */
try { G = window.makeGL($('#gl')); } catch (e) { console.warn(e); }
if (G) root.classList.add('gl');
// each background: its art in gl.js (-1: flat), strength at the top of a page, strength on cards and lower sections, how bright the pointer's light is
const KIND = { hero: [0, .85, .6, .2], calm: [0, .52, .3, .2], dark: [-1, 0, 0, 0], black: [-1, 0, 0, 0], dev: [2, .9, .82, .2], eco: [3, .85, .6, .2], sea: [4, .85, .6, .2], ember: [6, .85, .6, .2] };
let quality = 1;
const glH = () => Math.max(innerHeight, $('#lvh').offsetHeight || 0);
// Phones scroll the page before scripts hear about it. So there the canvas is part of the page, a little taller than the screen, and the type on it never slips
let over = 0, heroY = 0, contactY = 1e9;
const place = y => { $('#gl').style.transform = PHONE ? `translate3d(0,${y - over}px,0)` : ''; };
function sizeGL() { if (G) { over = PHONE ? Math.round(vh * .18) : 0; const h = vh + over * 2, q = Math.min(devicePixelRatio || 1, PHONE ? 2 : 1.5, Math.sqrt(2.6e6 / (vw * h))) * quality; $('#gl').style.height = PHONE ? h + 'px' : ''; G.resize(vw, h, q); place(scrollY); } }
// type keeps its CSS size; it only shrinks when it would not fit
function fit() {
  const a = $$('[data-line]'); a.forEach(e => e.style.fontSize = '');
  const m = a.map(e => { const b = e.parentElement, s = getComputedStyle(b); return [e.offsetWidth, b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), parseFloat(getComputedStyle(e).fontSize)]; });
  a.forEach((e, i) => { const [w, r, f] = m[i]; if (w > r) e.style.fontSize = (f * (r - 2) / w).toFixed(2) + 'px'; });
}
const padPx = () => parseFloat(getComputedStyle($('#lvh')).paddingLeft);   // #lvh has padding-left:var(--pad) in shell.css
function buildTexts() {
  if (!G) return;
  const old = new Map(texts.map(t => [t.el, t.p])); texts.forEach(G.freeText);
  texts = body.classList.contains('plain') ? [] : $$('[data-t]').filter(e => e.offsetWidth).map(el => { const t = G.buildText(el); t.p = RM ? (el.dataset.tl ? 0 : 1) : old.get(el) || 0; return t; });
}
// where the moon or the fire stands: x, y, radius in px inside the section, and how bright the moon is. The moon is never behind text.
// col: bottom of the small description, on wide cards with the text on the left and the pictures on the right
function artAt(sky, b, ti, top, col) {
  if (sky === 'ember') return [b.w * (top ? .84 : col ? .3 : .62), 0, 0, 0];
  if (sky !== 'sea' || !ti) return [0, 0, 0, 0];
  const R = Math.min(vh * .06, b.w * .075), end = ti.x + ti.w;
  if (col) { const room = b.h * .46 - col; return [b.w * .3, col + room * .52, Math.min(R, room * .34), .6]; }                              // between the description and the horizon
  if (ti.x + ti.w / 2 < b.w * .4) return [Math.min(end + R + 28, b.w - R - 12), ti.y + ti.h / 2, R, .9];       // left-aligned title
  const x = top && PHONE ? b.w - R - 14 : b.w * .84; let y = top ? Math.max(b.h * .2, 74 + R) : b.h * .2;   // centred title; clear of the header
  if (x - R < end + 16) y = Math.min(y, ti.y - R - 14);
  return [x, y, R, .9];
}
let airC = null;                                            // colour of the air on a project page
function measure() {                                        // page positions, read once per layout instead of every frame
  const y = scrollY, at = el => { const b = el.getBoundingClientRect(); return { x: b.left, top: b.top + y, w: b.width, h: b.height }; };
  limit = maxY();
  scenes = $$('[data-sky]').map(el => {
    const r = at(el), sky = el.dataset.sky, [k, sTop, sLow, spot] = KIND[sky], card = 'card' in el.dataset, top = !card && r.top < 60;
    const b = { ...r, x: card ? r.x : 0, w: card ? r.w : vw }, art = k >= 0;
    const loc = q => ({ x: q.x - b.x, y: q.top - b.top, w: q.w, h: q.h });
    const te = art && $('[data-t]', el), ti = te ? loc(at(te)) : null;
    const sm = art && top ? $$('.who,.hbtn,.lead,.pgact', el).map(e => loc(at(e))) : [];
    const dk = card && ($('.dock', el) || $('.pkview', el)), kd = card && $('.kind', el), lk = dk && kd && ti && loc(at(kd)), col = lk && loc(at(dk)).x > ti.x + ti.w ? lk.y + lk.h : 0;
    const kb = card && ti && kd ? loc(at(kd)) : null, ie = card && $('.info', el), ib = ie ? loc(at(ie)) : null;
    const x0 = Math.min(...sm.map(q => q.x)), y0 = Math.min(...sm.map(q => q.y));
    return { k, c: G ? G.rgb(HUES[sky] || HUES.hero) : 0, s: top ? sTop : sLow, spot, cap: top ? 0 : card ? .7 : .45,
      mo: artAt(sky, b, ti, top, col),
      ti: ti ? [ti.x, ti.y, ti.w, kb ? Math.max(ti.h, kb.y + kb.h - ti.y) : ti.h] : [0, 0, 0, 0],
      te: sm.length ? [x0, y0, Math.max(...sm.map(q => q.x + q.w)) - x0, Math.max(...sm.map(q => q.y + q.h)) - y0] : ib ? [ib.x, ib.y, ib.w, ib.h] : [0, 0, 0, 0],
      ...b, r: card ? parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 : 0, fade: card || top ? 0 : r.h * .32, bl: card ? (PHONE ? 80 : 150) : vh * (top ? .62 : .52) };
  });
  const first = $('[data-sky]'), sky0 = first && first.dataset.sky; airC = view !== 'home' && G && HUES[sky0] && sky0 !== 'hero' ? { c: G.rgb(HUES[sky0]).map(v => v * v * .22), k: .62 } : null;
  texts.forEach(t => { const r = at(t.el); t.x = r.x; t.top = r.top; t.height = r.h; });
  const re = $('#reel'); reel = re ? { ...at(re), r: parseFloat(getComputedStyle(re).borderTopLeftRadius) || 16 } : null;
  homeMeasure(at, y); pagesMeasure(at); studyMeasure();
  const nm = $('.hero .name'), ct = $('#contact'); if (nm) { const r = at(nm); heroY = r.top + r.h / 2; } contactY = ct ? at(ct).top : 1e9;
}
function relayout() { vw = root.clientWidth; vh = glH(); sizeGL(); fit(); buildTexts(); layoutDocks(); layoutTl(); layoutPx(); measure(); if (px) pxPut(); shMove(); }
let rz, lastW = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (root.clientWidth !== lastW || FINE) { lastW = root.clientWidth; relayout(); } if (RM) still(); }, 120); });
new ResizeObserver(() => { if (ready) { measure(); if (RM) still(); } }).observe(app);

/* 5 pointer */
const move = (x, y) => { if (!pt.seen) { pt.px = x; pt.py = y; } pt.x = x; pt.y = y; pt.seen = true; pt.idle = 0; };
addEventListener('pointermove', e => move(e.clientX, e.clientY), { passive: true });
addEventListener('touchmove', e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
addEventListener('touchend', () => pt.seen = false, { passive: true });
root.addEventListener('mouseleave', () => pt.seen = false); addEventListener('blur', () => pt.seen = false);
addEventListener('pointerdown', () => pt.hot = 1, { passive: true });
// tilting an Android phone moves the backgrounds. iPhones ask for permission first, so there the finger does it
let tilt = null;
if (!FINE && !RM && window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => { if (e.gamma != null) tilt = { x: clamp(.5 + e.gamma / 50), y: clamp(.5 + (e.beta - 45) / 70) }; });
const cur = $('#cur'), curT = cur.firstElementChild, cp = { x: 0, y: 0 };
document.addEventListener('pointerover', e => {
  const t = e.target.closest?.('[data-cur]'), l = FINE && t ? t.dataset.cur : '';
  if (l !== label) { label = l; cur.classList.toggle('on', !!l); if (l) { curT.textContent = l; if (cp.off !== false) { cp.x = pt.x; cp.y = pt.y; } } cp.off = !l; }
});

/* 7 frame loop */
let prev = 0, hue = 0, party = false, ghost = 0;
const hd = $('#top'); let hy = 0;
function tick(now) {
  requestAnimationFrame(tick);
  const raw = (now - prev) / 1000, dt = clamp(raw, .001, .05); prev = now;
  const y = scrollTick(dt);
  if (Math.abs(y - hy) > 5) { hd.classList.toggle('up', (y > hy && y > 90) || !!tl?.pinned); hy = y; }
  hd.classList.toggle('deep', y > 60);
  if (ready) { if (PHONE) markTick(y); else pxTick(dt); studyTick(y, dt); }
  if (RM && ready && !G && tl) tlTick(y, 1);
  if (!ready || RM) return;
  if (tl) tlTick(y, dt);
  const plain = body.classList.contains('plain');
  // pointer: smoothed path, strength from speed. With no pointer, a slow ghost shows the effect on the hero
  let tx = pt.x, ty = pt.y, on = pt.seen; pt.idle += dt;
  if (!on && !FINE && view === 'home' && y < vh * .5) { ghost += dt; const c = (ghost - 1.6) % 5; if (c >= 0 && c < 1.9) { tx = vw * (-.1 + c / 1.9 * 1.2); ty = PHONE ? heroY - y + heroY * .22 * Math.sin(c * 4 + ghost) : vh * (.5 + .035 * Math.sin(c * 5)); on = true; if (c < .08) { pt.px = tx; pt.py = ty; } } }
  const ax = pt.px, ay = pt.py; pt.px = damp(pt.px, tx, 20, dt); pt.py = damp(pt.py, ty, 20, dt);
  const sp = Math.hypot(pt.px - ax, pt.py - ay) / dt; pt.s = on ? clamp((sp - 25) / 420) : 0; pt.hot = damp(pt.hot, 0, 5, dt);
  pt.mx = damp(pt.mx, tilt ? tilt.x : pt.seen ? pt.x / vw : .5, 3, dt); pt.my = damp(pt.my, tilt ? tilt.y : pt.seen ? pt.y / vh : .5, 3, dt);
  if (party) hue = (now / 900) % 6.283;
  if (G && !G.dead && !plain) {
    const busyW = texts.some(t => t.el.dataset.tl && +t.el.dataset.tl !== tl?.act && t.p > .35), away = body.classList.contains('leaving');
    for (const t of texts) {
      const top = t.top - y, ds = t.el.dataset, near = top < vh * .94 && top + t.height > 0;
      if (away) { t.p = Math.max(0, t.p - dt / .26); continue; }
      if (ds.tl) { if (+ds.tl === tl?.act) { if (!busyW && near) t.p = Math.min(1, t.p + dt / t.D); } else t.p = Math.max(0, t.p - dt / .3); continue; }
      if (ds.w) { const on = +ds.w === sk.i; t.tint = damp(t.tint || 0, on ? 1 : 0, 7, dt); t.dim = damp(t.dim || 0, on || PHONE ? 0 : 1, 6, dt); }
      if (t.p < 1 && near) t.p = Math.min(1, t.p + dt / t.D); }
    place(y); G.frame({ air: view === 'home' ? hmAir : airC, now: now / 1000, dt, y: y - over, over, rad: PHONE ? 50 : 0, scenes, texts, reel, hue, ptr: { ax, ay: ay + over, bx: pt.px, by: pt.py + over, s: on ? Math.max(pt.s, pt.hot) : 0, mx: pt.mx, my: pt.my } });
    if (!body.classList.contains('leaving') && document.visibilityState === 'visible') govern(raw);
  }
  pin = null; for (const d of docks) dockTick(d, y, dt);
  if (view === 'home') homeTick(dt);
  if (label) { const g = pin || pt; cp.x = damp(cp.x, g.x, 14, dt); cp.y = damp(cp.y, g.y, 14, dt); cur.style.transform = `translate3d(${(Math.min(cp.x + 16, vw - cur.offsetWidth - 8)).toFixed(1)}px,${(cp.y + 18).toFixed(1)}px,0)`; }
}
// if a slow machine cannot keep up, draw fewer pixels; undo it when that is not the cause
const gv = { n: 0, sum: 0, tries: 0, before: 0 };
function govern(raw) {
  if (gv.tries > 2 || raw > .2) return; gv.sum += raw; if (++gv.n < 90) return;
  const avg = gv.sum / gv.n; gv.n = gv.sum = 0;
  if (gv.before) { if (avg > gv.before * .88) { quality = 1; gv.tries = 9; sizeGL(); } gv.before = 0; return; }
  if (avg > .0215) { gv.before = avg; gv.tries++; quality *= .72; sizeGL(); }
}
mqP.addEventListener('change', () => { PHONE = mqP.matches; mode(); if (!view || body.classList.contains('plain')) return; const r = scrollY / Math.max(1, maxY()); if (modal()?.id === 'menu') closeM(); render(view); lastW = root.clientWidth; jump(r * maxY()); });
function still() { // reduced motion: one quiet frame, drawn when something changes
  if (!G || !ready || body.classList.contains('plain')) return;
  if (tl) tlTick(scrollY, 1); for (const t of texts) { if (t.el.dataset.tl) t.p = +t.el.dataset.tl === tl?.act ? 1 : 0; if (t.el.dataset.w) { t.tint = +t.el.dataset.w === sk.i ? 1 : 0; t.dim = PHONE ? 0 : 1 - t.tint; } }
  place(scrollY); G.frame({ air: view === 'home' ? hmAir : airC, now: 21, dt: 0, y: scrollY - over, over, scenes, texts, reel, hue: 0, ptr: { ax: -999, ay: -999, bx: -999, by: -999, s: 0, mx: .5, my: .5 } });
}

/* 8 router */
const pos = {}; let key = '', clicked = true, busy = 0, moving = false;
history.scrollRestoration = 'manual';
function render(v) {
  view = v; app.innerHTML = v === 'home' ? home() : PAGES[v][0]();
  body.classList.toggle('plain', PHONE && PLAIN.has(v)); body.classList.toggle('at-home', v === 'home'); $('.ftc p').textContent = S.closing[v] || ''; { const p = S.projects.find(q => q.id === v); $('.ftc').style.setProperty('--accent', p ? hueOf(p) : HUES.hero); }
  document.title = v === 'home' ? P.name + ' · Portfolio' : PAGES[v][1] + ' · ' + P.name;
  $$('#top nav a, #bar2 a, .end a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); shMove();
  cur.classList.remove('on'); label = ''; tl = null; docks = []; sk.i = sk.hover = -1; if (v === 'home') homeReady(); texts.forEach(t => t.p = 0);
  relayout();
  if (v === 'home') homeMounted();
  pagesMounted(); studyMounted(); $$('.rise,.sh').forEach(e => seen.observe(e));
}
async function route() {
  const id = decodeURIComponent(location.hash.slice(1)), v = PAGES[id] ? id : 'home', me = ++busy, wasClick = clicked; clicked = false; moving = true;
  const first = view === null, change = v !== view;
  if (change) {
    if (!first && !RM) { body.classList.add('leaving'); await new Promise(r => setTimeout(r, 260)); if (me !== busy) return; }
    render(v); body.classList.remove('leaving'); hd.classList.remove('up');
    if (!first) app.focus({ preventScroll: true });
  }
  const el = v === 'home' && id && id !== 'top' ? document.getElementById(id) : null;
  if (!wasClick && pos[id] != null) jump(pos[id]);
  else { const t = el ? el.getBoundingClientRect().top + scrollY : 0; change ? jump(t) : glide(t); }
  key = id; hy = scrollY; if (el && change) hd.classList.add('up'); if (!sc.tw) pos[id] = scrollY; if (RM) still();
  requestAnimationFrame(() => requestAnimationFrame(() => { if (me === busy) moving = false; }));
}
addEventListener('hashchange', route);
addEventListener('scroll', () => { if (!moving) pos[key] = scrollY; if (RM) requestAnimationFrame(still); }, { passive: true });
document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('#menu a, #menu button:not([data-close])')) closeM();
  if (t.closest('[data-menu]')) return openM('menu');
  if (t.closest('[data-share]')) return navigator.share({ title: document.title, url: new URL(UP || './', location.href).href.split('#')[0] }).catch(() => {});
  if (t.closest('[data-turn]')) { lbS.up = !lbS.up; return showLb(); }
  if (t.closest('#skip')) { e.preventDefault(); app.focus(); return; }
  if (t.closest('[data-top]')) { e.preventDefault(); return glide(0); }
  if (t.closest('[data-print]')) return print();
  if (t.closest('[data-term]')) return openM('term');
  const lb = t.closest('[data-lb]'); if (lb) return openLb(lb.dataset.lb);
  const st = t.closest('[data-step]'); if (st) return stepLb(+st.dataset.step);
  if (t.closest('[data-mail]')) { e.preventDefault(); return openM('mailer'); }
  let a = t.closest('a[href^="#"]');
  if (!a && !t.closest('a,button') && !String(getSelection())) a = $('.phtl', t.closest('[data-open]') || document.createElement('i'));      // landing: a click anywhere on a project card opens that project
  if (!a) return;
  e.preventDefault(); if (a.hash !== location.hash) history.pushState(null, '', a.hash); clicked = true; route();
});

/* 9 email chooser, terminal, party */
const E = encodeURIComponent, subj = 'Hello from your portfolio';
const app1 = `<a href="mailto:${C.email}?subject=${E(subj)}">Email app<span class="dim">On this device</span></a>`;
$('#mopts').innerHTML = (PHONE ? app1 : '') + [['Gmail', `https://mail.google.com/mail/?view=cm&fs=1&to=${E(C.email)}&su=${E(subj)}`], ['Outlook', `https://outlook.live.com/mail/0/deeplink/compose?to=${E(C.email)}&subject=${E(subj)}`], ['Yahoo Mail', `https://compose.mail.yahoo.com/?to=${E(C.email)}&subject=${E(subj)}`]]
  .map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}<span class="dim">New tab</span></a>`).join('') + (PHONE ? '' : app1) + `<button type="button" data-copy>Copy the address<span class="dim">${C.email}<i class="shcp">${icon('copy')}${icon('check')}</i></span></button>`;
// screenshot viewer
const lbS = { p: null, i: 0, up: false };
function showLb() { const { p, i } = lbS, [s, c] = p.gallery[i], im = $('#lb img'); im.src = small(s); im.alt = c; if (!RM) im.animate([{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' }); const f = p.hi ? large(s) : s, pre = new Image(); pre.src = f; pre.decode().then(() => { if (lbS.p === p && lbS.i === i) im.src = f; }, () => {}); im.style.aspectRatio = p.gallery[i][2] || 1.778; $('#lb').style.setProperty('--a', p.gallery[i][2] || 1.778); $('#lbt').textContent = `${p.name}: ${c}`; $('#lbn').textContent = `${i + 1} / ${p.gallery.length}`;
  const turn = PHONE && (p.gallery[i][2] || 1.778) > 1.2; $('#lb').classList.toggle('turn', turn && !lbS.up); const b = $('[data-turn]'); b.hidden = !turn; $('span', b).textContent = lbS.up ? 'Fill screen' : 'Upright'; }   // phone: wide pictures lie on their side and fill the screen
{ let a = null; const lb = $('#lb');
  lb.addEventListener('touchstart', e => a = e.touches.length > 1 || (visualViewport?.scale || 1) > 1.05 ? null : [e.touches[0].clientX, e.touches[0].clientY], { passive: true });
  lb.addEventListener('touchend', e => { if (!a) return; const x = e.changedTouches[0].clientX - a[0], y = e.changedTouches[0].clientY - a[1], d = Math.abs(x) > Math.abs(y) ? x : lb.classList.contains('turn') ? y : 0; a = null; if (Math.abs(d) > 45) stepLb(d < 0 ? 1 : -1); }, { passive: true }); }
function openLb(k) { const [id, i] = k.split(':'); lbS.p = S.projects.find(p => p.id === id); lbS.i = +i; showLb(); openM('lb'); }
function stepLb(n) { const L = lbS.p.gallery.length; lbS.i = (lbS.i + n + L) % L; showLb(); }
let back = null;
function openM(id) { back = document.activeElement; const m = $('#' + id); m.hidden = false; if (id === 'term') { if (!$('#out').childElementCount) say('Type "help" and press Enter.'); $('#tin').focus(); } else if (id === 'lb') $('.lbar [data-step="1"]').focus(); else { $('#mnote').textContent = ''; $('a', m).focus(); } }
function closeM() { const m = modal(); if (m) { m.hidden = true; back?.focus?.({ preventScroll: true }); } }
$$('.modal').forEach(m => m.addEventListener('click', e => {
  if (e.target === m || e.target.classList.contains('lbx') || e.target.closest('[data-close]')) return closeM();
  if (e.target.closest('[data-copy]')) { const b = e.target.closest('[data-copy]'), n = $('#mnote'), no = () => n.textContent = C.email, ok = () => { n.textContent = 'Copied.'; b.classList.add('ok'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('ok'), 1500); }; navigator.clipboard ? navigator.clipboard.writeText(C.email).then(ok, no) : no(); }
}));
const say = (t, c = '') => { const d = document.createElement('div'); d.className = c; d.textContent = t; $('#out').append(d); d.scrollIntoView({ block: 'nearest' }); };
const cmds = {
  help: 'whoami  projects  open <page>  experience  skills  contact  party  clear  exit',
  whoami: `${P.name}. ${S.hero.lineA} ${P.status}.`, projects: S.projects.map(p => `${p.id.padEnd(12)}${p.kind}`).join('\n') + '\n\nTry: open ' + S.projects[0].id,
  experience: S.experience.map(x => `${x.title}, ${x.org}, ${x.dates}`).join('\n'), skills: S.skills.map(([k, v]) => `${k}: ${v.join(', ')}`).join('\n'), contact: C.email,
};
$('#tform').addEventListener('submit', e => {
  e.preventDefault(); const v = $('#tin').value.trim(), c = v.toLowerCase(); $('#tin').value = ''; if (!v) return; say('$ ' + v, 'c');
  if (c === 'clear') return $('#out').replaceChildren(); if (c === 'exit') return closeM();
  if (c === 'party') { setParty(); return say(party ? 'Party on.' : 'Party off.'); }
  const id = c.replace(/^(open|cd|cat)\s+/, ''); if (PAGES[id]) { closeM(); clicked = true; location.hash = id; return; }
  say(cmds[c] || `Command not found: ${v}. Try "help".`);
});
function setParty() { party = !party; if (!party) hue = 0; }
const KON = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kp = 0;
addEventListener('keydown', e => {
  const m = modal();
  if (m) {
    if (e.key === 'Escape') closeM();
    if (m.id === 'lb' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) stepLb(e.key === 'ArrowRight' ? 1 : -1);
    if (e.key === 'Tab') { const f = $$('a,button,input', m), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
    return;
  }
  if (e.key === '`') { e.preventDefault(); return openM('term'); }
  kp = e.key === KON[kp] ? kp + 1 : e.key === KON[0] ? 1 : 0; if (kp === KON.length) { kp = 0; setParty(); }
});

/* 10 start: a small spinner while the font loads, then the letters come into focus */
(async () => {
  const cnt = $('#count');
  requestAnimationFrame(tick);
  const load = Promise.all(['500 100px "Geist"', '400 16px "Geist"', '500 13px "Geist Mono"'].map(f => document.fonts.load(f))).catch(() => {});
  const cap = new Promise(r => setTimeout(r, 2500));
  await Promise.race([load, cap]);
  lastW = root.clientWidth; await route(); texts.forEach(t => t.p = RM ? 1 : 0);
  cnt.classList.add('off'); ready = true; measure(); if (RM) still(); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('boot')));
  document.fonts.ready.then(relayout);
})();
