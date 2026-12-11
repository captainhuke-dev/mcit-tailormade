<?php
/**
 * P123 — รับบิลจากธุรการ: กด Enter ในช่องเลขที่ใบสำคัญ = ตรวจสอบ status (C# frm_ChangeBill_Store)
 * SQL: SELECT MIHstatus FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '<เลขที่>'
 *   61 → บิลพร้อม (status เป้า 65)
 *   63 → บิลพร้อม (status เป้า 65)
 *   65 → บิลซ้ำ: ดึง log (SELECT vnos, CREATE_DATE, CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos = '<เลขที่>' AND change = '65')
 *   อื่น ๆ → "ยังไม่ส่งบิล"
 * POST { connectionId, vnos, change } — change = สถานะเป้า (65)
 * คืนค่า { ok, found, status, duplicate:{vnos, create_date, create_time} }
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnos = isset($body["vnos"]) ? trim((string)$body["vnos"]) : "";
$change = isset($body["change"]) ? trim((string)$body["change"]) : "65";

if ($vnos === "") {
  echo json_encode(array("ok" => false, "error" => "กรุณาระบุเลขที่ใบสำคัญ"), JSON_UNESCAPED_UNICODE);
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
  $sql = "SELECT MIHstatus FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '" . $vnosSafe . "'";
  $st = $db->query($sql);
  $row = $st->fetch(PDO::FETCH_ASSOC);

  if ($row === false) {
    echo json_encode(array("ok" => true, "found" => false), JSON_UNESCAPED_UNICODE);
    exit;
  }

  $status = (string)$row["MIHstatus"];
  $out = array("ok" => true, "found" => true, "status" => $status);

  // บิลซ้ำ — status ปัจจุบัน = status เป้า (change) → ดึง record log ที่บันทึกไว้
  if ($status === $change) {
    $changeSafe = str_replace("'", "''", $change);
    $sql2 = "SELECT vnos, CREATE_DATE, CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos = '" . $vnosSafe . "' AND change = '" . $changeSafe . "'";
    $st2 = $db->query($sql2);
    $log = $st2->fetch(PDO::FETCH_ASSOC);
    $out["duplicate"] = $log === false ? null : array(
      "vnos" => (string)$log["vnos"],
      "create_date" => $log["CREATE_DATE"] === null ? "" : (string)$log["CREATE_DATE"],
      "create_time" => $log["CREATE_TIME"] === null ? "" : (string)$log["CREATE_TIME"]
    );
  }

  echo json_encode($out, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
