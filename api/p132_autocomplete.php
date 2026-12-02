<?php
/**
 * P132 — ตรวจสอบแต้มลูกค้า: Autocomplete รหัสลูกค้า
 * SQL: SELECT TOP 10 DEBcode, DEBnameT, DEBcontactT FROM DEB WHERE DEBcode LIKE '<code>%'
 * POST { connectionId, code }
 * คืนค่า { ok, count, rows:[{code, name, contact}]
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$code = isset($body["code"]) ? trim((string)$body["code"]) : "";

if ($code === "") {
  echo json_encode(array("ok" => false, "error" => "กรุณากรอกรหัสลูกค้า"), JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  $db = getDb($connectionId);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => "เชื่อมต่อฐานข้อมูลไม่สำเร็จ: " . $e->getMessage()), JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  $sql = "SELECT TOP 10 DEBcode, DEBnameT, DEBcontactT FROM DEB WHERE DEBcode LIKE :like";
  $st = $db->prepare($sql);
  $st->execute(array("like" => $code . "%"));
  $rows = $st->fetchAll(PDO::FETCH_ASSOC);

  $out = array();
  foreach ($rows as $r) {
    $out[] = array(
      "code" => (string)$r["DEBcode"],
      "name" => $r["DEBnameT"] === null ? "" : (string)$r["DEBnameT"],
      "contact" => $r["DEBcontactT"] === null ? "" : (string)$r["DEBcontactT"]
    );
  }

  echo json_encode(array(
    "ok" => true,
    "count" => count($out),
    "rows" => $out
  ), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
