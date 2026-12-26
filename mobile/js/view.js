/* view.js: the picture viewer. Viewer.open('devfolio', 1) shows that project's gallery from picture 1.
   Sideways swipes are the browser's own scrolling; everything else on a picture (zoom, pan, pull down) is a transform on .vw-p */
'use strict';
const Viewer = (() => {
  const el = $('#viewer'), GAP = 16, ZOOM = 2.4, MAX = 4;
  let p, G, track, slides, cap, W = 0, H = 0, cur = 0, goal = -1, timer = 0, turned = false, closing = false;
  let z = 1, x = 0, y = 0;                                    // zoom and shift of the picture on show
  const step = () => W + GAP, upright = () => H > W, near = () => clamp(Math.round(track.scrollLeft / step()), 0, G.length - 1);

  /* sizes, worked out again when the phone is turned (before any scroll is read, or the picture would change). .vw-p always has the upright size; turning it is only a transform, so it can be animated */
  function fit(i) {
    const a = G[i][2] || 16 / 9, w = Math.min(W, H * a), h = w / a, t = turned && upright(), k = t ? Math.min(H / w, W / h) : 1;
    return { w, h, k, t, sw: (t ? h : w) * k, sh: (t ? w : h) * k };          // sw, sh = size on the screen before zoom
  }
  function place(i, ease = false) {
    const f = fit(i), on = i === cur, b = slides[i].firstElementChild;
    b.style.transition = ease ? '' : 'none';
    b.style.width = f.w + 'px'; b.style.height = f.h + 'px';
    b.style.transform = `translate(${on ? x : 0}px,${on ? y : 0}px) scale(${f.k * (on ? z : 1)}) rotate(${f.t ? 90 : 0}deg)`;
  }
  function hold() { const f = fit(cur), mx = Math.max(0, (f.sw * z - W) / 2), my = Math.max(0, (f.sh * z - H) / 2); x = clamp(x, -mx, mx); y = clamp(y, -my, my); }   // no panning past the edge
  function layout() {
    if (!track) return; const f = $('.vw-foot', el).offsetHeight, h = el.clientHeight - f; if (track.clientWidth === W && h === H) return;
    el.style.setProperty('--vw-f', f + 'px'); W = track.clientWidth; H = h; goal = -1; el.classList.toggle('vw-wide', !upright()); zoom(1); slides.forEach((s, i) => place(i)); track.scrollLeft = cur * step();
  }

  /* pictures: small file first, the 1600px one fades in over it, the 2400px one only once zoomed */
  function add(i, end) {
    const b = slides[i].firstElementChild; if ($(`[data-f="${end}"]`, b)) return;
    const m = new Image(); m.dataset.f = end; m.alt = end ? '' : G[i][1]; m.decoding = 'async'; m.draggable = false; if (end) m.setAttribute('aria-hidden', 'true');
    m.onload = () => m.classList.add('ok'); m.src = up(G[i][0].replace('.webp', end + '.webp')); b.append(m);
  }
  const load = i => { if (G[i]) { add(i, '-s'); add(i, ''); } };
  const drop = s => $$('img', s).forEach(m => { m.onload = null; m.removeAttribute('src'); m.remove(); });    // no src = the download stops
  function zoom(to, px = 0, py = 0, ease = false) {                         // px, py = the point to zoom around, from the middle of the screen
    x = px - (px - x) * to / z; y = py - (py - y) * to / z; z = to; if (z === 1) x = y = 0; hold(); place(cur, ease);
    track.classList.toggle('vw-z', z > 1); if (z > 1 && p.hi) add(cur, '-l');
  }

  /* which picture */
  function pick(i) {
    if (i !== cur) { if (z > 1) zoom(1, 0, 0, true); cur = i; label(); }
    [i, i + 1, i - 1].forEach(load);
  }
  function label() {
    cap.innerHTML = `<b>${esc(G[cur][1])}</b> <span>${cur + 1} of ${G.length}</span>`;
    $('.vw-prev', el).setAttribute('aria-disabled', cur === 0); $('.vw-next', el).setAttribute('aria-disabled', cur === G.length - 1);
    slides.forEach((s, i) => s.setAttribute('aria-hidden', i !== cur));
  }
  function settle() { if (!track) return; layout(); goal = -1; pick(near()); slides.forEach((s, i) => { if (Math.abs(i - cur) > 1) drop(s); }); }
  function move(d) { const i = clamp(cur + d, 0, G.length - 1); if (i === cur) return; pick(i); goal = i; track.scrollTo({ left: i * step(), behavior: RM ? 'auto' : 'smooth' }); }
  function scrolled() { layout(); clearTimeout(timer); timer = setTimeout(settle, 140); if (goal < 0) pick(near()); }   // goal = Next was tapped: do not count the pictures passed on the way
  function turn() { turned = !turned; $('.vw-turn', el).setAttribute('aria-pressed', turned); zoom(1, 0, 0, true); slides.forEach((s, i) => { if (i !== cur) place(i); }); }
  function close() { if (closing) return; closing = true; closeLayer(); }    // once only: a second history.back() would leave the page

  /* fingers. mode: '' undecided, 'side' the browser scrolls, 'pull' down to close, 'pan', 'pinch' */
  let mode = '', x0, y0, t0, bx, by, z0, d0, tap = null, vx = 0, vy = 0, lx, ly, lt;
  const mid = t => ({ x: (t[0].clientX + t[1].clientX) / 2 - W / 2, y: (t[0].clientY + t[1].clientY) / 2 - H / 2, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1 });
  const from = t => { x0 = lx = t.clientX; y0 = ly = t.clientY; lt = performance.now(); bx = x; by = y; vx = vy = 0; };
  const pull = d => el.style.setProperty('--vw-p', d);                      // 0 = still, 1 = pulled far enough to be gone
  function down(e) {
    const t = e.touches; if (t.length === 1) { goal = -1; t0 = performance.now(); from(t[0]); mode = z > 1 ? 'pan' : Math.abs(track.scrollLeft - near() * step()) > 4 ? 'side' : ''; }
    else if (t.length === 2 && mode !== 'side') { if (mode === 'pull') { pull(0); x = y = 0; } const m = mid(t); mode = 'pinch'; x0 = m.x; y0 = m.y; d0 = m.d; z0 = z; bx = x; by = y; tap = null; }
  }
  function drag(e) {
    const t = e.touches;
    if (mode === 'pinch') { e.preventDefault(); if (t.length < 2) return; const m = mid(t); z = clamp(z0 * m.d / d0, 1, MAX); x = m.x - (x0 - bx) * z / z0; y = m.y - (y0 - by) * z / z0; hold(); return place(cur); }
    const dx = t[0].clientX - x0, dy = t[0].clientY - y0, n = performance.now();
    if (!mode && Math.hypot(dx, dy) > 7) mode = Math.abs(dy) > Math.abs(dx) ? 'pull' : 'side';
    if (mode !== 'pull' && mode !== 'pan') return;
    if (e.cancelable) e.preventDefault();
    if (n > lt) { const k = 1 / (n - lt); vx = lerp(vx, (t[0].clientX - lx) * k, .6); vy = lerp(vy, (t[0].clientY - ly) * k, .6); } lx = t[0].clientX; ly = t[0].clientY; lt = n;
    if (mode === 'pan') { x = bx + dx; y = by + dy; hold(); }
    else { x = dx; y = dy > 0 ? dy : dy * .2; pull(clamp(y / (H * .7))); }
    place(cur);
  }
  function lift(e) {
    if (e.touches.length) { if (mode === 'pinch') { t0 = 0; if (z < 1.1) { mode = 'side'; zoom(1, 0, 0, true); } else { mode = 'pan'; zoom(z); from(e.touches[0]); } } return; }
    const m = mode, n = performance.now(), quick = n - lt < 90; mode = '';
    if (m === 'pinch' || (m === 'pan' && Math.hypot(lx - x0, ly - y0) > 7)) { if (z < 1.1) return zoom(1, 0, 0, true); if (quick) { x += vx * 130; y += vy * 130; } return zoom(z, 0, 0, true); }   // a short glide after letting go
    if (m === 'pull') { if (e.type === 'touchend' && (y > 110 || (y > 24 && quick && vy > .5))) { y += H * .35; place(cur, true); return close(); } x = y = 0; pull(0); el.classList.add('vw-ease'); setTimeout(() => el.classList.remove('vw-ease'), 340); return place(cur, true); }
    if (m === 'side' || e.type !== 'touchend' || n - t0 > 260) { tap = null; return; }
    if (tap && n - tap.n < 340 && Math.hypot(tap.x - x0, tap.y - y0) < 44) { e.preventDefault(); tap = null; twice(x0, y0); } else tap = { n, x: x0, y: y0 };
  }
  const twice = (cx, cy) => zoom(z > 1 ? 1 : ZOOM, cx - W / 2, cy - H / 2, true);
  // the same with a mouse: double-click, then drag
  function mouse(e) { if (e.pointerType !== 'mouse' || z === 1) return; e.preventDefault(); from(e); const mv = ev => { x = bx + ev.clientX - x0; y = by + ev.clientY - y0; hold(); place(cur); }; addEventListener('pointermove', mv); addEventListener('pointerup', () => removeEventListener('pointermove', mv), { once: true }); }

  addEventListener('keydown', e => {
    if (layer?.el !== el) return; const k = e.key;
    if (k === 'Escape') { e.stopImmediatePropagation(); close(); } else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); move(k === 'ArrowRight' ? 1 : -1); }
    else if (k === 'Tab') { const b = $$('button', el).filter(v => v.offsetWidth), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
  }, true);
  const size = new ResizeObserver(layout);

  function clear() { clearTimeout(timer); size.disconnect(); if (slides) slides.forEach(drop); el.innerHTML = ''; track = slides = null; W = H = 0; }
  function open(id, i = 0) {
    if (layer) return; clear(); p = proj(id); G = p?.gallery; if (!G?.length) return;
    cur = clamp(Math.round(+i) || 0, 0, G.length - 1); goal = -1; z = 1; x = y = 0; turned = closing = false; mode = ''; tap = null; pull(0); el.classList.remove('vw-ease');
    const b = (c, t, ic, a = '') => `<button type="button" class="vw-b vw-${c}" ${a}>${icon(ic)}<span>${t}</span></button>`;
    el.setAttribute('aria-label', p.name + ' pictures');
    el.innerHTML = `<div class="vw-bg"></div><div class="vw-track" tabindex="-1">${G.map(() => '<div class="vw-s"><div class="vw-p"></div></div>').join('')}</div>
      <div class="vw-foot"><p class="vw-cap" aria-live="polite" aria-atomic="true"></p><div class="vw-bs">${b('prev', 'Previous', 'back')}${b('next', 'Next', 'arrow')}${b('turn', 'Turn', 'turn', 'aria-pressed="false" aria-label="Turn picture sideways"')}${b('close', 'Close', 'x')}</div></div>`;
    track = $('.vw-track', el); slides = $$('.vw-s', el); cap = $('.vw-cap', el);
    openLayer(el, $('.vw-close', el));
    // keep room for the longest caption, so the picture never jumps between two of them
    const at = cur; let most = 0; G.forEach((g, n) => { cur = n; label(); most = Math.max(most, cap.offsetHeight); }); cur = at; cap.style.minHeight = most + 'px'; label();
    layout(); pick(cur); size.observe(track); size.observe($('.vw-foot', el));
    track.addEventListener('scroll', scrolled, { passive: true }); track.addEventListener('touchstart', down, { passive: true }); track.addEventListener('touchmove', drag, { passive: false }); track.addEventListener('touchend', lift); track.addEventListener('touchcancel', lift);
    track.addEventListener('dblclick', e => twice(e.clientX, e.clientY)); track.addEventListener('pointerdown', mouse);
    $('.vw-prev', el).onclick = () => move(-1); $('.vw-next', el).onclick = () => move(1); $('.vw-turn', el).onclick = turn; $('.vw-close', el).onclick = close;
  }
  el._closed = clear;
  return { open };
})();
