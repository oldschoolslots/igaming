import { game, checked, registries, guides, common } from './content.mjs';
import { escape as e } from './seo.mjs';

export const gamePath = '/games/' + game.slug;
export const brand = { game: 'Game Hub', casino: 'Casino Intelligence' };
const author = 'Редакция iGamingBuild';
const date = '<time datetime="' + checked + '">5 декабря 2026</time>';
const studioLink = `<a href="${game.source}" rel="external noopener">Документация Pragmatic Play <span aria-hidden="true">↗</span></a>`;
const icon = '<span class="arrow" aria-hidden="true">↗</span>';
const routes = { game: new Map(), casino: new Map() };

function add(site, path, title, description, render, schema = []) {
  routes[site].set(path, { title, description, render, schema });
}

export function getPage(site, path) {
  return routes[site].get(path);
}

export function link(base, path = '') {
  return base + path;
}

function heading(kicker, title, description) {
  return `<div class="page-heading"><p class="eyebrow">${kicker}</p><h1>${e(title)}</h1><p class="intro">${e(description)}</p></div>`;
}

function textPage(kicker, title, description, paragraphs) {
  return heading(kicker, title, description) + `<div class="prose">${paragraphs.map(p => `<p>${e(p)}</p>`).join('')}</div>`;
}

function sourceNote() {
  return `<aside class="source-note"><div><strong>Первичный источник</strong><br>${studioLink}</div><div><strong>Проверено</strong><br>${date}</div></aside>`;
}

function gameTile(base) {
  return `<a class="tile game-tile" href="${link(base, gamePath)}"><div class="tile-photo"></div><div class="tile-body"><span class="eyebrow">Pragmatic Play</span><h3>${game.name}</h3><span>Механика, математика и источники</span>${icon}</div></a>`;
}

function guideTile(base, id, type = 'glossary') {
  const guide = guides[id];
  return `<a class="tile" href="${link(base, '/' + type + '/' + id)}"><div class="tile-body"><span class="eyebrow">${type === 'glossary' ? 'Глоссарий' : 'Практическое руководство'}</span><h3>${e(guide.title)}</h3><p>${e(guide.description)}</p>${icon}</div></a>`;
}

function facts() {
  return `<dl class="facts">${game.facts.map(fact => `<div><dt>${fact.label}</dt><dd>${fact.value}</dd><dd class="note">${fact.note}</dd></div>`).join('')}</dl>`;
}

add('game', '', 'Редакционный справочник игр', 'Независимый справочник механик, математики и версий игр. Факты из документации студий.', ({ base }) => `
<section class="game-hero">
  <img src="/assets/olympus.webp" alt="Храм на горной вершине под грозовым небом" width="1500" height="1000" fetchpriority="high">
  <div class="hero-copy"><p class="eyebrow"><span class="dot"></span> Независимый справочник игр</p>
  <h1>Gates of<br><em>Olympus</em></h1>
  <p>Разбираем механику игры Pragmatic Play, опубликованный RTP и различия между версиями.</p>
  <div class="actions"><a class="button primary" href="${link(base, gamePath)}">Читать разбор <span aria-hidden="true">↗</span></a><a class="button outline" href="${link(base, '/games')}">Каталог игр</a></div>
  </div>
  <span class="art-caption">Редакционная иллюстрация</span>
</section>
${facts()}
<section class="section"><div class="section-heading"><div><p class="eyebrow">База знаний</p><h2>Разобраться в деталях</h2></div><a href="${link(base, '/glossary')}">Весь глоссарий ↗</a></div>
<div class="three-grid">${gameTile(base)}${guideTile(base, 'rtp')}${guideTile(base, 'variance')}</div></section>
${sourceNote()}`);

const gameDescription = 'Каскадная механика, опубликованный RTP и границы данных по Gates of Olympus от Pragmatic Play.';
const gameNav = [
  ['', 'Обзор'], ['/rules', 'Правила'], ['/math', 'Математика'], ['/versions', 'Версии'], ['/history', 'История'],
];
const gameDetails = {
  '': ['Gates of Olympus', gameDescription, ['Gates of Olympus — игра Pragmatic Play с шестью каскадными барабанами. Совпадающие символы учитываются в любой позиции поля. Студия указывает порог от восьми совпадений.', 'В публичной карточке студия приводит RTP 96,50%. Карточка не устанавливает набор параметров для каждого отдельного развёртывания игры.']],
  '/rules': ['Правила Gates of Olympus', 'Как устроены каскады, совпадения и специальные символы.', ['После зачёта совпадений символы удаляются, а освободившиеся позиции заполняются. При новом совпадении последовательность продолжается.', 'Студия описывает множители, которые появляются в основной игре и дополнительном режиме. Четыре и более символов Scatter запускают дополнительный режим.']],
  '/math': ['Математика Gates of Olympus', 'Что известно о RTP, разбросе выплат и независимости раундов.', ['Документация студии указывает RTP 96,50%. Это ожидаемая доля возврата в математической модели. Для оценки вероятности отдельного исхода нужны частоты событий и таблица выплат конкретной версии.', 'Предыдущие исходы сами по себе не дают основания ожидать компенсации потерь в следующем раунде. Для анализа независимости, дисперсии и распределения результатов нужны сведения о генераторе и полной конфигурации; карточка студии их не раскрывает.']],
  '/versions': ['Версии Gates of Olympus', 'Параметры, подтверждённые в доступной документации студии.', ['В источнике Pragmatic Play указано одно значение RTP — 96,50%. Идентификатор сборки и перечень конфигураций на странице отсутствуют. Другие значения требуют отдельной первичной документации.']],
  '/history': ['История источника Gates of Olympus', 'Редакционный журнал проверки сведений.', ['5 декабря 2026 года сверены название, студия, RTP и базовая механика. Публичный журнал релизов этой игры пока не подтверждён.']],
};
for (const [path, titleData] of Object.entries(gameDetails)) {
  const [title, description, paragraphs] = titleData;
  add('game', gamePath + path, title, description, ({ base }) => heading('Pragmatic Play · Разбор игры', title, description) +
    `<nav class="tabs" aria-label="Разделы игры">${gameNav.map(([suffix, label]) => `<a href="${base + gamePath + suffix}"${suffix === path ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>` +
    (path === '' || path === '/versions' ? facts() : '') +
    `<article class="prose"><p class="byline">${author} · ${date}</p>${paragraphs.map(p => `<p>${e(p)}</p>`).join('')}<p><a href="${base}/providers/pragmatic-play">Профиль студии ↗</a></p></article>` + sourceNote(),
  path === '' ? [{ '@type': 'VideoGame', name: game.name, publisher: { '@type': 'Organization', name: game.provider }, citation: game.source }] : []);
}

function findGame(base, query) {
  const q = (query.get('q') || '').slice(0, 100).trim();
  const matches = !q || (game.name + ' ' + game.provider).toLowerCase().includes(q.toLowerCase());
  return `<form class="search" method="get" action="${base}/games"><label for="game-query">Название игры или студии</label><div><input id="game-query" type="search" name="q" value="${e(q)}" maxlength="100"><button class="button primary">Найти</button></div></form>${matches ? `<div class="three-grid">${gameTile(base)}</div>` : '<p class="empty" role="status">Игры по этому запросу не найдены.</p>'}`;
}

for (const site of ['game', 'casino']) {
  add(site, '/games', 'Каталог игр', 'Поиск по названию игры или студии.', ({ base, query }) =>
    heading('Справочник', 'Каталог игр', 'Проверенные карточки игр и сведения о студиях.') + findGame(base, query));
  add(site, '/providers', 'Студии', 'Источник документации и связанные игры.', ({ base }) =>
    heading('Справочник', 'Студии', 'Издатели и разработчики в каталоге.') +
    `<a class="button outline" href="${base}/providers/pragmatic-play">Pragmatic Play ↗</a>`);
  add(site, '/providers/pragmatic-play', 'Pragmatic Play', 'Карточки игр и документация Pragmatic Play.', ({ base }) =>
    heading('Студия', 'Pragmatic Play', 'Документация студии служит первичным источником параметров её игр.') + `<div class="three-grid">${gameTile(base)}</div>`);
  for (const [slug, [title, paragraph]] of Object.entries(common)) {
    add(site, '/' + slug, title, paragraph, () => heading('iGamingBuild', title, paragraph));
  }
}
add('casino', gamePath, game.name, gameDescription, () => heading('Каталог игр', game.name, gameDescription) + facts() + sourceNote());
add('game', '/families/olympus', 'Семейство Olympus', 'Игры серии Olympus, представленные в каталоге.', ({ base }) =>
  heading('Справочник', 'Семейство Olympus', 'В каталоге доступна исходная карточка Gates of Olympus.') + `<div class="three-grid">${gameTile(base)}</div>`);
add('game', '/glossary', 'Глоссарий', 'Термины математики и механики игр.', ({ base }) =>
  heading('База знаний', 'Глоссарий', 'Определения, примеры интерпретации и ограничения.') + `<div class="three-grid">${guideTile(base, 'rtp')}${guideTile(base, 'variance')}</div>`);
for (const id of ['rtp', 'variance']) {
  const guide = guides[id];
  add('game', '/glossary/' + id, guide.title, guide.description, () =>
    textPage('Глоссарий', guide.title, guide.description, guide.paragraphs) + sourceNote());
}
add('game', '/articles', 'Материалы', 'Редакционные справочные материалы об играх.', ({ base }) =>
  heading('База знаний', 'Материалы', 'Разборы игровых правил и показателей.') + `<div class="three-grid">${gameTile(base)}${guideTile(base, 'rtp')}</div>`);
add('game', '/sources', 'Источники Game Hub', 'Первичная документация студий с датами проверки.', () =>
  heading('Редакция', 'Источники', 'Документы, на которых основаны карточки каталога.') + sourceNote());

function registryTiles(base) {
  return registries.map(reg => `<a class="tile registry" href="${base}/regulators/${reg.slug}"><div class="tile-body"><span class="territory">${reg.code}</span><h3>${reg.title}</h3><p>${reg.agency}</p>${icon}</div></a>`).join('');
}

function casinoSearch(base, query = new URLSearchParams()) {
  const q = (query.get('q') || '').slice(0, 100);
  const territory = query.get('territory');
  return `<form class="search casino-search" action="${base}/casinos" method="get"><div class="search-fields"><label>Оператор, домен или номер лицензии<input name="q" type="search" value="${e(q)}" maxlength="100" placeholder="Например, название компании"></label><label>Территория<select name="territory"><option value="">Все территории</option>${registries.map(reg => `<option value="${reg.id}"${territory === reg.id ? ' selected' : ''}>${reg.title}</option>`).join('')}</select></label><button class="button primary" type="submit">Найти</button></div></form>`;
}

add('casino', '', 'Независимый справочник лицензий', 'Официальные реестры операторов и методика проверки доменов и лицензий.', ({ base }) => `
<section class="intel-hero"><div><p class="eyebrow"><span class="dot"></span> Независимый справочник</p><h1>Лицензии под<br><em>проверкой.</em></h1><p>Официальные реестры, юридические лица и регуляторные документы. Проверяйте сведения по территории и первоисточнику.</p></div>
<div class="intel-board"><p class="eyebrow">Покрытие каталога</p><div class="board-row"><span>Территории</span><strong>03</strong></div><div class="board-row"><span>Проверенные записи</span><strong>0</strong></div><div class="board-row"><span>Импорт реестров</span><strong class="status">Ожидает подключения</strong></div><a href="${base}/data-quality">Качество данных ↗</a></div></section>
<div class="search-wrap">${casinoSearch(base)}</div>
<section class="section"><div class="section-heading"><div><p class="eyebrow">Первичные источники</p><h2>Реестры по территориям</h2></div><a href="${base}/sources">Все источники ↗</a></div><div class="three-grid">${registryTiles(base)}</div></section>
<section class="section"><div class="section-heading"><h2>Документы и проверка</h2></div><div class="three-grid">${guideTile(base, 'license-check', 'articles')}<a class="tile" href="${base}/methodology"><div class="tile-body"><h3>Методология</h3><p>Источники, покрытие и правила проверки.</p>${icon}</div></a><a class="tile" href="${base}/regulatory-actions"><div class="tile-body"><h3>Регуляторные события</h3><p>Журнал документированных изменений.</p>${icon}</div></a></div></section>`);

add('casino', '/casinos', 'Каталог операторов', 'Поиск по брендам, юридическим лицам, доменам и лицензиям.', ({ base, query }) =>
  heading('Справочник', 'Каталог операторов', 'Результаты опираются на сверенные записи официальных реестров.') +
  casinoSearch(base, query) + `<p class="empty" role="status">В справочнике пока нет проверенных записей${query.get('q') ? ' по этому запросу' : ''}. Используйте <a href="${base}/sources">официальные реестры</a>.</p>`);
add('casino', '/sources', 'Официальные реестры', 'Первичные источники по Великобритании, Онтарио и Колумбии.', ({ base }) =>
  heading('Справочник', 'Официальные реестры', 'Официальные точки входа для ручной проверки.') + `<div class="three-grid">${registryTiles(base)}</div>`);
for (const reg of registries) {
  add('casino', '/regulators/' + reg.slug, reg.agency, 'Первичный источник · ' + reg.title, () =>
    textPage(reg.code, reg.agency, reg.title, [reg.detail]) + `<dl class="facts"><div><dt>Код территории</dt><dd>${reg.code}</dd></div><div><dt>Пилотная локаль</dt><dd>${reg.locale}</dd></div><div><dt>Валюта</dt><dd>${reg.currency}</dd></div></dl><p><a class="button primary" href="${reg.url}" rel="external noopener">Открыть официальный источник ↗</a></p>`);
}
add('casino', '/articles/license-check', guides['license-check'].title, guides['license-check'].description, ({ base }) =>
  textPage('Руководство', guides['license-check'].title, guides['license-check'].description, guides['license-check'].paragraphs) + `<p><a href="${base}/sources">Реестры по территориям ↗</a></p>`);
for (const [path, title, description] of [
  ['/compare', 'Сравнение операторов', 'Сравнение станет доступно после выпуска минимум двух проверенных карточек.'],
  ['/reviews', 'Отзывы', 'Опубликованных и проверенных отзывов пока нет.'],
  ['/complaints', 'Жалобы', 'Публичных обезличенных дел пока нет. Приём обращений ещё закрыт.'],
  ['/complaints/new', 'Подача жалобы', 'Приём жалоб закрыт до запуска защищённого кабинета и модерации.'],
  ['/account/complaints', 'Мои обращения', 'Личный кабинет обращений ещё недоступен.'],
  ['/regulatory-actions', 'Регуляторные события', 'Опубликованных событий пока нет. Сведения доступны в первичных реестрах.'],
  ['/insights', 'Аналитика данных', 'Сводки появятся после подключения источников и проверки достаточности данных.'],
  ['/data-quality', 'Качество данных', 'Настроены три территории. Импорт реестров и Search Console не подключены. Проверенных операторов в каталоге пока нет.'],
]) {
  add('casino', path, title, description, ({ base }) => heading('Casino Intelligence', title, description) +
    `<p><a href="${base}/sources">Официальные источники ↗</a></p>`);
}
