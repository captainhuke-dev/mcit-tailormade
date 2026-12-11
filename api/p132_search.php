<?php
/**
 * P132 — ตรวจสอบแต้มลูกค้า: ค้นหาแต้มเมื่อเลือกลูกค้า
 * SQL (ตามสเปซผู้ใช้): derived table CUS จาก DEB + subquery
 *   Point_Redeem = SUM(MILquan) จาก MIL (MILstk='REDEEM', MILtype='PS')
 *   Point_INV    = FLOOR(SUM(...)) จาก MIH (MIHtype IN ('IS','BS'), ไม่ใช้ CBA, ตั้งแต่ 2023-01-01)
 *   Point_Total  = Point_INV - Point_Redeem
 * POST { connectionId, code }
 * คืนค่า { ok, count, rows:[{CusID, CusName, Point_INV, Point_Redeem, Point_Total}]
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";
$code = isset($body["code"]) ? trim((string)$body["code"]) : "";
// วันเริ่มนับแต้มจาก combobox UI (ค่าเป็นวันเต็ม 2020-01-01 ... 2026-01-01; ค่าอื่นๆ กลับเป็น 2022-01-01)
$invStart = isset($body["invStart"]) ? trim((string)$body["invStart"]) : "2022-01-01";
$redeemStart = isset($body["redeemStart"]) ? trim((string)$body["redeemStart"]) : "2022-01-01";
$allowedDates = array("2020-01-01", "2021-01-01", "2022-01-01", "2023-01-01", "2024-01-01", "2025-01-01", "2026-01-01");
if (!in_array($invStart, $allowedDates, true)) $invStart = "2022-01-01";
if (!in_array($redeemStart, $allowedDates, true)) $redeemStart = "2022-01-01";
$invDate = $invStart;
$redeemDate = $redeemStart;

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
  // SQL ตามสเปคผู้ใช้ (2026-11-26): UNION MIL/MIH จาก 2 ฐานข้อมูล M5CM-AA-01 + M5CM-XL-01
  // parameter ใน derived table ผ่า ODBC มีข้อจำกับ → ใช้ string (escape ลูกศีล์) เพราะ code มาจาก DEB
  $codeSafe = str_replace("'", "''", $code);
  $sql = "SELECT" .
    "\tCUS.DEBcode AS CusID," .
    "\tCUS.DEBnameT AS CusName," .
    "\tCUS.Point_INV," .
    "\tCUS.Point_Redeem," .
    "\t( CUS.Point_INV - CUS.Point_Redeem ) AS Point_Total " .
    "FROM" .
    "\t(" .
    "\tSELECT" .
    "\t\tDEBcode," .
    "\t\tDEBnameT," .
    "\t\tISNULL(" .
    "\t\t\t(" .
    "\t\t\tSELECT SUM" .
    "\t\t\t\t( RED.MILquan ) " .
    "\t\t\tFROM" .
    "\t\t\t\t(" .
    "\t\t\t\tSELECT" .
    "\t\t\t\t\tMILcus," .
    "\t\t\t\t\tMILvnos," .
    "\t\t\t\t\tMILlistNo," .
    "\t\t\t\t\tMILquan " .
    "\t\t\t\tFROM" .
    "\t\t\t\t\t[M5CM-AA-01].dbo.MIL " .
    "\t\t\t\tWHERE" .
    "\t\t\t\t\tMILstk = 'REDEEM' " .
    "\t\t\t\t\tAND MILtype = 'PS' " .
    "\t\t\t\t\tAND MILcus = DEBcode " .
    "\t\t\t\t\tAND ( CONVERT ( DATE, STR( MILyear * 10000 + MILmonth * 100 + MILday ) ) >= '" . $redeemDate . "' ) UNION" .
    "\t\t\t\tSELECT" .
    "\t\t\t\t\tMILcus," .
    "\t\t\t\t\tMILvnos," .
    "\t\t\t\t\tMILlistNo," .
    "\t\t\t\t\tMILquan " .
    "\t\t\t\tFROM" .
    "\t\t\t\t\t[M5CM-XL-01].dbo.MIL " .
    "\t\t\t\tWHERE" .
    "\t\t\t\t\tMILstk = 'REDEEM' " .
    "\t\t\t\t\tAND MILtype = 'PS' " .
    "\t\t\t\t\tAND MILcus = DEBcode " .
    "\t\t\t\t\tAND ( CONVERT ( DATE, STR( MILyear * 10000 + MILmonth * 100 + MILday ) ) >= '" . $redeemDate . "' ) " .
    "\t\t\t) RED " .
    "\t\t\tGROUP BY" .
    "\t\t\t\tRED.MILcus " .
    "\t\t),\t\t0 " .
    "\t) AS Point_Redeem," .
    "\t\tISNULL(" .
    "\t\t\t(" .
    "\t\t\tSELECT SUM" .
    "\t\t\t\t( INV.Point ) " .
    "\t\t\tFROM" .
    "\t\t\t\t(" .
    "\t\t\t\tSELECT" .
    "\t\t\t\t\tMIHcus," .
    "\t\t\t\t\tMIHvnos," .
    "\t\t\t\t\tFLOOR(" .
    "\t\t\t\t\t\tSUM (" .
    "\t\t\t\t\t\tCASE" .
    "\t\t\t\t\t\t\t\tMIHtype " .
    "\t\t\t\t\t\t\t\tWHEN 'BS' THEN" .
    "\t\t\t\t\t\t\t\t- FLOOR( ( MIHcog - MIHdiscHF1 ) / 50 ) ELSE FLOOR( ( MIHcog - MIHdiscHF1 ) / 50 ) " .
    "\t\t\t\t\t\tEND " .
    "\t\t\t\t\t\t) " .
    "\t\t\t\t\t) AS Point " .
    "\t\t\t\tFROM" .
    "\t\t\t\t\t[M5CM-AA-01].dbo.MIH " .
    "\t\t\t\tWHERE" .
    "\t\t\t\t\tMIHtype IN ( 'IS', 'BS' ) " .
    "\t\t\t\t\tAND MIHcancel = 0 " .
    "\t\t\t\t\tAND SUBSTRING ( MIHvnos, 1, 3 ) NOT IN ( 'CBA' ) " .
    "\t\t\t\t\tAND MIHcus = DEBcode " .
    "\t\t\t\t\tAND ( CONVERT ( DATE, STR( MIHyear * 10000 + MIHmonth * 100 + MIHday ) ) >= '" . $invDate . "' ) " .
    "\t\t\t\tGROUP BY" .
    "\t\t\t\t\tMIHcus," .
    "\t\t\t\t\tMIHvnos UNION" .
    "\t\t\t\tSELECT" .
    "\t\t\t\t\tMIHcus," .
    "\t\t\t\t\tMIHvnos," .
    "\t\t\t\t\tFLOOR(" .
    "\t\t\t\t\t\tSUM (" .
    "\t\t\t\t\t\tCASE" .
    "\t\t\t\t\t\t\tMIHtype " .
    "\t\t\t\t\t\t\tWHEN 'BS' THEN" .
    "\t\t\t\t\t\t\t- FLOOR( ( MIHcog - MIHdiscHF1 ) / 50 ) ELSE FLOOR( ( MIHcog - MIHdiscHF1 ) / 50 ) " .
    "\t\t\t\t\t\tEND " .
    "\t\t\t\t\t\t) " .
    "\t\t\t\t\t) AS Point " .
    "\t\t\t\tFROM" .
    "\t\t\t\t\t[M5CM-XL-01].dbo.MIH " .
    "\t\t\t\tWHERE" .
    "\t\t\t\t\tMIHtype IN ( 'IS', 'BS' ) " .
    "\t\t\t\t\tAND MIHcancel = 0 " .
    "\t\t\t\t\tAND SUBSTRING ( MIHvnos, 1, 3 ) NOT IN ( 'CBA' ) " .
    "\t\t\t\t\tAND MIHcus = DEBcode " .
    "\t\t\t\t\tAND ( CONVERT ( DATE, STR( MIHyear * 10000 + MIHmonth * 100 + MIHday ) ) >= '" . $invDate . "' ) " .
    "\t\t\t\tGROUP BY" .
    "\t\t\t\t\tMIHcus," .
    "\t\t\t\t\tMIHvnos " .
    "\t\t\t) INV " .
    "\t\t\tGROUP BY" .
    "\t\t\t\tINV.MIHcus " .
    "\t\t),\t\t0 " .
    "\t) AS Point_INV " .
    "\tFROM" .
    "\t\tDEB " .
    "\tWHERE" .
    "\tDEBcode = '" . $codeSafe . "' " .
    ") AS CUS";
  $st = $db->query($sql);
  $rows = $st->fetchAll(PDO::FETCH_ASSOC);

  $out = array();
  foreach ($rows as $r) {
    $inv = $r["Point_INV"] === null ? 0 : (int)$r["Point_INV"];
    $redeem = $r["Point_Redeem"] === null ? 0 : (int)$r["Point_Redeem"];
    $out[] = array(
      "CusID" => (string)$r["CusID"],
      "CusName" => $r["CusName"] === null ? "" : (string)$r["CusName"],
      "Point_INV" => $inv,
      "Point_Redeem" => $redeem,
      "Point_Total" => $inv - $redeem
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
