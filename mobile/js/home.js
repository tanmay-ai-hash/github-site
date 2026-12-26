/* home.js: the first page. A name that is liquid to the touch, a few words, four projects that stack, a map of skills, the timeline, contact */
'use strict';
// a .rail list fills as it is read; its items light up when the line reaches them
function railOn(ul) { if (!ul) return; const f = ul.querySelector('.fill'), li = [...ul.querySelectorAll(':scope>li:not(.fill)')]; let tops = li.map(e => e.offsetTop); fx(ul, (p, y, r) => { const at = vh * .62 - y; f?.style.setProperty('--k', RM ? 1 : clamp(at / r.h).toFixed(4)); li.forEach((e, i) => e.classList.toggle('got', RM || tops[i] + 10 < at)); }, 200); FX.at(-1).size = () => tops = li.map(e => e.offsetTop); }

/* 1 the liquid name. One WebGL2 canvas over the first screen tells one small story: loose dust gathers into the name,
   the name lights up, and the dust opens outwards into one ring of light around the words, with two comets running along it.
   The story has its own clock: a slow phone plays it slower, it never skips a part. And, while a finger is down, glass drops that bend and magnify the letters.
   At rest the real text shows, so it is always sharp. The canvas takes over only while there are drops */
const Liquid = (() => {
  const cv = document.createElement('canvas'), gl = RM ? null : cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }), N = 6, DUST = 6800;
  const VQ = '#version 300 es\nlayout(location=0) in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FQ = `#version 300 es
precision highp float;uniform vec2 r;uniform float q;uniform vec3 b[6];uniform vec4 box;uniform sampler2D tx;out vec4 o;      // b: drops x, y, radius. box: the name's picture x, y, w, h. All in canvas px from the top left
float T(vec2 p){vec2 u=(p-box.xy)/box.zw;return texture(tx,u).a*step(0.,min(min(u.x,u.y),min(1.-u.x,1.-u.y)));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),g=vec2(0.),c=vec2(0.);float K=13.*q,s=0.,R=0.;
 for(int i=0;i<6;i++){if(b[i].z<1.)continue;vec2 d=p-b[i].xy;float l=length(d),w=exp(-(l-b[i].z)/K);s+=w;g+=w*d/max(l,.001);c+=w*b[i].xy;R+=w*b[i].z;}
 float sd=s>0.?-K*log(s):1e4;
 if(sd>1.){ivec2 e=ivec2(p-box.xy);float a=p.x>=box.x&&p.y>=box.y&&e.x<int(box.z)&&e.y<int(box.w)?texelFetch(tx,e,0).a:0.;
  float sh=sd<26.*q?.20*exp(-sd/(9.*q)):0.;o=vec4(vec3(.965,.973,.988)*a*(1.-sh),a+sh*(1.-a));return;}
 g/=s;c/=s;R/=s;float e=clamp(-sd/(R*.62),0.,1.),z=sqrt(max(0.,1.-(1.-e)*(1.-e)));                                              // z: height of the glass, 0 at the rim
 vec2 m=(p-c)*-.26*z,rf=-g*(1.-z)*R*.62;vec3 t=vec3(T(p+m+rf*.96),T(p+m+rf),T(p+m+rf*1.045));float a=max(t.r,max(t.g,t.b));
 vec2 L=normalize(vec2(-.55,-.83));float f=dot(normalize(g+1e-4),L),al=clamp(.5-sd,0.,1.),
  rim=smoothstep(2.4*q,.4*q,-sd)*(.26+.74*smoothstep(.15,1.,abs(f))),in1=exp(sd/(R*.20)),spot=smoothstep(R*.17,R*.03,length((p-c-L*R*.56)*mat2(.83,-.55,.55,.83)*vec2(1.,1.9)));
 vec3 tint=mix(vec3(.10,.22,.62),vec3(.34,.56,1.),in1)*(.16+.34*in1*(.5+.5*abs(f)));float ta=.13+.24*in1;
 vec3 col=tint*(1.-a)+t*vec3(.965,.973,.988)*(1.-.30*in1)+vec3(.12,.24,.55)*in1*a*.4;float A=max(ta,a);
 col+=vec3(.90,.95,1.)*(rim*.92+spot*.50+.10*in1*max(0.,-f));A=max(A,min(1.,rim*.92+spot*.5));o=vec4(min(col,vec3(1.)),A)*al;
 if(al<1.){float a0=T(p);o+=vec4(vec3(.97)*a0,a0)*(1.-al);}
}`;
  const VD = `#version 300 es
layout(location=0) in vec4 a;layout(location=1) in vec3 b;uniform vec2 r,c,R,m;uniform vec4 bx;uniform float q,t,g1,g2,out1,name;uniform vec3 f;out float al,sf;out vec3 col;
// a: four numbers of luck. b: its place in the name, from the name's middle m, and its place on the ring (an angle, chosen so that no two paths cross). c, R: middle and half size of the ring. bx: the words. out1: how far the page is scrolled away
float S(float k){k=clamp(k,0.,1.);return k*k*(3.-2.*k);}
vec2 turn(vec2 v,float k){float s=sin(k),n=cos(k);return vec2(v.x*n-v.y*s,v.x*s+v.y*n);}
void main(){
 float l=a.z,far=step(.95,a.w),row=clamp(.5+b.x/R.x*.42,0.,1.);
 // 1 it gathers in one turning movement; the first letter is written first
 float k1=clamp(g1*1.75-row*.42-a.x*.33,0.,1.),e1=1.-pow(1.-k1,3.2);
 vec2 home=mix(c,m+b.xy,name),loose=c+vec2(cos(a.w*251.),sin(a.w*251.))*max(R,vec2(r.x/q*.5))*(.55+1.15*sqrt(a.y)),in1=home+turn(loose-home,(1.-e1)*.35-e1*.95)*(1.-e1)+vec2(sin(t*1.3+a.z*30.),cos(t*1.1+a.x*30.))*6.*(1.-e1);
 // 2 it opens like a breath: quick, a little too wide, then settled
 float x=clamp(g2*1.22-a.y*.22,0.,1.),k2=1.-pow(1.-x,4.),over=sin(x*3.14159)*.07*(1.-x);
 // 3 the ring: two strands wound around each other, a fine haze, and two comets that narrow towards the head
 float an=b.z+t*.10-(1.-k2)*.85,H=t*.55-1.1+.25*sin(t*.31),d1=fract((H-an)/6.28318),d2=fract((H+2.6-an)/6.28318),e2=smoothstep(0.,.045,d1),e3=smoothstep(0.,.045,d2),
  tail=exp(-d1*5.)*e2+.85*exp(-d2*5.)*e3,head=exp(-d1*22.)*e2+.85*exp(-d2*22.)*e3,n1=min(d1,1.-d1),n2=min(d2,1.-d2),thin=1.-.66*max(exp(-n1*n1*420.),exp(-n2*n2*420.));
 float side=a.w<.42?1.:-1.,haze=step(.80,a.w)*(1.-far),wind=sin(an*3.-t*.45),w=(side*wind*.052+(a.x+a.y-1.)*mix(.026,.16,haze))*thin+.010*sin(an*5.+t*.8),deep=.5+.5*side*cos(an*3.-t*.45);if(far>.5){w=-.10+.9*a.x;deep=.3;}
 vec2 ring=c+vec2(cos(an),sin(an))*R*(1.+w+over+out1*(.30+.5*a.x)),p=mix(name>.5?in1:mix(loose,c+(loose-c)*.8,0.),ring,k2),u=p-f.xy;float n=length(u);p+=u/max(n,1.)*f.z*exp(-n*n/(f.z*f.z*3.+1.))*1.1;      // the glass drop parts it
 vec2 z=p*q/r*2.-1.;gl_Position=vec4(z.x,-z.y,0.,1.);
 float big=l*l*l,air=(1.-e1)*(1.-k2);sf=mix(.12,.0,clamp(big*air*2.,0.,1.));                                      // the nearest loose grains are large and out of focus
 gl_PointSize=(1.35+big*2.5+air*big*5.+((tail*.7+head*1.4)*(1.-far)+deep*.5)*k2)*q;
 vec2 o=abs(p-bx.xy)-bx.zw;float clear=smoothstep(0.,22.,length(max(o,0.))),orbit=mix((.40+.42*deep+.55*tail+.5*head)*mix(1.,.6,haze),.32,far)*(.82+.18*sin(t*1.1+a.w*80.));
 float in2=mix(S(g1*5.)*.75*(1.-.55*big),.5+.5*k1,e1);al=mix(mix(S(g1*4.)*.6,in2,name),orbit*mix(1.,clear,S(x*1.6-.6)),S(x*1.4))*(.45+.55*l);
 al*=mix(1.,.42,name*step(.01,x)*(1.-S(x*2.2-1.))*(1.-clear))*(1.-S(out1*1.5));al=min(al,1.);
 col=mix(mix(vec3(.34,.56,1.),vec3(.78,.88,1.),clamp(l*.7+deep*.4*k2,0.,1.)),vec3(1.),clamp(max((tail*.5+head)*k2,name*e1*(1.-k2)*.75),0.,1.));}`;
  const FD = '#version 300 es\nprecision mediump float;in float al,sf;in vec3 col;out vec4 o;void main(){float d=length(gl_PointCoord-.5),a=al*smoothstep(.5,sf,d);o=vec4(col*a,a*.45);}';
  let P1 = null, P2, u1, u2, quad, pts, tex, host = null, h1 = null, on = false, raf = 0, last = 0, drew = 0, t0 = 0, q = 2, dens = 1, slow = 0, W = 0, H = 0, mid = [0, 0], orb = null, keepOff = [0, 0, 0, 0], told = false, story = 0, clk = 0, letter = null, box = null, wet = false, down = false, mine = false, ghost = null, tick = null, fin = { x: 0, y: 0, v: 0 }, ready = 0;
  const balls = Array.from({ length: N }, () => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 })), SIZE = [48, 31, 25, 19, 14, 10];
  function init() {
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); return p; }, loc = (p, a) => Object.fromEntries(a.map(n => [n, gl.getUniformLocation(p, n)]));
    P2 = prog(VD, FD); u2 = loc(P2, ['r', 'q', 't', 'g1', 'g2', 'out1', 'name', 'c', 'R', 'm', 'bx', 'f']); u1 = null; const p1 = prog(VQ, FQ); u1 = loc(p1, ['r', 'q', 'b', 'box', 'tx']);
    const arr = (d, n) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0); return v; };
    quad = arr(new Float32Array([-1, -1, 3, -1, -1, 3]), 2); const R = Math.random, d = new Float32Array(DUST * 4); for (let i = 0; i < DUST * 4; i++) d[i] = R(); pts = arr(d, 4);
    letter = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, letter); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: DUST * 3 }, (_, i) => i % 3 === 2 ? R() * 6.2832 : 0), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); P1 = p1;
  }
  if (gl) try { init(); } catch (e) { console.warn('liquid off:', e.message); P1 = null; }
  cv.setAttribute('aria-hidden', 'true'); cv.className = 'hm-liq';
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); P1 = null; dry(); }); cv.addEventListener('webglcontextrestored', () => { init(); size(); kick(); });
  const dry = () => { wet = false; h1?.classList.remove('wet'); };
  function size() { if (!host || !P1) return; W = cv.clientWidth; H = cv.clientHeight; q = Math.min(devicePixelRatio || 1, 2) * dens; cv.width = Math.round(W * q); cv.height = Math.round(H * q); const b = cv.getBoundingClientRect(), a = h1.getBoundingClientRect(); mid = [a.left - b.left + a.width / 2, a.top - b.top + a.height * .53]; box = null;
    // the ring runs around the name, the line under it and the buttons
    const z = host.querySelector('.hm-act').getBoundingClientRect(), y0 = a.top - b.top + a.height * .16, y1 = z.bottom - b.top, y = (y0 + y1) / 2, half = (y1 - y0) / 2; keepOff = [W / 2, y, a.width / 2 + 2, half + 6]; orb = [W / 2, y, W < 520 ? W * .62 : a.width / 2 + 90, Math.max(half + 48, Math.min(half + 118, y - 78, H - 84 - y))]; }
  // where the letters are, as one point per grain
  function spell() {
    const b = h1.getBoundingClientRect(), w = Math.ceil(b.width) + 20, h = Math.ceil(b.height) + 20, c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }), cs = getComputedStyle(h1), at = []; c.width = w; c.height = h; k.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; k.fillStyle = '#fff';
    for (const s of h1.children) { const l = s.getBoundingClientRect(), m = k.measureText(s.textContent); k.fillText(s.textContent, l.left - b.left + 10, l.top - b.top + 10 + (l.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }
    const px = k.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 120) at.push([x - 10, y - 10]); if (!at.length) return false;
    const g = Array.from({ length: DUST }, () => { const p = at[Math.random() * at.length | 0], x = p[0] + Math.random() - b.width / 2, y = p[1] + Math.random() - b.height * .53; return [x, y, Math.atan2((y + mid[1] - orb[1]) / 90, x / b.width * 2)]; }).sort((u, v) => u[2] - v[2]);
    // neighbours in the name become neighbours on the ring, evenly spread
    const o = new Float32Array(DUST * 3); g.forEach((p, i) => o.set([p[0], p[1], i / DUST * 6.2832 - Math.PI], i * 3)); gl.bindBuffer(gl.ARRAY_BUFFER, letter); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o); return true;
  }
  // the name's picture: every letter drawn exactly where the page drew it
  function letters() {
    const b = cv.getBoundingClientRect(), a = h1.getBoundingClientRect(), pad = 14, x = Math.floor((a.left - b.left - pad) * q), y = Math.floor((a.top - b.top - pad) * q), w = Math.ceil((a.width + pad * 2) * q), h = Math.ceil((a.height + pad * 2) * q), c = document.createElement('canvas'), k = c.getContext('2d'), cs = getComputedStyle(h1); c.width = w; c.height = h; k.setTransform(q, 0, 0, q, -x, -y); k.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; k.fillStyle = '#fff'; k.textBaseline = 'alphabetic';
    for (const s of h1.children) { const l = s.getBoundingClientRect(), m = k.measureText(s.textContent); k.fillText(s.textContent, l.left - b.left, l.top - b.top + (l.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); box = [x, y, w, h];
  }
  function move(now, dt) {
    if (ghost) { const k = (now - ghost) / 3000, e = k * k * (3 - 2 * k); if (k >= 1 || mine) { ghost = null; if (!mine) down = false; } else { fin.x = lerp(-40, W * .80, e); fin.y = mid[1] + Math.sin(k * 7.4) * 20 - 4; } }
    const S0 = clamp(W / 390, .8, 1.25), n = Math.max(1, Math.round(dt / 8)), h = dt / 1000 / n;
    for (let s = 0; s < n; s++) balls.forEach((b, i) => {
      const t = i ? balls[i - 1] : fin, live = down && ready, k = i ? 150 - i * 14 : 260, c = i ? 13 : 24; if (live || b.r > 1) { const j = i ? Math.sin(now / 420 + i * 2) * 9 : 0; b.vx += ((t.x + j - b.x) * k - b.vx * c) * h; b.vy += ((t.y + (i ? Math.cos(now / 510 + i) * 9 : 0) - b.y) * k - b.vy * c) * h; if (!live && i) b.vy += 260 * h; b.x += b.vx * h; b.y += b.vy * h; } else { b.x = t.x; b.y = t.y; b.vx = b.vy = 0; }
      const edge = clamp(Math.min(b.y, H - b.y) / 60), to = live ? SIZE[i] * S0 * edge * (ghost ? .82 : 1) : 0; b.vr += ((to - b.r) * (live ? 130 : 46) - b.vr * (live ? 15 : 13)) * h; b.r = Math.max(0, b.r + b.vr * h);
    });
  }
  function frame(now) {
    raf = 0; if (!on || !P1 || !cv.isConnected) return; if (!wet && !down && now - drew < (scrolling(now) ? 30 : 12)) { last = now; return kick(); } drew = now; const d = now - last, dt = Math.min(40, d); last = now; clk += dt / 1000; if (story && clk > 1.06 && !h1.classList.contains('lit')) h1.classList.add('lit'); if (clk > 4 && d > 26 && d < 200 && ++slow > 40 && dens > .6) { dens *= .7; slow = 0; size(); } move(now, dt);
    const any = balls.some(b => b.r > .8); if (any && !box) letters(); if (any !== wet) { wet = any; h1.classList.toggle('wet', any); }                              // the switch happens in this same frame
    gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(P2); gl.bindVertexArray(pts); gl.uniform2f(u2.r, cv.width, cv.height); gl.uniform1f(u2.q, q); gl.uniform1f(u2.t, clk); const s = clk; gl.uniform1f(u2.name, story); gl.uniform1f(u2.out1, clamp(scrollY / (vh * .75))); gl.uniform1f(u2.g1, clamp(s / 1.35)); gl.uniform1f(u2.g2, clamp((s - (story ? 1.62 : 0)) / 2.3)); gl.uniform2f(u2.m, mid[0], mid[1]); gl.uniform2f(u2.c, orb[0], orb[1]); gl.uniform2f(u2.R, orb[2], orb[3]); gl.uniform4fv(u2.bx, keepOff); gl.uniform3f(u2.f, balls[0].x, balls[0].y, balls[0].r); gl.drawArrays(gl.POINTS, 0, DUST);
    if (any) {
      const f = new Float32Array(N * 3); let x0 = box[0], y0 = box[1], x1 = x0 + box[2], y1 = y0 + box[3]; balls.forEach((b, i) => { const x = b.x * q, y = b.y * q, r = b.r * q, m = r + 34 * q; f.set([x, y, r], i * 3); if (r > 1) { x0 = Math.min(x0, x - m); y0 = Math.min(y0, y - m); x1 = Math.max(x1, x + m); y1 = Math.max(y1, y + m); } });
      gl.useProgram(P1); gl.bindVertexArray(quad); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(x0), Math.floor(cv.height - y1), Math.ceil(x1 - x0), Math.ceil(y1 - y0)); gl.uniform2f(u1.r, cv.width, cv.height); gl.uniform1f(u1.q, q); gl.uniform3fv(u1.b, f); gl.uniform4fv(u1.box, box); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    kick();
  }
  const kick = () => { if (!raf && on && P1) raf = requestAnimationFrame(frame); };
  const eye = new IntersectionObserver(a => a.forEach(e => { if (e.target !== cv) return; on = e.isIntersecting; last = performance.now(); if (on) kick(); else { down = false; ghost = null; balls.forEach(b => b.r = b.vr = 0); dry(); } })), ro = new ResizeObserver(() => size());
  function touch(e) {
    if (e.type === 'pointerdown' && e.target.closest('a,button')) return; if (e.type === 'pointerup' || e.type === 'pointercancel' || e.type === 'pointerleave') { if (e.pointerType !== 'mouse' || e.type === 'pointerleave') down = false; return; }
    if (e.type === 'pointermove' && !down && e.pointerType !== 'mouse') return; const b = cv.getBoundingClientRect(); mine = true; ghost = null; clearInterval(tick); fin.x = e.clientX - b.left; fin.y = e.clientY - b.top - (e.pointerType === 'touch' ? 34 : 0);      // a little above the finger, so the drop is not hidden by it
    if (!down && !balls.some(b => b.r > 1)) balls.forEach(b => { b.x = fin.x; b.y = fin.y; b.vx = b.vy = 0; }); down = true;
  }
  const drift = () => { if (mine || !on || down || document.hidden || layer || scrolling(performance.now()) || scrollY > vh * .3) return; balls.forEach(b => { b.x = -60; b.y = mid[1]; b.vx = b.vy = 0; }); fin.x = -40; fin.y = mid[1]; ghost = performance.now(); down = true; };
  return {
    put(el, name) {
      eye.disconnect(); ro.disconnect(); clearInterval(tick); on = down = mine = wet = false; ghost = null; ready = 0; box = null; balls.forEach(b => b.r = b.vr = 0); host = el; h1 = name; if (!P1) return; el.prepend(cv); t0 = clk = 0; story = told ? 0 : 1; if (story) name.classList.add('wait'); size(); ro.observe(el);
      // the first visit writes the name; coming back, the dust just takes its place. The typeface gets half a second, then it starts anyway
      const begin = () => { if (host !== el || t0) return; if (story) { size(); if (!spell()) story = 0; told = true; name.classList.replace('wait', story ? 'form' : 'now'); } t0 = last = performance.now(); eye.observe(cv); setTimeout(() => name.classList.add('lit'), 4000); }; if (story) { document.fonts.load(`500 90px Geist`).then(begin, begin); setTimeout(begin, 500); } else begin();
      for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, touch, { passive: true });
      // wait until the letters have arrived and the typeface is in, then show the trick once or twice
      Promise.all([document.fonts.ready, new Promise(r => setTimeout(r, 5200))]).then(() => { if (host !== el) return; size(); ready = 1; setTimeout(() => { if (host === el) drift(); }, 350); let n = 0; tick = setInterval(() => { if (host !== el || ++n > 3) return clearInterval(tick); drift(); }, 13000); });
    },
    get ok() { return !!P1; }, get wet() { return wet; }, get telling() { return !!P1 && story === 1; },
  };
})();

/* 2 the page */
const hmCard = (p, i) => `<li class="hm-w" style="--n:${i};--hue:${HUE[p.id]}"><a class="hm-c hm-${p.id}" href="#${p.id}" data-card>
  <span class="hm-top"><span class="tag">${esc(p.type)}</span><span>${esc(p.tag)}</span></span>
  <strong>${esc(p.name)}</strong><span class="hm-k">${esc(p.kind)}</span><span class="hm-gap" aria-hidden="true"></span>
  <span class="shot" data-shot="${p.id}">${img(p.gallery[0], { sizes: '88vw' })}</span>
  <span class="hm-b"><span class="hm-n"><b>${esc(p.mark[0])}</b>${esc(p.mark[1])}</span><span class="btn soft has lens hm-go"><span>Open</span><i class="bd" aria-hidden="true">${icon('arrow')}</i><i class="bf" aria-hidden="true"></i></span></span></a></li>`;
const HM = S.skillMap, HMT = S.timeline.slice(0, -1).reverse();
const HMS = HM.groups.filter(g => g[0] !== 'Testing').map(([g, a]) => g === 'Back end' ? ['Back end and testing', [...a, 'pytest']] : [g, a]);
const hmWords = t => t.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ');

// where a project's card stands on the first page
const cardTop = id => { const a = $$('.hm-w', app), i = S.projects.findIndex(p => p.id === id); return i < 0 || !a[i] ? null : $('.hm-deck').getBoundingClientRect().top + scrollY + a.slice(0, i).reduce((s, e) => s + e.offsetHeight, 0) - 12; };
PAGE.home = {
  title: 'Home',
  html: () => `
<header class="hm-hero" id="top"><div class="hm-in"><i class="hm-glow" aria-hidden="true"></i>
  <h1 aria-label="${esc(P.name)}">${[...P.first].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</h1>
  <p class="lead">${esc(S.hero.short[0])}</p>
  <div class="hm-act">${btn('main lens', 'See my work', 'href="#work"', 'down')}${btn('soft lens', 'Contact', 'data-contact')}</div></div></header>
<section class="sec hm-say" id="about"><h2 class="vh">About</h2><p>${hmWords(S.statement)}</p></section>
<section class="sec" id="work"><h2 class="hm-h">${hmWords('Projects')}</h2><ol class="hm-deck">${S.projects.map(hmCard).join('')}</ol></section>
<section class="sec hm-sk" id="skills"><h2 class="hm-h">${hmWords('Skills')}</h2>
  <dl class="hm-sl">${HMS.map(([g, a]) => `<div class="rise"><dt>${esc(g)}</dt><dd>${a.map(esc).join(', ')}</dd></div>`).join('')}</dl><a class="hm-nx rise" href="#learning">What I’m learning${icon('arrow')}</a></section>
<section class="sec nf-past" id="experience">${nfH('So far')}<ol class="rail hm-tl"><li class="fill" aria-hidden="true"></li>${HMT.map(e => { const c = e.org === 'New Horizon College of Engineering'; return `<li><p class="nf-when">${esc(e.dates)}</p><h3>${esc(c ? e.org : e.word)}</h3><p class="nf-at">${esc(c ? 'B.E. Computer Science' : e.title)}</p>${e.go ? nfGo('#' + e.go, 'See ' + esc(e.word)) : ''}</li>`; }).join('')}</ol></section>
<section class="sec hm-end" id="contact"><h2 class="hm-h"><span style="--i:0">Interested?</span><br><span style="--i:2">Let’s talk.</span></h2>
  <button type="button" class="hm-mail rise" data-contact aria-label="Email ${esc(C.email)}">${esc(C.email)}</button>
  <div class="hm-out rise">${btn('light', 'Email me', 'data-contact')}${btn('soft', 'LinkedIn', `href="${esc(C.linkedin)}" ${out}`, 'ext')}${btn('soft', 'GitHub', `href="${esc(C.github)}" ${out}`, 'ext')}${btn('soft', 'Résumé PDF', `href="${up(C.resumePdf)}" download`, 'down')}</div>
  <p class="sub rise">${esc(P.location)}</p>
  <p class="sub hm-c0"><span>© ${new Date().getFullYear()} ${esc(P.name)}</span><button type="button" data-top>Back to top</button></p></section>`,
  mount(r) {
    Liquid.put($('.hm-in', r), $('h1', r)); $$('.hm-h', r).forEach(e => seen.observe(e));
    // the cards' pictures are prepared once the opening has played, or as soon as someone starts to scroll, so the two never fight over the phone
    let up = false; const cards = () => { if (up || !r.isConnected) return; up = true; removeEventListener('scroll', cards); removeEventListener('touchstart', cards); Cards.put(S.projects.map(p => { const el = $('.hm-' + p.id, r); return { el, id: p.id, title: $('strong', el) }; })); };
    if (Liquid.telling) { addEventListener('scroll', cards, { passive: true }); addEventListener('touchstart', cards, { passive: true }); setTimeout(cards, 4200); } else cards();
    // the words light up line by line while they pass the middle of the screen
    const w = $$('.hm-say span', r); fx($('.hm-say', r), (p, y, f) => { const k = clamp((vh * .80 - y) / (f.h * .80)), n = RM ? w.length : Math.round(k * w.length); w.forEach((e, i) => e.classList.toggle('lit', i < n)); });
    // each project card waits at the top while the next one slides over it and pushes it back
    const c = $$('.hm-w', r); c.forEach((li, i) => { const nx = c[i + 1], card = li.firstElementChild; if (nx && !RM) fx(nx, (p, y) => { const k = clamp((vh * .78 - y) / (vh * .7)); card.style.transform = k ? `scale(${(1 - k * .07).toFixed(4)})` : ''; card.style.setProperty('--dk', (k * .62).toFixed(3)); }, 40); });
    // the hero drifts up a little slower than the page
    if (!RM) { const h = $('.hm-in', r); fx($('.hm-hero', r), (p, y) => { const k = clamp(-y / vh); h.style.transform = k ? `translateY(${(k * 90).toFixed(1)}px)` : ''; h.style.opacity = k ? (1 - k * 1.25).toFixed(3) : ''; }); }
    // while the projects pass, the bar below says Projects
    fx($('#work', r), (p, y, f) => { if (view === 'home') mark(y < vh * .45 && y + f.h > vh * .45 ? 'projects' : 'home'); });
    railOn($('.hm-tl', r));
  },
};
