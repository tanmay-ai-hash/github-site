/* study.js: the four project pages on PC. They share a top, an opening and an ending; the middle belongs to each project.
   st = shared, df = DevFolio, ec = EcoBit, em = Emberhold, ti = Titanic. Every word comes from content.js */
'use strict';
/* 1 shared parts */
const stPic = (p, i, sizes = '58vw', k = 0) => { const g = p.gallery[i]; return `<button type="button" class="sh st-pic" style="--i:${k}" data-lb="${p.id}:${i}" data-cur="Enlarge" aria-label="Enlarge: ${esc(g[1])}"><span class="shotf">${pic(p, g, `(max-width:1000px) 94vw, ${sizes}`)}</span></button>`; };
// the ten-second read: what it is, what my part was, and the four numbers that matter
const stSum = p => `<section class="wrap st-sum"><div><p class="st-role rise">${esc(p.meta[0][1])}, ${esc(p.meta[1][1].replace(/^(?!SIH)./, c => c.toLowerCase()))}</p><h2 class="st-why rise" style="--i:1">${md(p.why)}</h2></div>
  <ul class="st-gl">${p.glance.map(([n, t], i) => `<li class="rise" style="--i:${i + 1}"><b>${n}</b>${esc(t)}</li>`).join('')}</ul></section>`;
// one drawing of how the whole thing works: what goes in, what guards it, the engine, what comes out. The numbers are drawn, not written about
const MP_G = {   // small drawings, 84 by 84
  sheet: '<path class="b" d="M18 6h34l16 16v56H18z"/><path class="l" d="M52 6v16h16M28 52h30M28 62h22"/><path class="h" d="M28 34h26"/>',
  grid: '<rect class="b on" x="8" y="10" width="31" height="29" rx="6"/><rect class="b" x="46" y="10" width="31" height="29" rx="6"/><rect class="b" x="8" y="46" width="31" height="29" rx="6"/><rect class="b" x="46" y="46" width="31" height="29" rx="6"/>',
  disks: '<path class="b" d="M12 16v52c0 6 13 11 30 11s30-5 30-11V16"/><ellipse class="b on" cx="42" cy="16" rx="30" ry="10"/><path class="l" d="M12 33c0 6 13 11 30 11s30-5 30-11M12 51c0 6 13 11 30 11s30-5 30-11"/>',
  star: '<path class="b on" d="M42 8l10.500 21.500 23.500 3.400-17 16.600 4 23.500L42 62 21 73l4-23.500L8 32.900l23.500-3.400z"/>',
  check: '<rect class="b" x="10" y="10" width="64" height="64" rx="14"/><path class="h" d="M27 43l11 11 21-24"/>',
  cube: '<path class="b" d="M42 6l32 18v36L42 78 10 60V24z"/><path class="l" d="M10 24l32 18 32-18M42 42v36"/><path class="h" d="M26 15l32 18"/>',
  flame: '<path class="b on" d="M44 6c4 15 24 22 24 44a26 26 0 0 1-52 0c0-13 8-18 11-28 7 4 9 9 9 15 7-8 9-18 8-31z"/><path class="h" d="M42 72c-7 0-11-5-11-11 0-7 7-9 10-17 6 6 12 10 12 17 0 6-4 11-11 11z"/>',
  bars: '<path class="l" d="M8 76h68"/><path class="b" d="M14 76V48h12v28M36 76V30h12v46"/><path class="b on" d="M58 76V12h12v64"/>',
};
const MP_I = { lock: '<rect x="-12" y="-3" width="24" height="18" rx="4"/><path d="M-7-3v-5a7 7 0 0 1 14 0v5"/>', eye: '<path d="M-17 0C-9-12 9-12 17 0 9 12-9 12-17 0z"/><circle r="5"/>' };
const stMap = p => PHONE ? stMapP(p) : stMapW(p);
const stMapW = p => { const m = p.map, [src, ft, fs] = m.from, ar = (p.gallery.find(g => g[0].endsWith(src)) || [])[2] || 1.778, w = ar < 1.5 ? 262 : 300, h = Math.round(w / ar), n = +m.core[0], Y = [68, 226, 384];
  const wire = (d, k) => `<path class="w" d="${d}"/><path class="pw" pathLength="100" style="--n:${k}" d="${d}"/>`, two = (x, y, t, u, a = 'middle') => `<text class="t" x="${x}" y="${y}" text-anchor="${a}">${esc(t)}</text><text class="s" x="${x}" y="${y + 27}" text-anchor="${a}">${esc(u)}</text>`;
  return `<section class="wrap st-map">${bar(m.head)}<svg viewBox="0 0 1200 560" role="img" aria-label="${esc([ft + ': ' + fs, m.gate[1] + ': ' + m.gate[2], m.core.join(' '), ...m.to.map(t => t[1] + ': ' + t[2]), m.ticks ? m.ticks[1] : m.loop].join('. '))}">
    ${wire(`M${w + 2} 226H349`, 0)}${wire('M415 226H452', 1)}${Y.map((y, i) => wire(`M718 226C760 226 750 ${y} 792 ${y}`, 2 + i * .5)).join('')}
    <clipPath id="mpc"><rect y="${226 - h / 2}" width="${w}" height="${h}" rx="14"/></clipPath><image href="${up(src)}" y="${226 - h / 2}" width="${w}" height="${h}" clip-path="url(#mpc)"/><rect class="fr" x=".5" y="${226.5 - h / 2}" width="${w - 1}" height="${h - 1}" rx="14"/>
    ${two(0, 226 + h / 2 + 42, ft, fs, 'start')}
    <g class="gt" transform="translate(382 226)"><circle r="33"/>${MP_I[m.gate[0]]}</g>${two(382, 160 - 27, m.gate[1], m.gate[2])}
    <g class="ring">${Array.from({ length: n }, (_, i) => { const a = (i / n * 360 - 90) * Math.PI / 180, q = r => `${(585 + r * Math.cos(a)).toFixed(1)} ${(226 + r * Math.sin(a)).toFixed(1)}`; return `<path style="--n:${i};--of:${n}" d="M${q(106)}L${q(126)}"/>`; }).join('')}</g>
    <text class="big" x="585" y="246" text-anchor="middle">${m.core[0]}</text><text class="s" x="585" y="280" text-anchor="middle">${esc(m.core[1])}</text>${two(585, 396, m.core[2], m.core[3])}
    ${m.to.map(([g, t, u], i) => `<g class="gl" transform="translate(800 ${Y[i] - 42})">${MP_G[g]}</g>${two(908, Y[i] - 3, t, u, 'start')}`).join('')}
    ${m.ticks ? `<text class="t" x="0" y="530">${esc(m.ticks[1])}</text><g class="tks">${Array.from({ length: m.ticks[0] }, (_, i) => `<g transform="translate(${(310 + (i + .5) * 890 / m.ticks[0]).toFixed(1)} 522)" style="--n:${i}"><circle r="10"/><path d="M-4.500 0l3 3.500 6-7"/></g>`).join('')}</g>`
      : `<path class="lp" d="M842 446v48a24 24 0 0 1-24 24H174a24 24 0 0 1-24-24V${226 + h / 2 + 92}"/><path class="l" d="M142 ${226 + h / 2 + 101}l8-9 8 9"/><rect class="lb" x="188" y="494" width="642" height="48" rx="24"/><text class="t lt" x="509" y="526" text-anchor="middle">${esc(m.loop)}</text>`}
  </svg></section>`; };
const stEnd = p => p.note ? `<section class="wrap st-end"><p class="rise">${esc(p.note)}</p></section>` : '';
const stText = ([t, d]) => `<h3>${esc(t)}</h3><p>${esc(d)}</p>`;
const stHero = p => `<figure class="wide media">${p.film ? (PHONE ? filmP(p) : film(p)) : `<button type="button" class="shotf" data-lb="${p.id}:0" data-cur="Enlarge" aria-label="Enlarge: ${esc(p.gallery[0][1])}">${pic(p, p.gallery[0], '(max-width:1584px) 96vw, 1520px', '')}</button>`}</figure>`;

/* 2 DevFolio: résumé, editor, site, then one résumé worn by four templates */
const dfSheet = `<svg viewBox="0 0 270 360" role="img" aria-label="A résumé with its skills, education and projects picked out"><rect width="270" height="360" rx="10" fill="#f3efe6"/><rect x="26" y="28" width="118" height="15" rx="3" fill="#1c1a19"/><rect x="26" y="51" width="172" height="6" rx="3" fill="#b9b2a5"/>
  ${[['Skills', 78, 2], ['Education', 160, 2], ['Projects', 242, 4]].map(([t, y, n], i) => `<g class="df-pk" style="--n:${i}"><rect class="hl" x="14" y="${y}" width="242" height="${n * 13 + 44}" rx="8"/><text x="26" y="${y + 23}">${t}</text>${Array.from({ length: n }, (_, k) => `<rect x="26" y="${y + 34 + k * 13}" width="${[206, 158, 190, 120][k]}" height="6" rx="3" fill="#a49d90"/>`).join('')}</g>`).join('')}</svg>`;
const DF_T = [5, 2, 3, 4];   // the four templates, by place in the gallery
const dfPick = p => `<section class="wide df-tpl"><div class="df-side"><h2>One résumé, four sites</h2>
      <div class="df-names" role="group" aria-label="Template">${DF_T.map((g, i) => `<button type="button" data-df="${i}" aria-pressed="${!i}">${esc(p.gallery[g][1].replace(' template', ''))}</button>`).join('')}</div></div>
    <button type="button" class="df-stage" data-lb="${p.id}:${DF_T[0]}" data-cur="Enlarge" aria-label="Enlarge the template">${DF_T.map((g, i) => pic(p, p.gallery[g], '(max-width:1000px) 94vw, 64vw', '').replace('<img', `<img${i ? '' : ' class="on"'}`)).join('')}</button></section>`;       // phones: names, and one picture at a time
// PC: one page cut into four, each slice in another design. Closed slices show what each design is known for; [place in the gallery, where that part starts]
const DZ = [[5, .040], [2, .592], [3, .588], [4, .040]];
const dfCut = p => `<section class="wide dz"><div class="dz-h rise"><h2>One résumé, four sites</h2><p>The same details, in four designs. Pick one to see it up close.</p></div>
    <div class="dz-s">${DZ.map(([g], i) => { const n = p.gallery[g][1].replace(' template', ''); return `<button type="button" class="dz-c" data-dz="${i}" data-lb="${p.id}:${g}" data-cur="Enlarge" aria-label="${esc(n)} design. Enlarge">${pic(p, p.gallery[g], '(max-width:1000px) 47vw, 66vw', '')}<span class="dz-n">${esc(n)}</span><span class="dz-v" aria-hidden="true">${esc(n)}</span></button>`; }).join('')}</div></section>`;
const dfMid = p => `
  ${stSum(p)}
  <section class="wide df-flow"><ol>${[dfSheet, stPic(p, 1, '44vw'), stPic(p, 3, '36vw')].map((x, i) => `<li class="rise" style="--a:${[.75, 1.778, 1.469][i]};--i:${i}">${x}<h3>${esc(p.flow[i][0])}</h3><p>${esc(p.flow[i][1])}</p></li>`).join('')}</ol></section>
  ${PHONE ? dfPick(p) : dfCut(p)}
  ${stMap(p)}`;

/* 3 EcoBit: its own learning path, walked through screen by screen. A stop turns green as you reach it */
const EC_S = [[1, [2]], [2, [1, 4]], [3, [3]], [4, [5]], [0, [6]]];   // feature, screens
const ecMid = p => `
  ${stSum(p)}
  <section class="wide ec-path" aria-label="Inside EcoBit"><svg class="ec-line" aria-hidden="true"><path/><path class="go" pathLength="1"/></svg>
    ${EC_S.map(([f, g], i) => `<div class="ec-stop${i % 2 ? ' ec-r' : ''}"><div class="ec-pics">${g.map((x, k) => stPic(p, x, '56vw', k)).join('')}</div>
      <div class="ec-txt"><span class="ec-n" aria-hidden="true"><b>${i + 1}</b>${icon('check')}</span><div class="rise">${stText(p.features[f])}</div></div></div>`).join('')}
  </section>
  ${stMap(p)}`;

// phone: the same drawing, top to bottom
const stMapP = p => { const m = p.map, [src, ft, fs] = m.from, ar = (p.gallery.find(g => g[0].endsWith(src)) || [])[2] || 1.778, w = ar < 1.5 ? 250 : 312, h = Math.round(w / ar), n = +m.core[0], g0 = h + 130, r0 = g0 + 170, a = r0 + 182, row = i => a + 78 + i * 104, end = row(2) + 74;
  const wire = (d, k) => `<path class="w" d="${d}"/><path class="pw" pathLength="100" style="--n:${k}" d="${d}"/>`, two = (x, y, t, u, k = 'middle') => `<text class="t" x="${x}" y="${y}" text-anchor="${k}">${esc(t)}</text><text class="s" x="${x}" y="${y + 24}" text-anchor="${k}">${esc(u)}</text>`;
  const per = 13, rows = m.ticks ? Math.ceil(m.ticks[0] / per) : 0, H = m.ticks ? end + 42 + rows * 27 : end + 74, [l1, l2] = m.loop ? m.loop.split(/ (?=until)/) : [];
  return `<section class="wrap st-map st-mp">${bar(m.head)}<svg viewBox="0 0 360 ${H}" role="img" aria-label="${esc([ft + ': ' + fs, m.gate[1] + ': ' + m.gate[2], m.core.join(' '), ...m.to.map(t => t[1] + ': ' + t[2]), m.ticks ? m.ticks[1] : m.loop].join('. '))}">
    <clipPath id="mpc"><rect x="${180 - w / 2}" width="${w}" height="${h}" rx="12"/></clipPath><image href="${up(small(src))}" x="${180 - w / 2}" width="${w}" height="${h}" clip-path="url(#mpc)"/><rect class="fr" x="${180.5 - w / 2}" y=".5" width="${w - 1}" height="${h - 1}" rx="12"/>
    ${two(180, h + 34, ft, fs)}${wire(`M180 ${h + 72}V${g0 - 30}`, 0)}<g class="gt" transform="translate(180 ${g0})"><circle r="28"/>${MP_I[m.gate[0]]}</g>${two(220, g0 - 4, m.gate[1], m.gate[2], 'start')}${wire(`M180 ${g0 + 28}V${r0 - 106}`, 1)}
    <g class="ring">${Array.from({ length: n }, (_, i) => { const q = (i / n * 360 - 90) * Math.PI / 180, k = r => `${(180 + r * Math.cos(q)).toFixed(1)} ${(r0 + r * Math.sin(q)).toFixed(1)}`; return `<path style="--n:${i};--of:${n}" d="M${k(82)}L${k(100)}"/>`; }).join('')}</g>
    <text class="big" x="180" y="${r0 + 14}" text-anchor="middle">${m.core[0]}</text><text class="s" x="180" y="${r0 + 42}" text-anchor="middle">${esc(m.core[1])}</text>${two(180, r0 + 134, m.core[2], m.core[3])}
    ${wire(`M180 ${a - 8}V${a + 4}Q180 ${a + 16} 168 ${a + 16}H52Q40 ${a + 16} 40 ${a + 28}V${row(0) - 38}`, 2)}${[0, 1].map(i => wire(`M40 ${row(i) + 38}V${row(i + 1) - 38}`, 2.6 + i * .5)).join('')}
    ${m.to.map(([g, t, u], i) => `<g class="gl" transform="translate(8 ${row(i) - 32}) scale(.76)">${MP_G[g]}</g>${two(92, row(i) - 3, t, u, 'start')}`).join('')}
    ${m.ticks ? `<text class="t" x="0" y="${end + 8}">${esc(m.ticks[1])}</text><g class="tks">${Array.from({ length: m.ticks[0] }, (_, i) => `<g transform="translate(${(12 + (i % per) * 27.5).toFixed(1)} ${end + 40 + Math.floor(i / per) * 27})" style="--n:${i}"><circle r="10"/><path d="M-4.500 0l3 3.500 6-7"/></g>`).join('')}</g>`
      : `<rect class="lb" x="1" y="${end - 14}" width="358" height="74" rx="20"/><text class="t lt" x="180" y="${end + 17}" text-anchor="middle">${esc(l1)}</text><text class="t lt" x="180" y="${end + 42}" text-anchor="middle">${esc(l2)}</text>`}
  </svg></section>`; };

/* 4 Emberhold: the quick read, the cold, then the pictures */
// phone: concept and game share one frame, and the other pictures swipe
const emFlip = p => `<section class="wrap pgsec">${bar('Concept to game')}${p.story.map(([t, d, a, b]) => `<div class="flip" data-on="0"><h3>${esc(t)}</h3><p>${esc(d)}</p>
    <div class="fr2" style="--a:${Math.min(...[a, b].map(i => p.gallery[i][2] || 1.778))}">${[a, b].map(i => `<button type="button" data-lb="${p.id}:${i}" aria-label="Enlarge: ${esc(p.gallery[i][1])}">${pic(p, p.gallery[i], '100vw')}</button>`).join('')}</div>
    <div class="seg" role="group" aria-label="${esc(t)}: which picture"><button type="button" data-sw="0" aria-pressed="true">${p.gallery[a][1].startsWith('My') ? 'My concept' : 'First version'}</button><button type="button" data-sw="1" aria-pressed="false">In the game</button></div></div>`).join('')}</section>
  <section class="pgsec"><div class="wrap">${bar('More screens')}</div>${swipe(p, p.rest)}</section>`;
const emMid = p => { const day = d => `--d:${d}`; return `
  ${stSum(p)}
  <section class="wrap em-temp rise"><h2 class="h2">Survive twenty days of falling cold</h2><div class="em-deg"><b>−20°</b><b>−110°</b></div>
    <div class="em-days" aria-hidden="true">${upto(21).map(d => `<i style="${day(d)}"></i>`).join('')}</div>
    <div class="em-mark"><span style="${day(0)}">Day 1</span><span style="${day(17)}">Day 18, the storm</span><span style="${day(20)}">Day 21, dawn</span></div>
    <ul class="em-play">${p.play.map(([n, t, d]) => `<li><h3><b>${n}</b> ${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul></section>
  ${PHONE ? emFlip(p) : `<section class="wide pgsec">${bar('Concept to game')}<div class="story">${p.story.map(([t, d, a, b]) => `<div><div class="pgsh rise"><h3>${esc(t)}</h3><p>${esc(d)}</p></div><div class="srow">${shot(p, a, 2)}${shot(p, b, 2, 1)}</div></div>`).join('')}</div></section>
  <section class="wide pgsec">${bar('More screens')}${shots(p, p.rest, 3)}</section>`}
  ${stMap(p)}`; };

/* 5 Titanic: the data itself, one dot per passenger, then the rule against the model, then the notebook */
const TI_G = [['Women', 1, 94, 91], ['Women', 2, 76, 70], ['Women', 3, 144, 72], ['Men', 1, 122, 45], ['Men', 2, 108, 17], ['Men', 3, 347, 47]];   // sex, class, passengers, survivors: Kaggle's training set
const TI_C = ['', '1st class', '2nd class', '3rd class'];
const TI_V = [['Everyone', () => 'Everyone'], ['By sex', g => g[0]], ['By class', g => TI_C[g[1]]], ['By both', g => `${g[0]}, ${TI_C[g[1]].slice(0, 3)}`]];
const TI_N = [[0, 1], [1, 5], [3, 2], [4, 3], [5, 4]];   // feature, screen
const tiDots = () => `<section class="wrap ti-dots"><div class="ti-top"><div class="seg" role="group" aria-label="Group the passengers">${TI_V.map(([t], i) => `<button type="button" data-ti="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    <p class="ti-key cap"><span><i class="y"></i>Survived</span><span><i></i>Died</span></p></div>
  <div class="ti-field"><canvas role="img" aria-label="891 dots, one for each passenger, coloured by who survived"></canvas><div class="ti-labels"></div></div></section>`;
const tiMid = p => `
  <section class="wrap ti-ask"><p class="st-why rise">${md(p.problem)}</p>
    <div class="ti-duel"><div class="rise"><b class="st-big">78.7%</b><h3>${esc(p.features[2][0])}</h3><p>${esc(p.features[2][1])}</p></div><div class="rise" style="--i:1"><b class="st-big">${p.numbers[1][0]}</b><h3>${esc(p.meta[2][1])}</h3><p>${esc(p.numbers[1][1].replace(/^./, c => c.toUpperCase()))}, over ${p.numbers[3][0]} ${esc(p.numbers[3][1])}. ROC AUC ${p.numbers[2][0]}.</p></div></div></section>
  <section class="wide ti-nb"><div class="ti-steps">${TI_N.map(([f], i) => `<div class="ti-step${i ? '' : ' on'}" data-step-i="${i}">${stText(p.features[f])}</div>`).join('')}</div>
    <div class="ti-see"><button type="button" class="ti-stage" data-lb="${p.id}:${TI_N[0][1]}" data-cur="Enlarge" aria-label="Enlarge the chart">${TI_N.map(([, g], i) => pic(p, p.gallery[g], '(max-width:1000px) 94vw, 62vw', '').replace('<img', `<img${i ? '' : ' class="on"'}`)).join('')}</button></div></section>`;

const ST = { devfolio: dfMid, ecobit: ecMid, emberhold: emMid, titanic: tiMid };
const study = p => `
<article class="pg st st-${p.id}" style="--accent:${hueOf(p)}">
  ${pgTop(p.scene, p.name, md(p.lead), pgOver(p))}
  <div data-sky="dark">${p.id === 'titanic' ? tiDots() : stHero(p)}
    ${ST[p.id](p)}
    ${stEnd(p)}
    <div class="wide st-next">${pgNext(p)}</div></div>
</article>`;

/* 6 behaviour */
let dz = null, ec = null, ti = null, dfOn = 0, dfT = 0, dfSeen = false, dfMine = false;
const stOne = (set, i, key) => set.forEach((e, j) => e.setAttribute(key, j === i));
// the slices: widths and pictures ease together every frame. Closed: four equal parts. One open: it shows the whole site, the rest become narrow strips
function dzLay() {
  const el = $('.dz-s'); if (!el || PHONE || innerWidth <= 1000) { if (dz) dz.c.forEach(c => { c.style.cssText = ''; $('img', c).style.cssText = ''; }); if (el) el.style.cssText = $('.dz-h').style.cssText = ''; dz = null; return; }
  const g = 10, s = 78, full = el.parentElement.clientWidth, H0 = clamp(innerHeight - 262, 420, 720); let w = H0 * 1.469; w = Math.min(w, full - 3 * (s + g)); const H = w / 1.469, W = w + 3 * (s + g), was = dz?.el === el ? dz : null;
  dz = { el, c: $$('.dz-c', el), on: was ? was.on : -1, g, s, w, W, H, now: null, still: false }; el.style.width = $('.dz-h').style.width = W + 'px'; el.style.height = H + 'px'; dz.c.forEach(c => { const m = $('img', c); m.style.width = w + 'px'; m.style.height = H + 'px'; }); dz.now = dzAim(); dzPut();
}
const dzAim = () => dz.c.map((_, i) => { const f = DZ[i][1] * dz.w, q = (dz.W - 3 * dz.g) / 4; return dz.on < 0 ? [q, f, 0] : i === dz.on ? [dz.w, 0, 0] : [dz.s, f + q / 2 - dz.s / 2, 1]; });      // width, how far the picture is pushed left, how narrow
function dzPut() { let x = 0; dz.now.forEach(([w, f, n], i) => { const c = dz.c[i]; c.style.width = w.toFixed(2) + 'px'; c.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; c.style.setProperty('--n', n.toFixed(3)); c.firstElementChild.style.transform = `translate3d(${(-f).toFixed(2)}px,0,0)`; x += w + dz.g; }); }
function dzTick(dt) { if (!dz || dz.still) return; const to = dzAim(); let left = 0; dz.now = dz.now.map((v, i) => v.map((q, k) => { const r = RM ? to[i][k] : damp(q, to[i][k], 8.5, dt); left = Math.max(left, Math.abs(r - to[i][k])); return r; })); if (left < .05) { dz.now = to; dz.still = true; } dzPut(); }
function dzTo(i) { if (!dz || i === dz.on) return; dz.on = i; dz.still = false; dz.c.forEach((c, j) => c.classList.toggle('on', j === i)); if (RM) dzTick(1); }
document.addEventListener('pointerover', e => { if (dz && e.pointerType === 'mouse') { const c = e.target.closest?.('[data-dz]'); clearTimeout(dz.wait); const go = c ? +c.dataset.dz : e.target.closest?.('.dz-s') ? dz.on : -1; if (go !== dz.on) dz.wait = setTimeout(() => dzTo(go), go < 0 ? 200 : 140); } });
document.addEventListener('focusin', e => { if (dz) { const c = e.target.closest?.('[data-dz]'); if (c && c.matches(':focus-visible')) dzTo(+c.dataset.dz); } });
document.addEventListener('focusout', e => { if (dz && e.target.closest?.('[data-dz]') && !e.relatedTarget?.closest?.('[data-dz]') && !modal()) dzTo(-1); });
document.addEventListener('click', e => { const c = e.target.closest?.('[data-dz]'); if (c && dz && +c.dataset.dz !== dz.on) { e.preventDefault(); e.stopPropagation(); dzTo(+c.dataset.dz); } }, true);      // touch: the first tap opens, the second enlarges
function dfTo(i, mine) {
  const st = $('.df-stage'); if (!st || i === dfOn) { if (mine) dfMine = true; return; }
  const im = $$('img', st), was = dfOn; dfOn = i; dfT = 0; dfMine = dfMine || !!mine;
  slidePic(im, i, was); stOne($$('[data-df]'), i, 'aria-pressed'); st.dataset.lb = `devfolio:${DF_T[i]}`;
}
document.addEventListener('click', e => {
  const t = e.target, d = t.closest?.('[data-df]'), q = t.closest?.('[data-ti]');
  if (d) dfTo(+d.dataset.df, true);
  if (q && ti) { ti.mine = true; tiTo(+q.dataset.ti); }
});

// the dots: columns filled from the bottom, survivors first in every group
function tiPlan(v) {
  const key = TI_V[v][1], names = [...new Set(TI_G.map(key))], W = ti.w, gap = names.length > 1 ? Math.min(56, W / names.length * .24) : 0;
  const size = names.map(n => TI_G.filter(g => key(g) === n).reduce((a, g) => [a[0] + g[2], a[1] + g[3]], [0, 0]));
  let R = 15, s = 0; for (; R < 40; R++) { s = Math.min(19, (W - gap * (names.length - 1)) / size.reduce((a, [n]) => a + Math.ceil(n / R), 0)); if (s * R > ti.h - 8 || s >= 18) break; }
  s = Math.min(s, (ti.h - 4) / R); const cols = size.map(([n]) => Math.ceil(n / R)), full = cols.reduce((a, c) => a + c * s, 0) + gap * (names.length - 1); let x = (W - full) / 2;
  const at = names.map((n, i) => { const o = { n, x, w: cols[i] * s, all: size[i][0], y: size[i][1] }; x += o.w + gap; return o; });
  const next = Object.fromEntries(at.map(o => [o.n, [0, o.y]])), pos = ti.dots.map(d => { const o = at.find(a => a.n === key(d.g)), k = next[o.n][d.y ? 0 : 1]++; return [o.x + (Math.floor(k / R) + .5) * s, ti.h - (k % R + .5) * s]; });
  return { at, pos, r: s * .36 };
}
function tiDraw(now) {
  const { cx: c, w, h } = ti, k = ti.t0 ? now - ti.t0 : 1e9; let busyDots = false;
  c.clearRect(0, 0, w, h);
  for (const live of [0, 1]) {
    c.fillStyle = live ? '#5cc8e8' : '#52647a'; c.beginPath();
    ti.dots.forEach((d, i) => { if (d.y !== !!live) return; const u = clamp((k - d.wait) / 750), e = 1 - (1 - u) ** 4; if (u < 1) busyDots = true; d.x = d.fx + (ti.plan.pos[i][0] - d.fx) * e; d.py = d.fy + (ti.plan.pos[i][1] - d.fy) * e; const r = ti.r0 + (ti.plan.r - ti.r0) * e; c.moveTo(d.x + r, d.py); c.arc(d.x, d.py, r, 0, 6.283); });
    c.fill();
  }
  ti.raf = busyDots ? requestAnimationFrame(tiDraw) : 0;
}
function tiTo(v, snap) {
  ti.v = v; ti.r0 = ti.plan?.r || 2; const from = ti.plan; ti.plan = tiPlan(v); stOne($$('[data-ti]'), v, 'aria-pressed');
  ti.dots.forEach((d, i) => { d.fx = from && d.x != null ? d.x : ti.plan.pos[i][0] + (Math.random() - .5) * 260; d.fy = from && d.py != null ? d.py : -20 - Math.random() * 200; d.wait = RM || snap ? -1e4 : d.z * 380; });
  $('.ti-labels').innerHTML = ti.plan.at.map(o => `<p style="left:${(o.x + o.w / 2).toFixed(1)}px"><b>${Math.round(o.y / o.all * 100)}%</b>${esc(o.n)}<span>${o.y} of ${o.all}</span></p>`).join('');
  ti.t0 = performance.now(); cancelAnimationFrame(ti.raf); tiDraw(ti.t0);
}
function tiSize() {
  const cv = $('.ti-field canvas'); if (!cv) return; const b = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (ti.w === b.width) return;
  ti.w = b.width; ti.h = b.height; cv.width = Math.round(b.width * q); cv.height = Math.round(b.height * q); ti.cx = cv.getContext('2d'); ti.cx.setTransform(q, 0, 0, q, 0, 0); if (ti.plan) tiTo(ti.v, true);
}

const stWatch = new IntersectionObserver(a => a.forEach(e => {
  const t = e.target;
  if (t.matches('.df-stage')) dfSeen = e.isIntersecting;
  if (t.matches('.ti-field') && e.isIntersecting && ti && !ti.plan) { tiTo(0); if (!RM) setTimeout(() => { if (ti && !ti.mine && ti.plan && t.isConnected) tiTo(1); }, 2200); }
}), { threshold: .3 });
const stSteps = new IntersectionObserver(a => a.forEach(e => { if (!e.isIntersecting) return; const i = +e.target.dataset.stepI; $$('.ti-step').forEach((s, j) => s.classList.toggle('on', j === i)); { const im = $$('.ti-stage img'); slidePic(im, i, im.findIndex(s => s.classList.contains('on'))); } $('.ti-stage').dataset.lb = `titanic:${TI_N[i][1]}`; }), { rootMargin: '-46% 0px -46% 0px' });
function studyMounted() {
  if (ti) cancelAnimationFrame(ti.raf); ec = ti = null; dfOn = 0; dfT = 0; dfSeen = dfMine = false; stWatch.disconnect(); stSteps.disconnect(); if (!$('.st')) return;
  $$('.df-stage,.ti-field').forEach(e => stWatch.observe(e)); $$('.st-map svg').forEach(e => hmLive.observe(e)); $$('.ti-step').forEach(e => stSteps.observe(e));
  if ($('.ti-field')) { ti = { v: 0, dots: TI_G.flatMap(g => Array.from({ length: g[2] }, (_, i) => ({ g, y: i < g[3], z: Math.random() }))) }; tiSize(); }
  studyMeasure();
}
// EcoBit: the path runs down beside each stop and swings across between them
function studyMeasure() {
  dzLay();
  if (ti) tiSize();
  const el = $('.ec-path'); if (!el) { ec = null; return; }
  const b = el.getBoundingClientRect(), S = $$('.ec-stop', el).map(s => { const r = s.getBoundingClientRect(), n = $('.ec-n', s).getBoundingClientRect(); return { a: r.top - b.top, z: r.bottom - b.top, x: n.left - b.left + n.width / 2, y: n.top - b.top + n.height / 2 }; });
  let d = `M${S[0].x} ${S[0].y}`; S.forEach((s, i) => { const n = S[i + 1]; if (!n) return; const g = n.a - s.z; d += `V${s.z}C${s.x} ${s.z + g} ${n.x} ${n.a - g} ${n.x} ${n.a}V${n.y}`; });
  $$('.ec-line path', el).forEach(p => p.setAttribute('d', d)); $('.ec-line', el).setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
  const go = $('.go', el), L = go.getTotalLength(), pts = Array.from({ length: 121 }, (_, i) => go.getPointAtLength(L * i / 120).y);
  ec = { top: b.top + scrollY, S, go, pts, n: $$('.ec-n', el), last: -1, f: 0 };
}
function studyTick(y, dt) {
  dzTick(dt);
  if (dfSeen && !dfMine && !RM && !modal()) { dfT += dt; if (dfT > 3.6) dfTo((dfOn + 1) % DF_T.length); }
  if (!ec) return;
  const at = y + innerHeight * .62 - ec.top; let k = 0; while (k < 120 && ec.pts[k] < at) k++;
  ec.f = RM ? 1 : damp(ec.f, k / 120, 7, dt); if (Math.abs(ec.f - ec.last) < .0005) return; ec.last = ec.f; ec.go.style.strokeDashoffset = 1 - ec.f;
  const reach = ec.pts[Math.round(ec.f * 120)]; ec.S.forEach((s, i) => ec.n[i].classList.toggle('on', s.y <= Math.min(reach, RM ? 1e9 : at) + 3));
}
