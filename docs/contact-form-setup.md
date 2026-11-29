# Приём заявок АРЗУ

## Схема

`форма → POST /api/lead → Resend + Telegram`

`api/lead.ts` работает на Vercel Node runtime. Обе отправки выполняются параллельно через `Promise.allSettled`, с отдельными таймаутами. API отвечает `200 {"ok":true}`, когда хотя бы один провайдер подтвердил приём уведомления. Если оба канала отказали, ответ — `502 {"ok":false}`.

Каждому каналу отводится до 10 секунд. В `vercel.json` для функции задан `maxDuration: 20`, чтобы осталось время вернуть ответ после таймаутов провайдеров. Перенаправлений страниц или API этот файл не добавляет.

База данных, Supabase и Lovable Cloud в этой схеме не используются. Заявки не сохраняются в отдельную таблицу; постоянной очереди, лимитов по IP и гарантии однократной доставки нет. При неопределённом результате сети автоматический повтор не выполняется. Повторная ручная отправка может создать повторное уведомление.

Удаление прежнего кода Supabase из репозитория не меняет данные в Lovable Cloud. Владелец самостоятельно проверяет их в More → Database и при необходимости выгружает до отключения Cloud. Эта реализация не отключает и не удаляет облачный проект.

## Поля и поведение формы

- Имя обязательно, 2–80 символов после обрезки пробелов.
- Телефон обязателен: `+7`, `8`, пробелы, скобки и дефисы приводятся к `+7XXXXXXXXXX`.
- Email необязателен; заполненное значение должно быть валидным. Только оно используется как `reply_to`, без подстановки email посетителя в `from`.
- Тема обращения необязательна: розница, опт или другое.
- Сообщение необязательно, до 2000 символов. Конструктор оптового запроса использует тот же предел.
- URL текущей страницы передаётся автоматически.
- Скрытое поле `website` должно быть пустым. Заполненное поле даёт тихий `200 {"ok":true}` без уведомлений.
- `elapsedMs` — время с монтирования формы, измеренное в браузере через `performance.now()`. Значение меньше 3000 мс даёт такой же тихий ответ без уведомлений. Абсолютное время клиента и время пререндеринга для этой проверки не используются.

При отправке кнопка заблокирована, виден индикатор; статус объявляется через `aria-live`. Форма очищается и таймер сбрасывается только после `200` с `ok:true`. При ошибке введённое сохраняется; доступны WhatsApp с текстом заявки и звонок. Номера и ссылки берутся из `src/config/contact.ts`.

## Запросы и Origin

Функция принимает только POST с JSON; иные методы получают `405`, некорректный JSON или поля — `400`. Размер принимаемого тела ограничен 10 240 байт до разбора JSON; превышение — `413`.

Разрешены точные Origin `https://arzu.com.kz`, `https://www.arzu.com.kz` и HTTPS-адреса этого deployment/ветки на `*.vercel.app`, полученные из доверенных системных переменных Vercel. Разрешение всех чужих сайтов на `*.vercel.app` не используется. Проверяйте форму на Preview-ссылке из PR или его branch URL. `http://localhost:<порт>` разрешён только вне production. Отсутствующий, `null` или посторонний Origin даёт `403`.

Системные URL задаёт Vercel, а не посетитель. Если Preview получает `403`, проверьте Vercel → Settings → Environment Variables → Enable access to System Environment Variables и сделайте Redeploy. Не заменяйте проверку Origin на общий wildcard.

## Защита от спама

Базы данных нет, поэтому лимитов по IP в приложении тоже нет. Honeypot, задержка и Origin дают базовую защиту. Если начнётся спам, следующий шаг — правило ограничения частоты запросов к `/api/lead` в Vercel Firewall или капча. В этом PR добавлена только эта рекомендация, без нового кода ограничений.

## Resend и существующая почта ps.kz

1. В Resend → Domains добавьте **`arzu.com.kz`**. Для отправителя `noreply@arzu.com.kz` должен быть подтверждён именно этот домен; подтверждения только `send.arzu.com.kz` недостаточно.
2. В DNS-панели домена добавьте **только значения, выданные Resend** для отправки: записи Return-Path на `send.arzu.com.kz` и DKIM на `resend._domainkey.arzu.com.kz`. Типы, приоритеты и значения копируйте из Records в Resend. Возможные TXT/MX/CNAME зависят от выданной конфигурации; вымышленные значения не используйте.
3. Существующий корневой MX с `mail.arzu.com.kz` и корневой SPF с `include:_spf.ps.kz` **не изменяйте**. SPF Resend относится к `send.arzu.com.kz`. Не создавайте вторую SPF-запись в корне и не включайте приём почты Resend взамен ps.kz.
4. Если DNS-панель сама дописывает домен, в поле имени нужны `send` и `resend._domainkey`, а не повтор `arzu.com.kz.arzu.com.kz`.
5. Дождитесь статуса Verified. Создайте API-ключ с правом отправки для этого домена и сохраните его как `RESEND_API_KEY`.

`LEAD_FROM_EMAIL`: `ARZU — сайт <noreply@arzu.com.kz>`.

`LEAD_TO_EMAIL`: `ta-mak.kz@mail.ru`. Несколько получателей можно указать через запятую.

Письмо содержит HTML и текстовую версию; пользовательские данные экранируются. Успех Resend означает принятие провайдером. Входящие, спам и отклонения необходимо проверить у получателя и в панели Resend.

## Telegram: бот и chat_id группы

1. Откройте [@BotFather](https://t.me/BotFather), отправьте `/newbot`, задайте название и username. Сохраните выданный токен в `TELEGRAM_BOT_TOKEN`; не публикуйте его в Git, чатах или адресной строке браузера.
2. Добавьте бота в группу получателей. Если группа разрешает участникам писать сообщения, права администратора и отключение privacy mode для этой задачи не нужны.
3. Отправьте в группе `/start@username_вашего_бота`, затем получите `message.chat.id` через `getUpdates`. Для личного чата сначала нажмите Start у бота и используйте ID личного чата.
4. Сохраните ID целиком, включая минус, в `TELEGRAM_CHAT_ID`. У супергруппы ID часто начинается с `-100`; не вычисляйте его по названию и не подставляйте ID пользователя вместо группы.

Этот локальный пример запрашивает токен без эха и не помещает его в историю shell или URL браузера. Он печатает только названия и ID чатов. Запускайте вручную после шага 3:

```sh
python3 - <<'PY'
import json
from getpass import getpass
from urllib.request import Request, urlopen

token = getpass("Telegram bot token: ")

def call(method, data):
    request = Request(
        f"https://api.telegram.org/bot{token}/{method}",
        data=json.dumps(data).encode(),
        headers={"Content-Type": "application/json"},
    )
    with urlopen(request, timeout=15) as response:
        result = json.load(response)
    if not result.get("ok"):
        raise SystemExit("Telegram rejected the request; check the bot configuration.")
    return result["result"]

if call("getWebhookInfo", {}).get("url"):
    raise SystemExit("An existing webhook is active. Keep it; use its logs or a new bot.")

seen = set()
for update in call("getUpdates", {"allowed_updates": ["message"]}):
    chat = update.get("message", {}).get("chat", {})
    chat_id = chat.get("id")
    if chat_id is not None and chat_id not in seen:
        seen.add(chat_id)
        print(chat.get("title") or chat.get("type"), chat_id)
if not seen:
    print("Send /start@your_bot_username in the target chat and run again.")
PY
```

`getUpdates` не работает при действующем webhook. Не удаляйте чужую работающую интеграцию: возьмите ID из её входящих обновлений либо создайте отдельного бота. Для отправки уведомлений сайту webhook не нужен.

Сообщение использует `parse_mode: HTML`, экранирует `&`, `<`, `>` и остаётся короче лимита 4096 символов. Телефон передаётся в формате `+7XXXXXXXXXX`, время — в `Asia/Almaty`.

## Переменные Vercel: Preview и Production

В Vercel → проект → Settings → Environment Variables задайте все пять переменных **и для Preview, и для Production до мержа PR**:

| Переменная | Значение |
| --- | --- |
| `RESEND_API_KEY` | API-ключ подтверждённого домена |
| `LEAD_TO_EMAIL` | `ta-mak.kz@mail.ru` или несколько адресов через запятую |
| `LEAD_FROM_EMAIL` | `ARZU — сайт <noreply@arzu.com.kz>` |
| `TELEGRAM_BOT_TOKEN` | Токен нового бота |
| `TELEGRAM_CHAT_ID` | ID группы или личного чата |

Это серверные переменные без префикса `VITE_`. Пример файла `.env.example` содержит только пустые значения. `.env` и `.env.*`, кроме `.env.example`, не должны отслеживаться Git.

Нужны все пять значений: `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Если оставить Production без этих настроек, оба канала будут недоступны и форма на `arzu.com.kz` начнёт отвечать `502 {"ok":false}` после мержа. Настройка только Preview не настраивает Production.

Удалите устаревшие `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` из Vercel **во всех окружениях: Development, Preview и Production**, включая отдельные настройки веток. После добавления, изменения или удаления переменных выполните **Redeploy Preview**: старое развёртывание не получает новые значения автоматически. Первый Production deployment после мержа должен использовать уже сохранённые Production-переменные.

Сначала проверьте загрузку функции: GET на `/api/lead` Preview должен вернуть `405 {"ok":false}`. Затем проверьте реальную доставку письма и Telegram-сообщения. Merge и production deployment — только после отдельного подтверждения владельцем реальной доставки на Preview и проверки, что все пять Production-переменных заданы. Настройка переменных сама по себе не означает, что реальная доставка уже проверена.

## Проверки разработки и реальная доставка

```sh
npm ci
npm test
npm run typecheck
npm run lint
npm run build
npm run test:site
```

Автоматические тесты подменяют `fetch` для Resend и Telegram. Настоящие ключи и обращения к провайдерам в этих тестах не используются. Ожидаемые сценарии:

| Сценарий | Ожидаемое поведение |
| --- | --- |
| Нормальная заявка | Оба mock-провайдера вызваны; `200 {ok:true}` |
| Заполнен `website` | `200 {ok:true}`, ни один провайдер не вызван |
| Неверный телефон | `400`, ни один провайдер не вызван |
| Telegram отклонил chat_id | Resend принят; `200 {ok:true}` |
| Оба канала отказали | `502 {ok:false}`; frontend сохраняет поля и предлагает WhatsApp/звонок |

Отдельно проверяются короткий `elapsedMs`, Origin, лимит тела и валидация необязательного email. Полная проверка реальных каналов остаётся ручной: на Preview отправьте согласованную тестовую заявку, убедитесь в наличии письма и Telegram-сообщения, проверьте Reply-To, русский и казахский интерфейс, очистку формы и сброс таймера. Дождитесь минимум трёх секунд после открытия формы.

В логах функции должны оставаться только безопасные технические причины отказа, без имени, телефона, email, сообщения посетителя и URL с токеном Telegram. При успехе лишь одного канала второй может требовать внимания оператора; API не обещает, что сработали оба.

Официальные справки: [Vercel Node runtime](https://vercel.com/docs/functions/runtimes/node-js), [системные переменные Vercel](https://vercel.com/docs/environment-variables/system-environment-variables), [подтверждение домена Resend](https://resend.com/docs/add-a-domain), [API Resend](https://resend.com/docs/api-reference/emails/send-email), [создание Telegram-бота](https://core.telegram.org/bots/features#creating-a-new-bot), [getUpdates](https://core.telegram.org/bots/api#getupdates), [sendMessage](https://core.telegram.org/bots/api#sendmessage).
