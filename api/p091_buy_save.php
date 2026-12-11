<?php
/**
 * P091 — บันทึกราคาซื้อ (STPsp='2' + tb_STPdetail)
 * POST { connectionId, vnos, rows: [{STPchar, STPdesc, STPcost, STPdis1, STPdis2, STPprice, STPunit}] }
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
    $stpcost = isset($row["STPcost"]) ? trim((string)$row["STPcost"]) : "0";
    $stpdis1 = isset($row["STPdis1"]) ? trim((string)$row["STPdis1"]) : "0";
    $stpdis2 = isset($row["STPdis2"]) ? trim((string)$row["STPdis2"]) : "0";
    $stpprice = isset($row["STPprice"]) ? trim((string)$row["STPprice"]) : "0";
    $stpunit = isset($row["STPunit"]) ? trim((string)$row["STPunit"]) : "1";
    
    if ($stpchar === "") continue;
    
    $stpcharSafe = str_replace("'", "''", $stpchar);
    $stpdescSafe = str_replace("'", "''", $stpdesc);
    $stpcostSafe = str_replace("'", "''", $stpcost);
    $stpdis1Safe = str_replace("'", "''", $stpdis1);
    $stpdis2Safe = str_replace("'", "''", $stpdis2);
    $stppriceSafe = str_replace("'", "''", $stpprice);
    $stpunitSafe = str_replace("'", "''", $stpunit);
    
    // สร้าง STPdesc ในรูปแบบ "คำอธิบาย [cost/dis1/dis2]"
    $fullDesc = $stpdescSafe . " [" . $stpcostSafe . "/" . $stpdis1Safe . "/" . $stpdis2Safe . "]";
    
    // 1. บันทึกตาราง STP
    $checkSql = "SELECT COUNT(*) as cnt FROM [M5CM-AA-01].[dbo].[STP] WHERE STPcode = '" . $vnosSafe . "' AND STPsp = '2' AND STPchar = '" . $stpcharSafe . "'";
    $checkSt = $db->query($checkSql);
    $checkRow = $checkSt->fetch(PDO::FETCH_ASSOC);
    
    if ($checkRow["cnt"] > 0) {
      // UPDATE
      $updateSql = "UPDATE [M5CM-AA-01].[dbo].[STP] SET STPdesc = '" . $fullDesc . "', STPprice = '" . $stppriceSafe . "', STPunit = '" . $stpunitSafe . "' WHERE STPcode = '" . $vnosSafe . "' AND STPsp = '2' AND STPchar = '" . $stpcharSafe . "'";
      $db->exec($updateSql);
    } else {
      // INSERT
      $insertSql = "INSERT INTO [M5CM-AA-01].[dbo].[STP] (STPcode, STPsp, STPchar, STPdesc, STPprice, STPunit, STPvat) VALUES ('" . $vnosSafe . "', '2', '" . $stpcharSafe . "', '" . $fullDesc . "', '" . $stppriceSafe . "', '" . $stpunitSafe . "', '2')";
      $db->exec($insertSql);
    }
    
    // 2. บันทึกตาราง tb_STPdetail
    $checkDetailSql = "SELECT COUNT(*) as cnt FROM [BI_CUBE].dbo.tb_STPdetail WHERE STPcode = '" . $vnosSafe . "' AND STPsp = '2' AND STPchar = '" . $stpcharSafe . "'";
    $checkDetailSt = $db->query($checkDetailSql);
    $checkDetailRow = $checkDetailSt->fetch(PDO::FETCH_ASSOC);
    
    if ($checkDetailRow["cnt"] > 0) {
      // UPDATE
      $updateDetailSql = "UPDATE [BI_CUBE].dbo.tb_STPdetail SET STPcost = '" . $stpcostSafe . "', STPdis1 = '" . $stpdis1Safe . "', STPdis2 = '" . $stpdis2Safe . "' WHERE STPcode = '" . $vnosSafe . "' AND STPsp = '2' AND STPchar = '" . $stpcharSafe . "'";
      $db->exec($updateDetailSql);
    } else {
      // INSERT
      $insertDetailSql = "INSERT INTO [BI_CUBE].dbo.tb_STPdetail (STPcode, STPsp, STPchar, STPcost, STPdis1, STPdis2) VALUES ('" . $vnosSafe . "', '2', '" . $stpcharSafe . "', '" . $stpcostSafe . "', '" . $stpdis1Safe . "', '" . $stpdis2Safe . "')";
      $db->exec($insertDetailSql);
    }
    
    $successCount++;
  }
  
  echo json_encode(array("ok" => true, "message" => "บันทึกสำเร็จ " . $successCount . " รายการ"), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
