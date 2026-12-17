# แผนงานและสถานะโปรเจกต์ (PLAN)

> เอกสารนี้สะท้อนสถานะตาม `data/modules.php` ณ วันที่ **17/12/2026 (พ.ศ. 2569)**
> **แหล่งความจริงของสถานะโมดูล = `data/modules.php`** — เอกสารอื่น (รวมไฟล์นี้) ห้ามประกาศสถานะเอง
> ความรู้ถาวร + patterns: `docs/HANDOFF.md` · บันทึกงานรายวัน: `docs/log/YYYY-MM.md` · ข้อตกลง AI: `AGENTS.md`

---

## 1. โมดูลที่พร้อมใช้งาน (status = "ready")

จาก `data/modules.php` — **59 โมดูล** (รายการที่ซ้ำข้ามกลุ่มนับครั้งเดียว)

### บัญชี — พิมพ์เอกสาร / ลูกหนี้ / สินเชื่อ
- P006 Print Invoice เช็คคืน
- P008 ใบปะหน้าเก็บบัญชี VAT, No VAT V2
- P013 ใบอนุมัติวงเงินและปรับวงเงิน (link จาก ธุรการ/พิมพ์เอกสาร)
- P015 สถานะบิลค้างรับ
- P017 บิลเงินสดที่ยังไม่ได้รับเงิน
- P018 รับบิลที่ส่งของแล้ว [Status]
- P019 เช็คสถานะส่ง Invoice
- P022 View Billing Document
- P024 ตรวจสอบมูลหนี้เฝ้าระวัง
- P025 ตรวจสอบบิลเกิน due
- P031 รายงานเงินโอนประจำวัน
- P032 รายงานเงินมัดจำประจำวัน
- P033 รายงานลูกค้าที่มียอดค้างเกินวงเงิน
- P034 ประวัติทางการเงินลูกหนี้ (link จาก ธุรการ/พิมพ์เอกสาร)
- P035 ตรวจสอบลูกค้าติดอนุมัติ
- P036 รับบิลจากบัญชี [Status]

### ธุรการ — ตรวจสอบข้อมูล / พิมพ์เอกสาร / กำหนดค่า
- P037 ตรวจสอบของจองที่มีการเปิดบิล
- P038 ตรวจสอบค้างส่งผลักดันสินค้า (link จาก ฝ่ายขาย, SCM)
- P039 ตรวจสอบตัดของเกิน SO
- P040 ตรวจสอบค้างส่งสินค้า LOT (link จาก SCM)
- P041 ตรวจสอบสินค้าจองที่ไม่อ้างอิง SO (link จาก ฝ่ายขาย)
- P045 ตรวจสอบบิลลูกค้าเดียวกัน
- P047 เช็คสถานะ Invoice
- P050 ใบวางบิล
- P051 รายงานการเก็บเงินสด
- P052 สติ๊กเกอร์ 10x10 (ใบปะ)
- P053 สติ๊กเกอร์ 10x7.5 (ใบปะ)
- P054 Packing Order/Cartonize/ใบจัดกล่อง
- P059 จัดเก็บเอกสารลูกค้า
- P060 ส่งบิลให้สโตร์ [Status] (link จาก บัญชี/ลูกหนี้)

### ธุรการ — Print Invoice / BKK / PickList
- P063 KTV · P064 MCIT · P069 Drop Ship · P071 พิเศษ · P072 รับเอง (link จาก BKK)
- P129 KTV (BKK) · P130 MCIT (BKK) · P131 Drop Ship (BKK)
- P079 PickList Marketplace · P080 PickList QC · P081 PickList By Route
- P082 PickList To Pack · P083 PickList To Load V2 · P084 PickList[IRW][Zone QC]

### การตลาด
- P092 พิมพ์ Barcode/สคบ. (link จาก คลังสินค้า) · P132 ตรวจสอบแต้มลูกค้า

### จัดซื้อ
- P093 ใบอนุมัติ PO · P094 PO Dropship
- P098 ระวังหลังจัดซื้อ · P103 ตรวจสอบต้นทุนปัจจุบัน vs นำเข้า+ค่าขนส่ง · P106 Print Barcode

### ฝ่ายขาย
- P111 เปลี่ยนสถานะ SO รอโอน · P113 Barcode Mr.DIY · P115 TMS View Picture (ฝ่ายขาย)

### SCM
- P116 ตรวจสอบค้างส่งของลูกค้าที่สั่งสินค้าซ้ำกัน

### คลังสินค้า / จัดส่ง / Moderntrade
- P123 รับบิลจากธุรการ [Status]
- P125 Update การจัดส่ง [Status]
- P128 TMS View Picture (จัดส่ง)
- P127 Barcode ห้าง

---

## 2. โมดูลระหว่างพัฒนา / มีข้อควรทราบ

### P091 ตั้งราคาซื้อ-ขายสินค้า (การตลาด + จัดซื้อ/Price Config) — ยังไม่พร้อม
- Tab 1 ราคาขาย + Tab 2 ราคาซื้อ: **เชื่อม API จริงแล้ว** (`p091_sale_load/save`, `p091_buy_load/save`, `p091_autocomplete`, `p091_autocomplete_buy`, `p091_get_units`) — follow logic C# (edit restriction, calculator, STPdesc format)
- Tab 3–6 (ตั้งราคาล่วงหน้า, ตั้งราคาล่วงหน้า Odoo, Check Price, Check Price Group): ยังเป็น placeholder "รอดำเนินงาน"
- **ยังไม่ตั้ง status ready — รอผู้ใช้ประกาศ "P091 พร้อมใช้งาน"**

### P026 ประวัติการเงินเจ้าหนี้ (บัญชี/เจ้าหนี้) — placeholder
- มี `assets/js/p026-payable-history.js` (UI "รอการพัฒนา") เท่านั้น — ยังไม่มี API

### ข้อควรทราบของโมดูลที่ ready แล้ว
- **P060 ส่งบิลให้สโตร์**: tab "ส่งบิลห้าง" (status 22→61) ยังไม่มีข้อมูลทดสอบใน MIH (บิล status 22 = 0 รายการ) — โค้ดเดียวกับ tab อื่น
- **P018 รับบิลที่ส่งของแล้ว**: เคส "บิลซ้ำ" ยังไม่ได้ทดสอบในเบราว์เซอร์ (ไม่มีบิลจริง status 75)
- **P082 PickList To Pack**: ready แล้ว (ผู้ใช้ประกาศ 2026-10-22) — generate ทำเป็น A4 report modal แล้ว (clone C# `frm_PickListToPack`) ไม่ค้างงาน

---

## 3. สิ่งที่ทำต่อได้ / ผู้สมัครถัดไป

- **P091 Tab 3–6**: ตั้งราคาล่วงหน้า / ตั้งราคาล่วงหน้า Odoo / Check Price / Check Price Group (ยัง placeholder)
- **P026 ประวัติการเงินเจ้าหนี้** — ยังเป็น placeholder (UI เท่านั้น, ไม่มี API)
- โมดูล placeholder ยังไม่มีงาน (จาก `menu_map.txt`):
  - P112 หาขนส่งให้ลูกค้า · P114 Price List ฝ่ายขาย
  - P117 จัดคิวค้างส่ง · P118 สินค้าทดแทน
  - P119 พิมพ์ Barcode/สคบ. จาก PO · P120 ตรวจสอบ Supplier ส่งของ · P121 เปิดบันทึก Video ซ้ำ · P122 STK Dimension
  - P124 เช็คค้างส่งจากการรับของ · P126 สร้างเส้นทางบริษัทขนส่ง
- เคสทดสอบค้าง: P060 tab ส่งบิลห้าง (ต้องการบิล status 22 ใน MIH) · P018 บิลซ้ำ (ต้องการบิล status 75)

---

## 4. กฎการอัปเดต

- เมื่อโมดูลใดพร้อมใช้งาน ให้ตั้ง `"status" => "ready"` ใน `data/modules.php` **ที่เดียว** — เอกสารอื่นห้ามประกาศสถานะเอง
- บันทึกงานรายวันต่อท้าย `docs/log/YYYY-MM.md` (**append-only** — ห้ามแก้บรรทัดเดิม)
- `docs/PLAN.md` อัปเดตเมื่อโครงสร้างแผนเปลี่ยนเท่านั้น — สถานะจริงให้อ่านจาก `data/modules.php`

---

## 5. ข้อเสนอปรับปรุง Repo (สำหรับ Developer ตัดสินใจ)

> รายการด้านล่างคือข้อเสนอ — **ยังไม่ได้ดำเนินการ** — Developer เลือกทำเองได้เรียงตามลำดับความสำคัญ
> ตรวจสถานะล่าสุด: 2026-12-17 (หลังจัดเอกสาร + เพิ่ม `tools/check.php`)

### กลุ่ม 1 — Quick wins (ไฟล์เล็ก ผลกระทบมาก)

| # | ทำอะไร | ทำไม | ความพยายาม |
|---|---|---|---|
| 1 | `README.md` ที่ราก repo | ยังไม่มีทางเข้าสำหรับมนุษย์ — `AGENTS.md` เป็นของ AI; README เป็นมาตรฐาน + GitHub แสดงบนหน้า repo | ต่ำ |
| 2 | GitHub Actions CI (`.github/workflows/ci.yml`) | รัน `php tools/check.php` ทุกครั้งที่มี push/PR → จับ syntax error อัตโนมัติ (repo อยู่บน GitHub แล้ว) | ต่ำ |
| 3 | `.gitattributes` | ล็อก LF/CRLF — git เคยเตือน LF→CRLF ตอน commit ไฟล์ใหม่ | ต่ำ |
| 4 | `.editorconfig` | indentation/charset/EOL สอดคล้องทุก editor | ต่ำ |

### กลุ่ม 2 — ความปลอดภัย/ความทนทาน (ช่องว่างจริง)

| # | ทำอะไร | ทำไม | ความพยายาม |
|---|---|---|---|
| 5 | เลิกส่ง `$e->getMessage()` ให้ client | **130+ ไฟล์** ใน `api/` คืนข้อความ exception ดิบ — อาจเปิดโครงสร้าง DB/ข้อผิดพลาด SQL; มาตรฐาน: ข้อความทั่วไปให้ client + `error_log()` ไว้ฝั่งเซิร์ฟเวอร์ | ปานกลาง (แตะหลายไฟล์ แต่เป็น pattern เดียวกัน) |
| 6 | Auth ฝั่งเซิร์ฟเวอร์สำหรับ endpoint ที่เขียน | รหัส gate (เช่น 8293 ของ P036) ตรวจใน JS อย่างเดียว — ใครเข้าถึง API ได้เรียก upsert/delete ได้ตรง; อย่างน้อย: shared-secret header ที่เซิร์ฟเวอร์ตรวจ | ปานกลาง–สูง (เปลี่ยน security model — คุยกันก่อน) |

### กลุ่ม 3 — มีค่าแต่ไม่ใช่เร่งด่วน

| # | ทำอะไร | ทำไม | ความพยายาม |
|---|---|---|---|
| 7 | `composer.json` | ประกาศ `"platform":{"php":"7.3"}` แม้ไม่มี dependency — กันเผลอใช้ syntax ใหม่ | ต่ำ |
| 8 | phpcs / eslint | บังคับ code style — แต่มีค่าจำกัดเพราะ vanilla JS ไม่มี build step | ปานกลาง |

### ไม่แนะนำตอนนี้ (พร้อมเหตุผล)

- **Unit tests** — โคลนนี้เป็น mirror ไม่มี DB; API ต้องใช้ DB จริง → `tools/check.php` (syntax) คือเพดานที่สมเหตุสมผลสำหรับโคลนนี้
- **จัดการ vendor JS** (JsBarcode/qrcode) — ไม่มี build step; commit ตรงๆ คือทางที่ pragmatic

### หลักฐานที่ตรวจแล้ว (2026-12-17)

- ไม่มี `README.md` ที่ราก, `.github/`, `.gitattributes`, `.editorconfig`, `composer.json`, `phpcs.xml`, `eslint` config (glob ยืนยัน)
- `api/` ~95 ไฟล์ใช้ prepared statements (`prepare`/`bindParam`/`PDO::PARAM`) — SQL injection safe
- `api/` 130+ ไฟล์มี `$e->getMessage()` ส่งกลับ client (grep ยืนยัน)
- ไม่มี server-side auth ใน `api/` (grep `token|secret|auth|password` พบเฉพาะ `connections.php`, `lib/db.php`, `lib/pdo_test.php`, `test_connection.php` — ไม่ใช่ endpoint auth)
- `tools/check.php` ผ่าน 220 ไฟล์ (exit 0)

---

## 6. ข้อค้นพบเพิ่มเติม (2026-12-17 — ตรวจจากโค้ดจริง)

> เพิ่มจาก §5 — ยังไม่ได้ดำเนินการ เช่นกัน

### 9. Refactor ตระกูลโมดูลเปลี่ยนสถานะบิล (DRY)

| # | ทำอะไร | ทำไม | ความพยายาม |
|---|---|---|---|
| 9 | รวมตรรกะ `check` + `save_batch` ของ P018/P036/P060/P123/P125 เป็น `api/lib/bill_status.php` (shared) | 5 โมดูลมีตรรกะเกือบเหมือนกัน (อ่าน `MIHstatus` → เช็ค `tb_ChangeStatusBill_log` → INSERT log → UPDATE `MIHstatus`) — แก้ที่เดียวมีผลทุกโมดูล แทนแก้ 5 ที่ | ปานกลาง (แตะ 5 โมดูล แต่เป็น pattern เดียวกัน) |

### 10. ข้อควรทราบ (ไม่ใช่ช่องว่าง — บันทึกไว้)

- **`portal.js` ใช้ `innerHTML` ~14 จุด** — ข้อมูลโมดูลมาจาก `data/modules.php` (developer-controlled ไม่ใช่ user input) → ความเสี่ยง XSS ต่ำ; แต่หากวันหนึ่งมีข้อมูลจากผู้ใช้ให้ escape ก่อนเสมอ
- **`localStorage`/`sessionStorage` ~20 จุด** — ใช้เก็บ theme/UI scale — ไม่เป็นปัญหา

### หลักฐานเพิ่มเติม (2026-12-17)

- `api/p018_check.php`, `api/p036_check.php`, `api/p060_check.php`, `api/p123_check.php`, `api/p125_check.php` + `*_save_batch.php` — ตรรกะซ้ำกัน (อ่านจาก docs/log/ + โครงสร้างไฟล์)
- `assets/js/portal.js` — grep `innerHTML|outerHTML|insertAdjacentHTML` = 14 จุด
- `assets/js/portal.js` + `font-settings.js` — grep `localStorage|sessionStorage` = 16 + 4 จุด
