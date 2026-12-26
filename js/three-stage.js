/* three-stage.js: puts one three.js scene behind the top of a page (PC only). Each scene is its own file, js/scene-<name>.js, which adds
     STAGE.<name> = T => ({ scene, camera, update(t, dt, s) })
   T is three.js. update runs once per frame: t in seconds; s = { w, h, mx, my, scroll } with the size in CSS px, the pointer from -1 to 1 (smoothed, y up)
   and scroll from 0 (top) to 1 (the top part has left the screen). An optional render(renderer) replaces the plain render */
'use strict';
window.STAGE = window.STAGE || {};
(() => {
const WHERE = { home: ['.hero', 'galaxy', 0], titanic: ['.pg>.page', 'sea', 60], ecobit: ['.pg>.page', 'planet', 320], emberhold: ['.pg>.page', 'frost', 320], devfolio: ['.pg>.page', 'sheets', 320] };   // page: [where, scene, px it runs on below]
if (!G || RM || PHONE || navigator.connection?.saveData) return;
const cv = document.createElement('canvas'), made = {}, s = { w: 0, h: 0, mx: 0, my: 0, scroll: 0 }; cv.id = 'stage3'; cv.setAttribute('aria-hidden', 'true');
const css = document.createElement('style');       // the titles are normally drawn on the site's own canvas, which lies below this one, so here the real letters show
css.textContent = `#stage3b{position:absolute;left:0;top:0;width:100%;z-index:-1;pointer-events:none;opacity:0;transition:opacity 1.4s;background:#070b14;-webkit-mask:linear-gradient(#000 58%,transparent);mask:linear-gradient(#000 58%,transparent)}
#stage3{display:block;width:100%;height:100%;-webkit-mask:var(--calm);mask:var(--calm);--calm:radial-gradient(var(--rx,40%) var(--ry,30%) at 50% var(--cy,40%),rgb(0 0 0/.2) 0 46%,rgb(0 0 0/.55) 74%,#000 100%)}
#stage3b.soft #stage3{-webkit-mask:none;mask:none}       /* a scene that is quiet by itself needs no calm zone */
#stage3b.soft{transition-duration:.3s}.staged #stage3b{opacity:1}.leaving #stage3b{opacity:0;transition-duration:.25s}
.staged .hero [data-t],.staged .pg>.page [data-t]{color:var(--fg)!important;transition:color 1s}`;
document.head.append(css);
const box = document.createElement('div'); box.id = 'stage3b'; box.append(cv);       // a plain night colour behind the scene, so nothing else shows through the calm zone
let T, R, key = '', now = null, dead = false, dpr = 1.5, last = 0; const slow = { n: 0, t: 0 };
const off = () => { root.classList.remove('staged'); now = null; };
// starts the shaders and looks once per frame whether they are done. The flush matters: without it the browser can hold the finished work back for a whole second (three's own compileAsync does not flush)
function prepare(it) {
  const m = R.compile(it.scene, it.camera), t0 = performance.now();
  return new Promise(done => (function look() { R.getContext().flush(); for (const x of m) if (R.properties.get(x).currentProgram?.isReady() !== false) m.delete(x); m.size && performance.now() - t0 < 4000 ? requestAnimationFrame(look) : done(); })());
}
function put() {          // after every page change
  if (!T || dead) return; const w = WHERE[view], sec = w && $(w[0]); key = view;
  if (!sec || !STAGE[w[1]]) { box.remove(); return off(); }
  $('#app').prepend(box); box.style.height = sec.offsetHeight + w[2] + 'px';
  let it; try { it = made[w[1]] ||= STAGE[w[1]](T); } catch (e) { console.warn('scene ' + w[1], e); box.remove(); return off(); }
  const mine = view; now = null; prepare(it).then(() => {          // the shaders are prepared in the background: the page never waits for them
    if (view !== mine || dead) return; now = it; box.classList.toggle('soft', !!it.soft); s.w = 0; last = 0; requestAnimationFrame(() => requestAnimationFrame(() => { if (now === it) root.classList.add('staged'); }));
  }, e => console.warn('scene ' + w[1], e));
}
// a calm zone behind the page's own text: every scene fades there, so the words always win
function calm(sec) {
  const b = cv.getBoundingClientRect(), a = [...sec.querySelectorAll('.pgover,[data-t],.who,.lead,.hbtn,.pgact')].map(e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }).filter(r => r.width); if (!a.length) return;
  const l = Math.min(...a.map(r => r.left)), r = Math.max(...a.map(r => r.right)), u = Math.min(...a.map(r => r.top)), d = Math.max(...a.map(r => r.bottom));
  cv.style.setProperty('--rx', ((r - l) * .5 + 170).toFixed() + 'px'); cv.style.setProperty('--ry', ((d - u) * .5 + 120).toFixed() + 'px'); cv.style.setProperty('--cy', ((u + d) / 2 - b.top).toFixed() + 'px');
}
function size() {
  const w = cv.clientWidth, h = cv.clientHeight; if (w === s.w && h === s.h) return; s.w = w; s.h = h; if (!w || !h) return; calm($(WHERE[key][0]));
  R.setPixelRatio(Math.min(dpr, devicePixelRatio || 1)); R.setSize(w, h, false); if (now.camera.isPerspectiveCamera) { now.camera.aspect = w / h; now.camera.updateProjectionMatrix(); }
}
function step(o) {
  if (!now || dead || view !== key || document.hidden) return; const sec = $(WHERE[view][0]), y = scrollY; if (y > cv.clientHeight) { last = 0; return; }
  if (sec && Math.abs(sec.offsetHeight + WHERE[view][2] - cv.clientHeight) > 1) box.style.height = sec.offsetHeight + WHERE[view][2] + 'px';
  size(); const t = performance.now();
  if (last && t - last < 200) { slow.t += t - last; if (++slow.n > 90) { if (slow.t / slow.n > 27) { if (dpr > .8) { dpr *= .72; s.w = 0; } else { dead = true; box.remove(); return off(); } } slow.n = slow.t = 0; } } last = t;   // slow computer: fewer pixels first, then none
  s.mx = damp(s.mx, pt.seen ? pt.mx * 2 - 1 : 0, 4, o.dt); s.my = damp(s.my, pt.seen ? 1 - pt.my * 2 : 0, 4, o.dt); s.scroll = clamp(y / Math.max(1, sec.offsetHeight));
  now.update(o.now, o.dt, s); now.render ? now.render(R) : R.render(now.scene, now.camera);
}
const draw = G.frame; G.frame = o => { draw(o); if (R) try { step(o); } catch (e) { dead = true; box.remove(); off(); console.warn('three.js scene stopped', e); } };
const start = () => import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js').then(m => {
  T = m; R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); R.setClearColor(0, 0);
  cv.addEventListener('webglcontextlost', () => { dead = true; box.remove(); off(); });
  new MutationObserver(l => { if (l.every(m => [...m.addedNodes, ...m.removedNodes].every(n => n === box))) return; off(); requestAnimationFrame(put); }).observe($('#app'), { childList: true }); put();
}, e => console.warn('three.js did not load', e));
window.STAGE3 = { get scene() { return now && WHERE[key]?.[1]; }, get on() { return !!now && !dead; }, get dpr() { return dpr; } };
start();
})();
