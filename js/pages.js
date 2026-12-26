/* pages.js: Projects, Learning, Résumé, Recruiter view and the project pages. New names start with pg */
'use strict';
/* 1 pictures and film */
const pic = (p, [s, c, a = 16 / 9], sizes, lazy = ' loading="lazy"') => `<img src="${s}" srcset="${small(s)} 800w, ${s} 1600w${p.hi ? `, ${large(s)} 2400w` : ''}" sizes="${sizes}" alt="${esc(c)}" width="1600" height="${Math.round(1600 / a)}" decoding="async"${lazy}>`;
// screenshots in rows of equal height, each one whole. Widths follow each picture's shape
const shot = (p, i, n, k = 0) => { const g = p.gallery[i]; return `<button type="button" class="sh" style="--a:${g[2] || 1.778};--i:${k}" data-lb="${p.id}:${i}" data-cur="Enlarge" aria-label="Enlarge: ${esc(g[1])}"><span class="shotf">${pic(p, g, `(max-width:760px) 88vw, ${Math.round(100 / n)}vw`)}</span><span class="cp">${esc(g[1])}</span></button>`; };
const shots = (p, all, per) => {
  const k = Math.ceil(all.length / per), min = Math.floor(all.length / k), extra = all.length - min * k; let at = 0;
  return `<div class="shots">${Array.from({ length: k }, (_, r) => { const n = min + (r >= k - extra ? 1 : 0), set = all.slice(at, at += n); return `<div class="srow">${set.map((i, j) => shot(p, i, n, j)).join('')}</div>`; }).join('')}</div>`;
};
const swipe = (p, set) => `<div class="srow">${set.map(i => shot(p, i, 1)).join('')}</div>`;      // phone: one row to swipe
// each film comes twice: AV1, sharper for its size, for browsers that play it, and H.264 for the rest
const sources = (u, level) => `<source src="${u.replace('.mp4', '-av1.mp4')}" type='video/mp4; codecs="av01.0.${level}M.08"'><source src="${u}" type="video/mp4">`;
const pgPlay = '<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.2-6.4a.8.8 0 0 0 0-1.4L9.2 4.9A.8.8 0 0 0 8 5.6z"/></svg><svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg></i>';
const film = p => `<button type="button" class="film" data-film data-cur="Pause" aria-label="Pause or play the film: ${esc(p.film[2])}"><video poster="${p.film[1]}" muted loop playsinline preload="none" width="2560" height="1440">${sources(p.film[0], '12')}</video>${pgPlay}</button>`;
const filmP = p => `<button type="button" class="film tall" data-film aria-label="Pause or play the film: ${esc(p.film[2])}"><video poster="${p.film[4]}" muted loop playsinline preload="none" width="1080" height="1920">${sources(p.film[3], '08')}</video><span class="fc">${esc(p.film[2])}</span>${pgPlay}</button>`;

/* 2 shared parts */
const pgExt = (u, t, kind = 'f') => btn(kind, t, `href="${esc(u)}" target="_blank" rel="noopener"`, 'ext');
const pgTop = (scene, title, lead = '', over = '', act = '') => `<div class="page mid" data-sky="${scene}">${over && `<p class="pgover rise">${over}</p>`}${chars('h1', 'title', title)}${lead && `<p class="lead rise" style="--i:2">${lead}</p>`}${act && `<div class="pgact rise" style="--i:4">${act}</div>`}</div>`;
const pgOver = p => badge(p.type, 'hue') + `<span class="cap">${esc(p.tag)}</span>`;
const pgFacts = a => `<dl class="facts">${a.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const pgNext = p => { const n = S.projects[(S.projects.indexOf(p) + 1) % S.projects.length]; return `<a class="next mid" href="#${n.id}" data-sky="${n.scene}" data-card style="--accent:${hueOf(n)}" data-cur="Next project"><span class="cap">Next project</span>${chars('p', 'title', n.name)}<span class="pgkind">${esc(n.kind)}</span></a>`; };
const pgHue = w => { const p = S.projects.find(p => w.startsWith(p.name)); return p ? hueOf(p) : HUES.hero; };
// what a recruiter asks first
const pgAsk = [['Looking for', P.status.replace(/^Open to /, '').replace(/^./, c => c.toUpperCase())], ['Graduating', '2028'], ['Studying', 'B.E. Computer Science, NHCE'], ['Based in', P.location]];
const pgReach = pdf => `<div class="reach rise" style="--i:3">${pdf ? btn('p', 'Download PDF', `href="${C.resumePdf}" download`, 'down') + btn('f', 'Email me', 'data-mail') : btn('p', 'Email me', 'data-mail') + btn('f', 'Full résumé', 'href="#resume"')}${pgExt(C.linkedin, 'LinkedIn')}${pgExt(C.github, 'GitHub')}</div>`;

/* 3 project page */
/* 4 Projects */
const projects = () => `
<div class="pxtop">${pgTop('hero', 'Projects')}</div>
<section class="wide pxs" data-sky="dark" aria-label="All projects">${S.projects.map((p, i) => `<a class="pxc" href="#${p.id}" data-px="${i}" data-sky="${p.scene}" data-card style="--accent:${hueOf(p)}" data-cur="Open ${esc(p.name)}" aria-label="${esc(p.name)}: ${esc(p.kind)}. Open project">
  <span class="pxshut" aria-hidden="true"><span class="pxm"><b>${p.mark[0]}</b>${esc(p.mark[1])}</span><strong>${esc(p.name)}</strong></span>
  <span class="pxopen"><span class="pxp">${pic(p, p.gallery[0], '(max-width:1000px) 94vw, 60vw', '')}</span>
    <span class="pxt"><span class="pxn"><strong>${esc(p.name)}</strong><span>${esc(p.kind)}</span></span><span class="pxg">${(p.glance || p.numbers).slice(0, 2).map(([n, t]) => `<span><b>${n}</b>${esc(t)}</span>`).join('')}</span>${hmPill('See project', 'arrow')}</span></span></a>`).join('')}</section>
<section class="wrap pxend"><a href="#learning" class="rise">What building these taught me ${icon('arrow')}</a></section>`;
/* 5 Learning */
/* 6 Résumé and Recruiter view: plain pages, no canvas */
const resume = () => { const E = S.education, h3 = (a, b) => `<h3><span>${a}</span><span class="num">${b}</span></h3>`; return `
<i class="skyp" data-sky="calm" aria-hidden="true"></i><article class="card pgc doc rise"><header><div><h1>${esc(P.name)}</h1>
  <p class="links"><a href="mailto:${C.email}" data-mail>${C.email}</a><span>${P.location}</span>${ext(C.github, bare(C.github))}${ext(C.linkedin, bare(C.linkedin))}<span class="pr">${ext(C.site, bare(C.site))}</span></p></div>
  <div class="btns">${btn('p', 'Download PDF', `href="${C.resumePdf}" download`, 'down')}${btn('f', 'Print', 'data-print')}</div></header>
  <section><h2>Education</h2>${h3(E.school, E.dates)}<p>${E.degree}</p></section>
  <section><h2>Experience</h2>${S.experience.map(x => h3(`${esc(x.title)}, ${esc(x.org)}`, x.dates) + list(x.points)).join('')}</section>
  <section><h2>Projects</h2>${S.projects.filter(p => p.resume).map(({ name, resume: r }) => `<h3><span>${name}: ${esc(r.title)} <small>${esc(r.stack)}</small></span><span>${esc(r.tag)}</span></h3>${list(r.points)}`).join('')}</section>
  <section><h2>Certifications</h2><ul>${S.certifications.filter(c => !c.offResume).map(c => `<li>${esc(c.name)}, ${esc(c.by)}${c.link ? '. ' + ext(C[c.link], 'Verify the badge') : ''}</li>`).join('')}</ul></section>
  <section><h2>Skills</h2>${S.skills.map(([g, a]) => `<p class="sl"><b>${esc(g)}<span>:</span></b> <span>${a.map(esc).join(', ')}</span></p>`).join('')}</section></article>`; };

const pgMini = (p, i) => `<a class="card pgc pc" href="#${p.id}" style="--i:${i % 2};--accent:${hueOf(p)}"><span class="shotf"><img src="${small(p.gallery[0][0])}" alt="" width="800" height="450" decoding="async"></span><span class="pcin"><span class="pctop"><b>${esc(p.name)}</b><span class="pcarw" aria-hidden="true">${icon('arrow')}</span></span><span class="dim">${esc(p.kind)}</span><small>${p.numbers.slice(0, 2).map(([n, t]) => `<span><span class="num">${n}</span> ${esc(t)}</span>`).join('')}</small></span></a>`;
const pgSkills = n => S.skills.slice(0, n).map(([g, a]) => `<div class="sg"><h3>${esc(g)}</h3>${chips(a)}</div>`).join('');
// Recruiter view on PC: four plain columns, to be read at a glance
const pgSkillCols = () => `<div class="card pgc rim skc">${S.coreSkills.map(([g, a]) => `<div><h3>${esc(g)}</h3><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`;
const entry = (when, title, sub, pts) => `<div class="en"><p class="num">${esc(when)}</p><div><h3>${esc(title)}</h3>${sub && `<p class="dim">${esc(sub)}</p>`}${pts ? list(pts) : ''}</div></div>`;
const recruiter = () => `
<i class="skyp" data-sky="calm" aria-hidden="true"></i><article class="rv1"><header><div><h1 class="rise">${esc(P.name)}</h1><p class="say rise" style="--i:1">${esc(S.hero.lineA)}</p>${pgReach(false)}</div>
    <div class="card pgc rim rvfacts rise" style="--i:2">${pgFacts(pgAsk)}</div></header>
  <section><h2>Projects</h2><div class="g2">${S.projects.map(pgMini).join('').replaceAll('card pgc pc','card pgc rim pc')}</div></section>
  <section><h2>Experience</h2><div class="card pgc rim">${S.experience.map(x => entry(x.dates, x.title, x.org)).join('')}</div></section>
  <section><h2>Core skills</h2>${pgSkillCols()}</section></article>`;
const recruiterP = () => `
<article class="rp"><h1 class="rise">${esc(P.name)}</h1><p class="say rise" style="--i:1">${esc(S.hero.lineA)}</p>${pgReach(false)}
  <div class="card rise" style="--i:4">${pgFacts(pgAsk)}</div>
  <section><h2>Projects</h2>${S.projects.map(pgMini).join('')}</section>
  <section><h2>Experience</h2><div class="card">${S.experience.map(x => entry(x.dates, x.title, x.org)).join('')}</div></section>
  <section><h2>Core skills</h2><div class="card">${pgSkills(4)}</div></section></article>`;
const resumeP = () => { const Ed = S.education, see = l => `<p class="see">${l}</p>`, sec = [
  ['Experience', S.experience.map(x => entry(x.dates, x.title, x.org, x.points))],
  ['Projects', S.projects.filter(p => p.resume).map(({ id, name, resume: r }) => entry(r.tag, `${name}: ${r.title}`, r.stack, r.points) + see(`<a class="lk" href="#${id}">See ${esc(name)}</a>`))],
  ['Skills', [pgSkills(9)]],
  ['Education', [entry(Ed.dates, Ed.school, Ed.degree)]],
  ['Certificates', S.certifications.filter(c => !c.offResume).map(c => entry(c.by, c.name, '') + (c.link ? see(ext(C[c.link], 'Verify the badge').replace('<a', '<a class="lk"')) : ''))]]; return `
<article class="rp"><h1 class="rise">${esc(P.name)}</h1><p class="say rise" style="--i:1">${esc(P.role)}, ${esc(P.location)}. ${esc(P.status)}.</p>${pgReach(true)}
  <div class="seg jump" role="group" aria-label="Jump to">${sec.map(([t], i) => `<button type="button" data-jump="${i}"${i ? '' : ' class="on" aria-current="true"'}>${t}</button>`).join('')}</div>
  ${sec.map(([t, a]) => `<section class="rs"><h2>${t}</h2>${a.map(h => `<div class="card">${h}</div>`).join('')}</section>`).join('')}</article>`; };

const forPhone = (a, b) => () => (PHONE ? a : b)();
const PAGES = { projects: [projects, 'Projects'], learning: [() => learning(), 'Learning'], resume: [forPhone(resumeP, resume), 'Résumé'], recruiter: [forPhone(recruiterP, recruiter), 'Recruiter view'] };
S.projects.forEach(p => PAGES[p.id] = [() => study(p), p.name]);
const PLAIN = new Set(['resume', 'recruiter']);

/* 7 behaviour */
// phone: the line nearest the middle is lit; the résumé's tabs follow the section being read
function markTick(y) {
  if (marks.lit.length) { const m = y + innerHeight * .5; let b = 0, bd = 1e9; marks.lit.forEach((r, i) => { const d = Math.abs(r.top + r.h / 2 - m); if (d < bd) { bd = d; b = i; } }); if (!marks.le[b]?.classList.contains('on')) marks.le.forEach((e, i) => e.classList.toggle('on', i === b)); }
  if (marks.jb?.length) {
    let b = 0; marks.rs.forEach((r, i) => { if (r.top - 120 <= y) b = i; }); if (y > limit - 4) b = marks.rs.length - 1;
    if (!marks.jb[b].classList.contains('on')) { marks.jb.forEach((e, i) => { e.classList.toggle('on', i === b); i === b ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); }); const e = marks.jb[b], box = e.parentElement; box.scrollTo({ left: e.offsetLeft - (box.clientWidth - e.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' }); }
  }
}
// project film: plays while it is on screen, a click pauses it. Reduced motion: only plays when asked
const rolling = new IntersectionObserver(a => a.forEach(({ target: v, isIntersecting: on }) => { if (!on) v.pause(); else if (!RM && !v._off && !navigator.connection?.saveData) { v.muted = true; v.play().catch(() => {}); } }), { threshold: .15 });
for (const k of ['play', 'pause']) document.addEventListener(k, e => e.target.closest?.('.film')?.classList.toggle('going', k === 'play'), true);
document.addEventListener('click', e => { const b = e.target.closest?.('[data-film]'); if (!b) return; const v = $('video', b); v._off = !v.paused; v.paused ? v.play() : v.pause(); b.dataset.cur = v._off ? 'Play' : 'Pause'; if (label) curT.textContent = label = b.dataset.cur; });
// concept and game share a frame. The first time it is fully on screen it turns to the game by itself
function pgFlip(b, k) { b.dataset.on = k; $$('[data-sw]', b).forEach(x => x.setAttribute('aria-pressed', x.dataset.sw === String(k))); }
const flips = new IntersectionObserver(a => a.forEach(e => { if (!e.isIntersecting || RM) return; flips.unobserve(e.target); setTimeout(() => { const b = e.target.parentElement; if (!b._t) pgFlip(b, 1); }, 1100); }), { threshold: .8 });
document.addEventListener('click', e => {
  const t = e.target;
  const w2 = t.closest('[data-sw]'); if (w2) { const b = w2.closest('.flip'); b._t = 1; return pgFlip(b, w2.dataset.sw); }
  const jm = t.closest('[data-jump]'); if (jm) return glide(marks.rs[+jm.dataset.jump].top - 76);
});
// Projects page: the open panel is wide, the others are narrow. Widths ease every frame and the canvas scenes follow them
let px = null;
function layoutPx() {
  const el = $('.pxs'); if (!el || PHONE || innerWidth <= 1000) { if (px) px.c.forEach(c => { c.style.cssText = c.style.cssText.replace(/(width|transform|--o|--w): ?[^;]+;?/g, ''); }); px = null; return; }
  if (px?.el !== el) px = { el, c: $$('.pxc', el), on: 0, o: [1, 0, 0, 0], sky: null, still: false };
  const g = 12, n = px.c.length, W = el.clientWidth, shut = clamp(W * .112, 116, 176), open = W - (n - 1) * (shut + g);
  Object.assign(px, { g, shut, open, sky: px.c.map(c => $$('[data-sky]').indexOf(c)), still: false }); el.style.setProperty('--open', open + 'px'); pxPut();
}
function pxPut() {
  const x0 = px.el.getBoundingClientRect().left; let x = 0;
  px.c.forEach((c, i) => { const w = px.shut + (px.open - px.shut) * px.o[i], s = scenes[px.sky[i]]; c.style.width = w.toFixed(2) + 'px'; c.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; c.style.setProperty('--o', px.o[i].toFixed(3)); if (s) { s.x = x0 + x; s.w = w; } x += w + px.g; });
}
function pxTick(dt) {
  if (!px || px.still) return; let left = 0;
  px.o = px.o.map((o, i) => { const v = RM ? +(i === px.on) : damp(o, +(i === px.on), 9, dt); left = Math.max(left, Math.abs(v - (i === px.on))); return v; });
  const sum = px.o.reduce((a, b) => a + b, 0); px.o = px.o.map(o => o / sum); if (left < .0006) { px.o = px.o.map((o, i) => +(i === px.on)); px.still = true; }
  pxPut();
}
function pxTo(i) { if (!px || i === px.on) return; px.on = i; px.still = false; px.c.forEach((c, j) => c.classList.toggle('on', j === i)); if (RM) { pxTick(1); still(); } }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest?.('[data-px]'); if (c) pxTo(+c.dataset.px); });
document.addEventListener('focusin', e => { const c = e.target.closest?.('[data-px]'); if (c) pxTo(+c.dataset.px); });
document.addEventListener('click', e => { const c = e.target.closest?.('[data-px]'); if (c && px && +c.dataset.px !== px.on) { e.preventDefault(); e.stopPropagation(); pxTo(+c.dataset.px); } }, true);   // touch: the first tap opens, the second goes in

// called by main.js
function pagesMounted() {
  if (px) px.c.forEach((c, i) => c.classList.toggle('on', i === px.on));
  $$('.fr2').forEach(e => flips.observe(e)); $$('[data-film] video').forEach(v => rolling.observe(v));
}
function pagesMeasure(at) { marks.le = $$('.lit li'); marks.lit = marks.le.map(at); marks.rs = $$('.rs').map(at); marks.jb = $$('[data-jump]'); }
