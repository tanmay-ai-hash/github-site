/* core.js: the phone site's base. Helpers, icons, page changes, scroll effects, top bar and tab bar.
   Pages register themselves: PAGE.learning = { title, html: () => '...', mount(root) {} }. Text comes from ../js/content.js */
'use strict';
/* 1 helpers */
const S = window.SITE, C = S.contact, P = S.person;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, app = $('#app'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');     // *word* = accent colour
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const up = u => /^(https?:|mailto:|#|\.\.\/)/.test(u) ? u : '../' + u;                                     // assets live one folder up
const HUE = { devfolio: '#ff8a6b', ecobit: '#62dc92', emberhold: '#ffb757', titanic: '#66cdeb', home: '#7aa9ff' };
const proj = id => S.projects.find(p => p.id === id);
// one whole picture, never cropped. g = a gallery entry [file, caption, width/height]
const img = ([src, cap, a = 16 / 9], { sizes = '100vw', eager = false, cls = '' } = {}) => `<img class="${cls}" src="${up(src.replace('.webp', '-s.webp'))}" srcset="${up(src.replace('.webp', '-s.webp'))} 800w, ${up(src)} 1600w" sizes="${sizes}" alt="${esc(cap)}" width="1600" height="${Math.round(1600 / a)}" style="aspect-ratio:${a}" decoding="async"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
const ICON = {
  home: '<path d="M4 11.500 12 4l8 7.500V20h-5.500v-5.500h-5V20H4z"/>', grid: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>', book: '<path d="M12 6.500C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>',
  file: '<path d="M6 3.500h8L18.500 8v12.500H6zM14 3.500V8h4.500M9 12.500h6M9 16h6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>', mail: '<rect x="3.500" y="5.500" width="17" height="13" rx="2.500"/><path d="m4.500 7.500 7.500 6 7.500-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', ext: '<path d="M7 17 17 7M8 7h9v9"/>', down: '<path d="M12 5v14M18 13l-6 6-6-6"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.500"/><path d="M5 15V6.500A2.500 2.500 0 0 1 7.500 4H15"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', turn: '<path d="M4 12a8 8 0 1 1 2.500 5.800M4 19v-5h5"/>', flip: '<path d="M4 9h13l-3.500-3.500M20 15H7l3.500 3.500"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
// buttons: glass capsules with a round badge. kind = main (blue), light (white), soft (clear glass), hued (the page's colour). attrs decide what it does; an href makes it a link
const btn = (kind, text, attrs = '', ic = '') => { const t = /\bhref=/.test(attrs) ? 'a' : 'button'; return `<${t} class="btn ${kind}${ic ? ' has' : ''}"${t === 'button' ? ' type="button"' : ''} ${attrs}><span>${text}</span><i class="bd" aria-hidden="true">${ic ? icon(ic) : ''}</i><i class="bf" aria-hidden="true"></i></${t}>`; };
const out = 'target="_blank" rel="noopener"';

/* 2 scroll effects. fx(el, fn): while el is on screen, fn gets p = 0 when its top enters at the bottom and 1 when its bottom leaves at the top, and y = its top on screen */
let FX = [], vh = innerHeight, vw = innerWidth, due = false, pageH = 1;
const fx = (el, fn, pad = 0) => { if (el) FX.push({ el, fn, pad, top: 0, h: 0, was: null }); };
function measure() { vh = innerHeight; vw = innerWidth; const y = scrollY; FX.forEach(f => { const s = f.el.style.transform; const b = f.el.getBoundingClientRect(); f.top = b.top + y; f.h = b.height; f.was = null; if (s) f.el.style.transform = s; f.size?.(); }); pageH = document.documentElement.scrollHeight; paint(); }
function paint() { due = false; const y = scrollY; for (const f of FX) { const t = f.top - y; if (t > vh + f.pad || t + f.h < -f.pad) { const k = t > 0 ? 0 : 1; if (f.was !== k) { f.was = k; f.fn(k, t, f); } continue; } f.was = null; f.fn(clamp((vh - t) / (vh + f.h)), t, f); } bars(y); }
const ask = () => { if (!due) { due = true; requestAnimationFrame(paint); } };
addEventListener('scroll', ask, { passive: true });
// canvases rest while anything scrolls, so a phone can spend the whole frame on the scroll itself
let scrolledAt = -1e4; addEventListener('scroll', () => scrolledAt = performance.now(), { passive: true, capture: true }); const scrolling = now => now - scrolledAt < 130;
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide || Math.abs(innerHeight - vh) > 140) { wide = innerWidth; measure(); } });   // the address bar sliding away is not a new layout
new ResizeObserver(() => requestAnimationFrame(measure)).observe(app);
// .in is added once, when an element comes into view. Use class "rise" for the usual entrance, --i for stagger
const seen = new IntersectionObserver(a => a.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); e.target._in?.(); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -7% 0px' });
const onSeen = (el, fn) => { if (!el) return; el._in = fn; seen.observe(el); };
// .on is there only while an element is on screen: for looping motion
const live = new IntersectionObserver(a => a.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '8%' });
// counts up to a number written like 2,710 or ~6 h or 78.7%, keeping its look. Give the element class "count"
function count(el) { const t = el.textContent, m = t.match(/[\d,.]+/); if (!m || RM) return; const end = +m[0].replace(/,/g, ''), dec = (m[0].split('.')[1] || '').length, t0 = performance.now(), D = 900; const set = v => el.textContent = t.replace(m[0], v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })); el.style.minWidth = el.offsetWidth + 'px'; (function f(n) { const k = clamp((n - t0) / D), e = 1 - (1 - k) ** 4; if (k < 1) { set(end * e); requestAnimationFrame(f); } else el.textContent = t; })(t0); }

/* 3 layers: the contact sheet and the picture viewer. The phone's Back button closes them */
let layer = null;
function openLayer(el, focus) { if (layer) return; layer = { el, from: document.activeElement }; el.hidden = false; el.offsetWidth; el.classList.add('open'); root.classList.add('locked'); app.inert = $('#tabs').inert = $('#bar').inert = $('#skip').inert = true; history.pushState({ ...history.state, layer: 1 }, ''); (focus || $('button,a', el))?.focus({ preventScroll: true }); }
function shut() { const l = layer; if (!l) return; layer = null; l.el.classList.remove('open'); root.classList.remove('locked'); app.inert = $('#tabs').inert = $('#bar').inert = $('#skip').inert = false; setTimeout(() => { if (layer?.el !== l.el) { l.el.hidden = true; l.el._closed?.(); } }, RM ? 0 : 340); l.from?.focus?.({ preventScroll: true }); }
const closeLayer = () => { if (layer && !layer.bye) { layer.bye = 1; history.back(); } };      // two quick taps must not go back twice
addEventListener('keydown', e => { if (e.key === 'Escape' && layer) closeLayer(); });

/* 4 pages */
const PAGE = {}, TABS = [['home', 'Home'], ['projects', 'Projects'], ['recruiter', 'Recruiter <br>view']];
const HREF = { home: 'top', projects: 'work' };      // Projects is a part of the first page
const tabOf = v => proj(v) ? 'projects' : v;
let view = null; const spots = {};
const parse = () => { const id = decodeURIComponent(location.hash.slice(1)); return id === 'resume' ? { v: 'recruiter' } : id === 'projects' ? { v: 'home', at: 'work' } : PAGE[id] ? { v: id } : { v: 'home', at: id && id !== 'top' && id !== 'home' ? id : '' }; };
function draw(v) {
  FX = []; view = v; const pg = PAGE[v]; app.innerHTML = `<div class="page pg-${v}" style="--hue:${HUE[v] || HUE.home}">${pg.html()}</div>`; document.body.style.setProperty('--hue', HUE[v] || HUE.home); document.body.dataset.at = v; document.title = v === 'home' ? P.name + ' · Portfolio' : pg.title + ' · ' + P.name;
  $('#pgbg').replaceChildren(); Cards.put([]); pg.mount?.(app.firstElementChild);
  $$('.rise,.count', app).forEach(e => { if (e.classList.contains('count')) e._in = () => count(e); seen.observe(e); }); $$('.live', app).forEach(e => live.observe(e)); measure();
}
// kind: 'in' (deeper), 'back' or 'tab'. from = the tapped picture, which grows into the next page's picture
async function show(kind = 'tab', from = null, y = null) {
  const { v, at } = parse(), was = view; const place = () => { const el = at && document.getElementById(at); scrollTo(0, y ?? (kind === 'back' && at === 'work' ? cardTop(was) : null) ?? (el ? el.getBoundingClientRect().top + scrollY - 8 : 0)); paint(); };
  chrome(v); if (v === was) { const el = at && document.getElementById(at); return scrollTo({ top: y ?? (el ? el.getBoundingClientRect().top + scrollY - 8 : 0), behavior: RM || y != null ? 'auto' : 'smooth' }); }
  const name = (el, on) => { if (el) el.style.viewTransitionName = on ? 'shot' : ''; };
  const swap = () => { draw(v); place(); if (kind === 'in' && from) name($('[data-shot]', app), true); if (kind === 'back' && was) name($(`[data-shot="${was}"]`, app), true); };
  if (was === null || RM || !document.startViewTransition) { swap(); if (was !== null && !RM) app.firstElementChild.animate([{ opacity: 0 }, { opacity: 1 }], 220); return; }
  root.dataset.go = kind; if (kind === 'in') name(from, true); if (kind === 'back' && proj(was)) name($('[data-shot]', app), true);
  const t = document.startViewTransition(swap); try { await t.finished; } catch (e) { /* a quicker tap replaced it */ } $$('[data-shot]', app).forEach(e => name(e, false)); delete root.dataset.go;
}
history.scrollRestoration = 'manual'; let key = history.state?.key || String(Date.now()); history.replaceState({ ...history.state, key, layer: 0 }, '');
const keep = () => { spots[key] = scrollY; };
function go(hash, from) { keep(); const v0 = view; if (hash === location.hash || (hash === '#top' && !location.hash)) return show('tab'); key = String(Date.now()); history.pushState({ key }, '', hash === '#top' || hash === '#home' ? location.pathname + location.search : hash); const v1 = parse().v; show(proj(v1) ? 'in' : proj(v0) && hash === '#work' ? 'back' : 'tab', from); }
addEventListener('popstate', e => { if (layer) { shut(); return; } if (e.state?.layer) return history.back(); keep(); const v0 = view; key = e.state?.key || String(Date.now()); show(proj(v0) ? 'back' : proj(parse().v) ? 'in' : 'tab', null, spots[key] ?? null); });
document.addEventListener('click', e => {
  const t = e.target; if (t.closest('[data-close]')) return closeLayer(); if (t.closest('[data-menu]')) return openMenu(); if (t.closest('[data-contact]')) { e.preventDefault(); return Sheet.contact(); }
  const w = t.closest('[data-view]'); if (w) { const [p, i] = w.dataset.view.split(':'); return Viewer.open(p, +i); }
  if (t.closest('[data-top]')) return scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
  const a = t.closest('a[href^="#"]'); if (!a || a.hasAttribute('download')) return; e.preventDefault(); if (a.id === 'skip') return app.focus(); if (a.closest('#menu')) return menuGo(a.hash); go(a.hash || '#top', $('[data-shot]', a) || a.closest('[data-card]')?.querySelector('[data-shot]') || null);
});

/* 5 bars: the menu bubble on top, with the way back beside it on project pages, which step aside while reading, and four buttons under the thumb */
$('#bar').innerHTML = `<a class="b-l" href="#work" aria-label="Back to projects">${icon('back')}Projects</a><button type="button" class="b-m" aria-haspopup="dialog" aria-label="Menu" data-menu><i aria-hidden="true"></i></button>`;
// the menu: a full page over everything, with every main page
const MENU = [['home', 'Home'], ['projects', 'Projects'], ['learning', 'Learning'], ['recruiter', 'Recruiter view'], ['contact', 'Contact']];
function openMenu() { const el = $('#menu'), t = tabOf(view); el.innerHTML = `<button type="button" class="b-m" aria-label="Close menu" data-close><i aria-hidden="true"></i></button><nav aria-label="Pages">${MENU.map(([id, n], i) => `<a href="#${HREF[id] || id}" style="--i:${i}"${id === t ? ' aria-current="page"' : ''}><span>${n}</span></a>`).join('')}</nav>`;
  el.onkeydown = e => { if (e.key !== 'Tab') return; const a = $$('a,button', el), i = a.indexOf(document.activeElement), j = i + (e.shiftKey ? -1 : 1); if (i < 0 || j < 0 || j >= a.length) { e.preventDefault(); a[e.shiftKey ? a.length - 1 : 0].focus(); } }; openLayer(el); }
// a page picked in the menu takes the menu's own place in the history, so Back leads to where you were
function menuGo(hash) { if (layer?.bye) return; if (hash === location.hash) return closeLayer(); keep(); key = String(Date.now()); shut(); history.replaceState({ key }, '', hash === '#top' ? location.pathname + location.search : hash); show('tab'); }
$('#tabs').innerHTML = `<i class="t-p" aria-hidden="true"></i>${TABS.map(([id, t]) => `${id === 'recruiter' ? '<button type="button" data-contact><span>Contact</span></button>' : ''}<a href="#${HREF[id] || id}" data-tab="${id}"><span>${t}</span></a>`).join('')}`;
function chrome(v) { const inside = !!proj(v), t = tabOf(v), i = TABS.findIndex(x => x[0] === t); $('#bar').classList.toggle('inside', inside); $('#bar').classList.remove('away'); mark(t); }
function mark(t) { const a = $('#tabs [aria-current]'), b = $(`#tabs [data-tab="${t}"]`); if (a === b) return; a?.removeAttribute('aria-current'); b?.setAttribute('aria-current', 'page'); bead(); }
// the highlight takes the place and the width of the current word
function bead() { const a = $('#tabs [aria-current]'), b = $('.t-p'); b.style.opacity = a ? 1 : 0; if (!a) return; b.style.transform = `translateX(${a.offsetLeft}px)`; b.style.width = a.offsetWidth + 'px'; }
new ResizeObserver(bead).observe($('#tabs')); document.fonts?.ready.then(bead);
const SKY = $$('#sky i'), DRIFT = [150, -90, -70]; let ly = 0; function bars(y) { const b = $('#bar'); b.classList.toggle('solid', y > 40); if (!RM) { const k = clamp(y / Math.max(1, pageH - vh)); SKY.forEach((g, i) => g.style.transform = `translateY(${(k * DRIFT[i]).toFixed(2)}svh)`); } if (Math.abs(y - ly) > 8) { b.classList.toggle('away', y > ly && y > 160); ly = y; } }
const boot = () => { chrome(parse().v); show('tab'); root.classList.add('ready'); };
