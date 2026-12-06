import { editions, operators } from './catalog.mjs';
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

const games = [{ ...game, theme: 'Олимп', rtp: '96,50%', mechanics: 'Каскады · совпадения от 8' }, ...editions];

function gameTile(base, item = games[0]) {
  const visual = item.theme === 'Олимп' ? 'olympus' : item.slug;
  return `<a class="tile game-tile" data-result data-search="${e(item.name + ' Pragmatic Play ' + item.theme + ' ' + item.mechanics)}" href="${base}/games/${item.slug}">
  <div class="tile-photo ${visual}"><span>${e(item.theme)}</span></div><div class="tile-body"><span class="eyebrow">Pragmatic Play</span><h3>${e(item.name)}</h3><span>${e(item.mechanics)}</span><p class="metric-note">RTP студии <strong>${e(item.rtp)}</strong></p>${icon}</div></a>`;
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
<section class="section"><div class="section-heading"><div><p class="eyebrow">База знаний</p><h2>Каталог игр</h2></div><a href="${base}/games">Все игры ↗</a></div>
<div class="four-grid">${games.map(item => gameTile(base, item)).join('')}</div></section><section class="section"><div class="section-heading"><h2>Разобраться в деталях</h2></div><div class="three-grid">${guideTile(base, 'rtp')}${guideTile(base, 'variance')}</div></section>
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
  const results = games.filter(item => `${item.name} Pragmatic Play ${item.theme} ${item.mechanics}`.toLowerCase().includes(q.toLowerCase()));
  return `<form class="search" method="get" action="${base}/games"><label for="game-query">Название игры, студия или механика</label><div><input id="game-query" type="search" name="q" value="${e(q)}" maxlength="100"><button class="button primary">Найти</button></div></form><div class="four-grid">${results.map(item => gameTile(base, item)).join('')}</div><p class="empty" role="status" data-empty${results.length ? ' hidden' : ''}>Игры по этому запросу не найдены.</p>`;
}

for (const site of ['game', 'casino']) {
  add(site, '/games', 'Каталог игр', 'Поиск по названию игры или студии.', ({ base, query }) =>
    heading('Справочник', 'Каталог игр', 'Проверенные карточки игр и сведения о студиях.') + findGame(base, query));
  for (const edition of editions) {
    add(site, '/games/' + edition.slug, edition.name, edition.description, ({ base }) =>
      heading('Pragmatic Play · Карточка игры', edition.name, edition.description) +
      `<dl class="facts"><div><dt>RTP в карточке студии</dt><dd>${edition.rtp}</dd></div><div><dt>Механика</dt><dd>${e(edition.mechanics)}</dd></div></dl>
      <p class="prose">RTP характеризует математическую модель. У конкретного оператора параметры могут отличаться.</p>
      <aside class="source-note"><a href="${edition.source}" rel="external noopener">Карточка Pragmatic Play ↗</a><span>Проверено ${date}</span></aside>
      <section class="section"><div class="section-heading"><h2>Другие игры студии</h2></div><div class="three-grid">${games.filter(item => item !== edition).map(item => gameTile(base, item)).join('')}</div></section>`);
  }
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
  heading('Справочник', 'Семейство Olympus', 'Две игры серии с отдельно указанными параметрами студии.') + `<div class="three-grid">${games.filter(item => item.theme === 'Олимп').map(item => gameTile(base, item)).join('')}</div>`);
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

function operatorTable(base, records = operators) {
  return `<div class="data-scroll" tabindex="0" role="region" aria-label="Записи UKGC"><table class="data-table">
  <thead><tr><th scope="col">Оператор</th><th scope="col">Лицензия Remote Casino</th><th scope="col">Домен в выборке</th><th scope="col">Статус в снимке</th></tr></thead>
  <tbody>${records.map(item => `<tr data-result data-territory="${item.territory}" data-search="${e([item.name, item.company, item.number, item.domain, item.account].join(' '))}"><th scope="row"><a href="${base}/casinos/${item.slug}">${e(item.name)}</a><small>${e(item.company)}</small></th><td><code>${item.number}</code></td><td>${item.domain || 'Не указан в выборке'}</td><td><span class="territory">Active</span></td></tr>`).join('')}</tbody></table></div>`;
}

for (const item of operators) {
  add('casino', '/casinos/' + item.slug, item.name + ' — запись UKGC', 'Юридическое лицо, номер лицензии и первичные источники для ' + item.name + '.', ({ base }) =>
    heading('Великобритания · UK Gambling Commission', item.name, item.company) +
    `<dl class="facts"><div><dt>Аккаунт UKGC</dt><dd>${item.account}</dd></div><div><dt>Услуга</dt><dd>Remote Casino</dd></div><div><dt>Статус в снимке</dt><dd>Active</dd></div></dl>
    <section class="section"><div class="section-heading"><h2>Лицензия и домен</h2></div>${operatorTable(base, [item])}
    <p class="prose">Дата начала лицензируемой деятельности в выгрузке — <time datetime="${item.since}">1 ноября 2014</time>. Снимок UKGC сверён ${date}. Для текущего статуса откройте запись регулятора.</p>
    <a class="button primary" href="${item.source}" rel="external noopener">Запись UKGC ↗</a> <a class="button outline" href="${base}/compare">Сравнить записи</a></section>`);
}

add('casino', '', 'Независимый справочник лицензий', 'Официальные реестры операторов и методика проверки доменов и лицензий.', ({ base }) => `
<section class="intel-hero"><div><p class="eyebrow"><span class="dot"></span> Независимый справочник</p><h1>Лицензии под<br><em>проверкой.</em></h1><p>Официальные реестры, юридические лица и регуляторные документы. Проверяйте сведения по территории и первоисточнику.</p></div>
<div class="intel-board"><p class="eyebrow">Покрытие каталога</p><div class="board-row"><span>Территории</span><strong>03</strong></div><div class="board-row"><span>Карточки UKGC</span><strong>${operators.length}</strong></div><div class="board-row"><span>Проверка снимка</span><strong class="status">${date}</strong></div><a href="${base}/data-quality">Качество данных ↗</a></div></section>
<div class="search-wrap">${casinoSearch(base)}</div><section class="section"><div class="section-heading"><div><p class="eyebrow">Великобритания · UKGC</p><h2>Карточки операторов</h2></div><a href="${base}/compare">Сравнить ↗</a></div>${operatorTable(base)}</section>
<section class="section"><div class="section-heading"><div><p class="eyebrow">Первичные источники</p><h2>Реестры по территориям</h2></div><a href="${base}/sources">Все источники ↗</a></div><div class="three-grid">${registryTiles(base)}</div></section>
<section class="section"><div class="section-heading"><h2>Документы и проверка</h2></div><div class="three-grid">${guideTile(base, 'license-check', 'articles')}<a class="tile" href="${base}/methodology"><div class="tile-body"><h3>Методология</h3><p>Источники, покрытие и правила проверки.</p>${icon}</div></a><a class="tile" href="${base}/regulatory-actions"><div class="tile-body"><h3>Регуляторные события</h3><p>Журнал документированных изменений.</p>${icon}</div></a></div></section>`);

add('casino', '/casinos', 'Каталог операторов', 'Поиск по брендам, юридическим лицам, доменам и лицензиям.', ({ base, query }) => {
  const q = (query.get('q') || '').slice(0, 100).trim().toLowerCase();
  const territory = query.get('territory');
  const results = operators.filter(item => (!territory || item.territory === territory) &&
    [item.name, item.company, item.domain, item.number, item.account].join(' ').toLowerCase().includes(q));
  return heading('Справочник', 'Каталог операторов', 'Выборка карточек из UK Gambling Commission.') + casinoSearch(base, query) +
    operatorTable(base, results) + `<p class="empty" role="status" data-empty${results.length ? ' hidden' : ''}>По выбранным условиям записей нет.</p>`;
});
add('casino', '/compare', 'Сравнение операторов', 'Сводка лицензий Remote Casino и связанных доменов из одного снимка UKGC.', ({ base }) =>
  heading('Проверка реестра', 'Сравнение операторов', 'Сравнение карточек по лицензии и домену. Статус относится к указанной деятельности и дате снимка.') + operatorTable(base));
add('casino', '/sources', 'Официальные реестры', 'Первичные источники по Великобритании, Онтарио и Колумбии.', ({ base }) =>
  heading('Справочник', 'Официальные реестры', 'Официальные точки входа для ручной проверки.') + `<div class="three-grid">${registryTiles(base)}</div>`);
for (const reg of registries) {
  add('casino', '/regulators/' + reg.slug, reg.agency, 'Первичный источник · ' + reg.title, () =>
    textPage(reg.code, reg.agency, reg.title, [reg.detail]) + `<dl class="facts"><div><dt>Код территории</dt><dd>${reg.code}</dd></div><div><dt>Пилотная локаль</dt><dd>${reg.locale}</dd></div><div><dt>Валюта</dt><dd>${reg.currency}</dd></div></dl><p><a class="button primary" href="${reg.url}" rel="external noopener">Открыть официальный источник ↗</a></p>`);
}
add('casino', '/articles/license-check', guides['license-check'].title, guides['license-check'].description, ({ base }) =>
  textPage('Руководство', guides['license-check'].title, guides['license-check'].description, guides['license-check'].paragraphs) + `<p><a href="${base}/sources">Реестры по территориям ↗</a></p>`);
const actions = [
  { title: 'Штраф и предупреждение для 888 UK Limited', date: '2022-03-01', human: '1 марта 2022', text: 'UKGC сообщила о штрафе £9,4 млн по итогам проверки соблюдения правил социальной ответственности и противодействия отмыванию денег.', source: 'https://www.gamblingcommission.gov.uk/news/article/gbp9-4m-fine-for-online-operator-888' },
  { title: 'Санкция в отношении 888 UK Limited', date: '2024-08-19', human: '19 августа 2024', text: 'В реестре UKGC опубликовано решение о нарушении условия лицензии, регулирующего использование кредитных карт.', source: 'https://www.gamblingcommission.gov.uk/public-register/regulatory-action/detail/229' },
];
add('casino', '/regulatory-actions', 'Регуляторные события', 'Архив выбранных решений UKGC с датами и ссылками на документы.', ({ base }) =>
  heading('UK Gambling Commission', 'Регуляторные события', 'Архив выбранных решений UKGC с датами и ссылками на документы.') +
  `<div class="three-grid">${actions.map(item => `<article class="tile"><div class="tile-body"><time datetime="${item.date}" class="eyebrow">${item.human}</time><h3>${e(item.title)}</h3><p>${e(item.text)}</p><p class="metric-note"><a href="${item.source}" rel="external noopener">Решение регулятора ↗</a></p></div></article>`).join('')}</div>
  <p><a href="${base}/casinos/888">Карточка 888 в каталоге ↗</a></p>`);
add('casino', '/complaints', 'Жалобы', 'Открытый архив обращений и инструкции по подаче жалоб.', () =>
  heading('Обращения', 'Жалобы', 'Открытый архив обращений и инструкции по подаче жалоб.') +
  `<div class="three-grid"><article class="tile"><div class="tile-body"><h3>Архив обращений</h3><p>Истории рассмотрения и статусы обращений опубликованы на площадке AskGamblers.</p><p class="metric-note"><a href="https://www.askgamblers.com/casino-complaints">Открыть архив AskGamblers ↗</a></p></div></article>
  <article class="tile"><div class="tile-body"><h3>Жалоба в Великобритании</h3><p>UKGC объясняет порядок обращения к оператору и перехода к альтернативному разрешению споров.</p><p class="metric-note"><a href="https://www.gamblingcommission.gov.uk/public-and-players/guide/page/how-to-complain">Руководство UKGC ↗</a></p></div></article></div>`);

for (const [path, title, description] of [
  ['/reviews', 'Отзывы', 'Опубликованных и проверенных отзывов пока нет.'],
  ['/complaints/new', 'Подача жалобы', 'Приём жалоб закрыт до запуска защищённого кабинета и модерации.'],
  ['/account/complaints', 'Мои обращения', 'Личный кабинет обращений ещё недоступен.'],
  ['/insights', 'Аналитика данных', 'Сводки появятся после подключения источников и проверки достаточности данных.'],
  ['/data-quality', 'Качество данных', 'В каталоге три сверенные карточки из UKGC. Онтарио и Колумбия представлены ссылками на первичные источники.'],
]) {
  add('casino', path, title, description, ({ base }) => heading('Casino Intelligence', title, description) +
    `<p><a href="${base}/sources">Официальные источники ↗</a></p>`);
}
