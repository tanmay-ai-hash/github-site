/* home.js: the landing page and the contact section: templates, screenshots, skills, timeline */
'use strict';
/* 2 pages */
const T = S.timeline, TK = 8;   // ruler ticks per chapter

const hmPairs = m => m.map(([k, v]) => `<span><b>${esc(k)}</b>${PHONE ? esc(v) : `<span class="vh">${esc(v)}</span><span class="rl" aria-hidden="true"><i data-c="${esc(v)}">${esc(v)}</i></span>`}</span>`).join('');   // on PC the facts roll in
const hmPill = (t, ic) => `<span class="btn btn-f has">${btRoll(esc(t))}${btBadge(ic,esc(t))}</span>`;   // looks like a button; the whole card is the link
const hmTile = p => ([s, c, a = 1.778], i) => PHONE
  ? `<span class="tile" data-a="${a}"><img class="lg" src="${small(s)}" srcset="${small(s)} 800w, ${s} 1600w" sizes="100vw" alt="" decoding="async" loading="lazy" draggable="false"></span><span class="nm"><b class="num">${i + 1}</b>${esc(c)}</span>`
  : `<span class="tile" data-a="${a}"><img class="sm" src="${small(s)}" alt="" decoding="async" draggable="false"><img class="lg" data-src="${p.hi && devicePixelRatio > 1.5 ? large(s) : s}" alt="" draggable="false"></span><span class="nm"><b class="num">${i + 1}</b>${esc(c)}</span>`;
// 2 strongest screenshots per project for the landing showcase (matched to natural scroll pace)
const HM_PICKS = { devfolio: [0, 2], ecobit: [0, 2], emberhold: [0, 1], titanic: [0, 4] };
const hmPicks = p => (HM_PICKS[p.id] || [0, 1]).filter(i => p.gallery[i]).map(i => [i, p.gallery[i]]);
const hmGallery = p => {
  const g = hmPicks(p);
  return `<div class="pkview" data-pk="${p.id}">
    <div class="pkstage">
      <a class="pkmain" href="#${p.id}" tabindex="-1">
        ${g.map(([gi, [s, c]], i) => `<img class="pkimg${i ? '' : ' on'}" data-i="${i}" data-gi="${gi}" src="${i ? small(s) : s}" data-hi="${p.hi && devicePixelRatio > 1.5 ? large(s) : s}" alt="${esc(c)}" decoding="async" draggable="false">`).join('')}
      </a>
    </div>
    <div class="pkthumbs" aria-hidden="true">
      ${g.map(([, [s, c]], i) => `<a class="pkth${i ? '' : ' on'}" href="#${p.id}" tabindex="-1"><span class="pktf"><img src="${small(s)}" alt="" decoding="async" draggable="false"></span><span class="pktc"><span>${esc(c)}</span></span><i class="pkbar"><b></b></i></a>`).join('')}
    </div>
  </div>`;
};
const panel = p => {
  const g = hmPicks(p);
  return PHONE ? `
<a class="panel rim" href="#${p.id}" data-sky="${p.scene}" data-card style="--accent:${hueOf(p)}" data-cur="Open ${esc(p.name)}" aria-label="${esc(p.name)}: ${esc(p.kind)}. Open project">
  <div class="ph"><p class="tagl">${badge(p.type, 'hue')}<span class="cap">${esc(p.tag)}</span></p>
    ${chars('h3', '', p.name)}<p class="kind">${esc(p.kind)}</p></div>
  <div class="dock">${p.gallery.slice(0, 5).map(hmTile(p)).join('')}</div>
  <div class="info">${hmPairs(p.meta)}${hmPill('Open ' + p.name, 'arrow')}</div>
</a>` : `
<article class="panel" data-open="${p.id}" data-cur="Open ${esc(p.name)}" data-sky="${p.scene}" data-card style="--accent:${hueOf(p)}">
  <div class="ph"><p class="tagl">${badge(p.type, 'hue')}<span class="cap">${esc(p.tag)}</span></p>
    <a class="phtl" href="#${p.id}" data-cur="Open ${esc(p.name)}">${chars('h3', '', p.name)}</a><p class="kind">${esc(p.kind)}</p></div>
  ${hmGallery(p)}
  <div class="info">
    ${hmPairs(p.meta)}${btn('f', 'See project', `href="#${p.id}" data-cur="Open ${esc(p.name)}"`, 'arrow')}
  </div>
</article>`;
};

// About: one statement, in plain words
const hmAbout = () => `<p class="state" data-t="word">${esc(S.statement)}</p>`;
// Skills: every tool on the left is tied to the work it was used in on the right
const SM = S.skillMap, smP = ([id, , n, k]) => { const p = S.projects.find(q => q.id === id); return p ? { n: p.name, k: p.kind, c: hueOf(p), at: `href="#${id}"` } : { n, k, c: HUES.hero, at: 'type="button" data-go="2"' }; };
const hmSkills = () => `<div class="smap"><svg class="sml" aria-hidden="true"></svg>
  <div class="smt">${SM.groups.map(([g, a]) => `<div class="smg"><h3>${esc(g)}</h3><ul>${a.map(t => `<li data-sk="${esc(t)}">${esc(t)}<i></i></li>`).join('')}</ul></div>`).join('')}</div>
  <div class="smp">${SM.used.map((u, i) => { const p = smP(u), tag = p.at.startsWith('href') ? 'a' : 'button'; return `<${tag} class="smn" ${p.at} data-su="${i}" style="--accent:${p.c}"><i></i><strong>${esc(p.n)}</strong><span>${esc(p.k)}</span><small>${u[1].map(esc).join(', ')}</small></${tag}>`; }).join('')}</div></div>
  <p class="sma">${esc(SM.also)}</p>`;

const hmCerts = () => `<div class="card certs"><p class="cap">Also certified</p><ul>${S.certifications.map(c => `<li>${esc(c.name.replace(/PCEP™ Certified |[()]/g, ''))}<span class="dim">, ${esc(c.by)}</span>${c.link ? ` <a class="lk" href="${esc(C[c.link])}" target="_blank" rel="noopener">Badge</a>` : ''}</li>`).join('')}</ul></div>`;
const home = () => `
<section class="hero mid" data-sky="hero"><div class="hin">
  <h1 class="name poster" aria-label="${esc(P.name)}"><span data-t="char" data-line>${esc(P.first)}</span></h1>
  <p class="who rise" style="--i:3">${esc(S.hero.short[0])}</p>
  <div class="hbtn rise" style="--i:5">${btn('p', 'See my work', 'href="#work"', 'arrow')}${btn('f', 'Email me', 'data-mail')}</div>
</div></section>
<section id="about" data-sky="dark">
  <div class="wrap"><h2 class="vh">About</h2>${hmAbout()}</div>
</section>
<section id="work" aria-label="Selected projects">${S.projects.map(panel).join('')}</section>
<section class="words" id="skills" data-sky="hero"><div class="wrap">
  ${bar('Skills')}
  <p class="smi rise">Follow a line to see where I used it.</p>
  ${hmSkills()}</div>
</section>
<section class="tl" id="experience" data-sky="dark" style="--n:${T.length}"><div class="tlin">
  <div class="wrap">${bar('Timeline', PHONE ? `<span class="tln num">1 / ${T.length}</span>` : 'Keep scrolling')}</div>
  <div class="tlc mid wrap"><div class="tlb">${T.map(e => badge(e.dates, 'hue')).join('')}</div>
  <div class="tlw">${T.map((e, i) => PHONE ? `<h3 class="w poster"><span data-line>${esc(e.word)}</span></h3>` : chars('h3', 'w', e.word, `data-tl="${i}"`)).join('')}</div>
  <div class="tld">${T.map(e => `<div class="d"><p class="org">${esc(e.org)}</p><p class="dim">${esc(e.title)}</p><p class="tx">${e.mail ? `<a href="mailto:${C.email}" data-mail>${md(e.text)}</a>` : md(e.text)}${e.go ? ` <a class="lk" href="#${e.go}">See project</a>` : ''}</p></div>`).join('')}</div></div>
  <div class="wrap"><div class="card ruler"><div class="ticks">${'<i></i>'.repeat(T.length * TK)}<span class="tdot"></span></div>
    <div class="spans">${T.map((e, i) => `<button type="button" data-go="${i}" aria-label="${esc(e.word)}, ${esc(e.dates)}">${esc(e.when)}</button>`).join('')}</div></div>
  ${PHONE ? '</div></div></section><section data-sky="dark" class="certsec"><div class="wrap"><div>' : ''}${hmCerts()}</div>
</div></section>
${contact()}`;

// the landing page's contact section. Other pages carry a small version above the footer (see main.js)
const contact = () => `<section class="contact mid" id="contact" data-sky="black"><div class="wrap">
    <h2 class="ask rise">Interested?<br>Let’s talk.</h2>
    <p class="rise" style="--i:1"><a class="mail lk" href="mailto:${C.email}" data-mail data-cur="Write to me">${C.email}</a></p>
    <div class="cta rise" style="--i:2">${btn('d', 'Email me', 'data-mail', PHONE ? 'arrow' : '')}${[[C.linkedin, 'LinkedIn'], [C.github, 'GitHub']].map(([u, t]) => btn('f', t, `href="${esc(u)}" target="_blank" rel="noopener"`, 'ext')).join('')}${btn('f', 'Résumé PDF', `href="${C.resumePdf}" download`, 'down')}</div>
    <p class="cap rise" style="--i:3">${esc(P.location)}</p>
  </div></section>`;

/* 6 project pictures: a list of small ones with their names. Scrolling opens the one that reaches the middle of the screen;
   with a mouse, pointing at one opens it too. Phone and PC share this engine and differ only in STK.
   small: size of a closed picture; inp: space left and right; r: corner; name: gap before the name; k: speed */
const STK = {
  phone: { small: .34, inp: 12, gap: 10, r: 18, name: 14, k: 12 },
  pc: { small: .24, inp: 0, gap: 10, r: 14, name: 16, k: 10 },
};
const STACK = () => !RM && (PHONE || FINE), mode = () => { root.classList.toggle('stack', STACK()); root.classList.toggle('swipe', !STACK()); }; mode();
// PC: as wide as 58% of the card allows, narrower if the card would grow taller than the screen
function pcWidth(el, a, c) {
  const w = el.closest('.panel').clientWidth; if (innerWidth <= 1000) return w - 64;
  const k = a.reduce((s, r) => s + c.small / r, 0) + (1 - c.small) / Math.min(...a);
  return Math.floor(Math.min(w * .58 - 32, (clamp(innerHeight, 780, 1000) - 56 - c.gap * (a.length - 1)) / k));
}
function layoutStack() {
  const c = STK[PHONE ? 'phone' : 'pc'];
  docks = $$('.dock').map((el, k) => {
    const t = $$('.tile', el), a = t.map(x => +x.dataset.a), n = t.length, was = docks[k]?.el === el ? docks[k] : null;
    if (!PHONE) el.style.width = pcWidth(el, a, c) + 'px';
    const W = el.clientWidth - 2 * c.inp, tw = W * c.small, sm = a.map(r => tw / r), big = a.map(r => W / r);
    const h = sm.reduce((x, y) => x + y, 0) + c.gap * (n - 1) + Math.max(...big.map((b, i) => b - sm[i]));
    el.style.height = h + 'px';
    const nm = $$('.nm', el), lg = t.map(x => x.lastElementChild), th = PHONE ? null : t.map(x => x.firstElementChild);
    lg.forEach((im, i) => { im.style.width = W + 'px'; im.style.height = big[i] + 'px'; im.style.borderRadius = c.r + 'px'; });
    th?.forEach((im, i) => { im.style.width = tw + 'px'; im.style.height = sm[i] + 'px'; });
    nm.forEach(e => { e.style.left = c.inp + tw + c.name + 'px'; e.style.width = W - tw - c.name + 'px'; });
    return { c, el, nm, lg, th, a, n, tw, sm, big, f: was?.f || 0, in: was?.in || 0, o: was?.o || a.map((_, i) => +!i),
      ok: was?.ok || [], load: was?.load, on: -1, want: -1, since: 0, out: 0, sy: 0, at: [], hh: [],
      cap: nm.map(e => e.lastChild.textContent), live: $('.nowp', el.closest('.panel') || el), ix: was?.ix ?? -1, cur: el.closest('.panel')?.dataset.cur, x: 0, top: 0, w: el.clientWidth, h };
  });
}
function layoutDocks() {
  if (STACK()) return layoutStack();
  docks = []; $$('.dock .lg').forEach(i => { if (!i.src) { i.loading = 'lazy'; i.src = i.dataset.src; } i.style.aspectRatio = i.parentElement.dataset.a; i.parentElement.style.setProperty('--a', i.parentElement.dataset.a); });
}
async function loadDock(d) { for (let i = 0; i < d.n; i++) { const im = d.lg[i]; if (!im.src) im.src = im.dataset.src; try { await im.decode(); } catch (e) { /* shows the small one */ } d.ok[i] = true; await new Promise(r => setTimeout(r, 80)); } }
function dockTick(d, y, dt) {
  const c = d.c, top = d.top - y;
  if (d.th && !d.load && top < vh * 1.8 && top + d.h > -vh) { d.load = true; loadDock(d); }
  if (top > vh * 1.3 || top + d.h < -vh * .3) return;
  const u = clamp((innerHeight * .5 - top) / d.h * d.n - .5, 0, d.n - 1), fl = Math.floor(u), e = clamp((u - fl - .3) / .4), goal = fl + e * e * (3 - 2 * e);
  d.f = damp(d.f, goal, 12, dt); d.in = damp(d.in, top < vh * .92 ? 1 : 0, 4, dt);
  if (d.th) { hoverTick(d, y, top); const ix = d.on >= 0 ? d.on : Math.round(goal);                       // the line beside the pictures says which one is open
    if (d.live && ix !== d.ix) { d.ix = ix; $('.num', d.live).textContent = `${ix + 1} / ${d.n}`; $('strong', d.live).innerHTML = hmLetters(d.cap[ix]); $$('.segs i', d.live).forEach((e, i) => { e.classList.toggle('on', i <= ix); e.classList.toggle('cur', i === ix); }); d.lg.forEach((im, i) => im.classList.toggle('act', i === ix)); } }
  let at = 0;
  for (let i = 0; i < d.n; i++) {
    // PC: each picture eases on its own, so hovering 1 then 5 does not open 2, 3 and 4 on the way
    const o = d.o[i] = d.th ? damp(d.o[i], d.on >= 0 ? +(i === d.on) : clamp(1 - Math.abs(i - goal)), c.k, dt) : clamp(1 - Math.abs(i - d.f));
    const h = d.sm[i] + (d.big[i] - d.sm[i]) * o, v = clamp(d.in * 1.6 - i * .1), p = `translate3d(${c.inp}px,${(at + (1 - d.in) * 40 * (1 + i * .3)).toFixed(2)}px,0) scale(`;
    d.lg[i].style.transform = p + (h / d.big[i]).toFixed(4) + ')';
    if (d.th) {
      const f = d.ok[i] ? clamp((h / d.sm[i] - 1.02) * 3) : 0;
      d.th[i].style.transform = p + (h / d.sm[i]).toFixed(4) + ')'; d.th[i].style.opacity = v.toFixed(2);
      d.lg[i].style.opacity = (f * v).toFixed(2); d.lg[i].style.visibility = f > 0 ? 'visible' : 'hidden';
    } else d.lg[i].style.opacity = v.toFixed(2);
    d.nm[i].style.transform = `translate3d(${((d.th ? d.tw : d.w) * (h / d.sm[i] - 1)).toFixed(1)}px,${(at + h / 2).toFixed(1)}px,0) translateY(-50%)`; d.nm[i].style.opacity = clamp(v - o * 5).toFixed(2);
    d.at[i] = at; d.hh[i] = h; at += h + c.gap;
  }
}
const inDock = (d, x, ly) => x > d.x - 8 && x < d.x + d.w + 8 && ly > 0 && ly < d.h, hvAt = { x: null, y: 0 };
if (FINE && !RM) document.addEventListener('pointermove', e => {          // only a real move of more than 6px may choose a picture
  if (PHONE || e.pointerType === 'touch') return;
  if (hvAt.x === null) { hvAt.x = e.clientX; hvAt.y = e.clientY; return; }
  if (Math.hypot(e.clientX - hvAt.x, e.clientY - hvAt.y) <= 6) return; hvAt.x = e.clientX; hvAt.y = e.clientY;
  if (modal()) return;
  for (const d of docks) { const ly = e.clientY - (d.top - scrollY); if (!d.th || !inDock(d, e.clientX, ly)) continue; let i = 0; while (i < d.n - 1 && ly > d.at[i] + d.hh[i] + d.c.gap / 2) i++; d.want = i; d.sy = scrollY; }
}, { passive: true });
function hoverTick(d, y, top) {
  const now = performance.now(), inn = pt.seen && !modal() && inDock(d, pt.x, pt.y - top);
  if (inn) d.out = 0; else if (d.want >= 0 && !d.out) d.out = now;
  if (d.want >= 0 && ((d.out && now - d.out > 600) || Math.abs(y - d.sy) > 140)) { d.want = d.on = -1; d.out = 0; }   // left, or scrolling on: scrolling takes over
  else if (d.want !== d.on && now - d.since >= 250) { d.on = d.want; d.since = now; }
  if (inn && label) { const t = d.on >= 0 ? d.cap[d.on] : d.cur; if (t && label !== t) curT.textContent = label = t; }
}

const hmAir = { c: [0, 0, 0], k: 0 };

// PC project cards: interactive 2-screen showcase linked smoothly to scroll. Hover or click overrides cleanly until scroll continues
let pks = [];
// one picture slides over the one before it, which sinks back and dims. Shared with the project pages
function slidePic(imgs, i, was) {
  if (i === was) return; const a = imgs[i], b = imgs[was], d = i > was ? 1 : -1;
  imgs.forEach((e, j) => { e.getAnimations().forEach(x => x.cancel()); e.classList.toggle('on', j === i); e.classList.toggle('was', j === was && !RM); });
  if (RM) return;
  const o = { duration: 850, easing: 'cubic-bezier(.7,0,.16,1)' };
  a.animate([{ transform: `translateY(${d * 101}%)` }, { transform: 'none' }], o);
  b.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${d * -16}%) scale(.94)`, opacity: .25 }], { ...o, fill: 'forwards' }).finished.then(x => { b.classList.remove('was'); x.cancel(); }, () => {});
}
function pkTo(pk, i, lock = false) {
  i = (i + pk.n) % pk.n; if (i === pk.i && !lock) return;
  const was = pk.i; pk.i = i; if (lock) { pk.lock = true; pk.sy = scrollY; }
  slidePic(pk.imgs, i, was);
  pk.ths.forEach((b, j) => { b.classList.toggle('on', j === i); const bar = $('.pkbar b', b); if (bar) bar.style.transform = `scaleX(${+(j === i && (RM || pk.lock || pk.hold))})`; });
}
function pkUp() {
  pks = $$('.pkview').map(el => {
    const id = el.dataset.pk, p = S.projects.find(x => x.id === id), imgs = $$('.pkimg', el), ths = $$('.pkth', el);
    const pk = { el, id, name: p.name, n: imgs.length, imgs, ths, i: 0, hold: false, lock: false, sy: 0, loaded: false, top: 0, h: 0 };
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pk.hold = true; pk.sy = scrollY; } });
    el.addEventListener('pointerleave', () => { pk.hold = false; });
    ths.forEach((b, j) => b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pk.hold = true; pk.sy = scrollY; pkTo(pk, j); } }));
    return pk;
  });
}
function pkTick() {
  const y = scrollY;
  for (const pk of pks) {
    const top = pk.top - y;
    if (!pk.loaded && top < vh * 1.6 && top + pk.h > -vh * .4) {
      pk.loaded = true;
      pk.imgs.forEach(im => { if (im.dataset.hi && im.src !== im.dataset.hi) { const pre = new Image(); pre.src = im.dataset.hi; pre.decode().then(() => { im.src = im.dataset.hi; }, () => {}); } });
    }
    if (top > vh * 1.1 || top + pk.h < -vh * .1) continue;
    if ((pk.lock || pk.hold) && Math.abs(y - pk.sy) > 80) { pk.lock = pk.hold = false; }
    if (!pk.lock && !pk.hold && !modal() && !RM) {
      const mid = top + pk.h * .5;
      const prog = clamp((vh * .78 - mid) / Math.max(1, vh * .58), 0, .999);
      const idx = Math.floor(prog * pk.n), sub = clamp(prog * pk.n - idx, .08, 1);
      if (idx !== pk.i) pkTo(pk, idx);
      const bar = $('.pkth.on .pkbar b', pk.el); if (bar) bar.style.transform = `scaleX(${sub.toFixed(3)})`;
    }
  }
}

// timeline: the section stays on screen while the page scrolls past it, and that scroll moves it from chapter to chapter
function layoutTl() { const el = $('.tl'); if (!el) { tl = null; return; } if (tl?.el !== el) tl = { el, inn: $('.tlin', el), ru: $('.ticks', el), ti: $$('.ticks i', el), d: $$('.d', el), names: $$('.w', el), bd: $$('.tlb .badge', el), dot: $('.tdot', el), sp: $$('.spans button', el), m: 0, act: -1, top: 0, h: 0, ih: 0, lift: 0, pinned: false }; }
const tlRange = () => Math.max(1, tl.h - tl.ih);
document.addEventListener('click', e => { const b = e.target.closest?.('[data-go]'); if (b && tl) glide(tl.top - tl.lift + (+b.dataset.go + .5) / T.length * tlRange()); });
function tlTick(y, dt) {
  const run = tlRange(), past = y + tl.lift - tl.top, off = clamp(past, 0, run), top = tl.top - y;
  tl.pinned = past > 0 && past < run;
  for (const t of texts) if (t.rel != null) t.top = tl.top + off + t.rel;    // the drawn names follow the pinned box
  if (top > vh || top + tl.h < 0) return;
  tl.m = damp(tl.m, off / run * (T.length - .001), RM ? 999 : 16, dt);
  const act = Math.floor(tl.m), near = pt.seen && FINE && !RM && Math.abs(pt.y - (top + off + tl.ry)) < 70, px = (pt.x - tl.rx) / tl.rw * T.length;
  if (act !== tl.act) { tl.act = act; const c = $('.tln'); if (c) c.textContent = `${act + 1} / ${T.length}`; for (const set of [tl.d, tl.sp, tl.names, tl.bd]) set.forEach((d, i) => d.classList.toggle('on', i === act)); tl.ti.forEach((t, i) => t.classList.toggle('in', Math.floor(i / TK) === act)); }
  const bump = (i, at, w) => Math.exp(-((((i + .5) / TK - at) * TK / w) ** 2));
  tl.ti.forEach((t, i) => t.style.transform = `scaleY(${Math.min(1, .2 + .8 * bump(i, tl.m, 2.6) + (near ? .35 * bump(i, px, 2) : 0)).toFixed(3)})`);   // a small ripple under the pointer too
  tl.dot.style.transform = `translate3d(${(tl.m / T.length * tl.rw).toFixed(1)}px,0,0)`;
}

// called by main.js
function homeReady() { pkUp(); }
const hmLive = new IntersectionObserver(a => a.forEach(e => e.target.classList.toggle('run', e.isIntersecting)));   // drawings move only while on screen
function homeMounted() { $$('.panel').forEach(e => seen.observe(e)); if ($('.smap')) hmLive.observe($('.smap')); }

// the skills map. Point at a tool or a project and only its lines stay lit; left alone, it walks through the projects itself
let sm = null;
function layoutSm() {
  const el = $('.smap'); if (!el) { sm = null; return; }
  const b = el.getBoundingClientRect(), svg = $('.sml', el), dot = e => { const r = $('i', e).getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; };
  if (sm?.el !== el) sm = { el, tools: $$('[data-sk]', el), jobs: $$('.smn', el), on: -1, t: 2, hold: false, lines: [] };
  if (getComputedStyle(svg).display === 'none') { sm.lines = []; svg.innerHTML = ''; return; }
  svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); const A = new Map(sm.tools.map(t => [t.dataset.sk, dot(t)])), Z = sm.jobs.map(dot); let h = '';
  SM.used.forEach(([, a], j) => { const n = a.length; [...a].sort((p, q) => A.get(p)[1] - A.get(q)[1]).forEach((t, k) => { const [x, y] = A.get(t), [u, v] = Z[j], e = v + (k - (n - 1) / 2) * 2.2, m = (u - x) * .5; const d = `M${x} ${y}C${x + m} ${y} ${u - m} ${e} ${u} ${e}`; h += `<g data-t="${esc(t)}" data-j="${j}" style="--accent:${smP(SM.used[j]).c}"><path d="${d}"/><path class="go" pathLength="100" d="${d}" style="--n:${k}"/></g>`; }); });
  svg.innerHTML = h.replace(/data-t=/g, 'data-tool='); sm.lines = $$('g', svg); smLight(sm.on < 0 ? null : { j: sm.on });
}
function smLight(w) {      // w: { j: project } or { t: tool } or nothing
  const hot = w && new Set(w.t ? [w.t] : SM.used[w.j][1]), jobs = w && new Set(w.t ? SM.used.map((u, j) => u[1].includes(w.t) ? j : -1) : [w.j]);
  sm.el.classList.toggle('lit', !!w); sm.tools.forEach(t => t.classList.toggle('hot', !!w && hot.has(t.dataset.sk))); sm.jobs.forEach((p, j) => p.classList.toggle('hot', !!w && jobs.has(j)));
  sm.lines.forEach(g => g.classList.toggle('hot', !!w && (w.t ? g.dataset.tool === w.t : +g.dataset.j === w.j)));
}
function smTick(dt) { if (!sm || !sm.lines.length || sm.hold || RM || !sm.el.classList.contains('run')) return; sm.t += dt; if (sm.t > 3) { sm.t = 0; sm.on = (sm.on + 1) % sm.jobs.length; smLight({ j: sm.on }); } }
const smAt = e => { if (!sm) return; const t = e.target.closest?.('[data-sk]'), p = e.target.closest?.('[data-su]'); if (t) { sm.hold = true; smLight({ t: t.dataset.sk }); } else if (p) { sm.hold = true; sm.on = +p.dataset.su; smLight({ j: sm.on }); } else if (sm.hold) { sm.hold = false; sm.t = 1.6; } };
document.addEventListener('pointerover', smAt); document.addEventListener('focusin', smAt);
function homeMeasure(at, y) {
  layoutSm();
  docks.forEach(d => Object.assign(d, at(d.el))); pks.forEach(pk => Object.assign(pk, at(pk.el)));
  if (tl) { const r = at(tl.ru); Object.assign(tl, at(tl.el)); tl.rx = r.x; tl.rw = r.w; const b = tl.inn.getBoundingClientRect(); tl.ih = b.height; tl.ry = r.top + r.h / 2 - y - b.top; tl.lift = Math.min(0, innerHeight - b.height); tl.inn.style.top = tl.lift + 'px'; texts.forEach(t => { if (t.el.dataset.tl) t.rel = t.top - y - b.top; }); }
}
function homeTick(dt) { pkTick(dt); smTick(dt); }
