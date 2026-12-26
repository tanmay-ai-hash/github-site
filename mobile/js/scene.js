/* scene.js: the moving print-dot art. One WebGL2 canvas for the whole site:
   - on a project page it sits behind the header (data-scene) and melts into the page's own light at its lower edge
   - on the first page it draws into each project card's 2D canvas in turn (Scene.cards), about 30 times a second. The art is worked out once per dot in a small picture, then painted large, so it costs little
   A finger sends rings through the dots. Everything stands still with reduced motion */
'use strict';
const Scene = (() => {
  const KIND = { home: 0, devfolio: 1, ecobit: 2, emberhold: 3, titanic: 4 }, cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
uniform vec2 r;uniform float t,k,cell,hd;uniform vec3 fo;uniform vec3 rg[5];uniform sampler2D land;layout(location=0) out vec4 o;layout(location=1) out vec4 o2;    // fo: middle of the open part of the picture, and its half height, css px. hd: 1 = page header
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float sq(float x){return x*x;}
float bx(vec2 p,vec2 a,vec2 b){vec2 s=step(a,p)*step(p,b);return s.x*s.y;}
// c: css px from the top left. gives brightness of the dot, and how much of the second colour it takes
vec2 art(vec2 c,vec2 R){
 vec2 s=c/R.x,p=(c-fo.xy)/fo.z;p.y=-p.y;float H=R.y/R.x;                      // p: 0 in the open part, 1 at its top
 if(k<.5){float b=s.y-H*.4-(s.x-.5)*-.6+.07*sin(s.x*5.+t*.45);return vec2(.8*exp(-b*b*30.),0.);}
 if(k<1.5){                                                                  // devfolio: a wall of résumés; a scan turns them into sites
  vec2 g=mat2(.966,.259,-.259,.966)*s+vec2(t*.012,-t*.018),z=vec2(.36,.48);float cx=floor(g.x/z.x);g.y+=mod(cx,2.)*.24;vec2 id=vec2(cx,floor(g.y/z.y)),v=(fract(g/z)-.06)/.88;
  float pg=bx(v,vec2(0.),vec2(1.)),rim=pg-bx(v,vec2(.032,.024),vec2(.968,.976)),d=s.x*.5+s.y*.62,b=fract(t*.062)*(1.3+H*.8)-.35,m=smoothstep(0.,.05,b-d)*(1.-smoothstep(.55,.95,b-d)),e=h(id);
  float row=floor(v.y*12.),hdg=mod(row,4.)==1.?1.:0.,ln=bx(vec2(v.x,fract(v.y*12.)),vec2(.11,.22),vec2(.42+.44*h(id+row)-hdg*.2,.66))*step(1.,row)*step(row,10.);
  float ph=bx(v,vec2(.52,.15),vec2(.91,.43)),site=bx(v,vec2(.09,.15),vec2(.46,.22))+bx(v,vec2(.09,.26),vec2(.38,.32))*.8+ph*.55+bx(v,vec2(.09,.50),vec2(.34,.72))*.5+bx(v,vec2(.375,.50),vec2(.625,.72))*.62+bx(v,vec2(.66,.50),vec2(.91,.72))*.5+bx(v,vec2(.09,.80),vec2(.72,.84))*.45;
  float bm=pg*exp(-sq((d-b)/.016));return vec2(pg*(.035+.05*e)+rim*.42+mix(ln*(.34+.4*hdg),site*.92,m)*(.62+.5*e)*pg+bm*.9+.10*exp(-sq((d-b)/.10)),clamp(mix(hdg*ln,ph+.25,m),0.,1.)*(1.-bm));
 }
 if(k<2.5){                                                                  // ecobit: the Earth turning over the height lines of a landscape
  float l2=dot(p,p),w=n(s*2.3+t*.035)*.7+n(s*4.7-t*.02)*.3,L=abs(fract(w*9.)-.5),v=smoothstep(.17,.03,L)*(.12+.42*w)*smoothstep(1.,1.9,l2);
  if(l2<1.){float z=sqrt(1.-l2);vec3 d=vec3(p,z);d.xy=mat2(.92,.39,-.39,.92)*d.xy;float lo=atan(d.x,d.z)+(t-14.)*.13+.9,la=asin(clamp(d.y,-1.,1.)),ld=texture(land,vec2(lo/6.28318+.5,.5-la/3.14159)).r,li=.30+.80*clamp(dot(vec3(p,z),normalize(vec3(-.5,.55,.7))),0.,1.);
   float grid=max(smoothstep(.96,1.,abs(cos(la*6.))),smoothstep(.975,1.,abs(cos(lo*6.))));return vec2(mix(.20+.26*grid,.96,ld)*li+.34*smoothstep(.55,1.,l2),1.-ld);}
  float e=sqrt(l2)-1.;v+=.62*exp(-e*7.)*step(0.,e)*(.6+.4*sin(atan(p.y,p.x)-1.9));vec2 op=mat2(.94,.34,-.34,.94)*p;float or=length(op*vec2(1.,3.4))/1.46;v+=smoothstep(.035,.0,abs(or-1.))*.5*(.35+.65*smoothstep(-.4,1.,sin(atan(op.y*3.4,op.x)-t*.6)))*(op.y>0.&&l2<1.05?0.:1.);
  return vec2(v,.35);
 }
 if(k<3.5){                                                                  // emberhold: the furnace tower, snow above, sparks rising
  float y=p.y+1.,x=p.x,tw=.30+.16*smoothstep(.9,0.,y)+.10*smoothstep(.10,.0,abs(y-1.52)),v=0.,wm=1.,on=step(abs(x),tw)*step(-.6,y)*step(y,1.72);
  float fl=n(vec2(x*4.5,y*2.6-t*1.5))*.6+n(vec2(x*11.,y*6.-t*3.))*.4,gl=exp(-sq(x/1.15)-sq((y-.35)/1.05));
  float up=y-1.66,fw=.26*(1.-.55*clamp(up,0.,1.))+.06*sin(up*8.-t*4.),fire=step(0.,up)*exp(-sq(x/fw))*smoothstep(1.05,.0,up)*(.55+.9*fl);
  if(on>0.){float rib2=step(.80,fract(y*4.2)),sl=step(.60,fract((x/tw)*2.5+.5))*step(fract(y*4.2),.62)*step(.12,y)*step(y,1.36),side=.18+.34*smoothstep(-tw,tw,x);v=max(side*.75+rib2*.22,sl*(.62+.6*fl));wm=sl>.5?1.:.35;if(y>1.44){v=.62+.4*fl;wm=.9;}}
  else{v=gl*(.10+.30*fl);wm=1.;for(int i=0;i<3;i++){float f=float(i),a=1.-f*2.;if(i==2)break;float ax=x*a,ll=smoothstep(.028,.0,abs(y-(1.05-(ax-tw)*.62)))*step(tw,ax)*step(ax,1.5);v=max(v,ll*.34);wm=min(wm,1.-ll);}}
  if(fire>.05){v=max(v,fire);wm=1.;}
  vec2 e=vec2(x*5.+sin(y*3.+t)*.35,y*3.2-t*.9),ei=floor(e);float sp=step(.86,h(ei))*smoothstep(.34,.05,length(fract(e)-.5))*smoothstep(3.6,.8,y)*exp(-sq(x/1.5));if(sp*.95>v){v=sp*.95;wm=1.;}
  for(int i=0;i<2;i++){float f=float(i);vec2 g=c/(30.-f*8.)+vec2(sin(t*.3+f)*.8,-t*(.55+f*.35)),id=floor(g);float sn=smoothstep(.17,.04,length(fract(g)-.25-.5*vec2(h(id),h(id+7.))))*step(.62,h(id+f*5.))*(.34+.3*smoothstep(.2,2.4,y));if(sn>v){v=sn;wm=0.;}}
  return vec2(v,wm);
 }
 float hz=-.46,v=0.,w=0.;vec2 mo=vec2(.92,1.02);mo.x=min(mo.x,(R.x*.80-fo.x)/fo.z);float dm=length(p-mo);                       // titanic: the ship under the moon
 float sc=min(R.x*.41/fo.z,2.2);vec2 u=vec2(p.x+.10,p.y-hz-.012*sin(t*.9))/sc;float ro=.008*sin(t*.6);u=mat2(1.,ro,-ro,1.)*u;
 if(p.y>hz){
  v=.74*smoothstep(.30,.27,dm)+.30*exp(-dm*1.5)+step(.988,h(floor(c/7.)))*.5*(.5+.5*sin(t*2.+h(floor(c/7.)+3.)*40.));
  float bow=.94+u.y*.5,ste=-.90-u.y*.35;
  if(u.y<.17&&u.x<bow&&u.x>ste){float sh=u.y+.02*sq(u.x);v=.34+.10*step(.15,u.y);if(abs(sh-.10)<.012&&fract(u.x*17.)>.42)v=1.;if(abs(sh-.055)<.011&&fract(u.x*17.+.4)>.55)v=.85;if(u.y>.155)v=.95;}
  else if(bx(u,vec2(-.56,.17),vec2(.52,.235))>0.)v=fract(u.x*14.)>.4&&u.y<.222?.98:.55;
  else if(bx(u,vec2(-.46,.235),vec2(.44,.285))>0.)v=fract(u.x*14.+.3)>.45&&u.y<.272?.9:.5;
  else{for(int i=0;i<4;i++){float fx=-.36+float(i)*.235,dx=u.x-fx;if(abs(dx)<.046&&u.y>.28&&u.y<.55){v=u.y>.50?.30:.98;w=u.y>.50?0.:1.;}
    float a=u.y-.56;if(a>0.&&i<4){float sx=u.x-fx+.05+a*.55+.05*sin(a*9.-t*1.2+fx*9.);v=max(v,exp(-sq(sx/(.03+a*.16)))*.52*exp(-a*2.6)*(.4+n(vec2(sx*9.,a*7.-t*.8)))*smoothstep(0.,.05,a));}}
   for(int i=0;i<2;i++){float mx=i==0?-.72:.74,ml=abs(u.x-mx+(u.y-.2)*.06);if(ml<.009&&u.y<.62&&u.y>.1)v=.8;}
   float wr=smoothstep(.007,0.,abs(u.y-.60+.05*(1.-sq(u.x/.73))))*step(abs(u.x),.72);v=max(v,wr*.32);}
 }else{float y=hz-p.y,z=1./(y+.10),wv=n(vec2(p.x*z*.75,z*1.5+t*.32))*.6+n(vec2(p.x*z*1.6-t*.2,z*2.8+t*.5))*.4,pa=exp(-sq((p.x-mo.x)/(.16+y*.42))),un=exp(-y*3.2)*step(abs(u.x+.02),.92);
  v=smoothstep(.40,.86,wv)*(.24+.95*pa)+un*.55*smoothstep(.42,.6,wv);v*=.45+.55*exp(-y*.28);w=un*.55*step(.5,wv)*(1.-pa);}
 return vec2(v,w);
}
void main(){
 vec2 R=r,cc=(floor(gl_FragCoord.xy)+.5)*cell,c=cc,s=c/R.x;float H=R.y/R.x,Y=c.y/R.y,T=t*.09;
 vec2 A=art(cc,R);float v=A.x;
 for(int i=0;i<5;i++){float d=distance(vec2(cc.x,R.y-cc.y)/R.x,rg[i].xy),a=rg[i].z;if(a<2.6)v+=.85*exp(-sq((d-a*.62)*11.))*exp(-a*1.7);}
 float w1=n(s*1.7+vec2(T,-T*.6)),w2=n(s*1.3+vec2(-T*.8,T)+7.),gx=clamp(s.x*.75+Y*.30-.08+(w1-.5)*.55,0.,1.);
 vec3 bg,d1,d2;
 if(k<1.5&&k>.5){bg=mix(mix(vec3(.50,.045,.075),vec3(.47,.03,.26),smoothstep(.05,.5,gx)),vec3(.19,.045,.44),smoothstep(.45,.95,gx))*(.50+.75*w2);d1=mix(vec3(1.,.42,.34),vec3(.93,.34,.86),gx);d2=mix(vec3(1.,.80,.60),vec3(1.,.62,.72),gx);}
 else if(k<2.5&&k>1.5){float g=exp(-dot(c-fo.xy,c-fo.xy)/sq(fo.z*2.));bg=mix(vec3(.008,.085,.060),vec3(.030,.27,.12),clamp(w1*.9+g*.5,0.,1.))*(.6+.6*w2)+vec3(.05,.17,.03)*g;d1=vec3(.48,.95,.42);d2=vec3(.18,.62,.50);}
 else if(k<3.5&&k>2.5){float y=(fo.y-c.y)/fo.z+1.,g=exp(-sq((s.x-fo.x/R.x)*1.9))*exp(-sq((y-.2)/1.9));bg=mix(vec3(.022,.055,.17),vec3(.09,.05,.17),Y)*(.6+.7*w2)+vec3(.60,.17,.025)*g*(.70+.5*w1)+vec3(.24,.05,.02)*smoothstep(.55,1.,Y);d1=vec3(.72,.84,1.);d2=vec3(1.,.62,.24);}
 else if(k>3.5){float hz=fo.y+fo.z*.46,sea=smoothstep(-.02,.02,(c.y-hz)/R.x);vec2 m=(c-vec2(min(fo.x+fo.z*.92,R.x*.80),fo.y-fo.z*1.02))/R.x;bg=mix(mix(vec3(.010,.050,.135),vec3(.020,.21,.36),smoothstep(0.,1.,c.y/hz)),mix(vec3(.018,.20,.32),vec3(.010,.06,.15),clamp((c.y-hz)/(R.y-hz+1.),0.,1.)),sea)*(.62+.6*w2)+vec3(.09,.24,.32)*exp(-dot(m,m)*16.);d1=vec3(.62,.93,1.);d2=vec3(1.,.70,.42);}
 else{bg=vec3(.03,.10,.30)*(.4+w1);d1=vec3(.48,.66,1.);d2=d1;}
 float calm=hd>.5?1.:mix(.34,1.,smoothstep(fo.y-fo.z*1.75,fo.y-fo.z*.85,cc.y));v*=calm;                                     // quieter behind the name
 v=clamp(v,0.,1.1);vec3 dc=mix(d1,d2,A.y);dc=mix(dc*(.42+.58*v),vec3(1.),smoothstep(.72,1.1,v)*.45);
 o=vec4(dc,v/1.1);o2=vec4(sqrt(clamp(bg,0.,1.)),1.);
}`;
  const FD = `#version 300 es
precision highp float;uniform vec2 r,n;uniform float q,cell,hd;uniform sampler2D dots,back;out vec4 o;      // n: size of the two small pictures
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
 vec2 g=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y)/(q*cell),f=fract(g)-.5;vec4 d=texelFetch(dots,ivec2(g),0);vec3 b=texture(back,g/n).rgb;b*=b;float v=d.a*1.1;
 float aa=.9/(cell*q),m=smoothstep(aa,-aa,length(f)-sqrt(v)*.50)*step(.012,v);vec3 col=mix(b+d.rgb*v*.10,d.rgb,m*(.55+.45*v));col+=(h(gl_FragCoord.xy)-.5)*3./255.;
 float al=1.;if(hd>.5){float e=1.-smoothstep(.42,1.,1.-gl_FragCoord.y/r.y);al=e*e*(3.-2.*e);}
 o=vec4(max(col,0.)*al,al);
}`;
  // the Earth's outlines, [longitude, latitude], painted once into a small map
  const LAND = [[[-17,15],[-10,30],[10,37],[32,31],[43,12],[51,11],[40,-5],[35,-22],[20,-35],[12,-17],[9,4],[-8,5]],[[-10,37],[-9,44],[0,49],[8,58],[6,62],[25,71],[60,69],[100,77],[140,73],[179,68],[163,58],[142,54],[130,42],[122,38],[121,28],[108,20],[106,10],[98,8],[94,17],[88,21],[80,14],[77,8],[72,20],[66,25],[57,26],[58,20],[45,13],[35,29],[36,36],[27,37],[22,37],[14,44],[16,40],[10,44],[0,41],[-5,36]],[[-168,66],[-156,71],[-125,70],[-95,72],[-82,68],[-94,60],[-80,52],[-78,60],[-64,58],[-56,51],[-66,45],[-75,38],[-81,31],[-81,25],[-90,30],[-97,26],[-95,18],[-87,21],[-84,10],[-78,8],[-95,15],[-106,22],[-117,33],[-124,41],[-124,49],[-135,58],[-152,59],[-165,55]],[[-80,9],[-72,12],[-60,9],[-50,1],[-35,-6],[-39,-16],[-48,-27],[-58,-38],[-66,-47],[-69,-54],[-74,-50],[-71,-30],[-70,-18],[-81,-5]],[[114,-22],[122,-17],[131,-12],[137,-15],[142,-11],[147,-20],[153,-28],[149,-38],[140,-37],[131,-32],[116,-35]],[[-55,60],[-42,60],[-20,70],[-18,80],[-45,83],[-68,77]],[[96,5],[104,-5],[115,-8],[118,2],[109,2]],[[131,32],[136,34],[141,37],[145,44],[140,42],[136,36]],[[-6,50],[1,52],[-3,58],[-6,56]],[[44,-16],[50,-15],[47,-25],[44,-23]],[[167,-46],[174,-41],[178,-38],[173,-35],[172,-43]]];
  let U = null, small, pics, fb, host = null, cards = [], on = false, raf = 0, kind = 0, rings = [], clock = 14, drew = 0, slow = 0, last = 0, dens = 1;
  function init() {
    if (!gl) return; const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = (src, names) => { const p = gl.createProgram(), b = sh(gl.FRAGMENT_SHADER, src); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p)); const u = { p }; for (const n of names) u[n] = gl.getUniformLocation(p, n); return u; };
    const a = prog(FS, ['r', 't', 'k', 'cell', 'hd', 'fo', 'rg', 'land']), d = prog(FD, ['r', 'n', 'q', 'cell', 'hd', 'dots', 'back']);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(a.p); gl.uniform1i(a.land, 0); gl.useProgram(d.p); gl.uniform1i(d.dots, 1); gl.uniform1i(d.back, 2);
    small = [0, 0]; pics = [0, 1].map(() => gl.createTexture()); fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0);
    const m = document.createElement('canvas'); m.width = 512; m.height = 256; const x = m.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; x.fillRect(0, 222, 512, 34); LAND.forEach(l => { x.beginPath(); l.forEach(([lo, la]) => x.lineTo((lo + 180) / 360 * 512, (90 - la) / 180 * 256)); x.fill(); });
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, m); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    U = { a, d };
  }
  try { init(); } catch (e) { console.warn('dots off:', e.message); U = null; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); U = null; }); cv.addEventListener('webglcontextrestored', () => { init(); kick(); });
  const dpr = () => Math.min(devicePixelRatio || 1, 1.5) * dens;
  function paint(w, h, q, k, fo, list, head, now) {
    const u = new Float32Array(15).fill(9); list.slice(-5).forEach((r, i) => u.set([r[0], r[1], (now - r[2]) / 1000], i * 3));
    const cell = head ? 3.4 : 3.8, { a, d } = U, nx = Math.ceil(w / q / cell) + 1, ny = Math.ceil(h / q / cell) + 1;
    if (nx > small[0] || ny > small[1]) {                                                                                       // the small pictures: one point per dot
      small = [Math.max(nx, small[0]), Math.max(ny, small[1])]; gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      pics.forEach((x, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, small[0], small[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, i ? gl.LINEAR : gl.NEAREST); for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0); });
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.activeTexture(gl.TEXTURE0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, nx, ny); gl.useProgram(a.p); gl.uniform2f(a.r, w / q, h / q); gl.uniform1f(a.t, RM ? 21 : clock); gl.uniform1f(a.k, k); gl.uniform1f(a.cell, cell); gl.uniform1f(a.hd, head); gl.uniform3fv(a.fo, fo); gl.uniform3fv(a.rg, u); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(d.p); gl.uniform2f(d.r, w, h); gl.uniform2f(d.n, small[0], small[1]); gl.uniform1f(d.q, q); gl.uniform1f(d.cell, cell); gl.uniform1f(d.hd, head); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const fresh = (l, now) => l.filter(r => now - r[2] < 2600);
  function head(now) { const w = host.clientWidth, h = host.clientHeight, q = dpr(), W = Math.round(w * q), Hh = Math.round(h * q); if (!U || !W || !Hh) return; if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; } rings = fresh(rings, now); paint(W, Hh, q, kind, [w * .5, h * .58, Math.min(h * (kind === 3 ? .30 : .31), w * .3)], rings, 1, now); }
  // one card: measured when its size changes, drawn into its own 2D canvas
  function card(c, now) { if (!U) return; const q = dpr(), W = Math.round(c.w * q), Hh = Math.round(c.h * q); if (!W || !Hh) return; if (cv.width < W || cv.height < Hh) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, Hh); } if (c.cv.width !== W || c.cv.height !== Hh) { c.cv.width = W; c.cv.height = Hh; } c.rings = fresh(c.rings, now); paint(W, Hh, q, c.k, c.fo, c.rings, 0, now); c.x.globalCompositeOperation = 'copy'; c.x.drawImage(cv, 0, cv.height - Hh, W, Hh, 0, 0, W, Hh); c.drawn = true; c.at = now; }
  const shown = () => cards.filter((c, i) => { if (!c.on) return false; const n = cards[i + 1], a = c.el.getBoundingClientRect(); if (a.bottom < -60 || a.top > vh + 60 || a.right < -30 || a.left > vw + 30) return false; if (!n || !n.on) return true; const b = n.el.getBoundingClientRect(); return b.top - a.top >= 26 || Math.abs(b.left - a.left) >= 26; });   // a card fully under the next one rests
  function frame(now) {
    raf = 0; const d = now - last; last = now; if (d > 26 && d < 200 && ++slow > 40 && dens > .7) { dens *= .8; slow = 0; }      // a phone that cannot keep up gets fewer pixels
    if (host ? !on || !host.isConnected : !cards.length) return; clock += Math.min(60, d) / 1000;
    if (host) { if (now - drew > (scrolling(now) ? 46 : 30)) { drew = now; head(now); } return kick(); }
    if (!cards.length || !cards[0].el.isConnected) { cards = []; return; } const l = shown(); if (!l.length) { if (cards.some(c => c.on)) kick(); return; }
    const busy = scrolling(now); l.filter(c => now - c.at > (busy ? 46 : 30)).sort((a, b) => a.at - b.at).slice(0, busy ? 1 : 2).forEach(c => card(c, now)); kick();      // the longest waiting first. A little slower, but never still, while scrolling
  }
  const kick = () => { if (!raf && !RM && (host ? on : cards.some(c => c.on))) raf = requestAnimationFrame(frame); };
  const eye = new IntersectionObserver(a => a.forEach(e => { const n = last = performance.now(); if (e.target === host) { on = e.isIntersecting; if (on) head(n); } else { const c = cards.find(c => c.el === e.target); if (!c) return; c.on = e.isIntersecting; if (c.on) card(c, n); } kick(); }), { rootMargin: '45%' });
  const fit = c => { c.w = c.el.clientWidth; c.h = c.el.clientHeight; const g = c.gap, a = g.offsetTop, b = g.offsetHeight; c.fo = [c.w * .5, a + b * .5 + (c.k === 3 ? b * .06 : 0), Math.min(b * (c.k === 3 ? .34 : c.k === 4 ? .36 : .42), c.w * .30)]; c.drawn = false; if (c.on || RM) card(c, performance.now()); };
  // the first picture of each card is drawn ahead, one at a time, so no card is ever empty
  const warm = l => { const n = performance.now(), c = l.find(c => !c.drawn); if (l !== cards || !c || !c.el.isConnected) return; if (c.w) card(c, n); setTimeout(warm, 50, l); };
  const ro = new ResizeObserver(a => a.forEach(e => { if (e.target === host) { if (on) head(performance.now()); } else { const c = cards.find(c => c.el === e.target); if (c) fit(c); } }));
  const ring = (box, list, e) => { if (RM) return; const b = box.getBoundingClientRect(), n = performance.now(), l = list[list.length - 1]; if (e.type === 'pointermove' && l && n - l[2] < 130) return; list.push([(e.clientX - b.left) / b.width, (b.bottom - e.clientY) / b.width, n]); };
  const both = (el, fn) => { el.addEventListener('pointerdown', fn, { passive: true }); el.addEventListener('pointermove', fn, { passive: true }); };
  return {
    put(el) { eye.disconnect(); ro.disconnect(); cards = []; host = el; on = false; rings = []; if (!el || !U) { cv.remove(); return; } kind = KIND[el.dataset.scene] || 0; el.append(cv); eye.observe(el); ro.observe(el); both(el.parentElement, e => { if (host === el) ring(el, rings, e); }); },
    // list: [{ el, id, gap }]. el = the card (its first canvas gets the art), gap = the element whose place stays open for the picture
    cards(list) { if (!U) return; cv.remove(); cards = list.map(({ el, id, gap }) => { const c = el.querySelector('canvas'), o = { el, gap, k: KIND[id] || 0, cv: c, x: c.getContext('2d'), on: false, at: 0, rings: [], w: 0, h: 0 }; both(el, e => ring(el, o.rings, e)); return o; }); cards.forEach(c => { ro.observe(c.el); eye.observe(c.el); }); setTimeout(warm, 60, cards); },
    ring(x, y) { rings.push([x, y, performance.now()]); },      // x and y as a share of the width, from the bottom left
    get ok() { return !!U; },
  };
})();
