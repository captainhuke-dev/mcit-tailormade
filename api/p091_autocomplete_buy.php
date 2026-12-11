<?php
/**
 * P091 — Autocomplete Search Product Code (Tab2: ราคาซื้อ)
 * แสดงเฉพาะสินค้าที่มีราคาซื้อ (STPsp='2')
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
    "LEFT JOIN (SELECT STPcode, STPsp FROM STP WHERE STPsp = '2' GROUP BY STPcode, STPsp) SP ON SP.STPcode = STKcode " .
    "WHERE STKgroup != '996' " .
    "AND STKhide = 0 " .
    "AND STKlock = 0 " .
    "AND SP.STPcode IS NOT NULL " .
    "AND STKcode LIKE '" . $keywordSafe . "%' " .
    "ORDER BY STKcode";
  
  $st = $db->query($sql);
  $rows = $st->fetchAll(PDO::FETCH_ASSOC);
  
  echo json_encode(array("ok" => true, "rows" => $rows), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
