## Локальный запуск и обработка заявок

### 1. Структура проекта

- **Основные страницы**
  - `index.html` — главный лендинг, форма «Получить расчет стоимости».
  - `gov-customers.html` — страница для госзаказчиков, форма «Запрос КП для госзакупки».
- **Скрипты**
  - `script.js`, `case-study.js`, `calculator.js`, `map-init.js` — фронтенд‑логика.
  - `telegram.php` — отправка заявок в Telegram и Planfix.
  - `planfix.php` — интеграция с Planfix (если настроено).
- **Документы**
  - `documents/reeestr-goscontracts.xlsx` — реестр исполненных госконтрактов.

### 2. Как запустить сайт локально

1. Установлен PHP 8.4 через `winget` (портативная сборка).
2. Файл `php.ini` лежит рядом с `php.exe`, пример пути:
   `C:\Users\user\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe\php.ini`
3. В корне проекта (`d:\Cursor\1`) запустить:

```bash
php -S localhost:8000
```

4. Открыть в браузере:
   - `http://localhost:8000/index.html`
   - `http://localhost:8000/gov-customers.html`

Сервер должен работать в том же окне терминала (не закрывать его).

### 3. Важные настройки PHP (`php.ini`)

Минимальный набор для работы отправки в Telegram:

```ini
[PHP]
extension_dir = "ext"

extension=curl
extension=openssl

allow_url_fopen = On
date.timezone = Europe/Moscow
```

- В `telegram.php` проверка SSL для curl управляется переменной окружения **`AMNIS_PRODUCTION`**:
  - **Локально** (по умолчанию): проверка отключена (`CURLOPT_SSL_VERIFYPEER` / `CURLOPT_SSL_VERIFYHOST`), чтобы обходить перехват HTTPS антивирусом/прокси.
  - **На проде** (боевой домен **amnisgeo.ru**): обязательно задайте `AMNIS_PRODUCTION=1` и настройте валидный SSL (Let's Encrypt и т.п.). При этом проверка сертификатов Telegram включается. Без этого отправка файлов в Telegram на боевом сервере небезопасна.

### 4. Telegram‑бот и чаты

- Токен бота задаётся в `telegram.php`:

```php
$bot_token = "8329950431:AAGPnIM-8HxJPokEycZoIUgFsA1Yzkr6nsc";
```

- Основной личный чат для заявок:

```php
$chat_id = "239127737";
```

- Для формы «Получить расчет стоимости» (`form_type = calc_request`) используется отдельный групповой чат:

```php
$targetChatId = "-1003761856298";
```

Важно: бот должен быть добавлен в группу и иметь права на отправку сообщений.

### 5. Формы и их обработка

Все формы отправляются методом `POST` на `telegram.php`. В начале скрипта:

- антиспам honeypot‑поле `website` (если заполнено — запрос блокируется);
- простое rate‑limit: не чаще 1 запроса в 10 секунд с одной сессии.

#### 5.1. Форма «Получить расчет стоимости» (главная)

- HTML: `index.html`, форма с `id="requestForm"`:
  - `action="telegram.php"`, `method="POST"`, `enctype="multipart/form-data"`;
  - скрытое поле `<input type="hidden" name="form_type" value="calc_request">`.
- На стороне `telegram.php`:
  - обязательное поле — телефон (формат `+7XXXXXXXXXX`, маска `+7 (___) ___-__-__`);
  - email — опционально, но проверяется на валидность;
  - поддержка множественных вложений `attachments[]` (до 20 МБ каждый);
  - сообщения уходят в групповой чат `-1003761856298`;
  - после текста заявки файлы отправляются отдельными сообщениями через `sendDocument`.

#### 5.2. Форма «Запрос КП для госзакупки»

- HTML: `gov-customers.html`, секция `#quick-kp-form`, форма `id="kpRequestForm"`:
  - `action="telegram.php"`, `method="POST"`, `enctype="multipart/form-data"`;
  - скрытое поле `<input type="hidden" name="form_type" value="gov_kp">`.
- Поля:
  - `deadlineDate` — срок подачи заявки (обязательное);
  - `organizationsCount` — количество организаций (1–3, выбирается из дропдауна);
  - `documentationRequirements` — требования к документации;
  - `organizationName` — название организации заказчика (обязательное);
  - `contactPerson` — ФИО контактного лица (обязательное);
  - `contactPhone` — телефон (обязательное, формат РФ);
  - `contactEmail` — email для отправки КП (обязательное, валидируется);
  - `additionalFiles` — вложения с документацией (множественный upload, до 20 МБ каждый).
- В `telegram.php`:
  - валидация обязательных полей, телефона, email;
  - подготовка человекочитаемого текста;
  - отправка в личный чат `239127737`;
  - если есть `additionalFiles`, они отправляются как `sendDocument` в тот же чат.

### 6. Логи и диагностика

- `spam_log.txt` (в корне проекта):
  - логируются:
    - попытки спама (honeypot, слишком частые запросы),
    - ошибки валидации телефонов/email,
    - проблемы с загрузкой файлов,
    - ошибки отправки в Telegram (`sendMessage` и `sendDocument`).
- Если Telegram не принимает сообщения:
  - см. записи `Telegram sendMessage failed` и `Telegram file upload failed` в `spam_log.txt`;
  - типичные причины:
    - неверный токен (`HTTP 401 Unauthorized`);
    - проблемы SSL / прокси при загрузке файлов.

### 7. Особенности валидации телефона

- Телефон приводится к виду без пробелов и скобок.
- Допускается только российский формат:

```regex
^\+7\d{10}$
```

Если формат не проходит, скрипт возвращает `400 Invalid phone format` и пишет запись в `spam_log.txt`.

### 8. Быстрый чек‑лист, если «ничего не работает»

1. `php -v` отрабатывает без ошибок.
2. `php --ini` показывает загруженный `php.ini` с включёнными `curl` и `openssl`.
3. Сервер запущен в корне проекта:

```bash
cd d:\Cursor\1
php -S localhost:8000
```

4. Формы отправляются по `https://api.telegram.org/bot<TOKEN>/...` без ошибок 401:
   - если в `spam_log.txt` виден `HTTP/1.1 401 Unauthorized` — проверить токен в `telegram.php` через `@BotFather` (`/token`).
5. Если файлы не догружаются, а текст уходит:
   - проверить размер файлов (не более 20 МБ каждый);
   - заглянуть в `spam_log.txt` на строки `Telegram file upload failed`.

### 9. Production (amnisgeo.ru)

- **SSL и HTTPS**: на боевом сервере задать `AMNIS_PRODUCTION=1`, настроить Let's Encrypt (или иной SSL), редирект 301 с HTTP на HTTPS и HSTS. Примеры конфигов:
  - Apache: `.htaccess` (редирект, HSTS, ErrorDocument 404/500, security-заголовки, gzip, кэш).
  - Nginx: `nginx-error-pages.conf`, `nginx-security-headers.conf`, `nginx-cache-gzip.conf`.
- **Страницы ошибок**: `404.html`, `500.html` в корне. Прописать `ErrorDocument 404 /404.html` и `ErrorDocument 500 /500.html` в Apache; для Nginx — `error_page 404 /404.html` и `error_page 500 502 503 504 /500.html`.
- **Минификация и автопрефиксер**: `npm install` и `npm run minify`. Генерируются `styles.min.css`, `*.min.js`. Для продакшена можно подключать минифицированные файлы.
- **Кэш и gzip**: в `.htaccess` включены `mod_deflate` и `mod_expires` / `Cache-Control` для статики. Nginx — см. `nginx-cache-gzip.conf`.

