# iGamingBuild

Закрытый SEO-предпросмотр двух русскоязычных справочников. Для основного приложения нужен Node.js 24 LTS. Сторонних npm-зависимостей нет.

```sh
npm ci
npm run check
npm start
```

- Game Hub — http://localhost:3000/ru/game-hub/
- Casino Intelligence — http://localhost:3000/ru/casino-intelligence/
- SEO Control Center — http://localhost:3000/admin

Для отдельных доменов укажите `GAME_ORIGIN` и `CASINO_ORIGIN` из `.env.example`. На разрешённых доменах используется маршрут `/ru/`. Для запуска с локальной копией файла окружения используйте `node --env-file=.env server.mjs`. Reverse proxy должен сохранить Host. На всех ответах установлен noindex, sitemap не содержит URL. Перед production нужны редакционные, правовые и технические проверки.

Редактор включается через `ADMIN_USER` и `ADMIN_PASSWORD` длиной от 16 символов. Настройте `DB_FILE` на закрытом постоянном томе. Таблица создаётся из миграции при первом защищённом запросе. Доступ через HTTPS или loopback. Установите защищённый доступ к staging на уровне прокси или Cloud Preview. Для этой сборки используйте черновики без личных данных.

Предпросмотр импорта требует Python 3 и четыре CSV из официальной страницы выгрузки UKGC. Имена файлов — businesses.csv, trading-names.csv, domain-names.csv, licences.csv. Запуск `python scripts/ukgc-preview.py PATH_TO_CSV_DIR PATH_TO_NEW_JSON`. Снимок храните отдельно от просматриваемого сайта, исходников и релизного архива.

См. [текущее состояние](docs/STATUS.md), [архитектуру и решения](docs/DECISIONS.md), [приёмку](docs/ACCEPTANCE.md), [реестр источников](docs/SOURCES.md) и [OpenAPI](docs/openapi.yaml).

## Скачать HTML-прототипы

Скачайте ZIP репозитория через **Code → Download ZIP** и распакуйте архив. Откройте `public/review/index.html` в браузере.

- [Game Hub](public/review/game-hub.html)
- [Casino Intelligence](public/review/casino-intelligence.html)
- [Обе витрины в одном HTML](public/review/igamingbuild.html)

HTML включает стили, иллюстрации и сценарии навигации. Для локального просмотра развёртывание сервера не требуется.
