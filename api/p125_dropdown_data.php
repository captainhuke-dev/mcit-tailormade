<?php
/**
 * P125 — ดึงข้อมูล dropdown สำหรับ tab1 ขึ้นของแล้ว
 * GET/POST { connectionId }
 * คืนค่า { ok, cars: [{id, CarID}], drivers: [{id, empName}] }
 * PHP 7.3-compatible (ห้าม fn())
 */
header("Content-Type: application/json; charset=utf-8");
ini_set("memory_limit", "512M");
require __DIR__ . "/lib/db.php";

$body = json_decode(file_get_contents("php://input"), true);
$connectionId = isset($body["connectionId"]) ? trim($body["connectionId"]) : "c1788406814359";

try {
  $db = getDb($connectionId);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => "เชื่อมต่อฐานข้อมูลไม่สำเร็จ: " . $e->getMessage()), JSON_UNESCAPED_UNICODE);
  exit;
}

try {
  // ดึงทะเบียนรถ
  $stCars = $db->query("SELECT id, CarID FROM BI_CUBE.dbo.tb_CarID ORDER BY CarID");
  $cars = array();
  while ($row = $stCars->fetch(PDO::FETCH_ASSOC)) {
    $cars[] = array("id" => (int)$row["id"], "CarID" => (string)$row["CarID"]);
  }

  // ดึงพนักงานขับรถ
  $stDrivers = $db->query("SELECT id, empName FROM BI_CUBE.dbo.tb_empDriver ORDER BY empName");
  $drivers = array();
  while ($row = $stDrivers->fetch(PDO::FETCH_ASSOC)) {
    $drivers[] = array("id" => (int)$row["id"], "empName" => (string)$row["empName"]);
  }

  echo json_encode(array("ok" => true, "cars" => $cars, "drivers" => $drivers), JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(array("ok" => false, "error" => $e->getMessage()), JSON_UNESCAPED_UNICODE);
}
