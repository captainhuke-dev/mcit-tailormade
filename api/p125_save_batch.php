<?php
/**
 * P125 — Update การจัดส่ง: บันทึกรับบิล (4 tabs, status ตาม tab)
 * POST { connectionId, vnosList: [...], change, desc, tab, carID?, driverID?, round? }
 * Loop ต่อแถว: อ่าน status ปัจจุบัน → เช็คบิลซ้ำ (log row) → ถ้าไม่ซ้ำ:
 *   INSERT [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] + UPDATE MIH SET MIHstatus
 *   (status ใน log = MIHstatus เดิม — อ่านก่อนเปลี่ยน)
 *   
 * Tab 1 (loaded): เพิ่ม MIHdelvDate (65→68), MIHref3, saveShipment
 * Tab 4 (sent): เพิ่ม MIHdelvDate (65→70)
 * 
 * คืนค่า { ok, results: [{vnos, ok, status, newStatus, reason, duplicate}]
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnosList = (isset($body["vnosList"]) && is_array($body["vnosList"])) ? $body["vnosList"] : array();
$change = isset($body["change"]) ? trim((string)$body["change"]) : "68";
$desc = isset($body["desc"]) ? trim((string)$body["desc"]) : "จัดส่ง-ขึ้นของแล้ว";
$tab = isset($body["tab"]) ? trim((string)$body["tab"]) : "";
$carID = isset($body["carID"]) ? trim((string)$body["carID"]) : "";
$driverID = isset($body["driverID"]) ? trim((string)$body["driverID"]) : "";
$round = isset($body["round"]) ? trim((string)$body["round"]) : "";

if (count($vnosList) === 0) {
  echo json_encode(array("ok" => false, "error" => "กรุณาระบุรายการเลขที่ใบสำคัญ"), JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  $db = getDb($connectionId);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => "เชื่อมต่อฐานข้อมูลไม่สำเร็จ: " . $e->getMessage()), JSON_UNESCAPED_UNICODE);
  exit;
}

$changeSafe = str_replace("'", "''", $change);
$descSafe = str_replace("'", "''", $desc);
$today = date("Y-m-d");
$now = date("H:i:s");
$fullDateTime = date("Y-m-d H:i:s");
$results = array();

// ดึงชื่อพนักงานขับรถ (สำหรับ MIHref3 + saveShipment)
$driverName = "";
if ($driverID !== "") {
  $stDriver = $db->query("SELECT empName FROM BI_CUBE.dbo.tb_empDriver WHERE id = " . intval($driverID));
  $driverRow = $stDriver->fetch(PDO::FETCH_ASSOC);
  if ($driverRow !== false) {
    $driverName = (string)$driverRow["empName"];
  }
}

// ดึงทะเบียนรถ (สำหรับ saveShipment)
$carName = "";
if ($carID !== "") {
  $stCar = $db->query("SELECT CarID FROM BI_CUBE.dbo.tb_CarID WHERE id = " . intval($carID));
  $carRow = $stCar->fetch(PDO::FETCH_ASSOC);
  if ($carRow !== false) {
    $carName = (string)$carRow["CarID"];
  }
}

foreach ($vnosList as $vnosRaw) {
  $vnos = strtoupper(trim((string)$vnosRaw));
  if ($vnos === "") {
    $results[] = array("vnos" => "", "ok" => false, "reason" => "เลขที่ว่าง");
    continue;
  }
  $vnosSafe = str_replace("'", "''", $vnos);
  try {
    // status ปัจจุบันของบิล
    $st = $db->query("SELECT MIHstatus FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '" . $vnosSafe . "'");
    $row = $st->fetch(PDO::FETCH_ASSOC);
    if ($row === false) {
      $results[] = array("vnos" => $vnos, "ok" => false, "reason" => "ไม่พบบิลนี้ใน MIH");
      continue;
    }
    $status = (string)$row["MIHstatus"];

    // เช็คบิลซ้ำก่อนบันทึก (log row ที่มี change = เป้า)
    $st2 = $db->query("SELECT vnos, CREATE_DATE, CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos = '" . $vnosSafe . "' AND change = '" . $changeSafe . "'");
    $log = $st2->fetch(PDO::FETCH_ASSOC);
    if ($log !== false) {
      $results[] = array(
        "vnos" => $vnos,
        "ok" => false,
        "reason" => "บิลซ้ำ (บันทึกแล้ว)",
        "duplicate" => array(
          "vnos" => (string)$log["vnos"],
          "create_date" => $log["CREATE_DATE"] === null ? "" : (string)$log["CREATE_DATE"],
          "create_time" => $log["CREATE_TIME"] === null ? "" : (string)$log["CREATE_TIME"]
        )
      );
      continue;
    }

    // บันทึก: INSERT log (status = MIHstatus เดิม) + UPDATE MIH → เป้า
    $db->exec("INSERT INTO [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] (vnos,status,change,description,CREATE_DATE,CREATE_TIME,CREATE_BY) "
      . "VALUES ('" . $vnosSafe . "','" . $status . "','" . $changeSafe . "','" . $descSafe . "','" . $today . "','" . $now . "','WEB-P125')");
    
    // UPDATE MIH + ฟิลด์เพิ่มเติมตาม tab
    if ($tab === "loaded") {
      // Tab 1: ขึ้นของแล้ว
      if ($status === "65" && $change === "68") {
        // 65→68: อัปเดต MIHdelvDate + MIHref3
        $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "', MIHdelvDate = '" . $fullDateTime . "', MIHref3 = '" . str_replace("'", "''", $driverName) . "[" . $today . "]' WHERE MIHvnos = '" . $vnosSafe . "'");
      } elseif ($status === "67" && $change === "68") {
        // 67→68: อัปเดตแค่ MIHref3 (ไม่อัปเดต MIHdelvDate)
        $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "', MIHref3 = '" . str_replace("'", "''", $driverName) . "[" . $today . "]' WHERE MIHvnos = '" . $vnosSafe . "'");
      } else {
        $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "' WHERE MIHvnos = '" . $vnosSafe . "'");
      }
      
      // saveShipment (Tab 1 เท่านั้น)
      if ($carID !== "" && $driverID !== "" && $round !== "") {
        $carNameSafe = str_replace("'", "''", $carName);
        $driverNameSafe = str_replace("'", "''", $driverName);
        $db->exec("INSERT INTO BI_CUBE.dbo.tb_ShipmentLog ([carID], [empName], [vnosID], [time], [fromStatus], [toStatus], [CREATE_ON], [CREATE_TIME], [CREATE_BY]) "
          . "VALUES ('" . $carNameSafe . "', '" . $driverNameSafe . "', '" . $vnosSafe . "', " . intval($round) . ", " . intval($status) . ", " . intval($change) . ", '" . $today . "', '" . $now . "', 'WEB-P125')");
      }
    } elseif ($tab === "sent") {
      // Tab 4: ส่งของแล้ว
      if ($status === "65" && $change === "70") {
        // 65→70: อัปเดต MIHdelvDate
        $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "', MIHdelvDate = '" . $fullDateTime . "' WHERE MIHvnos = '" . $vnosSafe . "'");
      } else {
        $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "' WHERE MIHvnos = '" . $vnosSafe . "'");
      }
    } else {
      // Tab 2/3: ไม่มีความจำเพาะ
      $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "' WHERE MIHvnos = '" . $vnosSafe . "'");
    }
    
    $results[] = array("vnos" => $vnos, "ok" => true, "status" => $status, "newStatus" => $change);
  } catch (Exception $e) {
    $results[] = array("vnos" => $vnos, "ok" => false, "reason" => $e->getMessage());
  }
}

echo json_encode(array("ok" => true, "results" => $results), JSON_UNESCAPED_UNICODE);
