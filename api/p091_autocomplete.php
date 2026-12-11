<?php
/**
 * P091 — Autocomplete Search Product Code
 * POST { connectionId, keyword }
 * คืนค่า { ok, rows: [{STKcode, STKgroup, STKdescT1}] }
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$keyword = isset($body["keyword"]) ? trim((string)$body["keyword"]) : "";

try {
  $db = getDb($connectionId);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => "เชื่อมต่อฐานข้อมูลไม่สำเร็จ: " . $e->getMessage()), JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  $keywordSafe = str_replace("'", "''", $keyword);
  $sql = "SELECT TOP 10 STKcode, STKgroup, STK.STKdescT1 " .
    "FROM STK " .
    "WHERE STKgroup != '996' " .
    "AND STKhide = 0 " .
    "AND STKlock = 0 " .
    "AND STKcode LIKE '" . $keywordSafe . "%' " .
    "ORDER BY STKcode";
  
  $st = $db->query($sql);
  $rows = $st->fetchAll(PDO::FETCH_ASSOC);
  
  echo json_encode(array("ok" => true, "rows" => $rows), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
