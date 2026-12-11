<?php
/**
 * P091 — บันทึกราคาขาย (STPsp='1')
 * POST { connectionId, vnos, rows: [{STPchar, STPdesc, STPprice, STPunit}] }
 * คืนค่า { ok, message }
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnos = isset($body["vnos"]) ? trim((string)$body["vnos"]) : "";
$rows = isset($body["rows"]) && is_array($body["rows"]) ? $body["rows"] : array();

if ($vnos === "") {
  echo json_encode(array("ok" => false, "error" => "กรุณาระบุรหัสสินค้า"), JSON_UNESCAPED_UNICODE);
  exit;
}

if (count($rows) === 0) {
  echo json_encode(array("ok" => false, "error" => "ไม่มีข้อมูลที่ต้องบันทึก"), JSON_UNESCAPED_UNICODE);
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
  $successCount = 0;
  
  foreach ($rows as $row) {
    $stpchar = isset($row["STPchar"]) ? trim((string)$row["STPchar"]) : "";
    $stpdesc = isset($row["STPdesc"]) ? trim((string)$row["STPdesc"]) : "";
    $stpprice = isset($row["STPprice"]) ? trim((string)$row["STPprice"]) : "0";
    $stpunit = isset($row["STPunit"]) ? trim((string)$row["STPunit"]) : "1";
    
    if ($stpchar === "") continue;
    
    $stpcharSafe = str_replace("'", "''", $stpchar);
    $stpdescSafe = str_replace("'", "''", $stpdesc);
    $stppriceSafe = str_replace("'", "''", $stpprice);
    $stpunitSafe = str_replace("'", "''", $stpunit);
    
    // ตรวจสอบว่ามีอยู่เดิมหรือไม่
    $checkSql = "SELECT COUNT(*) as cnt FROM [M5CM-AA-01].[dbo].[STP] WHERE STPcode = '" . $vnosSafe . "' AND STPsp = '1' AND STPchar = '" . $stpcharSafe . "'";
    $checkSt = $db->query($checkSql);
    $checkRow = $checkSt->fetch(PDO::FETCH_ASSOC);
    
    if ($checkRow["cnt"] > 0) {
      // UPDATE
      $updateSql = "UPDATE [M5CM-AA-01].[dbo].[STP] SET STPdesc = '" . $stpdescSafe . "', STPprice = '" . $stppriceSafe . "', STPunit = '" . $stpunitSafe . "' WHERE STPcode = '" . $vnosSafe . "' AND STPsp = '1' AND STPchar = '" . $stpcharSafe . "'";
      $db->exec($updateSql);
    } else {
      // INSERT
      $insertSql = "INSERT INTO [M5CM-AA-01].[dbo].[STP] (STPcode, STPsp, STPchar, STPdesc, STPprice, STPunit, STPvat) VALUES ('" . $vnosSafe . "', '1', '" . $stpcharSafe . "', '" . $stpdescSafe . "', '" . $stppriceSafe . "', '" . $stpunitSafe . "', '2')";
      $db->exec($insertSql);
    }
    
    $successCount++;
  }
  
  echo json_encode(array("ok" => true, "message" => "บันทึกสำเร็จ " . $successCount . " รายการ"), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
