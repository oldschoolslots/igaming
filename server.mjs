import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { admin } from './admin.mjs';
import { brand, getPage } from './routes.mjs';
import { registries } from './content.mjs';
import { escape as e, seoHead } from './seo.mjs';

const port = Number(process.env.PORT || 3000);
const preview = process.env.PREVIEW_ORIGIN ? new URL(process.env.PREVIEW_ORIGIN) : null;
const previewHosts = new Map([
  ['localhost:' + port, 'http://localhost:' + port],
  ['127.0.0.1:' + port, 'http://127.0.0.1:' + port],
  ...(preview ? [[preview.host, preview.origin]] : []),
]);
const domains = new Map();
for (const [site, origin] of [['game', process.env.GAME_ORIGIN], ['casino', process.env.CASINO_ORIGIN]]) {
  if (!origin) continue;
  const parsed = new URL(origin);
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.pathname !== '/' || parsed.username || parsed.password || parsed.search || parsed.hash || domains.has(parsed.host) || previewHosts.has(parsed.host)) {
    throw new Error('Each tenant needs a distinct HTTP(S) origin with no path or credentials');
  }
  domains.set(parsed.host, { site, origin: parsed.origin });
}

const previewBases = { game: '/ru/game-hub', casino: '/ru/casino-intelligence' };
const assets = new Map([
  ['/assets/styles.css', ['text/css; charset=utf-8', readFileSync(new URL('./public/styles.css', import.meta.url))]],
  ['/assets/olympus.webp', ['image/webp', readFileSync(new URL('./public/olympus.webp', import.meta.url))]],
]);
const reviewFiles = new Map([
  ['/review/', 'index.html'],
  ['/review/index.html', 'index.html'],
  ['/review/igamingbuild.html', 'igamingbuild.html'],
  ['/review/game-hub.html', 'game-hub.html'],
  ['/review/casino-intelligence.html', 'casino-intelligence.html'],
  ['/review/igamingbuild-html-review.zip', 'igamingbuild-html-review.zip'],
]);

function sendReview(pathname, send) {
  const name = reviewFiles.get(pathname);
  const bytes = readFileSync(new URL('./public/review/' + name, import.meta.url));
  if (name.endsWith('.zip')) {
    return send(200, bytes, {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="igamingbuild-html-review.zip"',
    });
  }
  const doc = bytes.toString('utf8');
  function hashTag(tag) {
    const content = doc.match(new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>'))?.[1];
    return content ? "'sha256-" + createHash('sha256').update(content).digest('base64') + "'" : "'none'";
  }
  return send(200, bytes, {
    'Content-Security-Policy': "default-src 'none'; script-src " + hashTag('script') + "; style-src " + hashTag('style') + "; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
  });
}

const menus = {
  game: [['/games', 'Игры'], ['/glossary', 'Глоссарий'], ['/articles', 'Материалы'], ['/sources', 'Источники']],
  casino: [['/casinos', 'Операторы'], ['/sources', 'Реестры'], ['/methodology', 'Методология'], ['/data-quality', 'Качество данных']],
};
const footer = [['/about', 'О проекте'], ['/privacy', 'Конфиденциальность'], ['/corrections', 'Исправления'], ['/responsible-gambling', 'Риски азартных игр']];

function createLayout(origin, isPreview) {
  return ({ site, base, path, title, description, html, schema }) => {
    const siteTitle = brand[site];
    const other = site === 'game' ? 'casino' : 'game';
    const otherDomain = [...domains.values()].find(domain => domain.site === other);
    const switchTarget = isPreview ? previewBases[other] + '/' : otherDomain && otherDomain.origin + '/ru/';
    const home = base + '/';
    const pathname = path || home;
    const crumbs = [{ label: siteTitle, href: home }];
    if (pathname !== home) crumbs.push({ label: title, href: pathname });
    return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${seoHead({ origin, pathname, title: title + ' | ' + siteTitle, description, lang: 'ru', crumbs, kind: siteTitle, schema })}
<link rel="stylesheet" href="/assets/styles.css"></head><body class="${site}">
<a class="skip" href="#main">К содержанию</a>
<header class="masthead"><div class="wrap header"><a class="brand" href="${home}"><span class="mark" aria-hidden="true">${site === 'game' ? '◇' : '≋'}</span>${siteTitle}</a>
<nav aria-label="Основная навигация"><ul class="nav">${menus[site].map(([href, label]) => `<li><a href="${base + href}"${pathname === base + href ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav>
${switchTarget ? `<a class="switch" href="${e(switchTarget)}">${brand[other]} ↗</a>` : ''}</div></header>
<main id="main" class="wrap">${pathname === home ? '' : `<nav class="crumbs" aria-label="Хлебные крошки"><a href="${home}">${siteTitle}</a> <span aria-hidden="true">/</span> <span aria-current="page">${e(title)}</span></nav>`}${html}</main>
<footer class="footer"><div class="wrap"><span>© iGamingBuild</span>${footer.map(([href,label]) => `<a href="${base + href}">${label}</a>`).join('')}${isPreview ? '<a href="/admin">SEO Control Center</a>' : ''}</div></footer></body></html>`;
  };
}

const server = createServer(async (req, res) => {
  function send(status, body, headers = {}) {
    res.writeHead(status, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; script-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
      'Cache-Control': 'no-store',
      ...headers,
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  try {
    const host = (req.headers.host || '').toLowerCase();
    const tenant = domains.get(host);
    const origin = tenant?.origin || previewHosts.get(host);
    if (!origin) return send(404, 'Unknown host');
    if (!req.url?.startsWith('/') || /^[\/][\/\\]/.test(req.url)) return send(400, 'Invalid request target');
    const url = new URL(req.url, origin);
    if (url.origin !== origin) return send(400, 'Invalid origin');
    const { pathname } = url;
    const get = req.method === 'GET' || req.method === 'HEAD';
    if (!get && !(pathname === '/admin' && !tenant && req.method === 'POST')) {
      return send(405, 'Method not allowed', { Allow: 'GET, HEAD' });
    }
    if (!tenant && pathname === '/review') return send(301, '', { Location: '/review/' });
    if (!tenant && reviewFiles.has(pathname)) return sendReview(pathname, send);
    const layout = createLayout(origin, !tenant);
    if (!tenant && pathname === '/admin') return await admin(req, { url, send, layout });
    const asset = assets.get(pathname);
    if (asset) return send(200, asset[1], { 'Content-Type': asset[0], 'Cache-Control': 'public, max-age=3600' });
    if (pathname === '/healthz') return send(200, 'ok', { 'Content-Type': 'text/plain; charset=utf-8' });
    if (pathname === '/robots.txt') return send(200, 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n', { 'Content-Type': 'text/plain; charset=utf-8' });
    if (pathname === '/sitemap.xml') return send(200, '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></sitemapindex>', { 'Content-Type': 'application/xml; charset=utf-8' });
    if (pathname === '/api/v1/sources' && tenant?.site !== 'game') return send(200, JSON.stringify({
      items: registries.map(({ id, title, agency, url }) => ({ id, title, agency, url })),
    }), { 'Content-Type': 'application/json; charset=utf-8' });
    const site = tenant?.site || (pathname === previewBases.casino || pathname.startsWith(previewBases.casino + '/') ? 'casino' : 'game');
    const base = tenant ? '/ru' : previewBases[site];
    if (pathname === '/') return send(302, '', { Location: base + '/' });
    if (pathname === base) return send(301, '', { Location: base + '/' + url.search });
    if (pathname.startsWith(base + '/') && pathname !== base + '/' && pathname.endsWith('/')) {
      const normalized = pathname.replace(/\/+$/, '');
      if (getPage(site, normalized.slice(base.length))) return send(301, '', { Location: normalized + url.search });
    }
    const subpath = pathname === base + '/' ? '' : pathname.slice(base.length);
    const page = pathname.startsWith(base + '/') && getPage(site, subpath);
    if (!page) return send(404, layout({ site, base, path: pathname, title: 'Страница не найдена', description: 'Запрошенный раздел недоступен.', html: '<div class="page-heading"><h1>Страница не найдена</h1><p class="intro">Проверьте адрес или вернитесь к разделам сайта.</p></div>' }));
    return send(200, layout({ ...page, site, base, path: pathname, html: page.render({ base, query: url.searchParams }) }));
  } catch {
    return send(500, 'Internal server error');
  }
});

server.listen(port, '0.0.0.0', () => console.log('iGamingBuild listening on ' + port));
