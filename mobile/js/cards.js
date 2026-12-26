/* cards.js: the moving background of every project card, the same drawings and colours as the PC version (js/gl.js there).
   DevFolio: a wall of résumés that a light turns into websites. EcoBit: the height lines of a map. Emberhold: a furnace under ice. Titanic: the moon over the sea.
   Why it is light: each project has one small program with only its own drawing, one canvas that is built once and moves from page to page, about one pixel per point, 30 pictures a second.
   Nothing is copied and nothing stops during a scroll. A phone that cannot keep up gets fewer pixels. Reduced motion: a still picture */
'use strict';
const Cards = (() => {
  const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const HEAD = `#version 300 es
precision highp float;uniform vec2 uR,uB;uniform float uQ,uT,uV,uS;uniform vec4 uMo,uTi;out vec4 o;      // uB: the card in px. uV: one screen high. uMo: moon or fire. uTi: the title, kept calm
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float tick(){return mod(floor(uT*14.),97.);}               // grain changes 14 times a second
vec3 ramp(float t,vec3 a,vec3 b,vec3 c,vec3 d){
 return t<.35?mix(a,b,t/.35):t<.7?mix(b,c,(t-.35)/.35):mix(c,d,clamp((t-.7)/.3,0.,1.));}
float dith(){return (hash(floor(gl_FragCoord.xy))-.5)*3./255.;}       // fixed, only against banding
float box(vec2 p,vec2 half2,float r){vec2 e=abs(p)-half2+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}   // < 0 inside a rounded box
// print look: dot screen in the mid tones, fine grain in the lights
float printed(float t,vec2 px,vec2 fc){
 vec2 h=fract(mat2(.996,-.087,.087,.996)*px/4.)-.5;
 float dots=smoothstep(.62,.12,length(h)/(.35+t*.75));
 float mid=smoothstep(.06,.3,t)*(1.-smoothstep(.62,.95,t));
 t*=mix(1.,.45+.85*dots,mid*.8);
 float g=hash(fc+tick()*17.3)-.5;
 return clamp(t+g*(.05+.25*sqrt(max(t,0.))*(1.-.35*t)),0.,1.);}
float ribbon(vec2 p,float t){for(int i=1;i<5;i++){float f=float(i);
 p+=vec2(.62/f*sin(f*1.7*p.y+t+f*1.3),.55/f*cos(f*1.5*p.x+t*.8+f*2.1));}
 return .5+.5*sin(p.x*1.3+p.y*1.5);}
float bx(vec2 v,vec2 lo,vec2 hi,float a){vec2 e=smoothstep(lo-a,lo+a,v)*(1.-smoothstep(hi-a,hi+a,v));return e.x*e.y;}   // a filled rectangle
float soft(float t,float c){return c*(1.-exp(-t/c));}      // never reaches c, keeps the texture
float by(vec2 c,vec4 b,float f){return b.z>0.?1.-smoothstep(0.,f,box(c-b.xy-b.zw*.5,b.zw*.5+16.,24.)):0.;}   // 1 on a text box, 0 at f px from it
void main(){
 const vec2 uM=vec2(.5);const float uRd=1.;const vec4 tr=vec4(0.);vec2 c=vec2(gl_FragCoord.x/uQ,uB.y-gl_FragCoord.y/uQ),s=c/uV,p=s,mo=uMo.xy/uV;
 float asp=uB.x/uV,H=uB.y/uV,t=0.,disc=0.;p.x+=max(0.,1.5-asp)*.4;vec3 ca,cb,cc,cd;
`, TAIL = `
 t=soft(t*uS,.7);t=mix(t,soft(t,.34),by(c,uTi,uV*.17));t=max(t,disc);
 float pt=PRINT;o=vec4(max(ramp(pt,ca,cb,cc,cd)+dith(),0.),1.);}`;
  const ART = {
    devfolio: [.82, `   float gx=smoothstep(.02,.68,s.x/asp*(uRd>0.&&asp>1.1?1.12:.64)+s.y/H*.18-.04+.14*sin(p.x*1.9+s.y*1.5+uT*.11));
   float gy=smoothstep(.22,1.02,s.y/H+.16*sin(p.x*1.5-uT*.08));
   t=.07+.14*ribbon(vec2(p.x*1.05+uT*.025,p.y*.48),uT*.08)+.15*exp(-pow((s.x/asp-.05)/.32,2.)-pow((s.y/H-.85)/.42,2.))+.13*exp(-pow((s.x/asp-.92)/.32,2.)-pow((s.y/H-.18)/.44,2.));
   vec2 cs=vec2(.30,.40),q=mat2(.970,-.242,.242,.970)*p+vec2(uT*.009,-uT*.014);float cx=floor(q.x/cs.x);q.y+=mod(cx,2.)*.5*cs.y;
   vec2 id=vec2(cx,floor(q.y/cs.y)),v=(fract(q/cs)-.08)/.84;float a=1.35/(uV*cs.x*.84),h=hash(id);
   float d=s.x/asp*.78+s.y/H*.44,b=fract(uT*.052)*2.15-.28;
   float m=max(smoothstep(0.,.06,b-d)*(1.-smoothstep(.58,.96,b-d)),smoothstep(.08,.38,tr.g));
   float sd=box(v-.5,vec2(.5),.045),pg=1.-smoothstep(-a,a,sd),rim=pg*(1.-smoothstep(-a,a,-sd-a*2.6));
   float ry=v.y*15.,rn=floor(ry),rf=fract(ry),hd=(rn==1.||mod(rn,5.)==0.)?1.:0.,ln=rn<1.||rn>13.?0.:hd>0.?.42:.50+.38*hash(id+rn*7.3);
   float tx=smoothstep(.24,.36,rf)*(1.-smoothstep(.60,.72,rf))*step(.09,v.x)*step(v.x,.09+ln*.88)*(.55+.45*hd)*step(.01,ln);
   float nav=bx(v,vec2(.07,.055),vec2(.30,.09),a)+bx(v,vec2(.62,.055),vec2(.93,.09),a);
   float hero=bx(v,vec2(.07,.135),vec2(.93,.465),a),ttl=bx(v,vec2(.12,.20),vec2(.64,.275),a)+bx(v,vec2(.12,.345),vec2(.34,.405),a);
   float cards=bx(v,vec2(.07,.515),vec2(.34,.745),a)+bx(v,vec2(.365,.515),vec2(.635,.745),a)+bx(v,vec2(.66,.515),vec2(.93,.745),a);
   float low=bx(v,vec2(.07,.805),vec2(.84,.835),a)+bx(v,vec2(.07,.87),vec2(.56,.90),a);
   float site=nav*.38+hero*(.26+.28*v.x+.14*h)+ttl*.44+cards*(.22+.24*hash(id+floor(v.x*3.4)))+low*.24;
   float beam=exp(-pow((d-b)/.012,2.)),aura=exp(-pow((d-b)/.09,2.));
   float art=mix(rim*.26+tx*.32+pg*.025,rim*.44+site*.84+pg*.055,m)*(.72+.45*h);
   t+=art+pg*.54*beam+.16*aura;
   ca=mix(vec3(.042,.008,.016),vec3(.018,.010,.056),gx);
   cb=mix(mix(vec3(.48,.08,.06),vec3(.36,.06,.30),gx),mix(vec3(.66,.22,.05),vec3(.19,.09,.46),gx),gy);
   cc=mix(vec3(1.,.48,.18),vec3(.92,.30,.54),gx);cd=vec3(1.,.90,.74);`],
    ecobit: [1.05, `   float h=ribbon(p*.8+1.7,uT*.07)+tr.g*.38;
   float L=h*13.,w=fwidth(L)*1.3,l=1.-smoothstep(0.,w,abs(fract(L)-.5)-.02);
   t=h*h*.36+l*(.16+.5*h);
   ca=vec3(.006,.026,.014);cb=vec3(.03,.19,.08);cc=vec3(.36,.62,.16);cd=vec3(.88,.98,.66);`],
    titanic: [.95, `   float hz=.46*H,mx=mo.x+(uM.x-.5)*.03;
   vec2 m=vec2(s.x-mx,s.y-mo.y);float dm=length(m);
   disc=(1.-smoothstep(uMo.z/uV*.88,uMo.z/uV,dm))*uMo.w;
   if(s.y<hz){t=.62*exp(-dm*3.2)+.05;
    vec2 g=floor(s*150.);t+=step(.9965,hash(g))*.55*(.5+.5*sin(uT*2.+hash(g+3.)*40.))*smoothstep(.1,.4,dm);
   }else{float y=s.y-hz,z=.16/(y+.018);vec2 q=vec2((s.x-mx)*z*2.2,z*6.+uT*.35);
    float wv=sin(q.x*3.+q.y*4.)+sin(q.x*-4.3+q.y*6.1+1.)+1.3*vn(vec2(q.x*6.,q.y*9.)+uT*.2)+tr.g*1.6;
    float path=exp(-pow((s.x-mx)/(.09+y*.42),2.));
    t=.045+smoothstep(.5,2.5,wv)*(.13+.85*path)*(1.-y*.3)*(1.-.75*smoothstep(.72,.95,s.y/H));}
   ca=vec3(.004,.02,.03);cb=vec3(.02,.15,.20);cc=vec3(.22,.50,.58);cd=vec3(.88,.96,.96);`],
    emberhold: [1., `   float y=s.y/H,x=s.x-mo.x-(uM.x-.5)*.06;
   float ice=ribbon(vec2(p.x*2.6,p.y*.16+7.),uT*.03)*.6+.4*vn(vec2(s.x*26.,s.y*1.6));
   t=smoothstep(.35,1.,ice)*.40*(1.-smoothstep(.05,.8,y))+.03;
   float up=max(0.,mo.y-s.y),fl=vn(vec2(x*5.,up*3.-uT*.9))*.6+vn(vec2(x*13.,up*7.-uT*1.9))*.4;
   float w=.10+.30*(1.-smoothstep(0.,.75*H,up));            // the fire: wide at its base, torn at the top
   float heat=exp(-pow(x/w,2.))*smoothstep(.72*H,0.,up)*(.45+.9*fl);
   heat=clamp(heat*(1.-.6*smoothstep(.76,1.,y))+tr.g*.55,0.,1.);t=max(t,heat*.80);
   for(int i=0;i<3;i++){float f=float(i),z=26.-f*7.;vec2 q=s*z+vec2(uT*(.5+f*.35)+sin(uT*.4+f)*.6,-uT*(1.5+f*.9));
    vec2 id=floor(q);vec2 o2=vec2(hash(id+f),hash(id+f+9.))*.7+.15;
    t+=smoothstep(.09+f*.03,.0,length(fract(q)-o2))*step(.72,hash(id+f*5.))*(.35+f*.12)*(1.-heat*.6);}
   float g=smoothstep(.10,.5,heat);
   ca=vec3(.004,.012,.03);cb=mix(vec3(.03,.10,.21),vec3(.36,.09,.03),g);cc=mix(vec3(.30,.50,.68),vec3(.92,.42,.12),g);cd=mix(vec3(.88,.94,.98),vec3(1.,.86,.60),g);`]
  };
  const made = {}; let list = [], raf = 0, last = 0, slow = 0, q = 1, looked = 0;
  function build(id) {
    if (made[id]) return made[id]; const cv = document.createElement('canvas'), m = made[id] = { id, cv, g: cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }), U: null }; cv.setAttribute('aria-hidden', 'true'); cv.className = 'art-cv';
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); m.U = null; cv.classList.remove('on'); }); cv.addEventListener('webglcontextrestored', () => ready(m)); ready(m); return m;
  }
  function ready(m) {
    const g = m.g; if (!g || g.isContextLost()) return; const p = g.createProgram(), fs = HEAD + ART[m.id][1] + TAIL.replace('PRINT', m.id === 'devfolio' ? 'mix(printed(t,c,floor(c)),t,.32)' : 'printed(t,c,floor(c))');
    for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p);
    // the graphics chip prepares the program in the background; the page never waits for it
    const X = g.getExtension('KHR_parallel_shader_compile'), wait = () => { if (g.isContextLost()) return; if (X && !g.getProgramParameter(p, X.COMPLETION_STATUS_KHR)) return setTimeout(wait, 25);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) return console.warn('card art off:', g.getProgramInfoLog(p), ...g.getAttachedShaders(p).map(x => g.getShaderInfoLog(x)));
      g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const U = {}; for (const n of ['uR', 'uB', 'uQ', 'uT', 'uV', 'uS', 'uMo', 'uTi']) U[n] = g.getUniformLocation(p, n); m.U = U; const l = list.find(l => l.m === m); if (l) draw(l, performance.now()); m.cv.classList.add('on'); kick(); };
    wait();
  }
  function draw(l, now) {
    const m = l.m; if (!m?.U || !l.w || m.cv.parentNode !== l.el) return; const g = m.g, U = m.U, W = Math.round(l.w * q), H = Math.round(l.h * q); if (m.cv.width !== W || m.cv.height !== H) { m.cv.width = W; m.cv.height = H; g.viewport(0, 0, W, H); }
    if (l.see < l.h) { g.enable(g.SCISSOR_TEST); g.scissor(0, Math.max(0, Math.floor((l.h - l.see) * q) - 2), W, H); } else g.disable(g.SCISSOR_TEST);      // only the part of a closed panel that shows
    g.uniform2f(U.uR, W, H); g.uniform2f(U.uB, l.w, l.h); g.uniform1f(U.uQ, q); g.uniform1f(U.uT, RM ? 21 : now / 1000 % 4000 + 6); g.uniform1f(U.uV, Math.min(vh, 900)); g.uniform1f(U.uS, ART[m.id][0]); g.uniform4f(U.uMo, l.mo[0], l.mo[1], l.mo[2], l.page ? l.mo[3] * clamp(1 - scrollY / (vh * .22)) : l.mo[3]);      // the moon leaves before the text reaches it
    g.uniform4fv(U.uTi, l.ti); g.drawArrays(g.TRIANGLES, 0, 3); l.at = now;
  }
  // l: { el, id, title, tall }. tall: the canvas keeps this height while the panel opens and closes, so nothing is measured or redrawn at another size on the way
  function fit(l) {
    l.w = l.el.clientWidth; l.see = l.el.clientHeight; l.h = l.tall ? Math.max(l.tall(), l.see) : l.see; if (l.m) l.m.cv.style.height = l.h + 'px';
    if (l.page) l.h = l.see = l.el.offsetHeight; let x = 0, y = 0, e = l.title; if (e) { const r = document.createRange(); r.selectNodeContents(e); const a = l.el.getBoundingClientRect(), b = r.getBoundingClientRect(), k = l.el.offsetWidth / a.width || 1, down = l.page ? scrollY : 0; x = (b.left - a.left) * k; y = (b.top - a.top) * k + down; l.ti = [x, y, b.width * k, b.height * k]; } else l.ti = [0, 0, 0, 0];
    const pic = l.el.querySelector('.shot'), fire = pic ? Math.min(l.h, l.see === l.h || !l.tall ? pic.offsetTop + pic.offsetHeight * .35 : l.h * .5) : l.h * .94;      // the fire burns just behind the picture's upper edge
    const R = Math.min(vh * .06, l.w * .075); l.mo = l.id === 'emberhold' ? [l.w * .5, fire, 0, 0] : l.id === 'titanic' ? l.page ? [l.w - 20 - R * .5, e.offsetTop + 13, R * .5, .9] : [Math.min(x + l.ti[2] + R + 28, l.w - R - 12), y + l.ti[3] / 2, R, .9] : [0, 0, 0, 0]; draw(l, performance.now());
  }
  // a card that lies fully under the next one rests. Looked up four times a second, never on every frame
  const under = () => list.forEach((l, i) => { const n = list[i + 1]; l.under = false; if (!l.on || !n?.on || l.tall || l.page) return; const a = l.el.getBoundingClientRect(), b = n.el.getBoundingClientRect(); l.under = Math.abs(b.top - a.top) < 26; });
  function tick(now) {
    raf = 0; const d = now - last; last = now; if (d > 26 && d < 200) { if (++slow > 40 && q > .5) { slow = 0; q *= .8; } } else if (slow > 0) slow -= .5;
    if (now - looked > 250) { looked = now; under(); } for (const l of list) if (l.on && !l.under && now - l.at > 30) draw(l, now); kick();
  }
  const kick = () => { if (!raf && !RM && list.some(l => l.on)) raf = requestAnimationFrame(tick); };
  const eye = new IntersectionObserver(a => { a.forEach(e => { const l = list.find(l => l.el === e.target); if (l) { l.on = e.isIntersecting; if (l.on) draw(l, performance.now()); } }); last = performance.now(); looked = 0; kick(); }, { rootMargin: '35% 0%' });
  const ro = new ResizeObserver(a => a.forEach(e => { const l = list.find(l => l.el === e.target); if (!l) return; if (l.tall && l.w === l.el.clientWidth && l.el.clientHeight <= l.h) l.see = l.el.clientHeight; else fit(l); }));
  return {
    put(places) {
      eye.disconnect(); ro.disconnect(); list = places.filter(l => l.el && ART[l.id]).map(l => ({ ...l, on: false, at: 0, w: 0, h: 0, see: 0, mo: [0, 0, 0, 0], ti: [0, 0, 0, 0] })); const mine = list;
      const next = () => { if (list !== mine) return; const l = mine.find(l => !l.m); if (!l) return; const old = !!made[l.id]; try { l.m = build(l.id); } catch (e) { l.m = { cv: document.createElement('canvas') }; console.warn('card art off:', e); } l.el.prepend(l.m.cv); fit(l); eye.observe(l.el); ro.observe(l.el); old ? next() : setTimeout(next, 30); };      // all are ready within a moment after the page opens, long before they are scrolled to
      next();
    },
    get info() { return { q, on: list.filter(l => l.on && !l.under).map(l => l.id) }; },
  };
})();
