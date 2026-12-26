/* gl.js: the graphics layer. One canvas behind the page draws, every frame:
   1 the pointer trail   2 the background art of each section   3 the reel   4 all large type.
   Type and background share a canvas, so the pointer can light the art and bend the letters together. */
window.makeGL = cv => {
'use strict';
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
if (!gl) return null;
const BASE = 10 / 255;

const COMMON = `#version 300 es
precision highp float;
uniform vec2 uR; uniform float uQ,uT,uHue; uniform sampler2D uTr;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float tick(){return mod(floor(uT*14.),97.);}               // grain changes 14 times a second
vec3 ramp(float t,vec3 a,vec3 b,vec3 c,vec3 d){
 return t<.35?mix(a,b,t/.35):t<.7?mix(b,c,(t-.35)/.35):mix(c,d,clamp((t-.7)/.3,0.,1.));}
float dith(){return (hash(floor(gl_FragCoord.xy))-.5)*3./255.;}       // fixed, only against banding
vec3 hue(vec3 c){vec3 k=vec3(.57735);float s=sin(uHue),q=cos(uHue);return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q);}
float box(vec2 p,vec2 half2,float r){vec2 e=abs(p)-half2+r;return length(max(e,0.))+min(max(e.x,e.y),0.)-r;}   // < 0 inside a rounded box
// print look: dot screen in the mid tones, fine grain in the lights
float printed(float t,vec2 px,vec2 fc){
 vec2 h=fract(mat2(.996,-.087,.087,.996)*px/4.)-.5;
 float dots=smoothstep(.62,.12,length(h)/(.35+t*.75));
 float mid=smoothstep(.06,.3,t)*(1.-smoothstep(.62,.95,t));
 t*=mix(1.,.45+.85*dots,mid*.8);
 float g=hash(fc+tick()*17.3)-.5;
 return clamp(t+g*(.05+.25*sqrt(max(t,0.))*(1.-.35*t)),0.,1.);}
`;
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// where the pointer has been. r: the lens on type, heals first. g: the light on the art, lingers
const TRAIL = COMMON + `uniform vec2 uA,uB;uniform float uS,uRad,uDt;out vec4 o;
void main(){
 vec2 uv=gl_FragCoord.xy/vec2(textureSize(uTr,0)),px=uv*uR;vec4 v=texture(uTr,uv);
 v.r=max(0.,v.r*exp(-uDt*1.5)-uDt*.34);
 v.g=max(0.,v.g*exp(-uDt*1.3)-uDt*.12);
 vec2 d=uB-uA;float k=clamp(dot(px-uA,d)/max(dot(d,d),1e-4),0.,1.),e=length(px-uA-d*k);
 v.r=max(v.r,smoothstep(uRad*1.45,uRad*.1,e)*uS);
 v.g=max(v.g,smoothstep(uRad*3.4,0.,e)*uS);
 o=v;}`;

// the air behind everything: one deep blue for the whole page, with slow pools of light left and right. A project page warms it with its own colour
const AIR = COMMON + `uniform vec2 uM;uniform vec3 uTn;uniform float uY,uV,uTk;out vec4 o;
void main(){
 vec2 css=gl_FragCoord.xy/uQ;css.y=uR.y-css.y;vec4 tr=texture(uTr,gl_FragCoord.xy/uQ/uR);
 float asp=uR.x/uV,T=uT*.05,x=css.x/uR.x+(uM.x-.5)*.05,Y=(css.y+uY*.84)/uV+(uM.y-.5)*.05;
 float n=vn(vec2(x*asp*1.1+T,Y*1.15-T))*.6+vn(vec2(x*asp*2.3-T,Y*2.1+5.))*.4;
 float a=exp(-pow((x-.5-.48*sin(Y*1.32+.6+T))/.40,2.)),b=exp(-pow((x-.5+.52*sin(Y*1.05+2.2-T*.8))/.30,2.))*.6;
 float g=(a+b)*(.34+.9*n);
 vec3 G=mix(vec3(.042,.108,.246),uTn,uTk);
 o=vec4(hue(vec3(.027,.041,.078)+G*g+G*tr.g*.22)+dith(),1.);}`;

const SCENE = COMMON + `uniform vec4 uB,uTi,uTe,uMo;uniform vec3 uC;uniform vec2 uM;uniform int uK;uniform float uRd,uS,uCp,uFade,uSpot,uV,uBl;out vec4 o;   // uB: x, top, w, h. uBl: how far the art or its light bleeds past the section, px
float ribbon(vec2 p,float t){for(int i=1;i<5;i++){float f=float(i);
 p+=vec2(.62/f*sin(f*1.7*p.y+t+f*1.3),.55/f*cos(f*1.5*p.x+t*.8+f*2.1));}
 return .5+.5*sin(p.x*1.3+p.y*1.5);}
float bx(vec2 v,vec2 lo,vec2 hi,float a){vec2 e=smoothstep(lo-a,lo+a,v)*(1.-smoothstep(hi-a,hi+a,v));return e.x*e.y;}   // a filled rectangle
float soft(float t,float c){return c*(1.-exp(-t/c));}      // never reaches c, keeps the texture
float by(vec2 c,vec4 b,float f){return b.z>0.?1.-smoothstep(0.,f,box(c-b.xy-b.zw*.5,b.zw*.5+16.,24.)):0.;}   // 1 on a text box, 0 at f px from it
void main(){
 vec2 fc=gl_FragCoord.xy,css=fc/uQ;css.y=uR.y-css.y;vec2 c=css-uB.xy;
 vec4 tr=texture(uTr,fc/uQ/uR);vec3 col=vec3(0.);float al=0.;
 if(uK>=0&&uS>0.){
  vec2 s=c/uV,p=s+vec2(0.,(uB.y-(uR.y-uV)*.5)*.28/uV),mo=uMo.xy/uV;   // section space, 1 = one screen high. p drifts slower than the page
  float asp=uB.z/uV,H=uB.w/uV,t=0.,disc=0.;
  p.x+=max(0.,1.5-asp)*.4;p+=(uM-.5)*.06;
  vec3 ca=vec3(.004,.016,.032),cb=vec3(.03,.125,.27),cc=vec3(.23,.40,.62),cd=vec3(.86,.89,.91);
  if(uK==0){                                               // bright ribbons
   vec2 q=mat2(.86,.5,-.5,.86)*(p-vec2(.1,.1))*vec2(1.,1.9);float T=uT*.13;
   for(int i=1;i<5;i++){float f=float(i);q+=vec2(.42/f*sin(f*1.5*q.y+T+f),.40/f*cos(f*1.4*q.x-T*.8+f*2.));}
   float r=.5+.5*sin(q.y*2.9-.15),e=.5+.5*sin(q.y*5.2+q.x*1.3+T+2.);
   t=pow(r,2.3)*(.62+.38*e)+pow(r,14.)*.3;t=min(t,.84);                // body of light, then its glossy edge
   t*=.35+.65*smoothstep(.02,.34,s.y);                      // quieter behind the small text
  }else if(uK==2){                                         // devfolio: tilted wall of résumés scanned into finished portfolio sites by a passing beam or the pointer
   float gx=smoothstep(.02,.68,s.x/asp*(uRd>0.&&asp>1.1?1.12:.64)+s.y/H*.18-.04+.14*sin(p.x*1.9+s.y*1.5+uT*.11));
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
   cc=mix(vec3(1.,.48,.18),vec3(.92,.30,.54),gx);cd=vec3(1.,.90,.74);
  }else if(uK==3){                                         // ecobit: contour map that swells at the pointer
   float h=ribbon(p*.8+1.7,uT*.07)+tr.g*.38;
   float L=h*13.,w=fwidth(L)*1.3,l=1.-smoothstep(0.,w,abs(fract(L)-.5)-.02);
   t=h*h*.36+l*(.16+.5*h);
   ca=vec3(.006,.026,.014);cb=vec3(.03,.19,.08);cc=vec3(.36,.62,.16);cd=vec3(.88,.98,.66);
  }else if(uK==4){                                         // titanic: moon over open water
   float hz=.46*H,mx=mo.x+(uM.x-.5)*.03;
   vec2 m=vec2(s.x-mx,s.y-mo.y);float dm=length(m);
   disc=(1.-smoothstep(uMo.z/uV*.88,uMo.z/uV,dm))*uMo.w;
   if(s.y<hz){t=.62*exp(-dm*3.2)+.05;
    vec2 g=floor(s*150.);t+=step(.9965,hash(g))*.55*(.5+.5*sin(uT*2.+hash(g+3.)*40.))*smoothstep(.1,.4,dm);
   }else{float y=s.y-hz,z=.16/(y+.018);vec2 q=vec2((s.x-mx)*z*2.2,z*6.+uT*.35);
    float wv=sin(q.x*3.+q.y*4.)+sin(q.x*-4.3+q.y*6.1+1.)+1.3*vn(vec2(q.x*6.,q.y*9.)+uT*.2)+tr.g*1.6;
    float path=exp(-pow((s.x-mx)/(.09+y*.42),2.));
    t=.045+smoothstep(.5,2.5,wv)*(.13+.85*path)*(1.-y*.3)*(1.-.75*smoothstep(.72,.95,s.y/H));}
   ca=vec3(.004,.02,.03);cb=vec3(.02,.15,.20);cc=vec3(.22,.50,.58);cd=vec3(.88,.96,.96);
  }else if(uK==6){                                         // emberhold: ice walls, a furnace below, snow
   float y=s.y/H,x=s.x-mo.x-(uM.x-.5)*.06;
   float ice=ribbon(vec2(p.x*2.6,p.y*.16+7.),uT*.03)*.6+.4*vn(vec2(s.x*26.,s.y*1.6));
   t=smoothstep(.35,1.,ice)*.40*(1.-smoothstep(.05,.8,y))+.03;
   float up=((uRd>0.?1.:.84)-y)*H,fl=vn(vec2(x*5.,up*3.-uT*.9))*.6+vn(vec2(x*13.,up*7.-uT*1.9))*.4;
   float w=.10+.30*(1.-smoothstep(0.,.75*H,up));            // the fire: wide at its base, torn at the top
   float heat=exp(-pow(x/w,2.))*smoothstep(.72*H,0.,up)*(.45+.9*fl);
   heat=clamp(heat*(1.-.6*smoothstep(.76,1.,y))+tr.g*.55,0.,1.);t=max(t,heat*.80);
   for(int i=0;i<3;i++){float f=float(i),z=26.-f*7.;vec2 q=s*z+vec2(uT*(.5+f*.35)+sin(uT*.4+f)*.6,-uT*(1.5+f*.9));
    vec2 id=floor(q);vec2 o2=vec2(hash(id+f),hash(id+f+9.))*.7+.15;
    t+=smoothstep(.09+f*.03,.0,length(fract(q)-o2))*step(.72,hash(id+f*5.))*(.35+f*.12)*(1.-heat*.6);}
   float g=smoothstep(.10,.5,heat);
   ca=vec3(.004,.012,.03);cb=mix(vec3(.03,.10,.21),vec3(.36,.09,.03),g);cc=mix(vec3(.30,.50,.68),vec3(.92,.42,.12),g);cd=mix(vec3(.88,.94,.98),vec3(1.,.86,.60),g);
  }
  t*=uS;if(uCp>0.)t=soft(t,uCp);
  t=mix(t,soft(t,uRd>0.?.34:.5),by(c,uTi,uV*(uRd>0.?.17:.34)));                      // calmer behind the title
  t=mix(t,soft(t,.3),by(c,uTe,uV*(uRd>0.?.13:.24)));                      // and calmer still behind small text
  t=max(t,disc);
  float pt=uK==2?mix(printed(t,css,floor(fc)),t,.32):printed(t,css,floor(fc));
  col=hue(ramp(pt,ca,cb,cc,cd));
  al=1.;
  if(uRd<=0.){al=1.-smoothstep(.26,1.,c.y/(uB.w+uBl));if(uFade>0.)al*=smoothstep(-uBl,uFade,c.y);}   // melts into the air below, and above when it starts mid page
 }
 float fal=al*al*(3.-2.*al),L=tr.g*uSpot;vec3 g=hue(pow(uC,vec3(1.+.9*(1.-min(L/.45,1.)))))*L*(uRd>0.?1.:fal);                  // full-width sections feather pointer light smoothly so no seam can ever show
 if(uRd>0.){float d=box(c-uB.zw*.5,uB.zw*.5,uRd),m=clamp(.5-d*uQ,0.,1.),q=max(d,0.)/uBl;al*=m;g*=m;g+=m*clamp(1.6-abs(d*uQ+1.3),0.,1.)*hue(mix(uC,vec3(1.),.45))*min(tr.g*1.5,.9);
  g+=(1.-m)*hue(uC*uC)*.20*exp(-q*3.4)*(1.-smoothstep(.6,1.,q));}      // a card lights the air around it
 o=vec4(max(col*al+g+dith()*al,0.),al);}`;

const REELV = `#version 300 es
in vec2 p;uniform vec4 uB;uniform vec2 uR;out vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;
vec2 q=(uB.xy+v*uB.zw)/uR*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}`;
const REEL = COMMON + `in vec2 v;uniform sampler2D uX,uY;uniform float uMix,uOn,uRd;uniform vec2 uAs;uniform vec4 uB;out vec4 o;
const vec3 PAPER=vec3(.078);
vec3 pic(sampler2D t,vec2 q,float as,float b,float z){          // whole picture, never cropped; b: blur in px
 float box=uB.z/uB.w;vec2 f=as>box?vec2(1.,as/box):vec2(box/as,1.);if(abs(as/box-1.)<.02)f=vec2(1.);
 q=(q-.5)*f/z+.5;vec2 ts=vec2(textureSize(t,0)),px=f/uB.zw;
 if(b<.3){vec3 c=texture(t,q).rgb;vec2 a=abs(q-.5);return mix(PAPER,c,step(max(a.x,a.y),.5));}
 float lod=log2(max(1.,b*.55*ts.x/uB.z*f.x));vec3 s=vec3(0.);float w=0.;
 for(int i=0;i<9;i++){float r=sqrt(float(i)/8.),a=float(i)*2.39996,k=1.-.6*r;s+=textureLod(t,q+vec2(cos(a),sin(a))*r*b*px,lod).rgb*k;w+=k;}
 return s/w;}
void main(){
 float a=clamp(.5-box((v-.5)*uB.zw,uB.zw*.5,uRd)*uQ,0.,1.)*uOn;if(a<=0.)discard;
 float m=uMix*uMix*(3.-2.*uMix);vec3 c=pic(uX,v,uAs.x,m*8.+(1.-uOn)*8.,1.);
 if(uMix>0.)c=mix(c,pic(uY,v,uAs.y,(1.-m)*8.,1.02-.02*m),m);
 c+=texture(uTr,gl_FragCoord.xy/uQ/uR).g*.10*(1.-c);
 o=vec4(hue(c),a);}`;

const TEXTV = `#version 300 es
in vec2 p;in vec3 c;in vec4 b;                            // c: delay, channel, accent. b: the letter's own box
uniform vec2 uR,uO,uS;uniform float uP,uD,uLag,uF;out vec2 v,l;flat out vec2 k;flat out float e;flat out vec4 bx;
void main(){float q=clamp((uP*uD-c.x*uLag)/.6,0.,1.);e=1.-pow(1.-q,3.);
 l=p;v=p/uS;k=c.yz;bx=b;vec2 s=(uO+p+vec2(0.,(1.-e)*min(14.,.08*uF)))/uR*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`;
const TEXT = COMMON + `in vec2 v,l;flat in vec2 k;flat in float e;flat in vec4 bx;uniform sampler2D uX;uniform vec2 uS;
uniform float uSc,uF,uLens,uDim,uTint;uniform vec3 uAcc;out vec4 o;
float ink(vec4 t){return k.x<.5?t.r:k.x<1.5?t.g:t.b;}
void main(){
 if(e<=0.)discard;
 vec2 g=gl_FragCoord.xy/uQ/uR,s=vec2(4.)/uR;float raw=texture(uTr,g).r,lens=smoothstep(.02,.85,raw)*uLens;
 vec2 at=v;
 if(raw>.004){                                            // letters lean away from the pointer
  vec2 d=vec2(texture(uTr,g+vec2(s.x,0.)).r-texture(uTr,g-vec2(s.x,0.)).r,texture(uTr,g-vec2(0.,s.y)).r-texture(uTr,g+vec2(0.,s.y)).r);
  at+=d*min(1.,.16/(length(d)+1e-4))/.16*6.*uLens/uS;}
 float b=(1.-e)*min(12.,uF*.2)+lens*min(10.,uF*.07),f;
 if(b<.5)f=ink(textureLod(uX,at,0.));
 else{float lod=log2(max(1.,b*uSc*.42)),w=0.;f=0.;
  for(int i=0;i<9;i++){float r=sqrt(float(i)/8.),a=float(i)*2.39996,z=1.-.62*r;f+=ink(textureLod(uX,at+vec2(cos(a),sin(a))*r*b/uS,lod))*z;w+=z;}
  f/=w;vec2 m=min(l-bx.xy,bx.zw-l);f*=mix(1.,smoothstep(0.,max(2.,b*.6),min(m.x,m.y)),min(1.,b*.5));}
 float al=f*e*(1.-.5*uDim);if(al<.004)discard;
 o=vec4(mix(vec3(.98),hue(uAcc),max(max(k.y,uTint),lens*.6)),al);}`;

/* ---- setup ---- */
const prog = (vs, fs) => {      // starts a program and returns the function that finishes it: all are started first, so the graphics driver prepares them side by side
  const p = gl.createProgram(), os = [];
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); os.push(o);
    gl.attachShader(p, o);
  }
  gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'c'); gl.bindAttribLocation(p, 2, 'b'); gl.linkProgram(p);
  return () => {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + os.map(o => gl.getShaderInfoLog(o)).join(' '));
  const u = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
  return { p, u };
  };
};
let PA, PT, PS, PR, PX;
try { [PT, PS, PA, PR, PX] = [[VS, TRAIL], [VS, SCENE], [VS, AIR], [REELV, REEL], [TEXTV, TEXT]].map(a => prog(...a)).map(end => end()); } catch (e) { console.warn('graphics off:', e.message); return null; }
const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

const FLOATS = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
const newTex = (min, mag) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mag);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};
let W = 0, H = 0, Q = 1, tw = 0, th = 0, trail = [];
function resize(w, h, q) {
  W = w; H = h; Q = q; cv.width = Math.round(w * q); cv.height = Math.round(h * q);
  tw = Math.ceil(w / 5); th = Math.ceil(h / 5);
  trail.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); });
  trail = [0, 1].map(() => {
    const t = newTex(gl.LINEAR, gl.LINEAR), f = gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D, 0, FLOATS ? gl.RGBA16F : gl.RGBA8, tw, th, 0, gl.RGBA, FLOATS ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, f };
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

/* ---- type: copies the page's own text layout into a texture, one quad per letter.
   Neighbouring letters go into different colour channels, so each can blur without picking up the next one ---- */
const c2 = document.createElement('canvas').getContext('2d', { willReadFrequently: false });
const rgb = css => { c2.fillStyle = '#639aff'; c2.fillStyle = css; const n = parseInt(c2.fillStyle.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const INK = ['#f00', '#0f0', '#00f'];
function buildText(el) {
  const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), box = el.getBoundingClientRect();
  const byWord = el.dataset.t === 'word', wide = Math.min(fs * .2, 24), pad = Math.ceil(wide + fs * .1);
  const w = Math.ceil(box.width) + pad * 2, h = Math.ceil(box.height) + pad * 2, sc = Math.min(Q, 4096 / w, 4096 / h);
  const acc3 = rgb(cs.getPropertyValue('--accent').trim() || '#639aff');
  c2.canvas.width = Math.ceil(w * sc); c2.canvas.height = Math.ceil(h * sc);
  c2.setTransform(sc, 0, 0, sc, 0, 0); c2.globalCompositeOperation = 'source-over'; c2.fillStyle = '#000'; c2.fillRect(0, 0, w + 1, h + 1);
  c2.globalCompositeOperation = 'lighter'; c2.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`; c2.textBaseline = 'alphabetic';
  const asc = c2.measureText('H').fontBoundingBoxAscent, r = document.createRange(), g = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let unit = 0, i = 0, gap = false;
  for (let n; (n = walk.nextNode());) {
    const acc = n.parentElement.closest('em') ? 1 : 0;
    for (let j = 0; j < n.data.length; j++) {
      const ch = n.data[j];
      if (/\s/.test(ch)) { if (!gap) unit++; gap = true; continue; }
      gap = false; r.setStart(n, j); r.setEnd(n, j + 1);
      const b = r.getBoundingClientRect(), x = b.left - box.left + pad, y = b.top - box.top + pad + asc;
      c2.fillStyle = INK[i % 3]; c2.fillText(ch, x, y);
      g.push([x - wide, y - fs * .8 - wide, x + b.width + wide, y + fs * .24 + wide, byWord ? unit : i, i % 3, acc]); i++;
    }
  }
  const last = Math.max(1, ...g.map(q => q[4])), v = new Float32Array(g.length * 54); let o = 0;
  for (const [x0, y0, x1, y1, un, chn, acc] of g)
    for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1], [x1, y0], [x1, y1], [x0, y1]]) { v.set([px, py, un / last, chn, acc, x0, y0, x1, y1], o); o += 9; }
  const tex = newTex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2.canvas); gl.generateMipmap(gl.TEXTURE_2D);
  const vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  [[0, 2, 0], [1, 3, 8], [2, 4, 20]].forEach(([a, n, at]) => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 36, at); });
  gl.bindVertexArray(null);
  const lag = Math.min(.8, last * (byWord ? .04 : .02));                  // seconds between the first and the last to start
  return { el, tex, vao, buf, n: g.length * 6, w, h, pad, fs, sc: c2.canvas.width / w, acc: acc3, lag, D: lag + .6, p: 0, x: 0, top: 0, height: box.height };
}
const freeText = t => { gl.deleteTexture(t.tex); gl.deleteVertexArray(t.vao); gl.deleteBuffer(t.buf); };

/* ---- reel ---- */
const reel = { tex: [], i: 0, mix: 0, wait: 0, on: 0, busy: false };
async function loadReel(srcs, wide) {
  if (reel.busy || reel.tex.length) return; reel.busy = true;
  for (const s of srcs) {
    try {
      const b = await createImageBitmap(await (await fetch(s)).blob(), { resizeWidth: wide, resizeQuality: 'medium' });
      const t = newTex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR), as = b.width / b.height;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); b.close(); reel.tex.push({ t, as });
    } catch (e) { /* a missing picture is simply skipped */ }
    await new Promise(r => setTimeout(r, 60));
  }
}

const use = (P, now, hueA) => {
  gl.useProgram(P.p); gl.uniform2f(P.u.uR, W, H);
  if (P.u.uQ) gl.uniform1f(P.u.uQ, Q); if (P.u.uT) gl.uniform1f(P.u.uT, now); if (P.u.uHue) gl.uniform1f(P.u.uHue, hueA);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, trail[0].t); gl.uniform1i(P.u.uTr, 0);
};
const snap = v => Q >= 1 ? Math.round(v * Q) / Q : v;                    // whole pixels keep small type crisp
/* f: { now, dt, y, over, rad, ptr:{ax,ay,bx,by,s,mx,my}, scenes:[{k,c,s,spot,cap,mo:[x,y,R,brightness],ti:[x,y,w,h],te:[x,y,w,h],fade,x,top,w,h,r}], texts, reel:{x,top,w,h,r}|null, hue } */
function frame(f) {
  const now = f.now % 4000;
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(quad);
  gl.bindFramebuffer(gl.FRAMEBUFFER, trail[1].f); gl.viewport(0, 0, tw, th); use(PT, now, 0);
  gl.uniform2f(PT.u.uA, f.ptr.ax, H - f.ptr.ay); gl.uniform2f(PT.u.uB, f.ptr.bx, H - f.ptr.by);
  gl.uniform1f(PT.u.uS, f.ptr.s); gl.uniform1f(PT.u.uRad, f.rad || Math.max(44, Math.min(W * .055, 92))); gl.uniform1f(PT.u.uDt, f.dt);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); trail.reverse();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
  const view = H - 2 * (f.over || 0), air = f.air;
  use(PA, now, f.hue); gl.uniform2f(PA.u.uM, f.ptr.mx, f.ptr.my); gl.uniform1f(PA.u.uY, f.y); gl.uniform1f(PA.u.uV, view); gl.uniform1f(PA.u.uTk, air ? air.k : 0); gl.uniform3fv(PA.u.uTn, air ? air.c : [0, 0, 0]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  use(PS, now, f.hue); gl.uniform2f(PS.u.uM, f.ptr.mx, f.ptr.my); gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let drawn = 0; gl.uniform1f(PS.u.uV, H - 2 * (f.over || 0));                       // k: which art, -1 none. mo: moon or fire. ti, te: title and small text, inside the section
  for (const s of f.scenes) {
    if (s.k < 0) continue;
    const top = s.top - f.y, bl = s.bl || 1, a = Math.max(0, top - (s.r || s.fade ? bl : 0)), b = Math.min(H, top + s.h + bl), ex = s.r ? bl : 0;
    if (b <= a || !(s.s || s.spot)) continue;
    const y0 = Math.max(0, Math.floor((H - b) * Q)), y1 = Math.ceil((H - a) * Q), x0 = Math.max(0, Math.floor((s.x - ex) * Q)), x1 = Math.ceil((s.x + s.w + ex) * Q);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.uniform4f(PS.u.uB, s.x, top, s.w, s.h); gl.uniform3fv(PS.u.uC, s.c); gl.uniform1f(PS.u.uRd, s.r); gl.uniform1f(PS.u.uS, s.s);
    gl.uniform1i(PS.u.uK, s.k); gl.uniform1f(PS.u.uCp, s.cap || 0); gl.uniform4fv(PS.u.uMo, s.mo); gl.uniform4fv(PS.u.uTi, s.ti); gl.uniform4fv(PS.u.uTe, s.te);
    gl.uniform1f(PS.u.uSpot, s.spot); gl.uniform1f(PS.u.uFade, s.fade || 0); gl.uniform1f(PS.u.uBl, bl);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); drawn++;
  }
  gl.disable(gl.SCISSOR_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  if (f.reel && reel.tex.length) {
    const top = f.reel.top - f.y;
    if (top < H && top + f.reel.h > 0) {
      reel.on = f.dt ? Math.min(1, reel.on + f.dt * 1.6) : 1;
      if (reel.tex.length > 1) {
        if (reel.wait < 2.5) reel.wait += f.dt; else { reel.mix += f.dt / .6; if (reel.mix >= 1) { reel.mix = 0; reel.wait = 0; reel.i++; } }
      }
      const n = reel.tex.length, A = reel.tex[reel.i % n], B = reel.tex[(reel.i + 1) % n]; use(PR, now, f.hue);
      gl.uniform4f(PR.u.uB, f.reel.x, top, f.reel.w, f.reel.h); gl.uniform1f(PR.u.uRd, f.reel.r); gl.uniform1f(PR.u.uMix, reel.mix); gl.uniform1f(PR.u.uOn, reel.on); gl.uniform2f(PR.u.uAs, A.as, B.as);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.uniform1i(PR.u.uX, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, B.t); gl.uniform1i(PR.u.uY, 2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else reel.on = 0;
  }

  // send one new title to the graphics card per frame, before it is needed
  use(PX, now, f.hue); gl.uniform1i(PX.u.uX, 1);
  const cold = f.texts.find(t => !t.warm);
  if (cold) { cold.warm = true; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 0, 0); draw(cold, 0, 1); gl.disable(gl.SCISSOR_TEST); }
  for (const t of f.texts) {
    const top = t.top - f.y;
    if (t.p <= 0 || top > H + t.pad || top + t.height < -t.pad) continue;
    draw(t, top, t.p);
  }
  return drawn;
}
function draw(t, top, p) {
  const x = t.x - t.pad, y = top - t.pad, u = PX.u;
  gl.uniform2f(u.uO, p >= 1 ? snap(x) : x, p >= 1 ? snap(y) : y); gl.uniform2f(u.uS, t.w, t.h);
  gl.uniform1f(u.uP, p); gl.uniform1f(u.uD, t.D); gl.uniform1f(u.uLag, t.lag); gl.uniform1f(u.uF, t.fs); gl.uniform1f(u.uSc, t.sc);
  gl.uniform1f(u.uLens, t.fs > 60 ? 1 : .25);                          // small type only softens, so it stays readable
  gl.uniform1f(u.uDim, t.dim || 0); gl.uniform1f(u.uTint, t.tint || 0); gl.uniform3fv(u.uAcc, t.acc);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.tex);
  gl.bindVertexArray(t.vao); gl.drawArrays(gl.TRIANGLES, 0, t.n);
}
cv.addEventListener('webglcontextlost', () => { document.documentElement.classList.remove('gl'); api.dead = true; });
const api = { reelAt: () => reel.tex.length ? (reel.i + (reel.mix > .5 ? 1 : 0)) % reel.tex.length : 0, resize, buildText, freeText, loadReel, frame, rgb, dead: false };
return api;
};
