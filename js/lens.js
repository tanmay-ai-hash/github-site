/* lens.js: liquid glass for the controls. A per-control displacement map bends what is behind the control's edge.
   Chromium only (url() in backdrop-filter); everything else keeps the frosted look. Styles: css/glass.css */
(() => {
  const brands = navigator.userAgentData?.brands;
  const chromium = brands ? brands.some(b => b.brand === 'Chromium') : /Chrome\/\d/.test(navigator.userAgent);
  const solid = matchMedia('(prefers-reduced-transparency: reduce)'), phone = matchMedia('screen and (max-width:760px)');
  if (!chromium || !window.ResizeObserver) return;

  const TARGETS = '.shbar,.hbtn .btn,.contact .btn-f,.ftc .btn,.pgact .btn,.seg,#mailer .box,.rv1 .card,.end';
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
  svg.style.cssText = 'position:absolute;left:0;top:0;overflow:hidden;pointer-events:none';
  document.body.appendChild(svg);
  const live = new Map();   // control -> {id, w, h, f}
  let n = 0;
  const on = () => !solid.matches && !phone.matches;

  // red and green hold the push towards the inside: neutral grey in the middle, steep at the rim
  function map(w, h, radius, thick) {      // thick: a bevel of that many px, for large sheets
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    const r = Math.min(h / 2, w / 2, radius), bevel = thick || Math.min(h * .28, 18), hx = w / 2 - r, hy = h / 2 - r;
    for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
      const px = k + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - hx, qy = Math.abs(py) - hy;
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      let nx = 0, ny = 0;
      if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); }
      else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const s = Math.min(1, Math.max(0, 1 + sd / bevel)) ** 3;
      d[i] = 127.5 - nx * s * 127; d[i + 1] = 127.5 - ny * s * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL();
  }

  const node = (name, attrs, parent) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e); return e;
  };

  function build(el) {
    const o = live.get(el), w = el.offsetWidth, h = el.offsetHeight;
    if (!o || !w || !h || (o.w === w && o.h === h)) return;
    o.w = w; o.h = h;
    const id = 'lq' + (++n), big = el.matches('.rv1 .card,.end'), q = big ? .5 : 1, scale = big ? 92 : Math.min(36, h * .72), rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || h / 2;
    const f = node('filter', { id, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' }, svg);
    node('feImage', { href: map(Math.round(w * q), Math.round(h * q), rad * q, big && 15), x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' }, f);
    if (big) node('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale, xChannelSelector: 'R', yChannelSelector: 'G' }, f);      // large sheets: one pass, to keep scrolling smooth
    else [.93, 1, 1.07].forEach((k, c) => {   // one pass per colour: a slight split at the rim
      node('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', scale: (scale * k).toFixed(2), xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + c }, f);
      const m = Array(20).fill(0); m[c * 6] = 1; m[18] = 1;
      node('feColorMatrix', { in: 'd' + c, type: 'matrix', values: m.join(' '), result: 'c' + c }, f);
    });
    if (!big) { node('feBlend', { in: 'c0', in2: 'c1', mode: 'screen', result: 'rg' }, f); node('feBlend', { in: 'rg', in2: 'c2', mode: 'screen' }, f); }
    el.style.setProperty('--lens', `url(#${id})`);
    el.classList.add('lq');
    if (o.f) o.f.remove();
    o.f = f;
  }

  const ro = new ResizeObserver(list => { for (const e of list) build(e.target); });

  function scan() {
    for (const [el, o] of live) if (!el.isConnected) { ro.unobserve(el); if (o.f) o.f.remove(); live.delete(el); }
    for (const el of document.querySelectorAll(TARGETS)) if (!live.has(el)) { live.set(el, { w: 0, h: 0, f: null }); ro.observe(el, { box: 'border-box' }); }
  }

  const sync = () => { document.documentElement.classList.toggle('liquid', on()); if (on()) scan(); };
  const mo = new MutationObserver(() => { if (on()) scan(); });
  for (const id of ['app', 'foot']) { const e = document.getElementById(id); if (e) mo.observe(e, { childList: true }); }
  solid.addEventListener('change', sync); phone.addEventListener('change', sync);
  sync();
})();
