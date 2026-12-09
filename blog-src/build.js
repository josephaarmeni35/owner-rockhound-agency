#!/usr/bin/env node
/* Rockhound blog builder.
   Reads blog-src/posts/*.md (markdown + a few lines of front matter),
   writes blog.html, blog-<slug>.html, posts.json, sitemap.xml and rss.xml
   into the site root. No dependencies.  Run:  node blog-src/build.js
   Optional: OUT=<dir> to change where files go, INTRO_SRC=<url> for the intro logo. */
const fs = require('fs'), path = require('path');
const SRC = __dirname, POSTS = path.join(SRC, 'posts');
const OUT = process.env.OUT || path.join(SRC, '..');
const INTRO = process.env.INTRO_SRC || 'intro-loader.webp';
const SITE = 'https://rockhoundcreative.com';
const NAME = 'Rockhound';
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const tints = { Branding:['#4682b4','#fff'], Video:['#1b2a4a','#fff'], Strategy:['#46b458','#16181b'], Web:['#f4f3f0','#1b2a4a'], default:['#ebeae6','#1b2a4a'] };

/* ---------- tiny markdown ---------- */
function inline(t) {
  t = esc(t);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => '<a href="' + u + '"' + (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + a + '</a>');
  return t;
}
function md(src) {
  const blocks = src.replace(/\r/g, '').trim().split(/\n{2,}/), out = [];
  for (const b of blocks) {
    const l = b.split('\n');
    if (/^#{1,3}\s/.test(b)) { const n = b.match(/^#+/)[0].length; out.push('<h' + (n === 3 ? 3 : 2) + '>' + inline(b.replace(/^#+\s*/, '')) + '</h' + (n === 3 ? 3 : 2) + '>'); }
    else if (/^---+$/.test(b.trim())) out.push('<hr>');
    else if (/^!\[/.test(b)) { const m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*(.*)$/); if (m) out.push('<figure><img src="' + esc(m[2]) + '" alt="' + esc(m[1]) + '" loading="lazy">' + (m[3] ? '<figcaption>' + inline(m[3]) + '</figcaption>' : '') + '</figure>'); }
    else if (l.every(x => /^>\s?/.test(x))) out.push('<blockquote>' + inline(l.map(x => x.replace(/^>\s?/, '')).join(' ')) + '</blockquote>');
    else if (l.every(x => /^[-*]\s+/.test(x))) out.push('<ul>' + l.map(x => '<li>' + inline(x.replace(/^[-*]\s+/, '')) + '</li>').join('') + '</ul>');
    else if (l.every(x => /^\d+[.)]\s+/.test(x))) out.push('<ol>' + l.map(x => '<li>' + inline(x.replace(/^\d+[.)]\s+/, '')) + '</li>').join('') + '</ol>');
    else out.push('<p>' + inline(l.join(' ')) + '</p>');
  }
  return out.join('\n');
}

/* ---------- read posts ---------- */
function parse(file) {
  const raw = fs.readFileSync(path.join(POSTS, file), 'utf8').replace(/\r/g, '');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(file + ': missing front matter (--- block at the top)');
  const meta = {};
  m[1].split('\n').forEach(line => { const i = line.indexOf(':'); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, ''); });
  ['title', 'date'].forEach(k => { if (!meta[k]) throw new Error(file + ': front matter needs ' + k); });
  const body = m[2].trim();
  const words = body.split(/\s+/).length;
  const slug = (meta.slug || file.replace(/\.md$/, '')).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  return Object.assign({ category: 'Branding', author: 'Joe Armeni', excerpt: '', cover: '' }, meta, {
    slug, file: 'blog-' + slug + '.html', mins: Math.max(1, Math.round(words / 200)), html: md(body),
    draft: /^(true|yes)$/i.test(meta.draft || ''),
    excerpt: meta.excerpt || body.replace(/[#>*_`!\[\]()-]/g, '').split(/\n/).filter(Boolean)[0].slice(0, 160)
  });
}
const fmt = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
const posts = fs.readdirSync(POSTS).filter(f => f.endsWith('.md')).map(parse).filter(p => !p.draft).sort((a, b) => b.date.localeCompare(a.date));

/* ---------- css + page script ---------- */
const CSS = `
.bl{max-width:880px;margin:0 auto;padding-top:clamp(40px,6vw,90px)}
.bl h1{margin:0 0 clamp(14px,2vw,24px);font-weight:700;font-size:clamp(2.6rem,6.2vw,5.6rem);line-height:.98;letter-spacing:-.035em;color:#1b2a4a}
.bl .bl-intro{max-width:36em;font-size:clamp(1.1rem,1.6vw,1.35rem);line-height:1.45;margin:0 0 clamp(28px,3.5vw,44px);color:#333}
.bl-fl{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 clamp(24px,3vw,40px)}
.bl-fl button{border:0;cursor:pointer;font:inherit;font-size:.78rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;background:#ebeae6;color:#1b2a4a;border-radius:999px;padding:9px 16px;transition:background .2s,color .2s}
.bl-fl button:hover,.bl-fl button.on{background:#1b2a4a;color:#fff}
.bl-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(22px,3vw,38px) clamp(16px,2vw,26px)}
.bl-card{display:block}.bl-card.hide{display:none!important}
.bl-card .m{border-radius:22px;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;position:relative;overflow:hidden;transition:transform .6s cubic-bezier(.2,.8,.2,1),border-radius .6s;background-size:cover;background-position:center}
.bl-card:hover .m{transform:scale(.975);border-radius:36px}
.bl-card .m span{font-size:clamp(2.2rem,6vw,4.6rem);line-height:.95;letter-spacing:-.03em;font-weight:700;text-transform:uppercase}
.bl-card .meta{margin:14px 0 4px;font-size:.68rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#777}
.bl-card h2{margin:0 0 6px;font-size:1.3rem;line-height:1.15;letter-spacing:-.015em;font-weight:700;color:#1b2a4a}
.bl-card p{margin:0;font-size:.98rem;line-height:1.5;color:#444}
.bl-card.feat{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:clamp(18px,3vw,34px);align-items:center;padding-bottom:clamp(18px,2.4vw,30px);border-bottom:1px solid #e3e3e3}
.bl-card.feat .meta{margin-top:0}.bl-card.feat h2{font-size:clamp(1.7rem,3.2vw,2.6rem);letter-spacing:-.025em;line-height:1.02;margin-bottom:12px}.bl-card.feat p{font-size:1.08rem}
.bl-empty{padding:40px 0;color:#555}
@media(max-width:640px){.bl-grid{grid-template-columns:1fr}.bl-card.feat{grid-template-columns:1fr}.bl-card .m{aspect-ratio:16/10}}
/* post */
.bp{max-width:720px;margin:0 auto;padding-top:clamp(30px,5vw,70px)}
.bp .back{display:inline-block;font-size:.78rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#777;margin-bottom:clamp(18px,2.4vw,30px)}.bp .back:hover{color:#1b2a4a}
.bp .cat{display:block;font-size:.68rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#4682b4;margin-bottom:12px}
.bp h1{margin:0 0 16px;font-weight:700;font-size:clamp(2.2rem,5.2vw,4.2rem);line-height:1;letter-spacing:-.035em;color:#1b2a4a}
.bp .by{font-size:.92rem;color:#777;margin:0 0 clamp(26px,3.4vw,44px);padding-bottom:clamp(20px,2.6vw,32px);border-bottom:1px solid #e3e3e3}
.bp .cover{border-radius:22px;width:100%;height:auto;margin:0 0 clamp(26px,3.4vw,44px)}
.bp .body{font-size:clamp(1.08rem,1.35vw,1.2rem);line-height:1.7;color:#222}
.bp .body p{margin:0 0 1.25em}.bp .body h2{font-size:clamp(1.6rem,2.8vw,2.2rem);line-height:1.08;letter-spacing:-.025em;font-weight:700;color:#1b2a4a;margin:1.8em 0 .6em}.bp .body h3{font-size:1.3rem;font-weight:700;color:#1b2a4a;margin:1.6em 0 .5em}
.bp .body a{color:#4682b4;text-decoration:underline;text-underline-offset:3px}.bp .body a:hover{color:#1b2a4a}
.bp .body ul,.bp .body ol{margin:0 0 1.25em;padding-left:1.3em}.bp .body li{margin-bottom:.5em}
.bp .body blockquote{margin:1.6em 0;padding:4px 0 4px 22px;border-left:3px solid #4682b4;font-size:1.25em;line-height:1.4;letter-spacing:-.01em;color:#1b2a4a}
.bp .body figure{margin:1.8em 0}.bp .body figure img{border-radius:18px;width:100%;height:auto}.bp .body figcaption{font-size:.85rem;color:#777;margin-top:8px}
.bp .body hr{border:0;border-top:1px solid #e3e3e3;margin:2em 0}.bp .body code{background:#f4f3f0;border-radius:6px;padding:2px 6px;font-size:.9em}
.bp .cta{margin:clamp(40px,5vw,70px) 0 0;background:#1b2a4a;color:#fff;border-radius:22px;padding:clamp(24px,4vw,44px)}
.bp .cta h2{margin:0 0 10px;font-weight:700;font-size:clamp(1.6rem,3vw,2.3rem);line-height:1.05;letter-spacing:-.025em}.bp .cta p{margin:0 0 20px;font-size:1.02rem;line-height:1.5;color:#dbe3ee}
.bp .cta .pl,.bp .cta .pl.y{background:#4682b4;color:#fff}.bp .cta .pl:hover,.bp .cta .pl.y:hover{background:#f4f3f0;color:#1b2a4a}
.bp .more{margin-top:clamp(40px,5vw,70px)}.bp .more .lab{display:block;margin-bottom:16px}
.bp .more .bl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bp .more .bl-card .m span{font-size:clamp(1.8rem,4.4vw,3.2rem)}
@media(max-width:640px){.bp .more .bl-grid{grid-template-columns:1fr}}
`;
const READY = "var b=document.body;function go(){b.classList.add('ready')}window.addEventListener('load',function(){setTimeout(go,700)});setTimeout(go,2200);";
const FILTER = "(function(){var bs=document.querySelectorAll('.bl-fl button');bs.forEach(function(bt){bt.addEventListener('click',function(){bs.forEach(function(x){x.classList.remove('on')});bt.classList.add('on');var f=bt.dataset.f;document.querySelectorAll('.bl-card').forEach(function(c){c.classList.toggle('hide',f!=='all'&&c.dataset.c!==f)})})})})();";

/* ---------- html pieces ---------- */
const shell = fs.readFileSync(path.join(SRC, 'shell.html'), 'utf8');
function page(o) {
  const url = SITE + '/' + o.file;
  const meta = '<title>' + esc(o.title) + '</title>\n<meta name="description" content="' + esc(o.desc) + '">\n<link rel="canonical" href="' + url + '">\n'
    + '<meta property="og:type" content="' + (o.article ? 'article' : 'website') + '"><meta property="og:site_name" content="' + NAME + '"><meta property="og:title" content="' + esc(o.title) + '"><meta property="og:description" content="' + esc(o.desc) + '"><meta property="og:url" content="' + url + '">'
    + (o.image ? '<meta property="og:image" content="' + esc(/^https?:/.test(o.image) ? o.image : SITE + '/' + o.image.replace(/^\//, '')) + '">' : '') + '<meta name="twitter:card" content="summary_large_image">'
    + (o.ld ? '\n<script type="application/ld+json">' + JSON.stringify(o.ld) + '</script>' : '');
  return shell.replace('{{HEAD_META}}', () => meta).replace('{{BLOG_CSS}}', () => CSS).replace('{{INTRO}}', INTRO)
    .replace('{{MAIN}}', () => o.main).replace('{{PAGE_SCRIPT}}', () => READY + (o.filter ? FILTER : ''));
}
function tile(p) {
  const t = tints[p.category] || tints.default;
  const st = p.cover ? 'background-image:url(' + esc(p.cover) + ');color:#fff' : 'background:' + t[0] + ';color:' + t[1];
  return '<div class="m" style="' + st + '">' + (p.cover ? '' : '<span>' + esc(p.category) + '</span>') + '</div>';
}
function card(p, feat) {
  return '<a class="bl-card' + (feat ? ' feat' : '') + '" href="' + p.file + '" data-c="' + esc(p.category) + '">' + tile(p) + '<div><div class="meta">' + esc(p.category) + ' &middot; ' + fmt(p.date) + ' &middot; ' + p.mins + ' min read</div><h2>' + esc(p.title) + '</h2><p>' + esc(p.excerpt) + '</p></div></a>';
}

/* ---------- listing ---------- */
const cats = [...new Set(posts.map(p => p.category))];
const listMain = '<main class="pad"><section class="bl"><h1>The Rockhound blog.</h1><p class="bl-intro">Straight talk on branding, websites, photo and video, and how to make your business look as good as it is.</p>'
  + (cats.length > 1 ? '<div class="bl-fl"><button type="button" class="on" data-f="all">All</button>' + cats.map(c => '<button type="button" data-f="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' : '')
  + (posts.length ? '<div class="bl-grid">' + posts.map((p, i) => card(p, i === 0)).join('') + '</div>' : '<p class="bl-empty">New posts are on the way.</p>') + '</section></main>';
fs.writeFileSync(path.join(OUT, 'blog.html'), page({ file: 'blog.html', title: 'Blog | ' + NAME, desc: 'Straight talk on branding, websites, photo and video from Rockhound.', main: listMain, filter: true }));

/* ---------- posts ---------- */
posts.forEach(p => {
  const others = posts.filter(x => x !== p).slice(0, 2);
  const main = '<main class="pad"><article class="bp"><a class="back" href="blog.html">&larr; All posts</a><span class="cat">' + esc(p.category) + '</span><h1>' + esc(p.title) + '</h1>'
    + '<p class="by">By ' + esc(p.author) + ' &middot; ' + fmt(p.date) + ' &middot; ' + p.mins + ' min read</p>'
    + (p.cover ? '<img class="cover" src="' + esc(p.cover) + '" alt="">' : '') + '<div class="body">' + p.html + '</div>'
    + '<div class="cta"><h2>Curious how your brand stacks up?</h2><p>Get a complimentary scorecard of your brand, website and photo and video, and see where to start.</p><a class="pl y" href="#">Start with your complimentary scorecard</a></div>'
    + (others.length ? '<div class="more"><span class="lab">Keep reading</span><div class="bl-grid">' + others.map(o => card(o, false)).join('') + '</div></div>' : '') + '</article></main>';
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, datePublished: p.date, author: { '@type': 'Person', name: p.author }, publisher: { '@type': 'Organization', name: NAME }, mainEntityOfPage: SITE + '/' + p.file };
  fs.writeFileSync(path.join(OUT, p.file), page({ file: p.file, title: p.title + ' | ' + NAME, desc: p.excerpt, image: p.cover, article: true, main, ld }));
});

/* ---------- posts.json, sitemap, rss ---------- */
fs.writeFileSync(path.join(OUT, 'posts.json'), JSON.stringify(posts.map(p => ({ title: p.title, url: p.file, date: p.date, category: p.category, author: p.author, excerpt: p.excerpt, minutes: p.mins, cover: p.cover })), null, 2) + '\n');
const pages = ['', 'us.html', 'work.html', 'services.html', 'receipts.html', 'blog.html'].map(f => ({ loc: SITE + '/' + f }))
  .concat(posts.map(p => ({ loc: SITE + '/' + p.file, lastmod: p.date })));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pages.map(x => '<url><loc>' + x.loc + '</loc>' + (x.lastmod ? '<lastmod>' + x.lastmod + '</lastmod>' : '') + '</url>').join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'rss.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>' + NAME + ' Blog</title><link>' + SITE + '/blog.html</link><description>Straight talk on branding, websites, photo and video.</description>\n'
  + posts.map(p => '<item><title>' + esc(p.title) + '</title><link>' + SITE + '/' + p.file + '</link><guid>' + SITE + '/' + p.file + '</guid><pubDate>' + new Date(p.date + 'T12:00:00Z').toUTCString() + '</pubDate><description>' + esc(p.excerpt) + '</description></item>').join('\n') + '\n</channel></rss>\n');
console.log('Built ' + posts.length + ' post(s): ' + posts.map(p => p.file).join(', '));
