<?php
/**
 * api/lib/api_error.php — Standard error handling for API endpoints.
 *
 * Replaces the pattern of leaking $e->getMessage() to clients.
 * Usage: replace `catch (Exception $e) { echo json_encode(array("ok" => false, "error" => $e->getMessage())); }`
 *        with `catch (Exception $e) { api_error($e); }`
 *
 * The helper:
 *   1. Logs the real error message server-side (error_log) with a timestamp.
 *   2. Returns a generic message to the client (no internal details leaked).
 */

function api_error($e, $genericMessage = "เกิดข้อผิดพลาดในระบบ") {
    // Log the real error server-side (with timestamp for debugging)
    error_log("[" . date("Y-m-d H:i:s") . "] API Error: " . $e->getMessage() . " in " . $e->getFile() . ":" . $e->getLine());

    // Return generic message to client (no internal details)
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(array("ok" => false, "error" => $genericMessage), JSON_UNESCAPED_UNICODE);
    exit;
}