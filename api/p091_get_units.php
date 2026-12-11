<?php
/**
 * P091 — ดึงชื่อหน่วยนับจากตาราง STK
 * POST { connectionId, vnos }
 * คืนค่า { ok, units: [{ID: "1", Uname: "Ea"}, ...] }
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnos = isset($body["vnos"]) ? trim((string)$body["vnos"]) : "";

if ($vnos === "") {
  echo json_encode(array("ok" => false, "error" => "กรุณาระบุรหัสสินค้า"), JSON_UNESCAPED_UNICODE);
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
  $vnosSafe = str_replace("'", "''", $vnos);
  $sql = "SELECT STKuname1, STKuname2, STKuname3, STKuname4, STKuname5 FROM STK WHERE STKcode = '" . $vnosSafe . "'";
  $st = $db->query($sql);
  $row = $st->fetch(PDO::FETCH_ASSOC);
  
  $units = array();
  if ($row) {
    if (!empty($row["STKuname1"])) $units[] = array("ID" => "1", "Uname" => $row["STKuname1"]);
    if (!empty($row["STKuname2"])) $units[] = array("ID" => "2", "Uname" => $row["STKuname2"]);
    if (!empty($row["STKuname3"])) $units[] = array("ID" => "3", "Uname" => $row["STKuname3"]);
    if (!empty($row["STKuname4"])) $units[] = array("ID" => "4", "Uname" => $row["STKuname4"]);
    if (!empty($row["STKuname5"])) $units[] = array("ID" => "5", "Uname" => $row["STKuname5"]);
  }
  
  echo json_encode(array("ok" => true, "units" => $units), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
