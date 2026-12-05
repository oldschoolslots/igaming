import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { escape as e } from './seo.mjs';

const user = process.env.ADMIN_USER;
const password = process.env.ADMIN_PASSWORD;
const enabled = Boolean(user && password && password.length >= 16);
let db;

function database() {
  if (!db) {
    db = new DatabaseSync(process.env.DB_FILE || './drafts.sqlite');
    db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
    db.exec(readFileSync(new URL('./migrations/001-drafts.sql', import.meta.url), 'utf8'));
  }
  return db;
}

const digest = value => createHash('sha256').update(value).digest();
export async function admin(req, context) {
  const { url, send, layout } = context;
  const site = url.searchParams.get('site') === 'casino' ? 'casino' : 'game';
  const base = '/admin?site=' + site;
  const wrap = html => layout({
    site, base: '/ru/' + (site === 'game' ? 'game-hub' : 'casino-intelligence'),
    path: '/admin', title: 'SEO Control Center', description: 'Редакционные черновики и состояние подключения данных.', html,
  });
  const title = '<div class="page-heading"><p class="eyebrow">Редакция iGamingBuild</p><h1>SEO Control Center</h1></div>';
  if (!enabled) {
    return send(req.method === 'GET' ? 200 : 503, wrap(title + '<p class="empty">Редактор не настроен. Для доступа установите ADMIN_USER и ADMIN_PASSWORD (минимум 16 символов) в защищённом окружении.</p><p>Search Console не подключена. Индексация закрыта.</p>'));
  }
  const supplied = (req.headers.authorization || '').slice(0, 2048);
  const expected = 'Basic ' + Buffer.from(user + ':' + password).toString('base64');
  if (!timingSafeEqual(digest(supplied), digest(expected))) {
    return send(401, wrap(title + '<p>Требуется вход.</p>'), { 'WWW-Authenticate': 'Basic realm="iGamingBuild editorial", charset="UTF-8"' });
  }
  if (req.method === 'POST') {
    if (req.headers.origin !== url.origin || !/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type'] || '')) {
      return send(403, wrap(title + '<p>Запрос отклонён.</p>'));
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 32000) return send(413, wrap(title + '<p>Размер формы превышен.</p>'), { Connection: 'close' });
      chunks.push(chunk);
    }
    const form = new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
    const name = (form.get('title') || '').trim();
    const body = (form.get('body') || '').trim();
    if (!name || name.length > 150 || !body || body.length > 5000) return send(422, wrap(title + '<p>Проверьте длину заголовка и текста.</p>'));
    database().prepare('INSERT INTO draft (id, tenant, title, body, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(randomUUID(), site, name, body, new Date().toISOString());
    return send(303, '', { Location: base });
  }
  const drafts = database().prepare('SELECT title, body FROM draft WHERE tenant = ? ORDER BY created_at DESC LIMIT 50').all(site);
  return send(200, wrap(title + `
    <nav class="tabs" aria-label="Редакции"><a href="/admin?site=game"${site === 'game' ? ' aria-current="page"' : ''}>Game Hub</a><a href="/admin?site=casino"${site === 'casino' ? ' aria-current="page"' : ''}>Casino Intelligence</a></nav>
    <p class="empty">Индексация закрыта. Search Console не подключена. Публикация недоступна до редакционной и правовой проверки.</p>
    <form class="admin-form" method="post" action="${base}"><label>Заголовок<input name="title" maxlength="150" required></label><label>Текст<textarea name="body" maxlength="5000" rows="5" required></textarea></label><button class="button primary">Сохранить черновик</button></form>
    <section class="section"><h2>Последние черновики</h2>${drafts.length ? drafts.map(draft => `<details class="empty"><summary>${e(draft.title)}</summary><p>${e(draft.body)}</p></details>`).join('') : '<p>Черновиков пока нет.</p>'}</section>`));
}
