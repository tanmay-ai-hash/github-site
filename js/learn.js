/* learn.js: the Learning page on PC. What is being learned now, then a log by month. Text: S.learning in content.js */
'use strict';
const lnRow = ([when, what, where, pts, link]) => { const p = S.projects.find(q => q.id === link); return `<li class="rise"><p class="ln-w">${esc(when)}</p><i class="ln-b" aria-hidden="true"></i><div><h3>${esc(what)}</h3><p class="ln-f">${p ? `<a class="lk" href="#${link}">${esc(where)}</a>` : esc(where)}${link === 'credly' ? `. <a class="lk" href="${esc(C.credly)}" target="_blank" rel="noopener">View badge</a>` : ''}</p>${pts.length ? `<ul>${pts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
  ${p ? `<a class="ln-i" href="#${link}" data-cur="Open ${esc(p.name)}" aria-label="Open ${esc(p.name)}" tabindex="-1"><span class="shotf">${pic(p, p.gallery[0], '300px')}</span></a>` : ''}</li>`; };
const learning = () => { const L = S.learning; return `
<div class="ln-top">${pgTop('hero', 'Learning', esc(L.lead))}</div>
<div data-sky="dark" class="ln-end">
  <section class="wrap ln-now"><p class="rise">${badge('Learning now', 'hue live')}</p><h2 class="rise" style="--i:1">${esc(L.now[0])}</h2><p class="ln-nt rise" style="--i:2">${esc(L.now[1])}</p></section>
  <section class="wrap ln-sec"><h2 class="h2">Month by month</h2><ol class="ln-log ln-rail">${L.months.map(lnRow).join('')}</ol></section>
  <section class="wrap ln-sec"><h2 class="h2">Also learned</h2><ol class="ln-log ln-rail ln-nd">${L.also.map(lnRow).join('')}</ol></section>
</div>`; };
// the rail lights up as far as you have read
const lnLit = new IntersectionObserver(a => a.forEach(e => e.target.classList.toggle('lit', e.isIntersecting || e.boundingClientRect.top < 0)), { rootMargin: '0px 0px -38% 0px' });
new MutationObserver(() => $$('.ln-rail>li').forEach(e => lnLit.observe(e))).observe($('#app'), { childList: true });
