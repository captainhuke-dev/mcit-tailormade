<?php
/**
 * P123 — บันทึกรับบิลจากธุรการ (status 61→65 หรือ 63→65) — C# frm_ChangeBill_Store
 * POST { connectionId, vnosList: [...], change, desc }
 * Loop ต่อแถว: อ่าน status ปัจจุบัน → เช็คบิลซ้ำ (log row) → ถ้าไม่ซ้ำ:
 *   INSERT [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] + UPDATE MIH SET MIHstatus
 *   (status ใน log = MIHstatus เดิม — 61 หรือ 63 ตามที่อ่านได้)
 * คืนค่า { ok, results: [{vnos, ok, status, newStatus, reason, duplicate}]
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnosList = (isset($body["vnosList"]) && is_array($body["vnosList"])) ? $body["vnosList"] : array();
$change = isset($body["change"]) ? trim((string)$body["change"]) : "65";
$desc = isset($body["desc"]) ? trim((string)$body["desc"]) : "คลังสินค้า-รับบิลจากธุรการ";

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
$results = array();

foreach ($vnosList as $vnosRaw) {
  $vnos = strtoupper(trim((string)$vnosRaw));
  if ($vnos === "") {
    $results[] = array("vnos" => "", "ok" => false, "reason" => "เลขที่ว่าง");
    continue;
  }
  $vnosSafe = str_replace("'", "''", $vnos);
  try {
    // status ปัจจุบันของบิล (61 หรือ 63 = พร้อมรับ; อื่น ๆ = ไม่พร้อม)
    $st = $db->query("SELECT MIHstatus FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '" . $vnosSafe . "'");
    $row = $st->fetch(PDO::FETCH_ASSOC);
    if ($row === false) {
      $results[] = array("vnos" => $vnos, "ok" => false, "reason" => "ไม่พบบิลนี้ใน MIH");
      continue;
    }
    $status = (string)$row["MIHstatus"];

    // เช็คบิลซ้ำก่อนบันทึก (log row ที่มี change = 65)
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

    // บันทึก: INSERT log (status = MIHstatus เดิม 61/63) + UPDATE MIH → 65
    $db->exec("INSERT INTO [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] (vnos,status,change,description,CREATE_DATE,CREATE_TIME,CREATE_BY) "
      . "VALUES ('" . $vnosSafe . "','" . $status . "','" . $changeSafe . "','" . $descSafe . "','" . $today . "','" . $now . "','WEB-P123')");
    $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "' WHERE MIHvnos = '" . $vnosSafe . "'");
    $results[] = array("vnos" => $vnos, "ok" => true, "status" => $status, "newStatus" => $change);
  } catch (Exception $e) {
    $results[] = array("vnos" => $vnos, "ok" => false, "reason" => $e->getMessage());
  }
}

echo json_encode(array("ok" => true, "results" => $results), JSON_UNESCAPED_UNICODE);
