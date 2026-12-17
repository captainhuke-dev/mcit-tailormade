<?php
/**
 * api/lib/api_auth.php — server-side check for write endpoints.
 *
 * Validates the X-API-Key header against the shared secret in
 * data/api_secret.php (gitignored). LAN-internal tool: the secret is
 * visible in client-side code, so this is casual-abuse prevention,
 * not real security. Read-only endpoints (search/list/load) do NOT
 * call require_auth().
 *
 * PHP 7.3-compatible (no fn(), no ??=, no ?->).
 */

/**
 * Reject the request with 401 unless X-API-Key matches the shared secret.
 * Exits on failure; returns normally when the key is valid.
 */
function require_auth()
{
    $secretFile = dirname(dirname(__DIR__)) . "/data/api_secret.php";

    if (!is_file($secretFile)) {
        // Secret file missing (fresh clone) — fail closed with a clear JSON error
        // instead of a PHP fatal, so the {ok:false} contract holds.
        header("Content-Type: application/json; charset=utf-8");
        http_response_code(500);
        echo json_encode(array(
            "ok" => false,
            "error" => "data/api_secret.php missing — generate it once: php -r \"echo bin2hex(random_bytes(32));\""
        ), JSON_UNESCAPED_UNICODE);
        exit;
    }

    $secret = require $secretFile;

    $key = isset($_SERVER["HTTP_X_API_KEY"]) ? $_SERVER["HTTP_X_API_KEY"] : "";

    if (!is_string($secret) || !hash_equals($secret, $key)) {
        header("Content-Type: application/json; charset=utf-8");
        http_response_code(401);
        echo json_encode(array("ok" => false, "error" => "Unauthorized"), JSON_UNESCAPED_UNICODE);
        exit;
    }
}