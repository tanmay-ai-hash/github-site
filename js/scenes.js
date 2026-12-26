/* scenes.js: the five page-top scenes, all in one style. Two drawings made of light stand left and right of the title,
   and particles stream from the first into the second: code into a neural network, a résumé into a site, and so on.
   A drawing is a list of strokes. Each stroke has a weight (how many particles it gets) and a function that places one: [x, y, z, ink, life]
   life: 0 still, 1 turns with the globe, 2 rises and fades, 3 rides the waves, 4 twinkles, 5 falls */
'use strict';
window.STAGE = window.STAGE || {};
(() => {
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

/* the engine: 1 unit is always 125 px, so every page gets the same size of drawing and the same fineness */
const PX = 125, VERT = `uniform float uT,uP,uXa,uXb,uYa,uYb,uTa,uTb,uSa,uSb;uniform vec2 uM;uniform vec3 uInk[6],uGo[2];attribute vec3 b;attribute vec4 r;attribute vec4 c;varying vec4 col;
vec3 yaw(vec3 p,float a){float s=sin(a),k=cos(a);return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k);}
vec3 live(vec3 p,float f,float side,inout float a){
  if(f>.5&&f<1.5){p=yaw(p,uT*.16);a*=mix(.07,1.,smoothstep(-.10,.45,p.z));}
  else if(f>1.5&&f<2.5){float k=fract(uT*(.16+r.z*.16)+r.w);p.y+=k*(.35+r.y*1.05);p.x+=sin(k*7.+r.y*30.)*.10*k+k*k*.16;a*=smoothstep(0.,.08,k)*(1.-k);}
  else if(f>2.5&&f<3.5)p.y+=sin(p.x*4.2+uT*1.3+p.y*9.)*.040+sin(p.x*9.+uT*2.1)*.014;
  else if(f>3.5&&f<4.5)a*=.45+.75*(.5+.5*sin(uT*1.7+floor(p.x*6.)*2.3+floor(p.y*6.)*4.1));
  else if(f>4.5){float k=fract(uT*(.05+r.z*.07)+r.w);p.y-=k*2.1;p.x+=sin(k*9.+r.y*20.)*.10;a*=smoothstep(0.,.1,k)*smoothstep(1.,.8,k);}
  return p;}
void main(){
  float k=fract(uT*.045+r.x),go=smoothstep(.34,.70,k+(r.y-.5)*.08),e=go*go*(3.-2.*go),aA=1.,aB=1.;                         // rest on the first, travel, rest on the second
  vec3 A=yaw(live(position,c.z,-1.,aA)*uSa,uTa+uM.x*.12)+vec3(-uXa,uYa,0.),B=yaw(live(b,c.w,1.,aB)*uSb,uTb+uM.x*.12)+vec3(uXb,uYb,0.),p=mix(A,B,e);
  float arc=sin(e*3.14159),lane=r.z<.5?-1.:1.;p.y+=arc*(lane<0.?-1.35-r.w*.55:1.05+r.w*.75)+sin(uT*.7+r.w*20.+e*9.)*.10*arc;p.z+=arc*(-1.6+r.y*2.6);p.x+=sin(uT*.5+r.z*30.)*.12*arc;
  p.y+=sin(uT*.6+position.x)*.022*(1.-arc)+uM.y*.05;
  vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float fade=smoothstep(0.,.07,k)*smoothstep(1.,.93,k);
  col=vec4(mix(mix(uInk[int(c.x)],uInk[int(c.y)],step(.5,e)),mix(uGo[0],uGo[1],e),arc),fade*mix(mix(aA,aB,step(.5,e)),1.,arc)*mix(.86,.55,arc)*(.6+.4*r.w));
  gl_PointSize=uP*(1.25+r.y*.95+arc*.7)*10./-v.z;}`;
const make = (T, o) => {
  const N = o.n || 52000, scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 2, .1, 60), A = pour(all(o.a)), B = pour(all(o.b));
  const a = new Float32Array(N * 3), b = new Float32Array(N * 3), r = new Float32Array(N * 4), c = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const p = A(), q = B(); a.set([p[0], p[1], p[2] + (R() - .5) * .04], i * 3); b.set([q[0], q[1], q[2] + (R() - .5) * .04], i * 3); r.set([R(), R(), R(), R()], i * 4); c.set([p[3], q[3], p[4], q[4]], i * 4); }
  const g = new T.BufferGeometry(); for (const [n, d, s] of [['position', a, 3], ['b', b, 3], ['r', r, 4], ['c', c, 4]]) g.setAttribute(n, new T.BufferAttribute(d, s));
  const rgb = h => { const v = parseInt(h.slice(1), 16); return new T.Vector3((v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255); }, val = v => ({ value: v }), ink = [...o.ink]; while (ink.length < 6) ink.push(o.ink[0]);
  const u = { uT: val(0), uP: val(1), uXa: val(4), uXb: val(4), uYa: val(0), uYb: val(0), uTa: val(o.yaw?.[0] ?? .46), uTb: val(o.yaw?.[1] ?? -.42), uSa: val(1), uSb: val(1), uM: val(new T.Vector2()), uInk: val(ink.map(rgb)), uGo: val(o.go.map(rgb)) };
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: VERT, fragmentShader: 'varying vec4 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col.rgb,col.a*smoothstep(.5,.12,d));}' })); m.frustumCulled = false; scene.add(m);
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uT: u.uT, uC: val(o.back.map(rgb)), uY: val(.6) }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',      // two soft lights, one behind each drawing
    fragmentShader: 'uniform float uT,uY;uniform vec3 uC[3];varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){float w=sin(uT*.13)*.03;vec3 c=uC[0]+uC[1]*exp(-length((u-vec2(.14+w,uY))*vec2(2.5,1.9))*2.1)+uC[2]*exp(-length((u-vec2(.86-w,uY))*vec2(2.5,1.9))*2.1);gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.);}' })); back.frustumCulled = false; back.renderOrder = -1; scene.add(back);
  const y = o.y || 268;
  return { scene, camera, update(t, dt, s) {
    const half = s.h / PX / 2, wide = s.w / PX / 2, fit = Math.min(1, Math.max(.62, wide / 5.76)); camera.fov = Math.atan(half / 10) * 360 / Math.PI; camera.updateProjectionMatrix();
    u.uT.value = t; u.uP.value = Math.min(1.5, window.devicePixelRatio || 1) * Math.min(1.25, 1 / fit); u.uM.value.set(s.mx, s.my); u.uSa.value = fit * (o.size?.[0] || 1); u.uSb.value = fit * (o.size?.[1] || 1);
    u.uXa.value = Math.min(4.7, wide - .32 - o.w[0] / 2 * u.uSa.value); u.uXb.value = Math.min(4.7, wide - .32 - o.w[1] / 2 * u.uSb.value); u.uYa.value = half - y / PX + (o.dy?.[0] || 0); u.uYb.value = half - y / PX + (o.dy?.[1] || 0); back.material.uniforms.uY.value = 1 - y / s.h;
    camera.position.set(s.mx * .55, s.my * .25 - s.scroll * .5, 10 - s.scroll * 3.4); camera.lookAt(0, -s.scroll * .5, 0);
  } };
};

/* DevFolio: a résumé becomes a website */
STAGE.sheets = T => {
  const S = (x, y, w, h, ink, d, W, H) => rect((x - .5) * W, (.5 - y - h) * H, w * W, h * H, ink, d), cv = [frame(-1.0, -1.36, 2.0, 2.72, 1), S(.10, .07, .46, .045, 0, 3, 2, 2.72), S(.10, .135, .62, .012, 1, 2.4, 2, 2.72)], wb = (...a) => S(...a, 2.85, 2.0);
  for (const [y, n] of [[.21, 3], [.40, 4], [.64, 5]]) { cv.push(S(.10, y, .24, .022, 2, 3, 2, 2.72)); for (let i = 0; i < n; i++) cv.push(S(.10, y + .048 + i * .036, [.78, .64, .74, .52, .70][i], .010, 1, 2.4, 2, 2.72)); }
  return make(T, { w: [2.0, 2.85], a: cv, b: [frame(-1.425, -1, 2.85, 2, 1), line(-1.425, .83, 1.425, .83, 1), ...[.03, .055, .08].map(x => wb(x, .036, .014, .02, 2, 4)), wb(.05, .19, .40, .075, 0, 3), wb(.05, .295, .31, .075, 0, 3), wb(.05, .42, .34, .016, 1, 2), wb(.05, .455, .28, .016, 1, 2), wb(.05, .52, .15, .062, 2, 3), wb(.55, .17, .40, .42, 2, .85), wb(.05, .69, .275, .23, 1, .75), wb(.3625, .69, .275, .23, 2, .75), wb(.675, .69, .275, .23, 1, .75)],
    ink: ['#ffeed6', '#f28085', '#ff6b38'], go: ['#ff5c38', '#9e3de0'], back: ['#070510', '#4c0f08', '#260b4a'] });
};

/* landing: the name is the subject. Dust leaves its letters and settles into an orbit round it; then two comets of light keep circling the name */
STAGE.galaxy = T => {
  const N = 26000, scene = new T.Scene(), camera = new T.PerspectiveCamera(35, 2, .1, 60), a = new Float32Array(N * 3), nm = new Float32Array(N * 3), r = new Float32Array(N * 4), val = v => ({ value: v }), u = { uT: val(0), uIn: val(0), uP: val(1), uY: val(.4), uW: val(5.7), uH: val(2.75), uM: val(new T.Vector2(99, 99)) };
  for (let i = 0; i < N; i++) { const g = R() + R() + R() - 1.5, line = R() < .42; a.set([R() * TAU, line ? g * .13 : g, line ? g * .1 : R() - .5], i * 3); r.set([R(), R(), R(), R()], i * 4); }      // angle, distance from the orbit, height: under half of them draw the orbit itself, the rest are loose dust
  const g = new T.BufferGeometry(), src = new T.BufferAttribute(nm, 3); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('n', src); g.setAttribute('r', new T.BufferAttribute(r, 4));
  const ORBIT = `vec3 orbit(float an,float d,float z){return vec3(cos(an)*(uW*.88+d*.95),sin(an)*(uH+d*.60)+cos(an)*.50+uY,sin(an)*-2.1+z*.5);}float turn(float a){return mod(a,6.28318);}`;
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: `uniform float uT,uIn,uP,uY,uW,uH;uniform vec2 uM;attribute vec3 n;attribute vec4 r;varying float al;varying vec3 c;${ORBIT}
    void main(){float an=position.x+uT*(.030+.012*r.y);vec3 q=orbit(an,position.y,position.z);
      float k=clamp(uIn*1.7-r.x*.70,0.,1.),e=1.-pow(1.-k,3.);                                                   // each grain leaves its letter at its own moment, bowing outwards on the way
      vec3 p=mix(n,q,e);p.xy+=normalize(n.xy-vec2(0.,uY)+vec2(.001))*sin(e*3.14159)*(.5+r.y*1.1);p.z+=sin(e*3.14159)*(r.z-.35)*3.;
      vec2 dm=p.xy-uM;float near=exp(-dot(dm,dm)*1.6)*e;p.xy+=normalize(dm+vec2(.001))*near*.34;                  // the pointer parts the dust
      float h=uT*.42,d1=turn(h-an),d2=turn(h+3.14159-an),tail=exp(-d1*2.6)+exp(-d2*3.6)*.75,fit=exp(-position.y*position.y*(9.-6.*r.w));tail*=mix(.25,1.,fit)*e;      // two comets, opposite each other, with long tails
      vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=uP*(1.15+r.w*r.w*1.35+tail*1.5+near)*10./-v.z;
      float rest=(.10+.34*r.w*r.w)*(.72+.28*sin(uT*.6+r.y*40.)),out_=(1.-e)*step(.001,k)*.85;
      al=clamp(rest*e+tail*.85+out_+near*.35,0.,1.);c=mix(mix(vec3(.36,.58,1.),vec3(.78,.87,1.),r.z*r.z),vec3(.90,.95,1.),clamp(tail*.9+out_,0.,1.));}`, fragmentShader: 'varying float al;varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,al*smoothstep(.5,.1,d));}' })); m.frustumCulled = false; scene.add(m);
  // the comets' heads: a small bright point in a soft glow
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3)); hg.setAttribute('w', new T.BufferAttribute(new Float32Array([0, Math.PI]), 1));
  const heads = new T.Points(hg, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: `uniform float uT,uIn,uP,uY,uW,uH;attribute float w;varying float al;${ORBIT}void main(){vec4 v=modelViewMatrix*vec4(orbit(uT*.42+w,0.,0.),1.);gl_Position=projectionMatrix*v;gl_PointSize=uP*(w>1.?74.:96.)*10./-v.z;al=smoothstep(.62,1.,uIn)*(w>1.?.62:.9);}`,
    fragmentShader: 'varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;float g=pow(max(1.-d,0.),3.)*.50+smoothstep(.075,.02,d);gl_FragColor=vec4(mix(vec3(.36,.60,1.),vec3(1.),smoothstep(.2,.0,d)),g*al);}' })); heads.frustumCulled = false; scene.add(heads);
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uV: val(.56), uIn: u.uIn, uA: val(1.6), uT: u.uT }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: 'uniform float uV,uIn,uA,uT;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 q=(u-vec2(.5,uV))*vec2(uA,1.35);float d=length(q);vec3 c=vec3(.014,.022,.046)+vec3(.050,.125,.330)*exp(-d*d*4.6)*(.35+.65*uIn)*(1.+.10*sin(uT*.5))+vec3(.020,.045,.120)*exp(-d*1.7);gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1.);}' })); back.frustumCulled = false; back.renderOrder = -1; scene.add(back);
  // where the letters are: the name is drawn once, small, and read back
  const letters = s => {
    const e = $('.hero .name [data-line]') || $('.hero .name'); if (!e) return; const b = e.getBoundingClientRect(), st = getComputedStyle(e), k = .5, c = document.createElement('canvas'); c.width = Math.ceil(b.width * k); c.height = Math.ceil(b.height * k); const x = c.getContext('2d', { willReadFrequently: true });
    x.font = `${st.fontWeight} ${parseFloat(st.fontSize) * k}px ${st.fontFamily}`; x.letterSpacing = parseFloat(st.letterSpacing) * k + 'px'; x.textBaseline = 'middle'; x.fillText(e.textContent.trim(), 0, c.height / 2); const d = x.getImageData(0, 0, c.width, c.height).data, on = []; for (let i = 0; i < c.width * c.height; i++) if (d[i * 4 + 3] > 120) on.push(i); if (!on.length) return;
    for (let i = 0; i < N; i++) { const q = on[R() * on.length | 0]; nm[i * 3] = (b.left + (q % c.width + R()) / k - s.w / 2) / PX; nm[i * 3 + 1] = (s.h / 2 - (b.top + scrollY + (Math.floor(q / c.width) + R()) / k)) / PX; nm[i * 3 + 2] = 0; } src.needsUpdate = true;
  };
  let t0 = null, hw = 0, hh = 0;
  return { scene, camera, soft: true, update(t, dt, s) {
    if (t0 === null) { t0 = t; letters(s); } const half = s.h / PX / 2; hw = s.w / PX / 2; hh = half; camera.fov = Math.atan(half / 10) * 360 / Math.PI; camera.updateProjectionMatrix(); u.uT.value = t; u.uIn.value = clamp((t - t0) / 2.2); u.uP.value = Math.min(1.5, window.devicePixelRatio || 1); u.uW.value = hw; u.uY.value = half - 400 / PX; u.uH.value = Math.min(2.72, half - .30);
    if (pt.seen) u.uM.value.set((pt.px - s.w / 2) / PX, half - (pt.py + scrollY) / PX); else u.uM.value.set(99, 99);
    back.material.uniforms.uV.value = 1 - 378 / s.h; back.material.uniforms.uA.value = s.w / s.h; camera.position.set(s.mx * .22, s.my * .12 - s.scroll * .4, 10 - s.scroll * 2); camera.lookAt(0, -s.scroll * .4, 0);
  } };
};

/* EcoBit: the Earth, and a tree growing. Continents are rough outlines in [longitude, latitude] */
const LAND = [[[-17, 15], [-10, 30], [10, 37], [32, 31], [43, 12], [51, 11], [40, -5], [35, -22], [20, -35], [12, -17], [9, 4], [-8, 5]], [[-10, 37], [-9, 44], [0, 49], [8, 58], [6, 62], [25, 71], [60, 69], [100, 77], [140, 73], [179, 68], [163, 58], [142, 54], [130, 42], [122, 38], [121, 28], [108, 20], [106, 10], [98, 8], [94, 17], [88, 21], [80, 14], [77, 8], [72, 20], [66, 25], [57, 26], [58, 20], [45, 13], [35, 29], [36, 36], [27, 37], [22, 37], [14, 44], [16, 40], [10, 44], [0, 41], [-5, 36]], [[-168, 66], [-156, 71], [-125, 70], [-95, 72], [-82, 68], [-94, 60], [-80, 52], [-78, 60], [-64, 58], [-56, 51], [-66, 45], [-75, 38], [-81, 31], [-81, 25], [-90, 30], [-97, 26], [-95, 18], [-87, 21], [-84, 10], [-78, 8], [-95, 15], [-106, 22], [-117, 33], [-124, 41], [-124, 49], [-135, 58], [-152, 59], [-165, 55]], [[-80, 9], [-72, 12], [-60, 9], [-50, 1], [-35, -6], [-39, -16], [-48, -27], [-58, -38], [-66, -47], [-69, -54], [-74, -50], [-71, -30], [-70, -18], [-81, -5]], [[114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [147, -20], [153, -28], [149, -38], [140, -37], [131, -32], [116, -35]], [[-55, 60], [-42, 60], [-20, 70], [-18, 80], [-45, 83], [-68, 77]], [[96, 5], [104, -5], [115, -8], [118, 2], [109, 2]], [[131, 32], [136, 34], [141, 37], [145, 44], [140, 42], [136, 36]], [[-6, 50], [1, 52], [-3, 58], [-6, 56]], [[44, -16], [50, -15], [47, -25], [44, -23]], [[167, -46], [174, -41], [178, -38], [173, -35], [172, -43]]];
STAGE.planet = T => {
  const Q = 1.24, ball = (lat, lon, q = Q) => [Math.cos(lat) * Math.sin(lon) * q, Math.sin(lat) * q, Math.cos(lat) * Math.cos(lon) * q], earth = [
    [7.4, () => { for (;;) { const la = Math.asin(R() * 2 - 1), lo = R() * TAU - Math.PI, a = la * 57.2958, o = lo * 57.2958; if (a < -66 || LAND.some(P => inside(P, o, a))) return [...ball(la, lo), a > 66 || a < -66 ? 0 : R() < .22 ? 3 : 1, 1]; } }],
    [1.5, () => [...ball(Math.asin(R() * 2 - 1), R() * TAU), 2, 1]],                                                                   // thin sea
    [.5, () => { const la = (Math.floor(R() * 5) - 2) * .5236; return [...ball(la, R() * TAU), 2, 1]; }], ring(0, 0, Q + .012, 1, 5.5, .022), ring(0, 0, Q + .075, 2, 1.3, .05)];
  const tree = [], leaf = []; const grow = (x, y, a, l, t, n) => { const u = x + Math.cos(a) * l, v = y + Math.sin(a) * l; tree.push(line(x, y, u, v, 4, 2.4, t)); if (n < 3) leaf.push([u, v, n]); if (!n) return; for (const [d, k] of n > 3 ? [[-.46, .76], [.42, .80], [.04, .72]] : [[-.52, .76], [.50, .78]]) grow(u, v, a + d + (R() - .5) * .16, l * k, t * .64, n - 1); };
  grow(0, -1.22, Math.PI / 2, .60, .105, 5); for (const [x, y, n] of leaf) tree.push(disc(x, y, .085 + n * .012, R() < .34 ? 3 : 1, .62)); const top = leaf.map(l => [l[0], l[1]]);
  for (let i = 0; i < 9; i++) { const p = top[R() * top.length | 0]; tree.push(disc(p[0], p[1], .036, 5, 7, 4)); }
  tree.push([.34, () => { const p = top[R() * top.length | 0]; return [p[0], p[1], 0, 3, 5]; }], [.55, () => { const a = R() * TAU, q = Math.sqrt(R()); return [Math.cos(a) * q * 1.12, -1.26 + Math.sin(a) * q * .10, Math.sin(a) * q * .5, R() < .3 ? 3 : 1, 0]; }]);
  return make(T, { w: [2.6, 2.7], yaw: [.18, -.22], size: [1, .98], a: earth, b: tree, ink: ['#f2fff6', '#5bd98a', '#4aa8e8', '#b6f09a', '#c9a27a', '#ffb04d'], go: ['#5bd98a', '#c8f56a'], back: ['#040a0c', '#073a4a', '#0d4522'] });
};

/* Emberhold: one furnace keeps a village warm */
STAGE.frost = T => {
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
  return make(T, { w: [2.5, 3.0], size: [.94, .80], dy: [0, .10], a: tw, b: v, ink: ['#eef5ff', '#7fa6dc', '#ff9a3d', '#ffe0a3', '#ffb04d', '#54698f'], go: ['#ff7a2a', '#ffc069'], back: ['#05070f', '#4a1c06', '#0c2450'] });
};

/* Titanic: the ship, and its passengers as data: 314 women, 577 men, one small disc each, the survivors bright (233 and 109) */
STAGE.sea = T => {
  const sh = [], H = [[-1.62, -.28], [1.70, -.20], [1.52, -.74], [-1.34, -.74], [-1.52, -.52]]; sh.push(...edge(H, 0, 1.3, .018), poly(H, 5, .34), line(-1.55, -.40, 1.64, -.33, 1, 1.4, .014));
  for (let i = 0; i < 26; i++) sh.push(disc(-1.36 + i * .112, -.50 + i * .0016, .014, 3, 8, 4)); for (let i = 0; i < 20; i++) sh.push(disc(-1.18 + i * .125, -.61, .012, 3, 8, 4));
  for (const [x, y, w, h] of [[-1.08, -.25, 2.12, .11], [-.94, -.14, 1.84, .10], [-.80, -.04, 1.52, .08]]) { sh.push(...frame(x, y, w, h, 0, 1)); for (let i = 0; i < w / .10 - 1; i++) sh.push(rect(x + .05 + i * .10, y + h * .3, .045, h * .4, 3, 3.4, 4)); }
  for (const x of [-.62, -.22, .18, .58]) { const P = [[x, .04], [x + .17, .04], [x + .13, .56], [x - .04, .56]]; sh.push(poly(P, 4, 1.15), ...edge(P, 0, 1), poly([[x - .034, .47], [x + .135, .47], [x + .13, .56], [x - .04, .56]], 0, 1.6), [x < .5 ? .11 : .02, () => [x + .045 + (R() - .5) * .12, .57, 0, 5, 2]]); }
  sh.push(line(-1.24, -.26, -1.30, .72, 0, 1.2, .012), line(1.20, -.22, 1.14, .74, 0, 1.2, .012), line(-1.30, .70, -.62, .56, 1, .5, .007), line(1.14, .72, .62, .56, 1, .5, .007), line(-1.30, .70, -1.60, -.26, 1, .5, .007), line(1.14, .72, 1.68, -.18, 1, .5, .007));
  for (let i = 0; i < 6; i++) sh.push([.17 - i * .014, () => { const x = (R() - .5) * (3.6 - i * .12); return [x, -.78 - i * .085 + (R() - .5) * .014, 0, i % 2 ? 2 : 1, 3]; }]);
  const d = [], P = .066, rows = 23, block = (x, n, live) => { for (let i = 0; i < n; i++) d.push(disc(x + Math.floor(i / rows) * P, -.72 + (i % rows) * P, .022, i < live ? 1 : 5, i < live ? 3.2 : 1.5, 0)); };
  block(-1.36, 314, 233); block(-1.36 + 15.4 * P, 577, 109); d.push(line(-1.42, -.80, -1.36 + 13.6 * P, -.80, 0, 1.4), line(-1.42 + 15.4 * P, -.80, -1.36 + 40.9 * P, -.80, 0, 1.4));
  return make(T, { n: 60000, y: 250, w: [3.3, 2.75], size: [.78, .92], dy: [.24, .10], a: sh, b: d, ink: ['#ecfaff', '#5cc8e8', '#2f7fc4', '#ffe2a8', '#f0a060', '#5f7690'], go: ['#5cc8e8', '#3f86ff'], back: ['#040a12', '#083a52', '#0a2560'] });
};
})();
