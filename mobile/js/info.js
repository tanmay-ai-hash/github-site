/* info.js: the contact sheet, and the Learning, Résumé and Recruiter pages. Prefix nf */
'use strict';
/* 1 shared bits */
const nfPts = a => `<ul class="nf-pts">${a.map(t => `<li>${md(t)}</li>`).join('')}</ul>`;
const nfGo = (href, t, ic = 'arrow', more = '') => `<a class="nf-go" href="${href}" ${more}><span>${t}</span>${icon(ic)}</a>`;
const nfPdf = `href="${up(C.resumePdf)}" download`;
const nfName = () => esc(P.name).split(' ').map((w, i) => `<span class="nf-w" style="--w:${i}">${w}</span>`).join(' ');
const nfH = (t, more = '') => `<h2 class="nf-h rise" ${more}><span>${t}</span></h2>`;                    // arrives out of a blur, then its line draws itself
const nfMore = (pts, open, pre = '') => `<details class="nf-more"${open ? ' open' : ''}><summary><span class="nf-sh">Show the details</span><span class="nf-hi">Hide the details</span><i aria-hidden="true">${icon('plus')}</i></summary>${pre}${nfPts(pts)}</details>`;
const nfEnd = k => `<section class="sec nf-end rise"><p>${esc(S.closing[k])}</p><div>${btn('soft', 'Email', 'data-contact', 'mail')}${btn('soft', 'LinkedIn', `href="${C.linkedin}" ${out}`, 'ext')}</div></section>`;

/* 2 contact sheet */
// closing goes through the phone's history, which takes a moment: a second tap must not go back twice
let nfShut = false; const nfClose = () => { if (layer && !nfShut) { nfShut = true; closeLayer(); } };
// inside the sheet, Tab goes round and round
const nfKeys = el => { el.onkeydown = e => { if (e.key !== 'Tab') return; const a = $$('a,button', el), i = a.indexOf(document.activeElement), j = i + (e.shiftKey ? -1 : 1); if (i < 0 || j < 0 || j >= a.length) { e.preventDefault(); a[e.shiftKey ? a.length - 1 : 0].focus(); } }; };
// finger speed in px per ms over the last tenth of a second
const nfSpeed = () => { let a = []; const cut = () => { const t = performance.now(); a = a.filter(q => t - q[0] < 100); return t; }; return { add(y) { const t = cut(); a.push([t, y]); }, get() { cut(); return a.length < 2 ? 0 : (a.at(-1)[1] - a[0][1]) / Math.max(8, a.at(-1)[0] - a[0][0]); } }; };
// lands like a drop: a squash, a smaller stretch, still
const nfDrop = (el, from, ms = 560) => { if (!RM) el.animate([{ scale: from || '1 1' }, { scale: '1.012 .975', offset: .45 }, { scale: '.997 1.006', offset: .75 }, { scale: '1 1' }], { duration: ms, easing: 'ease-out' }); };
const Sheet = { contact() {
  if (layer) return; const el = $('#sheet'), [me, host] = C.email.split('@'); nfShut = false;
  el.innerHTML = `<div class="nf-dim"></div><div class="nf-panel glass-b"><i class="nf-grab" aria-hidden="true"></i>
    <h2>Let’s talk.</h2><p class="nf-mail">${esc(me)}<wbr><span>@${esc(host)}</span></p>
    <div class="stack">${btn('light', 'Email', `href="mailto:${C.email}"`, 'mail')}<button type="button" class="btn soft has nf-copy"><span aria-live="polite">Copy address</span><i class="bd nf-two" aria-hidden="true">${icon('copy')}${icon('check')}</i><i class="bf" aria-hidden="true"></i></button></div>
    <div class="nf-rows">${nfGo(C.linkedin, 'LinkedIn', 'ext', out)}${nfGo(C.github, 'GitHub', 'ext', out)}${nfGo(up(C.resumePdf), 'Résumé PDF', 'down', 'download')}</div>
    <button type="button" class="nf-x">Close</button></div>`;
  const pan = $('.nf-panel', el), dim = $('.nf-dim', el), cp = $('.nf-copy', el);
  dim.onclick = $('.nf-x', el).onclick = nfClose; nfKeys(el); el._closed = () => { el.innerHTML = ''; };
  let back = 0;
  cp.onclick = async () => {
    let ok = false; try { await navigator.clipboard.writeText(C.email); ok = true; } catch (e) { /* refused, or not a secure page */ }
    if (!ok) { getSelection().selectAllChildren($('.nf-mail', el)); try { ok = document.execCommand('copy'); } catch (e) { /* the address stays selected */ } if (ok) getSelection().removeAllRanges(); }
    clearTimeout(back); cp.classList.toggle('done', ok); cp.firstElementChild.textContent = ok ? 'Copied' : 'Selected. Hold it to copy';
    back = setTimeout(() => { cp.classList.remove('done'); cp.firstElementChild.textContent = 'Copy address'; }, 2600);
  };
  // the sheet follows the finger down, then closes or springs back
  let x0, y0, base, on = false, d = 0, sp;
  pan.addEventListener('touchstart', e => { if (e.touches.length > 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; on = null; sp = nfSpeed(); sp.add(y0); base = new DOMMatrix(getComputedStyle(pan).transform).m42; }, { passive: true });
  pan.addEventListener('touchmove', e => {
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0; if (nfShut || on === false) return;
    if (on === null) { if (Math.hypot(dx, dy) < 4) return; on = dy > Math.abs(dx) && pan.scrollTop <= 0; if (!on) return; pan.classList.remove('back'); pan.classList.add('held'); dim.classList.add('held'); }
    if (e.cancelable) e.preventDefault(); d = Math.max(0, base + dy); sp.add(t.clientY); const pull = Math.max(0, -base - dy); pan.style.transform = `translateY(${d}px)`; if (!RM) pan.style.scale = d ? `${1 - Math.min(.035, d / 9000)} 1` : `${1 - .02 * (1 - 1 / (1 + pull / 160))} ${1 + .05 * (1 - 1 / (1 + pull / 160))}`; dim.style.opacity = 1 - clamp(d / pan.offsetHeight);
  }, { passive: false });
  const end = () => {
    if (!on) return; on = false; const was = pan.style.scale; pan.style.scale = ''; const v = sp.get(); [pan, dim].forEach(e => e.classList.remove('held')); dim.style.opacity = '';
    if (v > -.1 && (d > Math.min(140, pan.offsetHeight * .28) || (v > .45 && d > 16))) { pan.style.transform = 'translateY(105%)'; nfClose(); } else { pan.classList.add('back'); pan.style.transform = ''; nfDrop(pan, was); }
  };
  pan.addEventListener('touchend', end); pan.addEventListener('touchcancel', end);
  openLayer(el); nfDrop(pan, '.94 1.03', 640);
} };

/* 3 Learning: what is on now, then a rail of light back to the first month */
const nfNote = ([when, what, where, pts, link], open) => `${when ? `<p class="nf-when">${esc(when)}</p>` : ''}<h3>${esc(what)}</h3><p class="nf-at">${esc(where)}</p>
  ${pts.length > 1 ? nfMore(pts, open).replace('Show the details', `Show ${pts.length} notes`).replace('Hide the details', 'Hide the notes') : pts.length ? `<p class="nf-one">${md(pts[0])}</p>` : ''}
  ${link === 'credly' ? nfGo(C.credly, 'View badge', 'ext', out) : link ? nfGo('#' + link, 'See ' + esc(proj(link).name)) : ''}`;
PAGE.learning = { title: 'Learning', html: () => `
  <section class="nf-lead"><div class="nf-sheet glass-b rise">
    <p class="nf-live live"><i aria-hidden="true"></i>Learning now</p><h1><span class="nf-w">${esc(S.learning.now[0])}</span></h1><p class="lead">${esc(S.learning.now[1])}</p></div></section>
  <section class="sec nf-past">${nfH('So far')}<ul class="rail"><i class="fill"></i>${S.learning.months.map((m, i) => `<li>${nfNote(m)}</li>`).join('')}</ul></section>
  <section class="sec">${nfH('Also learned')}<ul class="nf-also">${S.learning.also.map(m => `<li class="rise">${nfNote(m)}</li>`).join('')}</ul></section>
  ${nfEnd('learning')}`, mount(r) { railOn($('.rail', r)); } };

/* 4 Résumé and Recruiter view: short lists, nothing to unfold. The PDF has the full version */
const nfList = a => `<ul class="nf-list">${a.map(([t, sub, href, more = '']) => { const h = `<b>${esc(t)}</b><span>${esc(sub)}</span>`; return `<li class="rise">${href ? `<a href="${href}" ${more}>${h}${icon(more ? 'ext' : 'arrow')}</a>` : h}</li>`; }).join('')}</ul>`;
const nfSec = (t, h) => `<section class="sec nf-s">${nfH(t)}${h}</section>`;
const nfJobs = () => nfList(S.experience.map(x => { const t = S.timeline.find(t => t.dates === x.dates) || x; return [t.title, `${t.word || x.org}, ${x.dates}`]; }));
PAGE.resume = { title: 'Résumé', html: () => { const E = S.education, c = S.learning.months.find(m => m[4] === 'credly'); return `
  <section class="nf-lead"><div class="nf-sheet glass-b rise"><h1>${nfName()}</h1><p class="lead">${esc(P.role)}<br>${esc(P.location)}</p>
    <div class="nf-bt">${btn('main', 'Download PDF', nfPdf, 'down')}</div></div></section>
  ${nfSec('Experience', nfJobs())}
  ${nfSec('Projects', nfList(S.projects.filter(p => p.resume).map(p => [p.name, p.kind, '#' + p.id])))}
  ${nfSec('Skills', `<dl class="hm-sl">${HMS.map(([g, a]) => `<div class="rise"><dt>${esc(g)}</dt><dd>${a.map(esc).join(', ')}</dd></div>`).join('')}</dl>`)}
  ${nfSec('Education', nfList([[E.school, `B.E. Computer Science, ${E.dates.replace(/ \(.*/, '')}`], ...(c ? [[c[1], c[2], C.credly, out]] : [])]))}`; }, mount() {} };
PAGE.recruiter = { title: 'Recruiter view', html: () => `
  <section class="sec nf-top nf-rec"><h1 class="rise nf-b">${nfName()}</h1><p class="lead rise" style="--i:2">${esc(S.hero.short[0])}</p>
    <div class="two rise" style="--i:3">${btn('main', 'Email', 'data-contact', 'mail')}${btn('soft', 'Résumé', nfPdf + ' aria-label="Résumé, download PDF"', 'down')}</div>
    <dl class="nf-facts rise" style="--i:4">${[['Looking for', P.status.replace(/^Open to /, '').replace(/^./, c => c.toUpperCase())], ['Graduating', '2028'], ['Works with', HMS[0][1].join(', ')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>
  ${nfSec('Projects', `<ul class="nf-pr">${S.projects.map(p => `<li class="rise"><a class="glass" href="#${p.id}" style="--hue:${HUE[p.id]}"><span class="shot" data-shot="${p.id}">${img(p.gallery[0], { sizes: '44vw' })}</span><span class="nf-pt"><strong>${esc(p.name)}</strong><span>${esc(p.kind)}</span></span></a></li>`).join('')}</ul>`)}
  ${nfSec('Experience', nfJobs())}`, mount() {} };
