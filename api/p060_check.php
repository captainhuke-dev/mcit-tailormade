<?php
/**
 * P060 — ส่งบิล (4 tabs, API แยกของตัวเอง):
 *   store: 60 → 61 · factory: 2 → 62 · marketplace: 27 → 61 · hang: 22 → 61
 * SQL: SELECT MIHstatus, MIHnetSUM, MIHcancel FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '<เลขที่>'
 *   status ปัจจุบันอยู่ในสุดที่ของ tab → บิลพร้อม (status เป้า = change)
 *   status = status เป้า (change) → บิลซ้ำ: ดึง log (SELECT vnos, CREATE_DATE, CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos = '<เลขที่>' AND change = '<change>')
 *   status = 1 + MIHcancel = -1 → "ยกเลิกแล้ว"
 *   MIHnetSUM != netsum → "ยอดเงินไม่ตรงกัน"
 *   อื่น ๆ → "ยังไม่พร้อมส่งบิล"
 * POST { connectionId, vnos, netsum, change } — vnos อาจอยู่ในรูปแบบ "vnos|netsum" (QR code), change = status เป้า (61/62 ตาม tab)
 * คืนค่า { ok, found, status, cancelled, netsum_mismatch, duplicate:{vnos, create_date, create_time} }
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$vnos = isset($body["vnos"]) ? trim((string)$body["vnos"]) : "";
$netsum = isset($body["netsum"]) ? trim((string)$body["netsum"]) : "";
$change = isset($body["change"]) ? trim((string)$body["change"]) : "61";

if ($vnos === "") {
  echo json_encode(array("ok" => false, "error" => "กรุณาระบุเลขที่ใบสำคัญ"), JSON_UNESCAPED_UNICODE);
  exit;
}

// รับรูปแบบ QR code "vnos|netsum" (ถ้า JS ส่งมาเป็นรูปแบบนี้)
$parts = explode("|", $vnos);
$vnos = $parts[0];
if (count($parts) > 1 && $netsum === "") {
  $netsum = $parts[1];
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
  $sql = "SELECT MIHstatus, MIHnetSUM, MIHcancel FROM MIH WHERE MIHtype = 'IS' AND MIHvnos = '" . $vnosSafe . "'";
  $st = $db->query($sql);
  $row = $st->fetch(PDO::FETCH_ASSOC);

  if ($row === false) {
    echo json_encode(array("ok" => true, "found" => false), JSON_UNESCAPED_UNICODE);
    exit;
  }

  $status = (string)$row["MIHstatus"];
  $out = array("ok" => true, "found" => true, "status" => $status);

  // QR code: เช็คยอดเงิน (MIHnetSUM != netsum → "ยอดเงินไม่ตรงกัน")
  if ($netsum !== "" && (float)$row["MIHnetSUM"] != (float)$netsum) {
    $out["netsum_mismatch"] = true;
  }

  // ยกเลิก: status = 1 + MIHcancel = -1 → "ยกเลิกแล้ว"
  if ($status === "1" && (string)$row["MIHcancel"] === "-1") {
    $out["cancelled"] = true;
  }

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
