<?php
/**
 * P091 — โหลดราคาขาย (STPsp='1')
 * POST { connectionId, vnos }
 * คืนค่า { ok, rows: [{STPcode, STKdescT1, STPsp, STPchar, STPdesc, STPprice, STPunit, STKuname}] }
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
  $sql = "SELECT STP.STPcode, STK.STKdescT1, STP.STPsp, STP.STPchar, STP.STPdesc, STP.STPprice, " .
    "CASE " .
    "WHEN STP.STPunit = '0' THEN STK.STKuname0 " .
    "WHEN STP.STPunit = '1' THEN STK.STKuname1 " .
    "WHEN STP.STPunit = '2' THEN STK.STKuname2 " .
    "WHEN STP.STPunit = '3' THEN STK.STKuname3 " .
    "WHEN STP.STPunit = '4' THEN STK.STKuname4 " .
    "WHEN STP.STPunit = '5' THEN STK.STKuname5 " .
    "ELSE '' " .
    "END AS STKuname, " .
    "STP.STPunit " .
    "FROM [M5CM-AA-01].[dbo].[STP] STP " .
    "LEFT JOIN [M5CM-AA-01].dbo.STK STK ON STK.STKcode = STP.STPcode " .
    "WHERE STP.STPsp = '1' AND STP.STPcode = '" . $vnosSafe . "'";
  
  $st = $db->query($sql);
  $rows = $st->fetchAll(PDO::FETCH_ASSOC);
  
  echo json_encode(array("ok" => true, "rows" => $rows), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
