/* scene.js: the moving art of the projects, for phones. The same drawings as the PC version (js/scenes.js), made of light dust: a résumé that becomes a website,
   the Earth that becomes a tree, a furnace that becomes a village, a ship that becomes its passengers. On a phone the two drawings share one place and turn into each other.
   Why it is light: every project has one canvas that is built once and then moved from page to page. The dust lives on the graphics chip, so a frame is a few numbers and one draw call,
   no three.js, no copying of pictures. A phone that cannot keep up gets fewer grains. Reduced motion: a still picture */
'use strict';
const Scene = (() => {
const ART = {};
const R = Math.random, TAU = Math.PI * 2;
/* strokes */
const rect = (x, y, w, h, ink = 0, d = 1, life = 0) => [w * h * d, () => [x + R() * w, y + R() * h, 0, ink, life]];
const line = (x1, y1, x2, y2, ink = 0, d = 1, t = .014, life = 0, z = 0) => { const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l; return [l * t * 1.6 * d, () => { const k = R(), o = (R() - .5) * t; return [x1 + (x2 - x1) * k + nx * o, y1 + (y2 - y1) * k + ny * o, z, ink, life]; }]; };
const disc = (x, y, r, ink = 0, d = 1, life = 0, z = 0) => [Math.PI * r * r * d, () => { const a = R() * TAU, q = Math.sqrt(R()) * r; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z, ink, life]; }];
const ring = (x, y, r, ink = 0, d = 1, t = .014, life = 0) => [TAU * r * t * 1.6 * d, () => { const a = R() * TAU, q = r + (R() - .5) * t; return [x + Math.cos(a) * q, y + Math.sin(a) * q, 0, ink, life]; }];
const frame = (x, y, w, h, ink, d = 1) => [line(x, y, x + w, y, ink, d), line(x, y + h, x + w, y + h, ink, d), line(x, y, x, y + h, ink, d), line(x + w, y, x + w, y + h, ink, d)];
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if (b > y !== f > y && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c; };
const poly = (P, ink = 0, d = 1, life = 0) => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), e = Math.max(...ys); let s = 0; P.forEach(([x, y], i) => { const [u, v] = P[(i + 1) % P.length]; s += x * v - u * y; }); return [Math.abs(s) / 2 * d, () => { let x, y; do { x = a + R() * (b - a); y = c + R() * (e - c); } while (!inside(P, x, y)); return [x, y, 0, ink, life]; }]; };
const edge = (P, ink, d = 1, t = .014, open) => P.slice(0, open ? -1 : undefined).map((p, i) => line(...p, ...P[(i + 1) % P.length], ink, d, t));
const pour = L => { const w = []; let s = 0; for (const [a] of L) w.push(s += a); return () => { const k = R() * s; let a = 0, b = w.length - 1; while (a < b) { const m = (a + b) >> 1; w[m] < k ? a = m + 1 : b = m; } return L[a][1](); }; };

const all = L => L.flatMap(s => typeof s[0] === 'number' ? [s] : all(s));      // strokes may come in nested groups

/* DevFolio: a résumé becomes a website */
ART.devfolio = () => {
  const S = (x, y, w, h, ink, d, W, H) => rect((x - .5) * W, (.5 - y - h) * H, w * W, h * H, ink, d), cv = [frame(-1.0, -1.36, 2.0, 2.72, 1), S(.10, .07, .46, .045, 0, 3, 2, 2.72), S(.10, .135, .62, .012, 1, 2.4, 2, 2.72)], wb = (...a) => S(...a, 2.85, 2.0);
  for (const [y, n] of [[.21, 3], [.40, 4], [.64, 5]]) { cv.push(S(.10, y, .24, .022, 2, 3, 2, 2.72)); for (let i = 0; i < n; i++) cv.push(S(.10, y + .048 + i * .036, [.78, .64, .74, .52, .70][i], .010, 1, 2.4, 2, 2.72)); }
  return { w: [2.0, 2.85], a: cv, b: [frame(-1.425, -1, 2.85, 2, 1), line(-1.425, .83, 1.425, .83, 1), ...[.03, .055, .08].map(x => wb(x, .036, .014, .02, 2, 4)), wb(.05, .19, .40, .075, 0, 3), wb(.05, .295, .31, .075, 0, 3), wb(.05, .42, .34, .016, 1, 2), wb(.05, .455, .28, .016, 1, 2), wb(.05, .52, .15, .062, 2, 3), wb(.55, .17, .40, .42, 2, .85), wb(.05, .69, .275, .23, 1, .75), wb(.3625, .69, .275, .23, 2, .75), wb(.675, .69, .275, .23, 1, .75)],
    ink: ['#ffeed6', '#f28085', '#ff6b38'], go: ['#ff5c38', '#9e3de0'], back: ['#070510', '#4c0f08', '#260b4a'] };
};

/* EcoBit: the Earth, and a tree growing. Continents are rough outlines in [longitude, latitude] */
const LAND = [[[-17, 15], [-10, 30], [10, 37], [32, 31], [43, 12], [51, 11], [40, -5], [35, -22], [20, -35], [12, -17], [9, 4], [-8, 5]], [[-10, 37], [-9, 44], [0, 49], [8, 58], [6, 62], [25, 71], [60, 69], [100, 77], [140, 73], [179, 68], [163, 58], [142, 54], [130, 42], [122, 38], [121, 28], [108, 20], [106, 10], [98, 8], [94, 17], [88, 21], [80, 14], [77, 8], [72, 20], [66, 25], [57, 26], [58, 20], [45, 13], [35, 29], [36, 36], [27, 37], [22, 37], [14, 44], [16, 40], [10, 44], [0, 41], [-5, 36]], [[-168, 66], [-156, 71], [-125, 70], [-95, 72], [-82, 68], [-94, 60], [-80, 52], [-78, 60], [-64, 58], [-56, 51], [-66, 45], [-75, 38], [-81, 31], [-81, 25], [-90, 30], [-97, 26], [-95, 18], [-87, 21], [-84, 10], [-78, 8], [-95, 15], [-106, 22], [-117, 33], [-124, 41], [-124, 49], [-135, 58], [-152, 59], [-165, 55]], [[-80, 9], [-72, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -16], [-48, -27], [-58, -38], [-66, -47], [-69, -54], [-74, -50], [-71, -30], [-70, -18], [-81, -5]], [[114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [147, -20], [153, -28], [149, -38], [140, -37], [131, -32], [116, -35]], [[-55, 60], [-42, 60], [-20, 70], [-18, 80], [-45, 83], [-68, 77]], [[96, 5], [104, -5], [115, -8], [118, 2], [109, 2]], [[131, 32], [136, 34], [141, 37], [145, 44], [140, 42], [136, 36]], [[-6, 50], [1, 52], [-3, 58], [-6, 56]], [[44, -16], [50, -15], [47, -25], [44, -23]], [[167, -46], [174, -41], [178, -38], [173, -35], [172, -43]]];
ART.ecobit = () => {
  const Q = 1.24, ball = (lat, lon, q = Q) => [Math.cos(lat) * Math.sin(lon) * q, Math.sin(lat) * q, Math.cos(lat) * Math.cos(lon) * q], earth = [
    [7.4, () => { for (;;) { const la = Math.asin(R() * 2 - 1), lo = R() * TAU - Math.PI, a = la * 57.2958, o = lo * 57.2958; if (a < -66 || LAND.some(P => inside(P, o, a))) return [...ball(la, lo), a > 66 || a < -66 ? 0 : R() < .22 ? 3 : 1, 1]; } }],
    [1.5, () => [...ball(Math.asin(R() * 2 - 1), R() * TAU), 2, 1]],                                                                   // thin sea
    [.5, () => { const la = (Math.floor(R() * 5) - 2) * .5236; return [...ball(la, R() * TAU), 2, 1]; }], ring(0, 0, Q + .012, 1, 5.5, .022), ring(0, 0, Q + .075, 2, 1.3, .05)];
  const tree = [], leaf = []; const grow = (x, y, a, l, t, n) => { const u = x + Math.cos(a) * l, v = y + Math.sin(a) * l; tree.push(line(x, y, u, v, 4, 2.4, t)); if (n < 3) leaf.push([u, v, n]); if (!n) return; for (const [d, k] of n > 3 ? [[-.46, .76], [.42, .80], [.04, .72]] : [[-.52, .76], [.50, .78]]) grow(u, v, a + d + (R() - .5) * .16, l * k, t * .64, n - 1); };
  grow(0, -1.22, Math.PI / 2, .60, .105, 5); for (const [x, y, n] of leaf) tree.push(disc(x, y, .085 + n * .012, R() < .34 ? 3 : 1, .62)); const top = leaf.map(l => [l[0], l[1]]);
  for (let i = 0; i < 9; i++) { const p = top[R() * top.length | 0]; tree.push(disc(p[0], p[1], .036, 5, 7, 4)); }
  tree.push([.34, () => { const p = top[R() * top.length | 0]; return [p[0], p[1], 0, 3, 5]; }], [.55, () => { const a = R() * TAU, q = Math.sqrt(R()); return [Math.cos(a) * q * 1.12, -1.26 + Math.sin(a) * q * .10, Math.sin(a) * q * .5, R() < .3 ? 3 : 1, 0]; }]);
  return { w: [2.6, 2.7], yaw: [.18, -.22], size: [1, .98], a: earth, b: tree, ink: ['#f2fff6', '#5bd98a', '#4aa8e8', '#b6f09a', '#c9a27a', '#ffb04d'], go: ['#5bd98a', '#c8f56a'], back: ['#040a0c', '#073a4a', '#0d4522'] };
};

/* Emberhold: one furnace keeps a village warm */
ART.emberhold = () => {
  const tw = [], win = (x, y, w, h) => tw.push(rect(x, y, w, h, 2, 4.5, 4));
  for (const [y, w1, w2, h] of [[-1.32, .86, .74, .62], [-.70, .60, .54, .74], [.04, .50, .46, .60]]) { const P = [[-w1, y], [w1, y], [w2, y + h], [-w2, y + h]]; tw.push(...edge(P, 1, 1.3, .018), poly(P, 5, .26)); for (let i = 1; i < 5; i++) tw.push(line(-w1 + (w1 - w2) * i / 5, y + h * i / 5, w1 - (w1 - w2) * i / 5, y + h * i / 5, 1, .45, .010)); }
  for (const [x, y, w, h] of [[-.94, -.74, 1.88, .07], [-.66, .0, 1.32, .07], [-.60, .62, 1.20, .09]]) tw.push(rect(x, y, w, h, 1, 1.9));
  for (const x of [-.52, -.29, .22, .45]) tw.push(...frame(x - .05, .70, .12, .46, 1, 1.2), poly([[x - .05, .70], [x + .07, .70], [x + .07, 1.16], [x - .05, 1.16]], 1, .7));
  for (const x of [-.40, -.13, .13, .40]) win(x - .035, -.52, .07, .36); for (const x of [-.26, 0, .26]) win(x - .03, .18, .06, .28); for (const x of [-.55, 0, .55]) win(x - .07, -1.18, .14, .24);
  tw.push(ring(0, -.86 + .02, .13, 0, 1.6), [.85, () => [(R() + R() - 1) * .30, .74 + R() * .16, (R() - .5) * .2, R() < .35 ? 3 : 2, 2]], [.12, () => [(R() - .5) * .36, 1.10, 0, 5, 2]], line(-1.25, -1.33, 1.25, -1.33, 0, 1.5, .03));
  const v = [], M = [[-1.5, -.12], [-1.12, .42], [-.88, .18], [-.42, .86], [-.08, .40], [.22, .62], [.62, .10], [.95, .50], [1.5, -.14]]; v.push(...edge(M, 1, .9, .014, true), ...[[-1.12, .42], [-.42, .86], [.22, .62], [.95, .50]].map(([x, y]) => poly([[x, y], [x - .17, y - .24], [x - .05, y - .17], [x + .05, y - .26], [x + .16, y - .20]], 0, .9)));
  for (const [x, y, w, h] of [[-1.38, -.92, .58, .34], [-.62, -1.08, .74, .42], [.30, -.94, .56, .34], [.84, -1.12, .62, .40], [-.02, -.58, .40, .24], [-1.02, -.50, .42, .25]]) {
    const P = [[x - .07, y + h], [x + w / 2, y + h + w * .52], [x + w + .07, y + h]]; v.push(...edge([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 1, 1, .013), poly(P, 0, 1.25), ...edge(P, 0, 1.3, .016), rect(x + w * .72, y + h + w * .16, .055, w * .34, 1, 2), [.045, () => [x + w * .72 + .03, y + h + w * .5, 0, 5, 2]]);
    for (const q of w > .5 ? [.18, .58] : [.36]) v.push(rect(x + w * q, y + h * .30, w * .22, h * .40, 2, 4.2, 4)); }
  v.push([.5, () => [(R() - .5) * 3.1, -1.16 + (R() + R() - 1) * .07 - R() * .1, 0, 0, 0]], [.42, () => [(R() - .5) * 3.1, 1.15 - R() * .4, (R() - .5) * 1.2, 0, 5]]);
  return { w: [2.5, 3.0], size: [.94, .80], dy: [0, .10], a: tw, b: v, ink: ['#eef5ff', '#7fa6dc', '#ff9a3d', '#ffe0a3', '#ffb04d', '#54698f'], go: ['#ff7a2a', '#ffc069'], back: ['#05070f', '#4a1c06', '#0c2450'] };
};

/* Titanic: the ship, and its passengers as data: 314 women, 577 men, one small disc each, the survivors bright (233 and 109) */
ART.titanic = () => {
  const sh = [], H = [[-1.62, -.28], [1.70, -.20], [1.52, -.74], [-1.34, -.74], [-1.52, -.52]]; sh.push(...edge(H, 0, 1.3, .018), poly(H, 5, .34), line(-1.55, -.40, 1.64, -.33, 1, 1.4, .014));
  for (let i = 0; i < 26; i++) sh.push(disc(-1.36 + i * .112, -.50 + i * .0016, .014, 3, 8, 4)); for (let i = 0; i < 20; i++) sh.push(disc(-1.18 + i * .125, -.61, .012, 3, 8, 4));
  for (const [x, y, w, h] of [[-1.08, -.25, 2.12, .11], [-.94, -.14, 1.84, .10], [-.80, -.04, 1.52, .08]]) { sh.push(...frame(x, y, w, h, 0, 1)); for (let i = 0; i < w / .10 - 1; i++) sh.push(rect(x + .05 + i * .10, y + h * .3, .045, h * .4, 3, 3.4, 4)); }
  for (const x of [-.62, -.22, .18, .58]) { const P = [[x, .04], [x + .17, .04], [x + .13, .56], [x - .04, .56]]; sh.push(poly(P, 4, 1.15), ...edge(P, 0, 1), poly([[x - .034, .47], [x + .135, .47], [x + .13, .56], [x - .04, .56]], 0, 1.6), [x < .5 ? .11 : .02, () => [x + .045 + (R() - .5) * .12, .57, 0, 5, 2]]); }
  sh.push(line(-1.24, -.26, -1.30, .72, 0, 1.2, .012), line(1.20, -.22, 1.14, .74, 0, 1.2, .012), line(-1.30, .70, -.62, .56, 1, .5, .007), line(1.14, .72, .62, .56, 1, .5, .007), line(-1.30, .70, -1.60, -.26, 1, .5, .007), line(1.14, .72, 1.68, -.18, 1, .5, .007));
  for (let i = 0; i < 6; i++) sh.push([.17 - i * .014, () => { const x = (R() - .5) * (3.6 - i * .12); return [x, -.78 - i * .085 + (R() - .5) * .014, 0, i % 2 ? 2 : 1, 3]; }]);
  const d = [], P = .066, rows = 23, block = (x, n, live) => { for (let i = 0; i < n; i++) d.push(disc(x + Math.floor(i / rows) * P, -.72 + (i % rows) * P, .022, i < live ? 1 : 5, i < live ? 3.2 : 1.5, 0)); };
  block(-1.36, 314, 233); block(-1.36 + 15.4 * P, 577, 109); d.push(line(-1.42, -.80, -1.36 + 13.6 * P, -.80, 0, 1.4), line(-1.42 + 15.4 * P, -.80, -1.36 + 40.9 * P, -.80, 0, 1.4));
  return { n: 60000, y: 250, w: [3.3, 2.75], size: [.78, .92], dy: [.24, .10], a: sh, b: d, ink: ['#ecfaff', '#5cc8e8', '#2f7fc4', '#ffe2a8', '#f0a060', '#5f7690'], go: ['#5cc8e8', '#3f86ff'], back: ['#040a12', '#083a52', '#0a2560'] };
};

/* the engine */
const N = 9000, REST = 4.2, GO = 2.6, VERT = `precision highp float;uniform float uT,uK,uP,uA;uniform vec2 uS,uC,uTw,uSz;uniform vec4 uD,uM;uniform vec3 uInk[6],uGo[2];attribute vec3 a,b;attribute vec4 r,c;varying vec4 col;
vec3 yaw(vec3 p,float a){float s=sin(a),k=cos(a);return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k);}
vec3 live(vec3 p,float f,inout float a){
  if(f>.5&&f<1.5){p=yaw(p,uT*.16);a*=mix(.07,1.,smoothstep(-.10,.45,p.z));}
  else if(f>1.5&&f<2.5){float k=fract(uT*(.16+r.z*.16)+r.w);p.y+=k*(.35+r.y*1.05);p.x+=sin(k*7.+r.y*30.)*.10*k+k*k*.16;a*=smoothstep(0.,.08,k)*(1.-k);}
  else if(f>2.5&&f<3.5)p.y+=sin(p.x*4.2+uT*1.3+p.y*9.)*.040+sin(p.x*9.+uT*2.1)*.014;
  else if(f>3.5&&f<4.5)a*=.45+.75*(.5+.5*sin(uT*1.7+floor(p.x*6.)*2.3+floor(p.y*6.)*4.1));
  else if(f>4.5){float k=fract(uT*(.05+r.z*.07)+r.w);p.y-=k*2.1;p.x+=sin(k*9.+r.y*20.)*.10;a*=smoothstep(0.,.1,k)*(1.-smoothstep(.8,1.,k));}
  return p;}
void main(){
  float k=clamp(uK*1.7-r.x*.7,0.,1.),e=k*k*(3.-2.*k),arc=sin(e*3.14159),aA=1.,aB=1.,h=step(.5,e);vec4 q=floor(c*255.+.5);                    // every grain leaves at its own moment
  vec3 A=yaw(live(a,q.z,aA)*uSz.x,uTw.x)+vec3(0.,uD.x,0.),B=yaw(live(b,q.w,aB)*uSz.y,uTw.y)+vec3(0.,uD.y,0.),p=mix(A,B,e);
  float w=arc*(.9+r.y*1.1),s=sin(w),n=cos(w);p.xy=mat2(n,s,-s,n)*p.xy*(1.+arc*(.12+r.w*.42));p.z+=arc*(r.z-.5)*2.6;                                    // on the way they turn round the middle
  p.y+=sin(uT*.6+p.x)*.022;vec2 d=p.xy-uM.xy;float t=exp(-dot(d,d)*3.)*uM.z;p.xy+=normalize(d+vec2(.001))*t*.42;                               // a finger parts the dust
  float z=10./(10.-p.z);gl_Position=vec4(uC+p.xy*uS*z,0.,1.);
  col=vec4(mix(mix(uInk[int(q.x)],uInk[int(q.y)],h),mix(uGo[0],uGo[1],e),arc),min(1.,mix(mix(aA,aB,h),1.,arc)*mix(1.,.62,arc)*(.62+.38*r.w)+t*.3)*uA);
  col.a*=1.-smoothstep(.86,1.,abs(gl_Position.y));
  gl_PointSize=uP*(1.05+r.y*.85+arc*.5)*z;}`, FRAG = 'precision mediump float;varying vec4 col;void main(){float a=col.a*smoothstep(.5,.16,length(gl_PointCoord-.5));gl_FragColor=vec4(col.rgb*a,a);}';
const rgb = h => { const v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
const made = {}; let list = [], raf = 0, last = 0, slow = 0, share = 1, half = false, odd = false, fine = 1.5, looked = 0;                // half: a slow phone draws every second frame, share: how much of the dust is drawn, fine: canvas px per screen px
/* one project: its drawings as numbers, its canvas and its context. Made once, then kept */
function build(id) {
  if (made[id]) return made[id]; const o = ART[id](), A = pour(all(o.a)), B = pour(all(o.b)), D = new ArrayBuffer(N * 32), f = new Float32Array(D), u = new Uint8Array(D);
  for (let i = 0; i < N; i++) { const p = A(), q = B(), j = i * 8, k = i * 32 + 24; f.set([p[0], p[1], p[2] + (R() - .5) * .04, q[0], q[1], q[2] + (R() - .5) * .04], j); for (let n = 0; n < 4; n++) u[k + n] = R() * 256; u[k + 4] = p[3]; u[k + 5] = q[3]; u[k + 6] = p[4]; u[k + 7] = q[4]; }
  const cv = document.createElement('canvas'), m = made[id] = { id, o, D, cv, gl: null, U: null, w: 0, h: 0, ms: 0, touch: [0, 0, -1e4] }; cv.setAttribute('aria-hidden', 'true');
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); m.U = null; }); cv.addEventListener('webglcontextrestored', () => { ready(m); kick(); }); m.gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); ready(m); return m;
}
function ready(m) {
  const g = m.gl, o = m.o; if (!g || g.isContextLost()) return; const p = g.createProgram(); [[g.VERTEX_SHADER, VERT], [g.FRAGMENT_SHADER, FRAG]].forEach(([t, s]) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); }); ['a', 'b', 'r', 'c'].forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p);
  // the graphics chip prepares the program in the background; the page never waits for it
  const X = g.getExtension('KHR_parallel_shader_compile'), wait = () => g.isContextLost() ? 0 : X && !g.getProgramParameter(p, X.COMPLETION_STATUS_KHR) ? setTimeout(wait, 25) : link(m, g, o, p); wait();
}
function link(m, g, o, p) {
  if (!g.getProgramParameter(p, g.LINK_STATUS)) return console.warn('dust off:', g.getAttachedShaders(p).map(x => g.getShaderInfoLog(x)).join(' ') || g.getProgramInfoLog(p));
  g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, m.D, g.STATIC_DRAW); [[3, g.FLOAT, false, 0], [3, g.FLOAT, false, 12], [4, g.UNSIGNED_BYTE, true, 24], [4, g.UNSIGNED_BYTE, true, 28]].forEach(([n, t, s, at], i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, s, 32, at); });
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.clearColor(0, 0, 0, 0); const U = {}; for (const n of ['uT', 'uK', 'uP', 'uA', 'uS', 'uC', 'uTw', 'uSz', 'uD', 'uM', 'uInk', 'uGo']) U[n] = g.getUniformLocation(p, n);
  const ink = [...o.ink]; while (ink.length < 6) ink.push(o.ink[0]); g.uniform3fv(U.uInk, ink.flatMap(rgb)); g.uniform3fv(U.uGo, o.go.flatMap(rgb)); g.uniform2f(U.uSz, ...(o.size || [1, 1])); g.uniform4f(U.uD, ...(o.dy || [0, 0]), 0, 0); m.U = U; m.cv.width = m.cv.height = 1; for (const l of list) if (l.m === m) { draw(l, performance.now()); kick(); }
}
/* l: one place on the page. { el, id, gap, w, h, x, y, s } = the box, its project, where the drawing goes: middle and px per unit */
function draw(l, now) {
  const m = l.m; if (!m?.U || !l.w || m.cv.parentNode !== l.el) return; const g = m.gl, U = m.U, q = Math.min(devicePixelRatio || 1, fine), W = Math.round(l.w * q), H = Math.round(l.h * q), t = RM ? 3 : now / 1000 + 2; if (m.cv.width !== W || m.cv.height !== H) { m.cv.width = W; m.cv.height = H; g.viewport(0, 0, W, H); }
  const c = (t + l.k * 1.7) % (2 * (REST + GO)), k = c < REST ? 0 : c < REST + GO ? (c - REST) / GO : c < 2 * REST + GO ? 1 : 1 - (c - 2 * REST - GO) / GO, age = (now - m.touch[2]) / 1000, y = m.o.yaw || [.3, -.3];
  g.uniform1f(U.uT, t); g.uniform1f(U.uK, RM ? 0 : k); g.uniform1f(U.uP, q * l.s / 62 * (share < 1 ? 1.2 : 1)); g.uniform1f(U.uA, 1); g.uniform2f(U.uS, 2 * l.s / l.w, 2 * l.s / l.h); g.uniform2f(U.uC, 2 * l.x / l.w - 1, 1 - 2 * l.y / l.h); g.uniform2f(U.uTw, y[0] * .8 * Math.sin(t * .42), y[1] * .8 * Math.sin(t * .42 + 1)); g.uniform4f(U.uM, (m.touch[0] - l.x) / l.s, (l.y - m.touch[1]) / l.s, age < 1.6 ? Math.sin(Math.min(1, age / .25) * Math.PI / 2) * (1 - age / 1.6) : 0, 0);
  g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, N * share | 0);
}
// the canvas is only as tall as the drawing needs, so there is less to paint; the dust fades at its edges
function fit(l) {
  l.w = l.el.clientWidth; l.h = l.el.clientHeight; l.x = l.w / 2; const o = l.m?.o, wide = o ? Math.max(...o.w) : 3; let h;
  l.top = 0; if (l.gap) { h = l.gap.offsetHeight; l.top = Math.max(0, l.gap.offsetTop - 58); l.h = Math.min(l.h, l.gap.offsetTop + h + 58) - l.top; l.y = l.gap.offsetTop + h / 2 - l.top; if (l.m) { l.m.cv.style.top = l.top + 'px'; l.m.cv.style.height = l.h + 'px'; } } else { h = l.h * .66; l.y = l.h * .56; } l.s = Math.min(h / 2.95, l.w * .90 / wide, 105); draw(l, performance.now());
}
// a card that lies under the next one rests. Looked up four times a second, never on every frame
const under = () => list.forEach((l, i) => { const n = list[i + 1]; l.under = false; if (!l.on || !n?.on) return; const a = l.el.getBoundingClientRect(), b = n.el.getBoundingClientRect(); l.under = Math.abs(b.top - a.top) < 26 && Math.abs(b.left - a.left) < 26; });
function tick(now) {
  raf = 0; const d = now - last; if (d < 12) return kick(); last = now;                                          // 60 a second is enough, also on a 120 Hz screen
  if (d > 24 && d < 200) { if (++slow > 45) { slow = 0; if (!half) half = true; else if (share > .45) share *= .75; else if (fine > 1) fine = 1; } } else if (slow) slow -= .5;
  if (now - looked > 250) { looked = now; under(); } odd = !odd; if (!half || odd) for (const l of list) if (l.on && !l.under) draw(l, now); kick();
}
const kick = () => { if (!raf && !RM && list.some(l => l.on)) raf = requestAnimationFrame(tick); };
const eye = new IntersectionObserver(a => { a.forEach(e => { const l = list.find(l => l.el === e.target); if (l) l.on = e.isIntersecting; }); last = performance.now(); looked = 0; list.forEach(l => l.on && draw(l, last)); kick(); }, { rootMargin: '35% 0%' });
const ro = new ResizeObserver(a => a.forEach(e => { const l = list.find(l => l.el === e.target); if (l) fit(l); }));
function show(places) {
  eye.disconnect(); ro.disconnect(); list = places.filter(l => l.el && ART[l.id]).map((l, k) => ({ ...l, k, on: false, m: null })); const mine = list;
  const next = () => { if (list !== mine) return; const l = mine.find(l => !l.m); if (!l) return; try { l.m = build(l.id); } catch (e) { l.m = { cv: document.createElement('canvas') }; console.warn('dust off:', e); }
    l.el.querySelector(':scope>canvas')?.remove(); l.m.cv.style.cssText = ''; l.el.prepend(l.m.cv); l.el.classList.add('dust'); fit(l); eye.observe(l.el); ro.observe(l.el); if (l.m.gl) (l.gap ? l.el : l.el.parentElement).addEventListener('pointerdown', e => { const b = l.el.getBoundingClientRect(); l.m.touch = [e.clientX - b.left, e.clientY - b.top - l.top, performance.now()]; }, { passive: true });
    made[mine.find(l => !l.m)?.id] ? next() : setTimeout(next, 30); };                                                   // all are ready within a moment after the page opens, long before they are scrolled to
  next();
}
return { put(el) { show(el ? [{ el, id: el.dataset.scene }] : []); }, cards: show, get info() { return { half, share, fine, made: Object.keys(made), on: list.filter(l => l.on && !l.under).map(l => l.id) }; } };
})();
