<?php
// ВАЖНО: не меняйте кавычки и не добавляйте пробелы
$bot_token = "8329950431:AAGPnIM-8HxJPokEycZoIUgFsA1Yzkr6nsc";
$chat_id = "239127737"; // Основной ID чата (например, личный)

// На проде (amnisgeo.ru) обязательно включить проверку SSL для curl.
// Задайте в окружении AMNIS_PRODUCTION=1 и настройте корректные сертификаты.
$amnis_production = filter_var(getenv('AMNIS_PRODUCTION') ?? '', FILTER_VALIDATE_BOOLEAN);
$GLOBALS['amnis_production'] = $amnis_production;

// Функция логирования подозрительных запросов
function logSuspiciousRequest($reason, $data) {
    $log_file = __DIR__ . '/spam_log.txt';
    $log_entry = date('Y-m-d H:i:s') . " - $reason\n";
    $log_entry .= "IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . "\n";
    $log_entry .= "User-Agent: " . ($_SERVER['HTTP_USER_AGENT'] ?? 'unknown') . "\n";
    $log_entry .= "Data: " . json_encode($data, JSON_UNESCAPED_UNICODE) . "\n\n";
    @file_put_contents($log_file, $log_entry, FILE_APPEND);
}

// Функция валидации email
function validateEmail($email) {
    if (empty($email)) return true; // Email может быть необязательным
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Функция валидации телефона (российский формат)
function validatePhone($phone) {
    if (empty($phone)) return false;
    // Убираем все пробелы и дефисы для проверки
    $cleanPhone = preg_replace('/[\s\-\(\)]/', '', $phone);
    // Проверяем формат: +7XXXXXXXXXX (11 цифр после +7)
    return preg_match('/^\+7\d{10}$/', $cleanPhone);
}

// Функция санитизации текста
function sanitizeText($text, $maxLength = 5000) {
    $text = trim($text);
    if (strlen($text) > $maxLength) {
        return substr($text, 0, $maxLength);
    }
    // Для Telegram и CRM нам важен «живой» текст без HTML-энкодинга,
    // поэтому просто обрезаем лишнее и возвращаем как есть.
    return $text;
}

// Отправка документа в Telegram (для вложений)
function telegramSendDocument($chatId, $filePath, $fileName, $caption = null) {
    global $bot_token;

    if (!file_exists($filePath)) {
        return;
    }

    if (!function_exists('curl_init')) {
        logSuspiciousRequest('cURL not available for Telegram file upload', ['file' => $fileName]);
        return;
    }

    $url = "https://api.telegram.org/bot$bot_token/sendDocument";

    $mimeType = function_exists('mime_content_type') ? mime_content_type($filePath) : 'application/octet-stream';

    $postFields = [
        'chat_id'  => $chatId,
        'document' => new CURLFile($filePath, $mimeType, $fileName),
    ];

    if (!empty($caption)) {
        $postFields['caption'] = $caption;
    }

    $ch = curl_init();
    $sslVerify = $GLOBALS['amnis_production'] ?? false;
    curl_setopt_array($ch, [
        CURLOPT_URL            => $url,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $postFields,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 30,
        CURLOPT_SSL_VERIFYPEER => $sslVerify,
        CURLOPT_SSL_VERIFYHOST => $sslVerify ? 2 : 0,
    ]);

    $result = curl_exec($ch);
    if ($result === false) {
        logSuspiciousRequest('Telegram file upload failed', [
            'file'  => $fileName,
            'error' => curl_error($ch) ?: 'unknown error',
        ]);
    }

    curl_close($ch);
}

// Защита от спама: проверка honeypot поля
if (!empty($_POST['website'])) {
    // Если honeypot поле заполнено - это бот, блокируем отправку
    logSuspiciousRequest('Honeypot field filled', $_POST);
    http_response_code(403);
    die('Spam detected');
}

// Простая защита от слишком частых запросов (rate limiting)
session_start();
$last_submit_time = $_SESSION['last_form_submit'] ?? 0;
$current_time = time();

// Разрешаем отправку не чаще чем раз в 10 секунд с одного IP
if ($current_time - $last_submit_time < 10) {
    http_response_code(429);
    die('Too many requests. Please wait a moment.');
}

$_SESSION['last_form_submit'] = $current_time;

// Определяем тип формы
$form_type = $_POST['form_type'] ?? 'default';
$targetChatId = $chat_id;

if ($form_type === 'gov_kp') {
    // Форма запроса КП для госзаказчиков
    $deadlineDate = sanitizeText($_POST['deadlineDate'] ?? '', 50);
    $organizationsCount = sanitizeText($_POST['organizationsCount'] ?? '', 10);
    $documentationRequirements = sanitizeText($_POST['documentationRequirements'] ?? '', 2000);
    $organizationName = sanitizeText($_POST['organizationName'] ?? '', 200);
    $contactPerson = sanitizeText($_POST['contactPerson'] ?? '', 100);
    $contactPhone = sanitizeText($_POST['contactPhone'] ?? '', 20);
    $contactEmail = sanitizeText($_POST['contactEmail'] ?? '', 100);
    
    // Валидация обязательных полей
    if (empty($deadlineDate) || empty($organizationName) || empty($contactPerson) || empty($contactPhone)) {
        logSuspiciousRequest('Missing required fields in gov_kp form', $_POST);
        http_response_code(400);
        die('Missing required fields');
    }
    
    // Валидация email
    if (!empty($contactEmail) && !validateEmail($contactEmail)) {
        logSuspiciousRequest('Invalid email in gov_kp form', ['email' => $contactEmail]);
        http_response_code(400);
        die('Invalid email format');
    }
    
    // Валидация телефона
    if (!validatePhone($contactPhone)) {
        logSuspiciousRequest('Invalid phone in gov_kp form', ['phone' => $contactPhone]);
        http_response_code(400);
        die('Invalid phone format');
    }

    // Обработка прикреплённых файлов (документация заказчика)
    $govAttachments = [];
    $maxFileSize = 20 * 1024 * 1024; // 20 МБ

    if (!empty($_FILES['additionalFiles']) && is_array($_FILES['additionalFiles']['name'])) {
        foreach ($_FILES['additionalFiles']['name'] as $idx => $originalName) {
            $error = $_FILES['additionalFiles']['error'][$idx] ?? UPLOAD_ERR_NO_FILE;
            $size  = $_FILES['additionalFiles']['size'][$idx] ?? 0;
            $tmp   = $_FILES['additionalFiles']['tmp_name'][$idx] ?? '';

            if ($error === UPLOAD_ERR_NO_FILE) {
                continue;
            }

            if ($error !== UPLOAD_ERR_OK) {
                logSuspiciousRequest('File upload error (gov_kp)', [
                    'name'  => $originalName,
                    'error' => $error,
                ]);
                continue; // пропускаем проблемный файл
            }

            if ($size > $maxFileSize) {
                logSuspiciousRequest('File too large (gov_kp)', [
                    'name' => $originalName,
                    'size' => $size,
                ]);
                http_response_code(400);
                die('Файл превышает допустимый размер 20 МБ');
            }

            if (!is_uploaded_file($tmp)) {
                logSuspiciousRequest('Suspicious file upload (gov_kp)', [
                    'name' => $originalName,
                ]);
                continue;
            }

            $govAttachments[] = [
                'tmp_name' => $tmp,
                'name'     => $originalName,
            ];
        }
    }
    
    $organizationsText = '';
    if ($organizationsCount === '1') {
        $organizationsText = '1 организация';
    } elseif ($organizationsCount === '2') {
        $organizationsText = '2 организации';
    } elseif ($organizationsCount === '3') {
        $organizationsText = '3 организации';
    } else {
        $organizationsText = 'Не выбрано';
    }
    
    // Формируем текст сообщения
    $text = "🎯 *НОВЫЙ ЗАПРОС КП ДЛЯ ГОСЗАКУПКИ*\n\n";
    $text .= "⏰ *Срок подачи заявки:* $deadlineDate\n";
    $text .= "🏢 *Количество организаций:* $organizationsText\n";
    $text .= "📝 *Требования к документации:* " . ($documentationRequirements ?: 'Не указаны') . "\n";
    $text .= "🏢 *Организация заказчика:* $organizationName\n";
    $text .= "👤 *Контактное лицо:* $contactPerson\n";
    $text .= "📱 *Телефон:* $contactPhone\n";
    $text .= "✉️ *Email:* $contactEmail\n";
    $text .= "\n🌐 *Источник формы:* госзаказчики";
    $text .= "\n⏰ *Время:* " . date('d.m.Y H:i');
    
    $targetChatId = $chat_id;

} elseif ($form_type === 'calc_request') {
    // Форма "Получить расчет стоимости" на главной странице
    $name     = sanitizeText($_POST['name'] ?? '', 100);
    $phone    = sanitizeText($_POST['phone'] ?? '', 20);
    $email    = sanitizeText($_POST['email'] ?? '', 100);
    $service  = sanitizeText($_POST['service'] ?? '', 100);
    $area     = sanitizeText($_POST['area'] ?? '', 50);
    $deadline = sanitizeText($_POST['deadline'] ?? '', 50);
    $budget   = sanitizeText($_POST['budget'] ?? '', 50);
    $source   = sanitizeText($_POST['source'] ?? '', 100);
    $message  = sanitizeText($_POST['message'] ?? '', 2000);

    // Валидация телефона (обязательное поле)
    if (empty($phone) || !validatePhone($phone)) {
        logSuspiciousRequest('Invalid or missing phone (calc_request)', ['phone' => $phone]);
        http_response_code(400);
        die('Invalid phone format');
    }

    // Валидация email (если указан)
    if (!empty($email) && !validateEmail($email)) {
        logSuspiciousRequest('Invalid email (calc_request)', ['email' => $email]);
        http_response_code(400);
        die('Invalid email format');
    }

    // Подготавливаем список файлов
    $attachments = [];
    $maxFileSize = 20 * 1024 * 1024; // 20 МБ

    if (!empty($_FILES['attachments']) && is_array($_FILES['attachments']['name'])) {
        foreach ($_FILES['attachments']['name'] as $idx => $originalName) {
            $error = $_FILES['attachments']['error'][$idx] ?? UPLOAD_ERR_NO_FILE;
            $size  = $_FILES['attachments']['size'][$idx] ?? 0;
            $tmp   = $_FILES['attachments']['tmp_name'][$idx] ?? '';

            if ($error === UPLOAD_ERR_NO_FILE) {
                continue;
            }

            if ($error !== UPLOAD_ERR_OK) {
                logSuspiciousRequest('File upload error (calc_request)', [
                    'name'  => $originalName,
                    'error' => $error,
                ]);
                continue; // просто пропускаем проблемный файл
            }

            if ($size > $maxFileSize) {
                logSuspiciousRequest('File too large (calc_request)', [
                    'name' => $originalName,
                    'size' => $size,
                ]);
                http_response_code(400);
                die('Файл превышает допустимый размер 20 МБ');
            }

            if (!is_uploaded_file($tmp)) {
                logSuspiciousRequest('Suspicious file upload (calc_request)', [
                    'name' => $originalName,
                ]);
                continue;
            }

            $attachments[] = [
                'tmp_name' => $tmp,
                'name'     => $originalName,
            ];
        }
    }

    // Чат для расчётов стоимости — группа
    $targetChatId = "-1003761856298";

    // Формируем текст сообщения
    $text  = "📊 *ЗАПРОС РАСЧЁТА СТОИМОСТИ САЙТА*\n\n";
    $text .= "👤 *Имя:* " . ($name ?: 'не указано') . "\n";
    $text .= "📱 *Телефон:* $phone\n";
    $text .= "✉️ *Email:* " . ($email ?: 'не указан') . "\n";
    $text .= "🔧 *Услуга:* " . ($service ?: 'не выбрана') . "\n";
    $text .= "📐 *Площадь/длина:* " . ($area ?: 'не указано') . "\n";
    $text .= "⏰ *Желаемые сроки:* " . ($deadline ?: 'не указаны') . "\n";
    $text .= "💰 *Бюджет:* " . ($budget ?: 'не указан') . "\n";
    $text .= "📣 *Источник (ответ клиента):* " . ($source ?: 'не указан') . "\n";
    $text .= "💬 *Комментарий:* " . ($message ?: 'нет') . "\n";
    $text .= "\n🌐 *Источник формы:* сайт ООО «АМНИС» (расчёт стоимости)";
    $text .= "\n⏰ *Время:* " . date('d.m.Y H:i');

    // После отправки текста ниже мы отдельно отправим вложения

} else {
    // Обычная форма или форма обратного звонка
    $name = sanitizeText($_POST['name'] ?? '', 100);
    $phone = sanitizeText($_POST['phone'] ?? '', 20);
    $email = sanitizeText($_POST['email'] ?? '', 100);
    $service = sanitizeText($_POST['service'] ?? '', 100);
    $message = sanitizeText($_POST['message'] ?? '', 2000);
    
    // Валидация телефона (обязательное поле)
    if (empty($phone) || !validatePhone($phone)) {
        logSuspiciousRequest('Invalid or missing phone', ['phone' => $phone]);
        http_response_code(400);
        die('Invalid phone format');
    }
    
    // Валидация email (если указан)
    if (!empty($email) && !validateEmail($email)) {
        logSuspiciousRequest('Invalid email', ['email' => $email]);
        http_response_code(400);
        die('Invalid email format');
    }
    
    // Определяем тип заявки
    if ($name === 'Обратный звонок') {
        $text = "📞 *ЗАПРОС НА ОБРАТНЫЙ ЗВОНОК*\n\n";
        $text .= "📱 *Телефон:* $phone\n";
    } else {
        $text = "🔔 *НОВАЯ ЗАЯВКА С САЙТА*\n\n";
        $text .= "👤 *Имя:* $name\n";
        $text .= "📱 *Телефон:* $phone\n";
        $text .= "✉️ *Email:* $email\n";
        $text .= "🔧 *Услуга:* $service\n";
        $text .= "💬 *Сообщение:* $message\n";
    }
    $text .= "\n🌐 *Источник формы:* сайт ООО «АМНИС»";
    $text .= "\n⏰ *Время:* " . date('d.m.Y H:i');
    
    $targetChatId = $chat_id;
}

// Кодируем текст для URL
$encodedText = urlencode($text);

// Отправляем сообщение в Telegram
$url = "https://api.telegram.org/bot$bot_token/sendMessage?chat_id=$targetChatId&text=$encodedText&parse_mode=Markdown";
$telegramResponse = @file_get_contents($url);

// Логируем результат отправки в отдельный файл для диагностики
if ($telegramResponse === false) {
    $error = error_get_last();
    logSuspiciousRequest('Telegram sendMessage failed', [
        'url' => $url,
        'chat_id' => $targetChatId,
        'php_error' => $error ? $error['message'] : 'no error_get_last',
    ]);
} else {
    $logFile = __DIR__ . '/telegram_response_log.txt';
    $logEntry = date('Y-m-d H:i:s') . " - chat_id: $targetChatId\n";
    $logEntry .= "Request URL: $url\n";
    $logEntry .= "Response: $telegramResponse\n\n";
    @file_put_contents($logFile, $logEntry, FILE_APPEND);
}

// Отправляем файлы, если они есть
if ($form_type === 'calc_request' && !empty($attachments)) {
    foreach ($attachments as $file) {
        telegramSendDocument($targetChatId, $file['tmp_name'], $file['name']);
    }
} elseif ($form_type === 'gov_kp' && !empty($govAttachments)) {
    foreach ($govAttachments as $file) {
        telegramSendDocument($targetChatId, $file['tmp_name'], $file['name']);
    }
}

// Отправка в PlanFix CRM (если настроено)
require_once __DIR__ . '/planfix.php';
if (function_exists('sendToPlanFix')) {
    sendToPlanFix($_POST);
}

// Перенаправляем пользователя на страницу благодарности
header("Location: /thank-you.php");
exit();
?>

