// Builds /google-preview after every build: each page drawn as a Google search result, from the title,
// description and URL that page actually ships with, plus warnings (too long, too short, duplicate, hidden).
// It reads the finished HTML, so it can't drift from the real pages. The preview page itself is noindex.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = 'google-preview.html';
// Utility pages people find by brand name, not by topic: a short title is fine.
const SHORT_OK = ['/contact', '/privacy', '/terms', '/shipping', '/refunds'];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith('.html') && e.name !== OUT) out.push(p);
  }
  return out;
}

const decode = (s = '') =>
  s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
const attr = (html, re) => decode((html.match(re) || [])[1] || '').trim();
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function order(path) {
  if (path === '/') return 0;
  if (['/shop', '/build'].includes(path)) return 1;
  if (path === '/blog') return 3;
  if (path.startsWith('/blog/')) return 4;
  return 2;
}

export default function googlePreview() {
  return {
    name: 'google-preview',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const pages = [];
        for (const file of await walk(root)) {
          const html = await readFile(file, 'utf8');
          let path = '/' + relative(root, file).split(sep).join('/').replace(/\.html$/, '').replace(/(^|\/)index$/, '');
          if (path !== '/') path = path.replace(/\/$/, '');
          pages.push({
            path,
            title: attr(html, /<title>([\s\S]*?)<\/title>/i),
            desc: attr(html, /<meta name="description" content="([^"]*)"/i),
            url: attr(html, /<link rel="canonical" href="([^"]*)"/i),
            hidden: /<meta name="robots" content="noindex/i.test(html),
          });
        }
        pages.sort((a, b) => a.hidden - b.hidden || order(a.path) - order(b.path) || a.path.localeCompare(b.path));
        const count = (k, v) => pages.filter((p) => !p.hidden && p[k] === v).length;
        for (const p of pages) {
          const w = [];
          if (p.hidden) w.push(['info', 'Hidden from Google on purpose (noindex)']);
          else {
            if (!p.title) w.push(['bad', 'No title']);
            else if (p.title.length > 60) w.push(['warn', `Title is ${p.title.length} characters. Google may cut it off around 60`]);
            else if (p.title.length < 30 && !SHORT_OK.includes(p.path)) w.push(['warn', `Title is only ${p.title.length} characters. Room to add what people search for`]);
            if (!p.desc) w.push(['bad', 'No description. Google will pick text from the page']);
            else if (p.desc.length > 158) w.push(['warn', `Description is ${p.desc.length} characters. Google usually shows about 155`]);
            else if (p.desc.length < 70) w.push(['warn', `Description is only ${p.desc.length} characters. Google may write its own`]);
            if (p.title && count('title', p.title) > 1) w.push(['bad', 'Same title as another page']);
            if (p.desc && count('desc', p.desc) > 1) w.push(['bad', 'Same description as another page']);
          }
          p.warn = w;
        }
        const live = pages.filter((p) => !p.hidden);
        const ok = live.filter((p) => !p.warn.length).length;
        const host = live[0]?.url ? new URL(live[0].url).origin : '';
        const crumbs = (u) => {
          try {
            const x = new URL(u);
            return [x.origin, ...x.pathname.split('/').filter(Boolean)].join(' › ');
          } catch { return u; }
        };
        const card = (p) => `
<article class="r${p.hidden ? ' hid' : ''}" data-title="${esc(p.title)}" data-desc="${esc(p.desc)}">
  <div class="site"><img src="/favicon.png" alt="" width="28" height="28"><div><b>Blue Hour</b><span>${esc(crumbs(p.url || p.path))}</span></div></div>
  <a class="t" href="${esc(p.path)}"></a>
  <p class="d"></p>
  ${p.warn.map(([k, m]) => `<p class="w ${k}">${esc(m)}</p>`).join('')}
</article>`;
        const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>How Blue Hour looks on Google</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f1f3f4;font-family:Arial,Helvetica,sans-serif;color:#202124}
header{background:#fff;padding:18px 16px 14px;border-bottom:1px solid #dadce0;position:sticky;top:0;z-index:2}
h1{font-size:19px;margin:0 0 4px}header p{margin:0;font-size:13px;color:#5f6368;line-height:1.45}
.tog{display:flex;gap:8px;margin-top:12px}.tog button{flex:1;padding:9px;border:1px solid #dadce0;border-radius:20px;background:#fff;font-size:14px;color:#202124}
.tog button[aria-pressed=true]{background:#e8f0fe;border-color:#1a73e8;color:#1967d2;font-weight:bold}
main{max-width:680px;margin:0 auto;padding:12px}
.r{background:#fff;border-radius:12px;padding:14px 16px 12px;margin:0 0 10px;box-shadow:0 1px 2px rgba(0,0,0,.08)}
.r.hid{opacity:.55}.site{display:flex;gap:10px;align-items:center;margin-bottom:8px}
.site img{width:28px;height:28px;border-radius:50%;border:1px solid #ecedef;background:#fff}
.site b{display:block;font-size:14px;font-weight:normal}.site span{display:block;font-size:12px;color:#4d5156;word-break:break-all}
.t{display:block;color:#1a0dab;font-size:20px;line-height:1.3;text-decoration:none;margin-bottom:4px}
body.pc .t{white-space:nowrap;overflow:hidden;max-width:600px}
.d{margin:0;font-size:14px;line-height:1.58;color:#4d5156}
.w{margin:8px 0 0;font-size:12.5px;padding:6px 9px;border-radius:6px}
.w.warn{background:#fef7e0;color:#7a4f01}.w.bad{background:#fce8e6;color:#a50e0e}.w.info{background:#f1f3f4;color:#5f6368}
h2{font-size:14px;color:#5f6368;margin:22px 4px 10px;font-weight:normal;text-transform:uppercase;letter-spacing:.04em}
footer{font-size:12.5px;color:#5f6368;line-height:1.55;max-width:680px;margin:0 auto;padding:6px 18px 40px}
</style></head><body>
<header>
  <h1>How Blue Hour looks on Google</h1>
  <p>${live.length} pages Google can show · ${ok} with no warnings · built ${new Date().toISOString().slice(0, 10)} from ${esc(host)}</p>
  <div class="tog"><button type="button" data-m="phone" aria-pressed="true">Phone</button><button type="button" data-m="pc" aria-pressed="false">Computer</button></div>
</header>
<main>
${live.map(card).join('')}
<h2>Hidden from Google</h2>
${pages.filter((p) => p.hidden).map(card).join('')}
</main>
<footer>This shows the title and description each page gives Google. Google usually uses them, but it can rewrite either one for a particular search. To see what's really showing, and what people searched to find you, use Google Search Console: Performance shows each search and page, and URL Inspection shows how Google sees one page.</footer>
<script>
(function(){
  var cv=document.createElement('canvas').getContext('2d');
  function cut(s,px,font){cv.font=font;if(cv.measureText(s).width<=px)return s;var t=s;while(t.length&&cv.measureText(t+' ...').width>px)t=t.slice(0,-1);return t.replace(/\\s+\\S*$/,'')+' ...';}
  function chars(s,n){return s.length<=n?s:s.slice(0,n).replace(/\\s+\\S*$/,'')+' ...';}
  function draw(m){
    document.body.className=m==='pc'?'pc':'';
    document.querySelectorAll('.r').forEach(function(r){
      var t=r.dataset.title||'(no title)',d=r.dataset.desc||'(no description, Google picks text from the page)';
      r.querySelector('.t').textContent=m==='pc'?cut(t,600,'20px Arial'):chars(t,75);
      r.querySelector('.d').textContent=m==='pc'?chars(d,158):chars(d,120);
    });
    document.querySelectorAll('.tog button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m);});
  }
  document.querySelectorAll('.tog button').forEach(function(b){b.onclick=function(){draw(b.dataset.m);};});
  draw('phone');
})();
</script>
</body></html>`;
        await writeFile(join(root, OUT), page);
        logger.info(`/google-preview: ${live.length} pages, ${ok} without warnings`);
      },
    },
  };
}
