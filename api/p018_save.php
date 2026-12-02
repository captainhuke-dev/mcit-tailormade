<?php
/**
 * P018 — บันทึกการเปลี่ยน Status (ตามสเปซ C# btn_save_Click):
 *   1) ตรวจบิลซ้ำ: SELECT vnos, CREATE_DATE, CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos = ? AND change = ?
 *   2) ไม่พบ → บันทึก: INSERT INTO [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] (vnos,status,change,description,CREATE_DATE,CREATE_TIME,CREATE_BY)
 *      + แก้ไข: UPDATE MIH SET MIHstatus = '<change>' WHERE MIHvnos = '<vnos>'
 * POST { connectionId, vnos, change, desc } — change = สถานะเป้าของ tab (75/76), desc = ชื่อ tab (เช่น "บัญชี-รับบิลจาก LOG")
 * คืนค่า { ok, found, status, saved, duplicate:{vnos, create_date, create_time} }
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnos = isset($body["vnos"]) ? trim((string)$body["vnos"]) : "";
$change = isset($body["change"]) ? trim((string)$body["change"]) : "75";
$desc = isset($body["desc"]) ? trim((string)$body["desc"]) : "";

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
  $changeSafe = str_replace("'", "''", $change);
  $descSafe = str_replace("'", "''", $desc);

  // status ปัจจุบันของบิล (เพื่อเขียนในคอลั่น status ของ log)
  $sql = "SELECT MIHstatus FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '" . $vnosSafe . "'";
  $st = $db->query($sql);
  $row = $st->fetch(PDO::FETCH_ASSOC);
  if ($row === false) {
    echo json_encode(array("ok" => true, "found" => false), JSON_UNESCAPED_UNICODE);
    exit;
  }
  $status = (string)$row["MIHstatus"];

  // 1) ตรวจบิลซ้ำก่อนบันทึก
  $sql2 = "SELECT vnos, CREATE_DATE, CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos = '" . $vnosSafe . "' AND change = '" . $changeSafe . "'";
  $st2 = $db->query($sql2);
  $log = $st2->fetch(PDO::FETCH_ASSOC);
  if ($log !== false) {
    echo json_encode(array(
      "ok" => true,
      "found" => true,
      "status" => $status,
      "duplicate" => array(
        "vnos" => (string)$log["vnos"],
        "create_date" => $log["CREATE_DATE"] === null ? "" : (string)$log["CREATE_DATE"],
        "create_time" => $log["CREATE_TIME"] === null ? "" : (string)$log["CREATE_TIME"]
      )
    ), JSON_UNESCAPED_UNICODE);
    exit;
  }

  // 2) บันทึก (INSERT log) — CREATE_BY = WEB-P018 (C# ใช้ Environment.MachineName)
  $today = date("Y-m-d");
  $now = date("H:i:s");
  $db->exec("INSERT INTO [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] (vnos,status,change,description,CREATE_DATE,CREATE_TIME,CREATE_BY) "
    . "VALUES ('" . $vnosSafe . "','" . $status . "','" . $changeSafe . "','" . $descSafe . "','" . $today . "','" . $now . "','WEB-P018')");

  // 3) แก้ไข status บิลในตาราง MIH
  $db->exec("UPDATE MIH SET MIHstatus = '" . $changeSafe . "' WHERE MIHvnos = '" . $vnosSafe . "'");

  echo json_encode(array("ok" => true, "found" => true, "status" => $status, "saved" => true), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
