/* core.js: words, small helpers and the state every other script shares. Load order: content, gl, core, home, pages, main */
'use strict';
const S = window.SITE, C = S.contact, P = S.person;
// This file is the same in js/ and mobile/js/. Words, pictures, film and résumé live once, in the main folder;
// <html data-up="../"> in mobile/index.html says they are one folder up
const UP = document.documentElement.dataset.up || '', up = u => UP + u;
C.resumePdf = up(C.resumePdf);
S.projects.forEach(p => { p.gallery.forEach(g => g[0] = up(g[0])); if (p.film) p.film = p.film.map(x => x.startsWith('assets/') ? up(x) : x); });
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const mqP = matchMedia('screen and (max-width:760px)'); let PHONE = mqP.matches;   // phones get their own layout: css/phone.css
const root = document.documentElement, body = document.body, app = document.getElementById('app');

/* 1 helpers */
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));   // same feel at 60 and 144 Hz
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`, bare = u => u.replace(/^https:\/\/(www\.)?|\/$/g, '');
const small = s => s.replace('.webp', '-s.webp'), large = s => s.replace('.webp', '-l.webp');
const upto = (n, from = 0) => Array.from({ length: n - from }, (_, i) => i + from);
const list = a => `<ul>${a.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;

// shared state
let G=null, vw=0, vh=0, texts=[], scenes=[], reel=null, docks=[], tl=null, view=null, ready=false, limit=0, label='', pin=null;
const sc={cur:0,goal:0,last:0,tw:null,on:FINE&&!RM};
const pt={x:-999,y:-999,px:-999,py:-999,s:0,mx:.5,my:.5,seen:false,idle:9,hot:0};
const sk={i:-1,t:0,hover:-1}, marks={lit:[],rs:[]};
const HUES={hero:'#639aff',dev:'#ff7a59',eco:'#5bd98a',ember:'#ffb04d',sea:'#5cc8e8'}, hueOf=p=>HUES[p.scene];
const ICONS={arrow:'<path d="M5 12h14M12 5l7 7-7 7"/>',ext:'<path d="M7 17 17 7M7 7h10v10"/>',down:'<path d="M12 5v14M19 12l-7 7-7-7"/>',copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',check:'<path d="M20 6 9 17l-5-5"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>'};
const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
// kind p|d|f. attrs with href= gives a link, otherwise a button. text is already-escaped HTML
// a button: letters that roll, a badge whose colour floods the button, two icons that chase each other
const btLetters=t=>`<span class="bl" aria-hidden="true">${[...t].map((x,i)=>{const y=x===' '?'\u00a0':x;return `<i style="--n:${i}" data-c="${y}">${y}</i>`;}).join('')}</span>`;
const btRoll=t=>/[<&]/.test(t)?`<span>${t}</span>`:`<span class="vh">${t}</span>`+btLetters(t);
// the fill lies on top and carries the same letters in its own text colour, so at every moment the words contrast with what is behind them
const btFill=t=>`<span class="bf" aria-hidden="true">${/[<&]/.test(t)?`<span>${t}</span>`:btLetters(t)}</span>`;
const btBadge=(ic,t)=>`<span class="bd${ic?' b-'+ic:''}" aria-hidden="true">${ic?icon(ic)+icon(ic):''}</span>${btFill(t)}`;
const btn=(kind,text,attrs='',ic='')=>{const t=/\bhref=/.test(attrs)?'a':'button';return `<${t} class="btn btn-${kind}${ic?' has':''}"${t==='button'?' type="button"':''} ${attrs}>${btRoll(text)}${/</.test(text)?'':btBadge(ic,text)}</${t}>`;};
const badge=(t,c='')=>`<span class="badge ${c}">${esc(t)}</span>`;
const chips=a=>`<ul class="chips">${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
const bar=(t,x='')=>`<div class="bar"><h2>${t}</h2>${x&&`<span class="cap">${x}</span>`}</div>`;
// big canvas type, same on PC and phone, always one line. attrs go on the drawn span
const chars=(tag,cls,t,attrs='')=>`<${tag} class="${cls} poster"><span data-t="char" data-line ${attrs}>${esc(t)}</span></${tag}>`;
const seen = new IntersectionObserver(a => a.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
// buttons and cards feel the pointer: their rim lights up as it comes near. Nothing moves
if (FINE && !RM) { let x = -1e4, y = -1e4, q = 0;
  const rims = () => { q = 0; const L = [...document.querySelectorAll('.btn,.rim')].map(el => [el, el.getBoundingClientRect()]);
    for (const [el, r] of L) { if (!r.width || r.bottom < -90 || r.top > innerHeight + 90) continue; const dx = x - r.left, dy = y - r.top, d = Math.hypot(Math.max(-dx, dx - r.width, 0), Math.max(-dy, dy - r.height, 0)), n = Math.max(0, 1 - d / 90);
      if (!n && !el._n) continue; el._n = n; el.style.setProperty('--gx', dx.toFixed() + 'px'); el.style.setProperty('--gy', dy.toFixed() + 'px'); el.style.setProperty('--near', n.toFixed(2)); } };
  const ask = () => { if (!q) q = requestAnimationFrame(rims); };
  document.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; ask(); }, { passive: true }); addEventListener('scroll', ask, { passive: true }); }
