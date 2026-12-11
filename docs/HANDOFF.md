# TailorMade_web ERP Portal — เอกสารองค์ความรู้ (Handoff)

> สรุปงานทั้งหมดรายวัน เพื่อให้ AI อื่น (เช่น ChatGPT) เข้ามาทำงานต่อได้
> วันที่สรุป: 11/09/2026 (พ.ศ. 2569)

---

## 1. ภาพรวมโปรเจกต์

- **Project:** `C:\AppServ\www\TailorMade_web` — รันที่ `http://localhost:8080/TailorMade_web`
- **Stack:** HTML5 + PHP 8.3 (AppServ 9.3.0 — `C:\AppServ\php8`) + Vanilla JS SPA (ไม่มี framework) + Bootstrap 5 บางหน้า
  - หมายเหตุ: `php` ใน git-bash = CLI PHP 7.3 (`C:\AppServ\php7` — ไม่มี pdo_sqlsrv) — Apache ใช้ PHP 8.3
- **โครงสร้างหลัก:**
  - `index.php` — shell: ใส่ `window.ERP_MODULES` (จาก `data/modules.php`), `window.ERP_USER`, `window.ERP_START_PAGE` (จาก `?page=`), โหลด script ทุกโมดูล + `portal.js`
  - `data/modules.php` — menu: modules → groups → programs; item: `["id"=>"P111","name"=>"...","status"=>"ready"]` (status ready = "✓ พร้อมใช้งาน" / ไม่มี = "🛠 อยู่ระหว่างพัฒนา")
  - `data/connections.json` — DB connections (รหัสผ่านอยู่ในไฟล์นี้ — **อย่า leak ไปภายนอก**)
  - `api/lib/db.php` — `getDb($connId)` เชื่อม 3 ประเภท (SQL Server/MySQL/PostgreSQL)
  - `api/*.php` — PDO endpoints
  - `assets/js/portal.js` — SPA: dashboard, module/group page, program page, settings, command palette
  - `assets/js/p<id>-*.js` — IIFE program apps — ทุกตัวต้อง expose `window.P<id>Name = { mount }` ไม่งั้น mount เงียบ
  - `assets/css/portal.css` — theme vars (light/dark)
  - `demo/` — prototype HTML ของแต่ละโมดูล (P032_demo.html, P033_demo.html ฯลฯ)

- **Deep link:** `?page=program:P111` (ไม่ใช่ `?page=P111`)

### DB Connections (id จาก connections.json)
| id | ระบบ | รายละเอียด |
|---|---|---|
| `c1788405276741` | local | MySQL ท้องที่ |
| `c1788406814359` | **MAC5** | SQL Server 192.168.0.10 / M5CM-AA-01 — ใช้กับ P063/P064/P031/P032/P111 |
| `c1788855932701` | Nas200 | MySQL 192.168.0.200 / db `tms_mobile` user `mct` — P115/P128 |
| `c1789008966784` | Nas199 | MySQL 192.168.0.199 / db `mct_mobile` — P022 |

### Status โมดูลทั้งหมด ( ณ 11/09/2026)
| ID | ชื่อ | Status |
|---|---|---|
| P063 | KTV (พิมพ์ใบกำกับภาษี) | ready |
| P064 | MCIT (พิมพ์ใบกำกับภาษี) | ready |
| P069 | MCIT Print Invoice Drop Ship | ready (clone P063/P064 flag Drop Ship — 3 APIs `p069_search`/`p069_report`/`p069_markprint` — หน้าค้นหา: ไม่ออโต้ค้นหา (กดปุ่มเอง) + Doctype/สถานะ (ไม่มี option "ทั้งหมด" — เลือก option แรก) + วันที่ from/to = วันปัจจุบัน — รายงาน 4 หน้า (invoice1/invoice2/DO1/DO2) font THSarabunNew + QR + zoom + พิมพ์ — cache v=20261107b) |
| P071 | MCIT Print Invoice พิเศษ | ready (clone P069 — ไฟล์ของตัวเอง `p071_*` — รายงาน 2 หน้า (invoice1/invoice2, ไม่มี DO) + table3 rowspan + คอลั่น หมายเหตุ 90px — cache v=20261109e) |
| P072 | MCIT Print Invoice รับเอง | ready (หน้าค้นหา: วันที่ from/to = วันนี้ + doctype/status (ไม่ load ตอนเปิด) + ตาราง 7 คอลั่น (มีคอลั่น select — ไม่ออโตเลือกเมื่อค้นหาพบข้อมูล) + pagination 15/หน้า + ปุ่มเลข 5 ปุ่ม + ปุ่ม Print Preview สีเขียว — Print Preview = modal "Print Preview - Invoice รับเอง" ใช้ iframe โหลด `report/p069_report.html?docs=p072` (report file ร่วมกับ P069/P131 — ทุกการแก้ไข scoped ด้วย `docs === "p072"` + body class `.p072` — P069 ไม่ได้รับผลกระทบ) — cache v=20261110w) |
| P115 | TMS View Picture (ฝ่ายขาย) | ready |
| P128 | TMS View Picture (จัดส่ง) | ready |
| P022 | View Billing Document | ready |
| P031 | รายงานเงินโอนประจำวัน | ready |
| P032 | รายงานเงินมัดจำประจำวัน | ready |
| P111 | เปลี่ยนสถานะ SO รอโอน | ready |
| P050 | ใบวางบิล (search + ใบวางบิล + ใบเสร็จรับเงิน) | ready |
| P013 | ใบอนุมัติสั่งขายราว่ำำปรับวงเงิน | ready (1 หน้า — รายงานใบอนุมัติวงเงิน real data ทั้ง 6 ตาราง + พิมพ์ multi-paper + printN+1) |
| P033 | รายงานลูกค้าที่มียอดค้างเกินวงเงิน | ready (1 หน้า — real data MAC5 3 modes + preview A4 Landscape multi-page + zoom + พิมพ์เอกสาร) |
| P035 | ตรวจสอบลูกค้าติดอนุมัติ | ready (1 หน้า — real data MAC5 + checkbox เกรด X + pager 15/หน้า + detail modal) |
| P053 | สติ๊กเกอร์ 10x7.5 (ใบปะ) | ready (rewrite ตาม C# MCIT_Frm_FaceSheetProduct_10x7 — real data MAC5 + logic A/B + totalCopy + company + table 280pt 4 คอลั่น border 0 + THSarabunNew web font + zoom 100% + หน้าถัด ๆ + พิมพ์ 1 ตั๋ว/หน้า 282×210pt) |
| P052 | สติ๊กเกอร์ 10x10 (ใบปะ) | ready (1 หน้า — real data MAC5 ตาม C# MCIT_Frm_FaceSheetProductV2 + logic A/B + table 280pt 3 คอลั่น + THSarabunNew web font + font pt + zoom 100% + พิมพ์ 1 ตั๋ว/หน้า 282×282pt) |
| P054 | Packing Order/Cartonize/ใบจัดกล่อง | ready (1 หน้า label+items+notes + หน้า JOB 1 กลุ่มตัวอักษรต้น MILvCol2 = 1 หน้า A4 — real data MAC5 — สไตล์ P063 + preview A4 + barcode + พิมพ์) |
| P092 | พิมพ์ Barcode/สคบ. | ready (1 หน้า — real data MAC5 3 APIs + modal ตั้งค่า 3 blocks + layouts small/medium/large/large10x7 ตาม C# + EAN13 JsBarcode SVG + S/N running + พิมพ์ตามขนาดกระดาษ) |
| P037 | ตรวจสอบของจองที่มีการเปิดบิล | ready (1 หน้า — real data MAC5 3 APIs + search วันที่/เลขที่ใบสำคัญ (คำนำหน้า LIKE)/รหัสลูกค้า (LIKE) + **ตาราง INV = เฉพาะใบแจ้งหนี้ที่มี RSV เชื่อมโยง** (LEFT JOIN subquery + RSVvnos IS NOT NULL) + **ตาราง RSV = API แยก `p037_rsv.php` ตามลูกค้าที่เลือก (exact)** — fetch ตอนคลิกแถว + **pagination 10 รายการ/หน้า (ทั้ง 2 ตาราง — pager กป๋านหัวหน้า ‹ 1 2 3 › + "หน้า X / Y" ซ้าย)** + **RSV ตัด column ชื่อลูกค้าออก + INV ตัด column No. ออก** + **ตารางเต็มกว้าง (10 แถวพอดี — ไม่มี scroll)** + click row = select 1 แถว + dblclick = modal items INV vs RSV) |
| P047 | เช็คสถานะ Invoice | ready (1 หน้า — real data MAC5 `p047_search` — range วันที่ (default วันปัจจุบัน~วันปัจจุบัน) + สถานะ dropdown (AR_S < 63 + NOT IN — 32 สถานะ) + ตาราง Invoice (MIH IS + cancel=0 + status IN + range — วันที่/เลขที่/รหัส/ชื่อ/สถานะ badge/จำนวนพิมพ์ — เฉพาะอ่าน) + **pagination 15 รายการ/หน้า** + quick search + sort column + select row) |
| P015 | สถานะบิลค้างรับ | ready (1 หน้า — real data MAC5 2 APIs `p015_search`/`p015_status` — ค้นหารหัสลูกหนี้ (LIKE vnos/cus/name — **ต้องมีค่า >= 1 ตัวอักษร**) + ตารางบิลค้างรับ (CFS CFSclearALL=0 + net != 0 — วันที่/เลขที่/รหัส/ชื่อ/เขต/ยอดหนี้/วางบิล/ค้างบิล/หมายเหตุ — display — หมายเหตุ 26% + wrap) + **pagination 15 รายการ/หน้า** + sort column + **ดับเบิลคลิกแถว = modal แก้ไข (checkbox วางบิล/ค้างบิล exclusive + หมายเหตุ) + บันทึกทีละแถว** (upsert `BI_CUBE.tb_CFS_bill_status`)) |
| P051 | รายงานการเก็บเงินสด | ready (1 หน้า — real data MAC5 `p051_search` — เงื่อนไข ทั้งหมด/เงินสด (MIHdesc) + สถานะ (MIHstatus IN — ตัวอย่าง 43,44,60) + ตาราง 6 คอลั่น (เลขใบสำคัญ/วันที่/รหัสลูกค้า/ชื่อลูกค้า/ผู้แทน/ยอดเงินสุทธิ) + **pagination 15/หน้า** (ปุ่ม ‹ น.หน้า ›) + quick search + sort + row select + **export CSV = server-side `p051_export` (cp874 — Excel ไทยเป็นตาราง)** + พิมพ์ A4 landscape = ทั้งหมด) |
| P008 | ใบปะหน้าเก็บบัญชี VAT, No VAT V2 | ready (2 phases — real data MAC5 3 APIs `p008_search`/`p008_groups`/`p008_report` — clone C# MCIT_FrmAccountServiceGUI_VATversion_V2 — หน้า 1 สรุป (JS pagination A4 + ชื่อลูกหนี้บนตาราง + spacer 15px) + หน้า 2 ส่งกลับบริษัท + หน้า 3 สำหรับลูกค้า (T4 ใบเสร็จรับเงิน) + modal ตัวอย่างก่อนพิมพ์ + zoom + แยกบิลตามเดือน — cache v=20261006g) |
| P129 | Print Invoice KTV (BKK) | ready (clone P063 + flag BKK — 3 APIs `p129_invoices`/`p129_report`/`p129_markprint` — หน้าค้นหา 15/หน้า + รายงาน 3 หน้า (ใบแจ้งหนี้ สำหรับลูกค้า / ใบส่งสินค้า / Invoice copy) — font THSarabunNew — T4 + ช่องทางชำระเงิน + QR TTB 90×90 — cache v=20261007c) |
| P019 | เช็คสถานะส่ง Invoice | ready (clone demo/P019-demo + C# frm_CheckStatusInvoiceGUI — 2 APIs `p019_invoices`/`p019_status` (AR_S) — วันที่ from–to (default วันนี้) + สถานะ dropdown 62/63/65/67/68/70 + table 6 คอลั่น sort/quick/row select + pagination 15 (เลข 5 ปุ่ม) — cache v=20261008a) |
| P006 | Print Invoice เช็คคืน | ready (clone demo/P006-demo + C# MCIT_FrmPrintChqueReturnGUI — 3 APIs `p006_search`/`p006_report`/`p006_markprint` — launcher 4 field 2×2 (วันที่ Invoice/ผู้สร้าง/คำนำหน้า 18/สถานะ 14) + table 9 คอลั่น (row แดง cnt>=11) + report 2 หน้า/ใบ A4 portrait (T1 12pt ยกเว้น DEBgrade 18pt ชิดขวาบรรทัดกำหนดส่งของ · T2 MCIT 50/250/50/50/50/40/60 พาราเทค 300/50/50/50/40/60 · T3 250/110/110/80 12pt แถว 26px) — cache v=20261009h) |
| P130 | Print Invoice MCIT (BKK) | ready (clone P064 + flag BKK — 3 APIs `p130_invoices`/`p130_report`/`p130_markprint` — รายงาน 3 หน้า — font THSarabunNew — T4 7 แถว + ช่องทางชำระเงิน + QR TTB 90×90 (หน้า 1+3) + COD blank payterm — หน้า 2 thead 28px + แถว 40px — cache v=20261008a) |
| P059 | จัดเก็บเอกสารลูกค้า (SO Image) | ready (clone demo/P059-demo + C# AppSOimage — 5 APIs `p059_search`/`p059_detail`/`p059_image`/`p059_save`/`p059_so_list` — launcher New+search + table 7 คอลั่น TOP 100 + **pagination 15/หน้า** + view modal (แก้ไขภาพ→dropzone/ลบ/บันทึก + zoom −/+/fit/Ctrl+Wheel) + new modal (**SO autocomplete TOP 10** LIKE kw% + dropzone) + soft delete + upload FTP NAS + report A4 1 ภาพ/หน้า — user ยืนยัน 2026-10-12 — cache v=20261010k) |
| P103 | ตรวจสอบต้นทุนปัจจุบัน vs นำเข้า+ค่าขนส่ง | ready (clone demo/P103_demo + C# frm_CheckCOST_GUI/frm_selectSTK — 2 APIs `p103_stk`/`p103_cost` — launcher (รหัส/ชื่อ + ปุ่มเลือก picker **limit 15** + **ปุ่มค้นหาต่อชื่อสินค้า** + กลุ่มคลัง 9 default G01+G06 **กรอบ border+bg อ่อน**) + **stock cards 5** + **tables 3** (PR/PO/RE TOP 5 — **เต็มพื้นไม่มี scrollbar**) — **4 กาด summary ตัดออก** — user ยืนยัน 2026-10-12 — cache v=20261012d) |
| P045 | ตรวจสอบบิลลูกค้าเดียวกัน | ready (clone demo/P045-demo + C# **AppForCheck/frm_CheckBillMorethanOne_GUI** (user ยืนยัน 2026-10-13) — 2 APIs `p045_samebill`/`p045_detail` — launcher (วันที่ default วันนี้ + รหัสลูกค้า + ปุ่มค้นหา) + table 5 คอลั่น (badge สี 2=ฟ้า 3=เหลือง >=4=แดง) + sort + quick search + footer — **modal view detail (คลิกลูกค้า): ตาราง 3 คอลั่น (วันที่/เลขที่ + สถานะ/จำนวน + รายการสินค้า) — item-row (ลำดับ+รหัส | qty หน่วย | ชื่อ) — expand ทั้งหมดตั้งแต่เปิด — ตัด modal search — appendChild body + min-height:0 = centered + scroll** — user ยืนยัน 2026-10-13 — cache v=20261013g) |
| P039 | ตรวจสอบตัดของเกิน SO | ready (clone demo/P039_demo + C# FrmCheckCutSOGUI — 1 API `p039_cutso` (3 modes: **product** stkCUT>stkREQ / **amount** sumREQ>sumCUT1 + STKgroup≠SV / **complete** stkCUT=stkREQ + STKgroup≠SV — CPS LEFT JOIN DEB/STK + CPSclearUSER=0/CPSclearALL=0 + date range) — launcher (date from-to default -90d + **mode 3 ปุ่ม = กดค้นหาทันที** — ตัดปุ่มค้นหา) + table 11 คอลั่น (sort + quick search + excess highlight) — **4 กาด summary ตัดออก** — user ยืนยัน 2026-10-12 — cache v=20261012b) |
| P080 | PickList QC | ready (clone C# — real data MAC5 — cache v=20261017e) |
| P081 | PickList By Route | ready (clone C# bgWorker_DoWork — API `p081_generate.php` — modal A4 report + pagination + zoom + print — cache v=20261014ff) |
| P082 | PickList To Pack | in development (UI clone P080 + search API — generate รอ C# reference — cache v=20261021b) |
| P083 | PickList To Load V2 | ready (clone C# frm_PickListToLOAD_v2 — 2 APIs `p083_search`/`p083_generate` — launcher (status 12 + route 7 + warehouse groups 9 + search btn spinner) + 3 result tables (By Route / Zone SparePart / Zone QC) + generate btn (guard >=1 row + spinner) + modal A4 report 210x297mm (header per page, 7-col table 70/220/70/65/60/30/45, grid borders, grow row no inner line, footer, pagination) — user confirmed 2026-10-20 — cache v=20261020r) |
| P036 ฯลฯ | อื่น ๆ | placeholder |
| P127 | Barcode ห้าง (Barcode Store) | ready (1 หน้า — real data MAC5 3 APIs `p127_list`/`p127_search`/`p127_save` + `p127_update` — modal เพิ่ม/แก้ไข (วาลิเดิ้ฟิลด์ขัดต้อง + toast ใน body) + Print Preview modal (กระดาษ 282×210pt margin 1pt — font THSarabunNew + EAN13 30pt ชิดขวา l่าง — cache v=20261113o) |

---

## 2. รายงานรายวัน

### 19/10 — P083 PickList To Load V2 — **DEV** (UI stage — commits `93d4c6b`+`4d5c2b1`+`5ca15f5`+`e153621`+`d70c690`)
- `assets/js/p083-picklist-load.js` IIFE `window.P083PickListLoad={mount}` — clone demo/P083-demo.html
- Launcher: สถานะ (12) + Route (7) + checkbox กลุ่มสินค้า (9 ตัว, G06/G07/G09 ตัด default) + ปุ่ม "สร้างเอกสาร"
- Preview: paper "PickList [To Load][Zone QC]" — ตาราง 6 คอลั่น (รหัส + ชื่อ / ลูกค้า / เลขที่ใบสำคัญ / วันที่ / จำนวน / หน่วย/คลัง) — sample data ตาม demo
- 19/10: กลุ่มคลังสินค้า — ให้กรอบขาว + drop-shadow (P081 pattern, radius 12px) — commit `4d5c2b1`
- 19/10: ตัวอย่างก่อนพิมพ์ — ตัดออก จกา้หน้าหลัก — modal (P081: iframe A4 THSarabunNew, zoom 50-200, print, Esc) หลังกด "สร้างเอกสาร" — commit `5ca15f5`
- 19/10: รายงาน 3 section จกา้ C# `frm_PickListToLOAD_v2.cs` — Zone SparePart (tbSP) / Zone QC (tbQC) / By Route — ที่ละ title + meta + table 7 cols (70,220,70,65,60,30,35; last header colspan=2) — ไม่ section ที่ ไม่ ตัว — route title = label dropdown (All/M1-M2-M3/…) — commit `e153621`
- 19/10: ค้นหา (P080) + panel ค้นหา 5 cols + fix paper thead commit `d70c690` — 19/10: ปุ่มสร้างเอกสาร -> panel header (right, next to badge); ปุ่มค้นหาอยู่ launcher commit `dfc00bd`+`a77cde3`
- คำไทย extra จาก demo (codepoint-exact) — word สินค้า = `0E2A 0E34 0E19` (SARA I)
- แก้ P081 backLabel misspell กลับั่→กลับ ใน portal.js ด้วย
- cache `p083 v=20261019h`, `portal.js v=20261019a` — **ยังไม่ ready** — ถัดไป: API + SQL from C# (search + generate, status 17 only — sample data)
### 20/10 — P083 search -> API -> 3 result tables
- `api/p083_search.php` (committed `fcc04e8`) — user SQL: 2 queries, same status param (dropdown) for both — sp = `STKgroup IN (tb_GroupSparepart Active) OR STKgroup LIKE '%SP%'`; qc = `STKgroup IN (tb_GroupBattery Active)`; `SUM(MILquan/MILconv) qty`, GROUP BY stk, colv2 first-char filter, `MIHtype='IS'` `MILcut=-1` `MIHcancel=0` — response `{ok, sp:[], qc:[]}` — curl real: status 17 -> qc 2; status 52 -> qc 7 (no sp rows in live data yet)
- JS (committed `fcc04e8`): search button -> `apiPost('p083_search.php')` -> fill 3 result tables (sp + qc from API, รายการสินค้า By Route = pending/empty). Removed old single search panel / footer / mode badge / sample data. Button disables while loading; toast สถานะ label in subtitle
- 3 result tables (order: รายการสินค้า By Route / รายการสินค้า บาลาห่น / รายการสินค้า แบตเตอรี่แห้ง) — white rounded box + blue title bar + count badge — 5 columns (รหัสสินค้า / กลุ่มสินค้า / ชื่อสินค้า x2 / จำนวน)
- CDP 15/15 real data (status 52 -> sp 0 / qc 7 / route 0, badge + row + subtitle verified)
- cache `p083 v=20261020c` — **ยังไม่ ready** — next: รายการสินค้า By Route section (By Route SQL) + wire generate button

### 17/10 — P080 ปุ่มตั้งค่ากลุ่มสินค้าแบตเตอรี (CRUD `tb_GroupBattery`) — `api/p080_groups.php`
- ปุ่ม `⚙ ตั้งค่ากลุ่มสินค้าแบตเตอรี` อยู่ระดับเดียวกันกับ back link `← กลับไป PickList (Trade)` — `portal.js` ครอบ flex row + `<span id="p080SettingsWrap">` แล้ว JS สร้าง `#p080SettingsBtn` ใน `mount()`
- Modal: form (รหัสกลุ่ม / ชื่อกลุ่ม / สถานะ Active-Inactive) + ปุ่ม บันทึก / เพิ่มกลุ่มใหม่ + ตาราง 25 ถว (แก้ไข / ลบ) — ESC หรือคลิกนอก modal = ปิด
- API: `action: list | upsert | delete` → `BI_CUBE.[dbo].[tb_GroupBattery]` (STGcode, STGdescT, STGstatus) — upsert = SELECT COUNT แล้ว UPDATE/INSERT
- คำ "สินค้า" ใช้ SARA I `0E34` (0E2A 0E34 0E19) ตรงกับ demo + C# + ทั้ ง repo — ห้ามใช้ 0E37
- ทดสอบ Edge CDP: ปุ่ม sameRow=true (backTop 131 / btnTop 123), modal 25 ถว, insert `ZZTEST-01` → 26 ถว (toast "บันทึกแล้ว"), delete → 25 ถว (toast "ลบแล้ว") — ผ่าน เรียบร้อย
- cache `p080 v=20261017c`, `portal.js v=20261017b`
- **สถานะ: พร้อมใช้งาน (READY)** — `data/modules.php` ใส่ `"status" => "ready"` (2026-10-17) — cache ล่าสุด `p080 v=20261017e`

### 16/10 — P080 PickList QC: UI + ค้นหา + รายงาน modal — commit `e447e2d` + `8107e15` + `8c8a45a` + `1fb7c42`
- `assets/js/p080-picklist-qc.js` IIFE `window.P080PickListQC={mount}` — clone demo/P080_demo.html
- Launcher: วันที่หัวเอกสาร + สถานะ (12 ตัว) + ปุ่ ม "ค้นหา" (เขียว) — ปุ่ ม 2 ปุ่ มสร้างอยู่หัว panel ผลลัพธ์ ด้านบนขวา
- **ค้นหา** (`8c8a45a`): `api/p080_search.php` — SQL verbatim (MIH+MIL+STK, MILcut=-1, MILsto='01', STKgroup IN tb_GroupBattery Active, SBLqty subquery 01/03/04, MIHtype='IS', status param) → ตาราง 5 คอลั่ ม (รหัส/กลุ่ ม/ชื่อ 1/ชื่อ 2/คงเหลือ) ใน panel ผลลัพธ์ + badge "ผลค้นหา"
- **รายงาน modal** (`1fb7c42`): clone C# `FrmPackingListBatteryGUI` + pattern P081 — `api/p080_generate.php` (groupSpare+dataHeader+groupDesc+dataDetail+sumSTk)
  - ปุ่ ม "สร้างรายงาน" → modal "Pick List QC" — หัวกลุ่ ม (STGcode : STGdescT) + ชื่อสินค้า T1+T2 + col6 "คงเหลือ(01,03,04)"
  - ปุ่ ม "สร้างรายงาน (ซ่อนชื่อสินค้า)" → modal "Packing List ช่าง" — flat (ไม่มี หัวกลุ่ ม, ชื่ อ T1) + หน้า barcode (STKcode ตัวใหญ่)
  - A4: @page 25/20pt, THSarabunNew, colgroup 70/220/70/70/60/60pt, paginate ใน iframe, zoom −/+, print, ↗
  - CDP: status 17 = 2 items 2 groups (batte รีจริง), tech 2 sheets (main/bar), Page N of N แยกกลุ่ ม — cache `p080 v=20261016e`
- `2a2d59c` — เอา ปุ่ ม "สร้างรายงาน (ซ่อนชื่อสินค้ า)" ออก — เหลือ ปุ่ มเดียว "สร้างรายงาน" (รายงาน Pick List QC) — cache `p080 v=20261016g`
- `6c1e911` — แก้สะกด/เว้นช่องภาษาไทยทั้ ง P080 (JS + generate/search API) — ตัด "ช่องในกลางคำ" (สร้ าง→สร้าง, เปิ ด→เปิด, สร้างรายงาน→สร้างรายงาน) — row กลุ่ ม `กลุ่ มสืนค้ า [STGcode] : [STGdescT]` — verify ด้วย unicodedata.name + CDP — cache `p080 v=20261016i`
- `4bf3ef6` — แก้คำ "กลุ่ มสืนค้ า" → "กลุ่ มสินค้า" (สระ ิ SARA II 0E35 — เดิมสระผิด) ใน generate/search API
- `510d5d5` — row header รายงาน: `คงเหลือ<br>( 01,03,04 )` (2 บรรทัด — เดิม `\n` render ไม่เป็นบรรทัดใหม่) + คำ row กลุ่ ม = การสะกดใน demo ของ user (`ส+ิ 0E34 SARA I` — byte เดียวกัน demo) ใน generate/search API — CDP: codepoints row ที่ render = E2A E34 E19 E04 E49 + vision pass — cache `p080 v=20261017a`

### 15/10 — P081 พร้อมใชงาน (READY)
- หมาย status `ready` ใน `data/modules.php` (commit นี้)
- สรุปงาน P081: หนาจอเลือกวันที่/Route/สถานะ/กลุ่ มคลัง + ปุ่ มค้นหา (flat list, 15 รายการ/หน้า, pager, animation) + ปุ่ มสรางเอกสาร (ตองมมีราย การค้นหากอน) + modal รายงาน A4 (THSarabunNew, ขอบ 25/20pt, 6 คอลั่ ม 70/220/70/70/60/60pt, font 16/14/12/12/10pt, header ซ้ำทุกหน้า, Page N of N ดานบนชิดขวา, ตัดหน้าอัติโนมัติ, zoom −/+ 25%)
- สถานะ dropdown: 12 ตัวเลือก (6,17,42–45,50–55), ตัด 68-test ออก
- Cache `v=20261014ff`

### 15/10 — P081 ขอบ 20pt ทัง 4 ด้าน + footer Page N of N ทุกหน้า (commit `56b37c0`)
- `@page{margin:20pt}` + `.p081-page` padding `20pt` (ตังเดยีวกกันทังบนจอ/พิมพ)
- `.p081-page` เป็น flex column + `.p081-r-foot{margin-top:auto}` → footer ติดท้ ายกระดาษทุกหน้า; หน้า cont มี `<div class="p081-r-foot">` ของตวัเอ ง
- rerun `pag()` on load + fonts.ready + resize
- CDP pass: footMissing=0, lastInside=0 (over=0), `Page 1 of 3`...`Page 3 of 3` — cache `v=20261014x`

### 15/10 — P081 ตัดหน้า A4 อัติโนมั ติเมือรายการล้น (commit `f16d87f`)
- `.p081-page` เป็น `height:297mm;overflow:hidden` (กระดาษ A4 คงทิสองดา้น)
- สคริปตใน iframe (`pag()`): แถวที่ล้นความสูงกระดาษ (วดด้วย `sheetOver` เทียบกบ Footer) จะถูกย้ายไปหน้าใหมอัติโนมั ติ พรอมทำ `thead` + `Page N of N` ใหมทุกหน้า
- รัน `pag()` หลัง `document.fonts.ready` (ฟอนตกวามสูงเซตแลว) + หลัง `fit()`; ปุ่ ม ⤡ ยอ่/ขยายจะเรินวด `pag()` ใหเอง
- ตอนพิมพ: `@page A4` + `page-break` ของ browser จัดหน้าเอง (สคริปตไมก่ ีจริงเพราะ `@media print` ปลด `overflow`)
- CDP pass: 3 หน้า 37/40/17 แถว ทุกหน้ามี thead, `lastInside:true` (ล้นเป็น 0), `Page 1 of 3`...`Page 3 of 3` — cache `v=20261014v`

### 14/10 — P081 หัวเอกสารออกนอกตาราง (commit `08ab96d`)
- ย้าย `PickList Summary [By Route_TMS]` + ประจำวันที่ + พิมพเมื่อ จากใน `<table>` (tr colspan=6) ออกมาเป็น div บนสุดของ `.p081-page`
- `<thead>` เหลแคแถวหัวคอลั่ ม 6 คอลั่ ม (ยังซ้ำทุกหน้าตอนพิมพ)
- CDP: titleInTable=false, theadRows=1 — cache `v=20261014t`

### 14/10 — P081 ตารางรายงาน 6 คอลั่ ม 70/220/70/70/60/60pt (commit `789fb87`)
- เพิ่ ม `<colgroup><col style="width:70pt">...` ข้างใน `<table>` (หน้ า thead) เพราะ `nth-child` บน th ลวมกบคอลั่ ม `colspan=3` ของแถบบกลุ่ ม
- CDP: คอลั่ ม 82/259/82/82/71/71px ตอนย่ อ = สัดส่วย 70/220/70/70/60/60 ครบ — cache `v=20261014s`

### 14/10 — P081 รายงานตองประกาศ @font-face ใน srcdoc (commit `a63a812`)
- srcdoc iframe = เอกสารอิสระ, ไม่ได้รบั `fonts.css` จาก parent → ตองประกาศ `@font-face` THSarabunNew (400 + Bold 700) ใน css ของ `reportDocHtml()` เอง (src สมั พทั ธ์ `assets/fonts/...` เทียบกบั base URL ของหน้ าพาหนะแลวได้เอง)
- CDP pass: `d.fonts` = 400 loaded + 700 loaded, computed family = THSarabunNew — cache `v=20261014r`

### 14/10 — P081 ขนาด font รายงาน (commit `9668483`)
- หัวเรื่ อง 16pt B, ประจำวันที่ 14pt B, พิมพ์เมื่าอ 12pt, th/td 12pt, Page N of N 10pt
- CDP pass: 21.33/18.67/16/16/16/13.33px = 16/14/12/12/12/10pt — cache `v=20261014q`

### 14/10 — P081 preview เป็นกระดาษ A4 ใน modal (commit `42c562a`)
- สาเหตุกอนหนานี้ไม่เเป็นกระดาษ: iframe doc `width:100%` ฉายเเน่นกรอบ, ไมมีขอบกระดาษ
- ภายใน iframe: `body` ทาเทา `#f1f5f9`, `.p081-page` = กระดาษขาว `210mm x 297mm` (min-height) center ด้วย `margin:0 auto` + padding 10pt/20pt ตาม margin A4 จริง
- สคริปต์ `zoom` ใน iframe: สเกลกระดาษ 794px ใหพอดีกวามกวางกรอบ (เฉพาะ screen; `@media print` รีเซ็ต `zoom:1` + `width:100%` เพื่ อ A4 จริงจาก `@page`)
- CDP: frame 697px → sheet 695px (พอดี, ไมลนั ง) + vision pass: กระดาษขาวคร่อมเทา, 6 คอลั่ มครบ, ปุ่ ม ⤢ อยหูวั modal — cache `v=20261014p`

### 14/10 — P081 modal รายงานเต็ มหน้ า + ปุ่ มยอ่ /ขยาย (commit `977c2cb`)
- modal กลายเป็นเต็ มหน้ า (width/height 100%, overlay padding 10px) — เดิม `max-width:960px`
- ปุ่ ม `⤢` (id `p081RepZoom`) สลับ `.compact`: กรอบแคบ 660px (≈คอลั่ ม A4) ↔ เต็ มหน้ า; ไอคอนสลับ `⤢`/`⤡` + title "ยอ่"/"ขยายเต็ มหน้ า"
- CDP pass: FULL 721px (vw 756) → compact 660px → กลบั 721px ✓ — cache `v=20261014n`

### 14/10 — P081 รายงาน A4 ตัดหน้าใหมอัติโนมัติเมือรายการล้น (commit `e7b2d41`)
- ย้ายหัว (title+date+caption) เข้าระดานหวัใน `thead` (colspan 6) + คอลั่ มหัวใน `thead` เดยีวกั น → ตอนดูลบนจอ/พิมพ์ แสดงหัวซ้ำทุกหน้า, แถวรายการล้นตัดไปหน้าใหมเอง
- `@media print` ใช้ `page-break-after:always` ระหว่างสายส่ ง + `page-break-inside:auto` ให แถวแตกหน้าได
- Verified: 60-row doc → printToPDF 3 A4 หน้า, หัว (title+คอลั่ ม) ซ้ำทุกหน้า, 24/24/12 แถว; M4 จริง 5 กลุ่ ม = 1 หน้า — cache `v=20261014m`

### 14/10 — P081 รายงาน: Route col1 rowspan ตามจำนวนรายการจริง (commit `b96ba2d`)
- `span = it.rows.length` (เดิม `+1`) — 1 รายการ 1 แถวรายละเอยี ด = rowspan 1 ตามแบบ
- CDP fresh tab: routeCells `["1","1","1","1","1"]` (5 items, 10 tbody rows) — cache `v=20261014l`
- Pitfall: tab เกา่ ค้างใน Edge CDP ทำให้อ่าน JS เวอร์ชน์ เกา่ — ปิ ด tab เกา่ ใหหมดกอนวัด

### 14/10 — P081 แก้ไขรายงาน A4 ตามสเปค (commit `206eedf`)
- `@page A4 margin:10pt 20pt` (บน-ลาง 10pt, ซ้าย-ขวา 20pt), หน้ากระดาษ `body{margin:0}`; ระวัง้ `@page` ของ Chrome ไม่รอบั 4-tuple ครบทุกเคส — ใช้ 2-tuple
- ระยะห่างระหว่างหน้า 10px (`.p081-page+.p081-page{margin-top:10px}` — ใชง้านบนจอ, `@media print` กลบัต่า 0)
- Font: หัวเรื่ อง 18pt B, ประจำวันที่ 15pt B, แถบ caption 12pt (หัว - 15 = ตรงตอ่ `ประจำวันที่ 15 ตุลาคม 2569`)
- ตาราง 6 คอลั่ ม 70pt/220pt/70pt/70pt/60pt/60pt (table-layout:fixed; col2 ชื่ อลูกค้ากว้างสุด)
- หัวคอลั่ มไม่ มีวรรคเกิน: `รหัส,ชื่ อสืนค้า`<br>`Route`, `เลขที่ ใบแจ้งหนี้`, `วันที่ ใบแจ้งหนี้`, `คงเหลือ`<br>`หน่วยนั บ`
- CDP measure (filter 14→15/10/2026, M4, 68): titleFs 24px(=18pt), dateFs 20px(=15pt), capFs 16px(=12pt), cols 102/302/102/102/89/89px, caption ตรงตำม, 1 หน้า, 0 errors — cache `v=20261014k`

### 14/10 — P081 ตารางรายการสืนค้าแบ่งหน้า 15 รายการ (commit `43dfba1`)
- แบ่งหน้า 15 รายการต่อหน้า, ปุ่ มเลื่ อนหน้าเป็น window 3–5 ปุ่ มตามจำนวณหน้า (window = min(5, total), อย่าน้อย 3 เมือ total >= 3) + ปุ่ ม 1/หน้าสุดท้ายกั บ `…` เมือหน้าไกล + prev/next Chevrons
- Footer: `แสดง A–B จาก N รายการสืนค้า`; หน้าแรก highlight = `.active`; 97 rows → ปุ่ ม `[1][2][3][4][5]…[7]` (cur 1) → `[1]…[3][4][5][6][7]` (cur 5)
- CDP pass: 19 rows → 2 หน้า (15+4), 97 rows → 7 หน้า, เลื่ อนถูกตอง, 0 errors — cache `v=20261014j`

### 14/10 — P081 หัวตาราง + แยกปุ่ มสร้างเอกสาร (commit `9a1d6e2`)
- หัวตาราง: `ผลการสร้างเอกสาร PickList` → `รายการสืนค้า PickList By Route`
- ปุ่ มสร้างเอกสาร: ทำตาม C# btnGenerate_Click — fetch แล้วเปิ ดรายงาน A4 อยา่ งเดี ยว, ไม่ re-render ตารางรายการสืนค้า (ตารางคังเดิ ม)
- CDP pass: H2 ตรงตามตัง, search → 97 rows คังอยูหลังเปิ ด overlay (iframe 1) — cache `v=20261014i`

### 14/10 — P081 ปุ่ มค้นหา animชั้ น wait (commit `7a377e6`)
- ระหว่าง fetch: ปุ่ มสลับเป็น "กำลังค้นหา..." + spinner (ใช้ `p081spin` เดิ ม, `.loading` class) + disabled — หลังสำเร็จกลบั เป็น "ค้นหา"
- CDP pass: LOADING state (text "กำลังค้นหา..." + cls loading + disabled) → DONE state (text "ค้นหา" + enabled + 19 rows) — cache `v=20261014h`

### 14/10 — P081 ปุ่ มค้นหา = flat-list API (commit `1472d05`)
- API ใหม่ `api/p081_search.php` — SQL ตามแบบของ user แบบ verbatim: MIH+MIL+STK+JOB_TransportRoute + SBLqty/RSVqty scalar subquery + STKsortID + Route, MIHtype='IS' + MILcut=-1 + NOT IN tb_FaceSheetSTK, วันที่จาก MILday/MILmonth/MILyear style 103, สถานะ = MIHstatus = ?, Route = ? เฉพาะเลือก (All = ไม่ มีบรรทัด), GROUP BY bare cols + ORDER BY STKgroup/STKsortID
- ปุ่ มค้นหาเรียกอAPIน้ีตรง ๆ (ไม่ผาน generate) → `state.mode="items"` → ตาราง 8 คอลั่ น (ลำดบั /Route/คลัง/รหสั สืนค้า/ชื่ อสืนค้า/คงเหลือ (SBL)/RSV/กลุ่ มสืนค้า) — 8 col = ตาม SQL output จริง
- Pitfall: GROUP BY ตองเป็น bare col (STKcode) — ไม่ ฉะนั้ น scalar subquery อาง C.STKcode ไม่ ได้ (ODBC "Column not contained in GROUP BY")
- curl test: status 68 + route M1 + 13..14/10 → ok 16 rows (~7s); first row 10010246 SBL=13 RSV=- — CDP pass: 16 rows / 8 cols / footer "แสดง 16 รายการสืนค้า" / badge "16 รายการ" / 0 errors — cache `v=20261014g`

### 14/10 — P081 กลุ่ มคลังเป็น box + ตัด titlebar (commit `e497539`)
- ตัดแถบหัว "PickList By Route" ออกจาก launcher card (breadcrumb แสดงชื่ ออยู่ แล้ว)
- box กลุ่ มคลัง: ขาว + border 1px #cbd9ec + radius 12px + padding, หััวชื่ อในกลุ่ มเป็น น้ ำเงิ น #1d4ed8 — cache `v=20261014f` — CDP + vision pass (titlebar gone, box ครบ, 0 errors)

### 14/10 — P081 กลุ่ มคลัง + ปุ่ มสร้างเอกสาร (commit `306f9a6`)
- กลุ่ มคลังเรี ยงลำดบั G01-G09,RTV,BKK (grid 5 คอลั่ น = 2 แถว), default checked = G01-G04 + RTV + BKK (ชุดเดิ่ ม)
- `All-ทั้ งหมด` + `กลุ่ มคลังสืนค้ า` + `สร้างเอกสาร` ตรง demo byte-exact (ตรวจด้วย compare script)
- ปุ่ ม "สร้างเอกสาร" ย้ายจากข้าง launcher → หัั ว panel ผลลัพท์ (`.p081-panel-actions` = badge + ปุ่ ม) อยู่ตอรายการสืนคาที่จะแสดง — ปุ่ มอยู่นอก form → ผูก click handler ตรง, สไตล์กระชั บ 42px, launcher-body 2-col — cache `v=20261014e` — CDP pass: groups sorted, checked 6, genBtn in panel-header, route option ตรง demo, 0 errors; vision OK

### 14/10 — P045 modal residue fix (commit `9d760a4`)
- modal P045 คางในหน้า index ด้านลางเมนู (เหมือนไม่ได้ถูกซ่อน) — สาเหตเวิ่่งเดี ยวกั บ P081: `<style>` append ใน `#p045Root` (ถููก ลบโดย `content.innerHTML` re-render) แต overlay ย้ายไป `document.body` (รอด) → หลังปิด/ออกหน้า = block ไม่มี CSS คาง
- แก: style → `document.head` (id `p045Style`, รอดทุก re-render), portal.js cleanup selector ขยายเป็น `body > .p081-rep-overlay, body > .p045-modal-overlay` — cache p045 `v=20261014e`, portal `v=20261014b`
- CDP pass (`cdp_p045_overlay.js`): mount styleInHead/overlay display none, open modal shown flex, close → none, leave page → overlays 0, return → 1 overlay + app mounted, 0 errors
- **Pitfall (generalizing):** modal/overlay ใดก่ ็ ติ่ มที่ appendChild ใน `document.body` ต้อง (1) สอด style ใน `document.head` (2) เพิ่ ม selector ของมันใน cleanup ของ `portal.js renderPage` — ไม่ฉะนั้ นจะคางทุกครั้ งที่อออกแบบโมดูล

### 14/10 — P081 PickList By Route — **DEV** (clone demo/P081_demo.html + C# AppPickListByRoute/frm_PickListByRouteGUI — commit `c6d625b`)
- API 2: `p081_routes.php` (DISTINCT Route จาก BI_CUBE.dbo.JOB_TransportRoute) + `p081_generate.php` (MIH+MIL+STK+JOB_TransportRoute, MIHtype='IS' + MILcut=-1 + กลุ่ มคลังผาน STOgroup + watis range + Route → group per Route)
- JS `p081-picklist-route.js` — `window.P081PickListRoute` — launcher (วันที่เอกสาร from-to default = เมื่อวาน→วันนี้, วันที่หัวเอกสาร, Route dropdown from DB, สถานะ 13 ตัว, กลุ่ มคลัง 9 checkbox default checked = G01,G04,G02,G03,RTV,BKK) + ปุ่ มสร้างเอกสาร + ตาราง 7 คอลั่ น (ลำดับ/เลขที่ PLR{route}-NNNN/Route/วันที่/กลุ่ มคลัง tag/จำนวนรายการ/สถานะ tag) + toast
- Pitfall: `selectedWarehouses()` ตอง selector `#p081Groups input:checked` (คลาสมี prefix p081- แลว) — v2
- CDP verify: mount ครบ, dropdown Route 9 ตัวจาก DB จิง (M1-M9), generate = 7 เอกสาร (status 68), filter M2 = 1 แถว, 0 errors — cache `v=20261013b` (portal `v=20261013a`)
- **Modal residue fix (commit `69aae65`):** ปิ ด modal แล้วยังคางในหน้ า index ด้างลาง — สาเหต: style append ใน `#p081Root` แต overlay อยู่ ใน body → portal.js re-render (`content.innerHTML`) ลบ style ทิง overlay ไว้ = block ไมมี CSS - แก: style → `document.head` (id `p081Style`), show/hide ใช inline display, portal.js renderPage + mount ล้าง `body > .p081-rep-overlay` — cache v=20261014b, portal v=20261014a — CDP pass: mount/open/close/leave/back ครบ
- **PDF report (commit `807b803`):** ปุ่ ม "สรา้ งเอกสาร" → เปิ ด modal รายงาน A4 `PickList Summary [By Route_TMS]` (clone C# bgWorker_DoWork) — API `p081_generate.php` เขียนใหม่กลับ `pages:[{route,items:[{stk,sto,desc1,desc2,grand,remaining,rows:[...]}]}]` (grand = sumSTKNEW "4/0" = qty/conv+Mod, remaining = SBL+RSV) + JS `openReport()` overlay + iframe srcdoc (font THSarabunNew, 6 คอลั่ น, route col rowspan, แถบกลุ่ ม colspan3+รวม+grand+คงเหลือ, ปุ่ มพมิ พ์/เปิ ดหน้ าต่าใหม้/ปิ ด Esc) — พิ มพ์จาก iframe โดยตรง — cache `v=20261014a` — CDP pass: overlay กลางจอ (top 122/bottom 779 ใน 900), iframe 1 หน้ า M2, 19 group bar, 0 errors
- **Thai spelling + search button (commit `984cd83`):** (1) ตรวจคำไทย/คำเว้นวรรค/คำสะกดทังหมดใหต้อตรงตาม `demo/P081_demo.html` แบบ verbatim (เทียบด้วย script grep text nodes + option labels ของ demo — แลวแพตช์คำที่เหลื่อม: สถานะใบแจงหนี้, ผลการสรางเอกสาร, ยงั ไมไ่ ดสราง, กลุมคลังสืนคา, 6-ลูกรบเอง, ปกติ/ดวน, เดือนไทย, หัวตารางรายงาน) (2) เพิ่ มปุ่ มค้นหา (ไofn magnifier + "ค้นหา") ต่อด้านหลัง dropdown สถานะในแถวเดียวกัน `.p081-search-row` — ใช `fetchPages()` ตัวเดี ยวกั นแต `state.mode="items"` → render ตาราง 9 คอลั่ น (ลำดบั /สายส่ ง/คลัง/รหัสสืนค้า/ชื่ อสืนค้า/เลขที่/วันที่/ปริมาณ/หนว่ ย) แทนตารางสายส่ ง + footer "แสดง N รายการสืนค้า" + badge N สายส่ ง — cache `v=20261014d` — CDP pass (`cdp_p081_search.js`): searchBtn=true, status 68 + route M2 → 19 rows / 9 head cols / footer "แสดง 19 รายการสืนค้า" / badge "1 สายส่ ง" / 0 errors, vision OK กลมกลืนไม่ล่ นตะกอน

### 13/10 — P045 ตรวจสอบบิลลูกค้าเดี ยวกั น — **READY** (user ยืนยัน 2026-10-13 — 31 modules ready)
- modules.php P045 → `status: ready`
- สรุปงาน P045: 2 APIs (`p045_samebill` + `p045_detail` clone C# GetVnos/GetListSTK) + launcher + table 5 คอลั่น + **modal view detail** (3 คอลั่น สถานะ/จำนวน + item-row qty — expand ทั้งหมดตั้งแต่เปิด — ตัด search — appendChild body + min-height:0 = centered + scroll ในจอ) — cache v=20261013g — commits `089c281` → `9c1da2b`

### 13/10 — P045 ตรวจสอบบิลลูกค้าเดียวกัน — **DEV** (clone demo/P045-demo + C# **AppForCheck/frm_CheckBillMorethanOne_GUI** — 2 APIs + modal + CDP verify — commit `089c281` + `964c741`)
- `assets/js/p045-same-bill.js` (IIFE `window.P045SameBill`) — **clone demo/P045-demo.html + demo/P045-demo_viewdetail.html** — real data MAC5 — **cache v=20261013a** (portal v=20261012c)
- **API:** `p045_samebill` — POST `{connectionId, date, cus}` → ลูกค้าที่มีบิล **MIHtype='IS'** ซ้ำในวันเดียวกัน (GROUP BY ลูกค้า + **HAVING COUNT(MIHvnos)>1** — clone intent demo/C#) + filter รหัสลูกค้า LIKE — **DEBnameT/DEBadd3AT เป็น text → CONVERT nvarchar ก่อน group/sort** (ไม่ทำ = error text cannot be sorted)
- **API:** `p045_detail` — POST `{connectionId, date, cus}` → bills[{vnos, date, status, items[{listNo, stk, desc, qty, unit}]}] — **clone C# GetVnos (MIHtype='IS' + MIHcancel=0) + GetListSTK (MILtype='IS' + MILquan/MILconv)**
- **UI:** launcher (วันที่ default วันนี้ + รหัสลูกค้า + ปุ่มค้นหา) + table 5 คอลั่น (วันที่(พ.ศ.)/รหัสลูกค้า/ชื่อลูกค้า/เขต-อำเภอ/จำนวนบิล — badge สี: 2=ฟ้า 3=เหลือง >=4=แดง) + sort column + quick search + footer รวมจำนวนบิล + empty state + toast
- **Modal view detail (user 2026-10-13):** คลิกแถวลูกค้า → modal รายละเอียดลูกค้า + **ตาราง 3 คอลั่น** (วันที่/เลขใบสำคัญ + **สถานะ/จำนวน** (status tag + N รายการ ซ้อนกัน) + รายการสินค้า — **col จำนวนรายการ + สรุปสินค้า ตัดออก (user)**) + item-row (col1 = ลำดับ+รหัสสินค้า · col สถานะ/จำนวน = qty หน่วย · col3 = ชื่อสินค้า) — **expand ทั้งหมดตั้งแต่เปิด (user)** + ปุ่มขยาย/ยุบทั้งหมด — **modal search ตัดออก (user)** — Escape/overlay ปิด — **modal appendChild body (MAIN.content มี transform → fixed ผิด ref) + body min-height:0/flex:1 = centered + scroll ในจอ** — `9c1da2b` — cache v=20261013g
- **CDP verify:** 2026-10-12 = 27 rows/62 บิล / 10-10 = 13 / quick filter "บจก." = 7 / sort vnos desc = 6 / **modal 10150-159 = 4 ใบ/13 รายการ — collapse 0 — expand 13 — search "รองเท้า" = 2 ใบ** / 0 errors
- **C# (user ยืนยัน path 2026-10-13):** `AppForCheck/frm_CheckBillMorethanOne_GUI.cs` — query ตารางหลักตรงกัน แต่ C# +`MIHcancel=0` + คอลั่นผู้สัมพันธ์ (DEBcontactT) — P045 ทำตาม **demo** — **รอ user ตัดสินใจ** ว่าจะ clone C# เต็ม ๆ หรือไม่

### 12/10 — P039 ตรวจสอบตัดของเกิน SO — **READY** (user ยืนยัน 2026-10-12 — 30 modules ready)
- modules.php P039 → `status: ready` (L125)
- งานล่าสุดก่อน ready: ตัดปุ่มค้นหา (กด mode = ค้นหาทันที) + ตัด 4 กาด summary (`ceff93d`) — cache v=20261012b

### 12/10 — P039 ตรวจสอบตัดของเกิน SO — **DEV** (clone demo/P039_demo + C# FrmCheckCutSOGUI — 1 API + CDP verify — commit `dfd35ab`)
- `assets/js/p039-cut-so.js` (IIFE `window.P039CutSO`) — **clone demo/P039_demo.html (1,087 บรรทัด) + C# `FrmCheckCutSOGUI.cs`** — real data MAC5 — **cache v=20261012a** (portal v=20261012b)
- **API 1 ไฟล์:** `p039_cutso` — **3 modes ตามปุ่ม C#** (clone WHERE ตรง ๆ + prepared statement): `product` = (CPSstkCUT1-CPSstkREQ)>0 · `amount` = (CPSsumREQ-CPSsumCUT1)>0 + (CPSstkCUT1-CPSstkREQ)=0 + STKgroup≠'SV' · `complete` = CPSstkCUT1=CPSstkREQ + STKgroup≠'SV' — ทั้ง 3: CPSclearUSER=0 + CPSclearALL=0 + CPSdateID between + ORDER BY CPSvnosID,CPSlistNo
- **UI:** launcher (date from-to **default -90d→today** clone C# _Load + **mode 3 ปุ่ม** (ตรวจสอบจากสินค้า/จากยอดเงิน/สินค้าส่งครบแต่ค้างส่ง — **default active = amount** clone demo — **กด mode = ค้นหาทันที** — ตัดปุ่มค้นหา user 2026-10-12)) + **table 11 คอลั่น** (รายการที่/เลขที่/วันที่(พ.ศ.)/รหัส-ชื่อลูกค้า/รหัส-ชื่อสินค้า/ยอดที่สั่ง/ยอดที่ตัด (แดงถ้าเกิน)/จำนวนที่สั่ง/จำนวนที่ตัด (qty-tag)) + sort column + quick search + empty state + toast
- **4 กาด summary ตัดออก (user 2026-10-12)** — เดิม clone demo (จำนวนแถว/ยอดส่วนเกินรวม/จำนวนใบสั่ง/จำนวนลูกค้า) — ตัด HTML+CSS+render — `ceff93d` — cache v=20261012b
- **CDP verify:** 3 modes real data (amount 2 rows/product 0/complete 2) + sort shipped desc + quick search + 0 JS errors
- **status: dev** — รอ user ยืนยัน (ยังไม่ mark ready)

### 12/10 — P103 ตรวจสอบต้นทุนปัจจุบัน vs นำเข้า+ค่าขนส่ง — **READY** (user ยืนยัน 2026-10-12 — 29 modules ready)
- modules.php P103 → `status: ready` (L281)
- งานล่าสุดก่อน ready: **picker limit 15** (`bede2ca`) + **3 ตารางเต็มพื้นไม่มี scrollbar** (`e1f6e62`) — cache v=20261012d

### 12/10 — P103 ตรวจสอบต้นทุนปัจจุบัน vs นำเข้า+ค่าขนส่ง — **DEV** (clone demo/P103_demo + C# frm_CheckCOST_GUI/frm_selectSTK — 2 APIs + CDP verify — commit `4ef3c1e` + `7304d18`)
- `assets/js/p103-check-cost.js` (IIFE `window.P103CheckCost`) — **clone demo/P103_demo.html (1,133 บรรทัด) + C# `frm_CheckCOST_GUI.cs`/`frm_selectSTK.cs`** — real data MAC5 — **cache v=20261012b**
- **API 2 ไฟล์:** `p103_stk` (picker สินค้า — clone frm_selectSTK: STKhide=0/STKlock=0/STKsnsv!=3 + kw LIKE code/desc — **TOP 15 (user limit** — เดิม 200) + `p103_cost` (balance จาก **CST** clone getRateBalance — SP/IS/AS/BS/IP/AP/BP/BF/SS/JX/MX ไม่รวม PP/PS/PX + **PR** MILtype='PX' (สกุลจากข้อหน้าเลขที่: PRU6→USD/PRY6+PRCN→RMB/อื่น→THB) + **PO** MILtype='PP' + **RE** MILtype='IP' — ทั้ง 3 = TOP 5 + STO filter (STOgroup whitelist 9 + STOlock=0/STOhide=0))
- **UI:** launcher (รหัส/ชื่อสินค้า + **ปุ่มเลือก → picker modal** (search Enter + click เลือก + Esc) + **กลุ่มคลัง 9 checkbox** (G01 G02 G03 G04 G06 G07 G09 PD RTV — default ติ๊ก G01+G06 clone C# frm_Load) + ปุ่มค้นหา) + **stock cards 5** (จำนวน/ต้นทุนเฉลี่ย/มูลค่า (จาก CST) + หน่วยหลัก/รอง (จาก STK)) + **tables 3** (PR 7 คอลั่น / ประวัติซื้อ 10 คอลั่น + Ex Rate + THB / ค่าใช้จ่ายส่วนเพิ่ม 10 คอลั่น + Ex Rate + THB — row แรก highlight)
- **4 กาด summary ตัดออก (user 2026-10-12)** — เดิมตาม intent demo (ราคาล่าสุด PR/ค่าซื้อล่าสุด THB/ความแตกต่าง/ค่าใช้จ่ายเพิ่มล่าสุด) — ตัดทั้ง HTML+CSS+renderSummary+API summary field — `7304d18`
- **UI launcher (user 2026-10-12)** — ย้าย **ปุ่มค้นหา** จาก column แยก → **ต่อช่องชื่อสินค้า (แถวเดียวกัน** `.p103-name-row` grid 1fr+auto — ปุ่ม h44) + **กรอบกลุ่มคลัง** (border + bg gradient อ่อน + radius 12 + label สีฟ้า) — `9f3e609` — cache v=20261012c
- **3 ตารางแสดงเต็ม (user 2026-10-12)** — ตัด scrollbar: `.p103-table-wrap` max-height 230+overflow auto → visible + `.p103-table` ตัด min-width 760 — `e1f6e62` — cache v=20261012d
- **CDP verify:** real data 10299059 — qty 668.000/avg 3.410/value 2,277.850 (ตรง demo) + PR 2/PO 2/RE 5 rows + picker 200 rows + search filter + pick → fields — 0 JS errors
- **status: dev** — รอ user ยืนยัน (ยังไม่ mark ready)

### 12/10 — P059 จัดเก็บเอกสารลูกค้า (SO Image) — **READY** (user ยืนยัน 2026-10-12 — 28 modules ready)
- modules.php P059 → `status: ready` (L161)
- งานล่าสุดก่อน ready: modal 1280px เต็มจอ + zoom −/+/fit/Ctrl+Wheel (`3ad95c0`) + compact + UI clarity + ตัดปุ่มลบ (X) ท้ายแถว + แก้ icon ปุ่ม X modal (`92ed985`/`40dcb50`/`3d04900`/`5fc0ad6`) — cache v=20261010k

### 10/10 — P059 จัดเก็บเอกสารลูกค้า (SO Image) — **DEV** (clone demo/P059-demo + C# AppSOimage — 5 APIs + report A4 — CDP verify ครบ — commit `5262a4c`)
- `assets/js/p059-so-image.js` (IIFE `window.P059SoImage`) — **clone demo/P059-demo.html (1,542 หน้า) + C# `frm_SOimageGUI.cs`/`frm_SOimage_manager.cs`/`frm_selectData.cs`** — real data MAC5 5 APIs — **cache v=20261010j**
- **API 5 ไฟล์:** `p059_search` (TOP 100 `tb_PictureSO` LEFT JOIN MIH/DEB — status=0 + vnos LIKE) + `p059_detail` (fields 4 + file list) + `p059_image` (image proxy — **curl FTP** NAS `192.168.0.200/web/PO/` — 226 verified) + `p059_save` (multipart upload → FTP + INSERT/soft delete status=-1) + `p059_so_list` (mode=picker TOP 50 SO ไม่มีภาพ / mode=info query SO แม่นยำ)
- **UI:** launcher **New + search** (ค้นหาเลขที่ SO) + **table 7 คอลั่น** (วันที่ SO/เลขที่ SO/รหัสลูกค้า/ชื่อลูกค้า/จำนวนภาพ/View/Print) + **pagination 15/หน้า** (clone P019 — ปุ่ม ‹ 1 2 3 4 5 › + "หน้า X / Y" — commit `d2c7421`) + **view modal** (fields 4 + file list + preview — **Edit→browse/ลบ/save** clone C# btn_edit_Click) + **new modal** (SO picker TOP 50 + browse + save) + **soft delete** (ไฟล์เดิมที่ลบจาก working set → status=-1) + toast
- **10/10 (encore) — new modal redesign** (commit `2fdb217` — cache v=20261010d): ตัดปุ่มเลือก → **autocomplete SO TOP 10** (พิมพ์เลขที่ → dropdown `MIHvnos LIKE 'kw%'` — debounce 250ms + ↑↓/Enter/Esc + stale token) — `p059_so_list` picker เปลี่ยน TOP 50 → **TOP 10** (SQL ตาม user) + modal: fields 4 คอลั่น 1 บรรทัด + hint bar + **dropzone** (click + drag&drop — multiple) + file list (ปุ่มลบต่อภาพ) + preview counter + ปุ่มภาษาไทย — save: typed SO → verify `mode=info` ก่อน upload · AC pick → upload ตรง — view modal: dropzone/บันทึก disabled จนกด "แก้ไขภาพ"
- **10/10 (encore 2) — table + modal fix** (commit `7d028f9` + `170ab35` — cache v=20261010f): table **เต็มความกว้าง ไม่มี scrollbar** (ตัด max-height:65vh/min-width) + **modal อยู่กลางจอ** — root cause: portal root มี transform → position:fixed offset จาก viewport — **แก้: modal/toast append ที่ document.body** + `resizeModal()` (maxHeight = innerHeight-32 · ขยายเต็มจอเมื่อ content สูงกว่า — msplit scroll ภายใน) — CDP: centered 171/171 (1568×897) + fits 22/22 (1024×600)
- **10/10 (encore 3) — modal ใหญ่ขึ้น + zoom** (commit `3ad95c0` — cache v=20261010g): modal 1000→**1280px + เต็มความสูงจอ** (innerHeight-32 — preview area ยืดตาม) + **image zoom** — ปุ่ม **−/+/fit + %** + **Ctrl+Wheel** (passive:false — scroll ปัจจัยยังหนุนได้) — fit = พอดีพื้นที่ (clamp 10%-1200%) — preview: `.p059-preview-fit` (absolute inset:0 — **วัดขนาดจาก modal ไม่ใช่ภาพ** — ไม่เป็น) + scroll ภายในเมื่อขยาย — CDP: fit 66% (h-constrained) + in/out/fit สม่ำเสมอ — 0 errors
- **10/10 (encore 4) — modal compact + UI clarity** (commit `92ed985` + `40dcb50` + `3d04900` — cache v=20261010j): preview area สูงขึ้น 7% (titlebar 38→32 · mfields 78→66 · hint 28→20 · mfoot 70→52) + **row เลือก** (bg #dbeafe + accent bar + file name bold เขียวคราม) + **ปุ่ม X** ขาวบนแดง + **ปุ่มบันทึก** เขียว #059669 (disabled opacity 0.45 — มองเห็น) + **ปุ่มแก้ไขภาพ/ลบภาพนี้** soft blue/soft red เมื่อไม่กด + **ตัดปุ่มลบ (X) ท้ายแถว file list** (ใช้ ปุ่ม "ลบภาพนี้" เหนือรายการเพียงจุดเดียว) + **แก้ icon ปุ่ม X modal** (svg ไม่ได้รับ stroke เพราะ rule อยู่ใน .p059-app — modal อยู่นอก → ขยาย selector `.p059-backdrop svg` — commit `5fc0ad6`) — **root cause**: modal append ที่ document.body → CSS var/reset ใน .p059-app ไม่ถูก — ขยาย selector เป็น `.p059-backdrop` — CDP verify ครบ — 0 errors
- **report** `p059_report.html` — A4 portrait 1 ภาพ/หน้า (530×770 clone C# previewSOimage) + THSarabunNew + toolbar (ปิด/พิมพ์) — **fix relative path `../api/`** (report/ → ../api/)
- **modules.php:** ตัด P059 ซ้ำออกจาก ฝ่ายขาย›รายการระดับฝ่ายขาย (เหลือเฉพาะ บัญชี›กำหนดค่า L161)
- **CDP verify:** 100 rows + search (SCRE6910-1206 → 1 row) + view modal (2 files + image proxy 955×853) + edit mode (browse/save enable) + new modal (SO picker 50 items + select → fields) + report 2 imgs loaded — 0 JS errors
- **FTP:** NAS `192.168.0.200` — curl FTP download/upload working (nlist /web/PO/ FAIL — permission — ไม่กีดกัน) — php.ini `extension=ftp` + `sockets` (Apache restart โดย user)
- **status: dev** — รอ user ยืนยัน (ยังไม่ mark ready)

### 09/10 — P006 Print Invoice เช็คคืน — **READY** (ต่อ API จริงจาก C# + user ยืนยันพร้อม 2026-10-09 — 27 modules ready)
- `assets/js/p006-print-invoice.js` (IIFE `window.P006PrintInvoice`) — **clone demo/P006-demo.html + C# `MCIT_FrmPrintChqueReturnGUI.cs` (MCIT/PrintChqueReturn)** — real data MAC5 3 APIs — **cache v=20261009h** — commit `77684f7` (UI mock) + `cfda997` (API) + `8e04a3a`/`cbbbf93`/`c67c311` (UI) + `26f0564`/`e9339f7` (report)
- **API:** `p006_search` (search — SQL clone C# L112-122: `MIH LEFT JOIN DEB ON DEBcode=MIHcus` + `MIHtype='IS'` + วันที่ range (invoice จาก `MIHday/month/year`, key จาก `MIHkeyDate`) + `MIHvnos LIKE 'prefix%'` + `MIHper LIKE` + `MIHstatus=` + `MIHkeyUser LIKE` — ORDER BY MIHvnos) + `p006_report` (report — clone C# `headerANDfooter`/`ChekSTK`/`detailInvoice`/`serial`/`countUnit`/`get_refSO` — **2 หน้า/ใบ** A4 portrait: หน้า 1 "ใบแจ้งหนี้ (สำหรับลูกค้า)" + หน้า 2 "ใบแจ้งหนี้ (Invoice)" — header type: มีสินค้า `STKnotCompany='1'` → พาราเทค 6 คอลั่น / ไม่มี → MCIT 7 คอลั่น + รหัสลูกค้า + ผู้ขาย + SALE-SYS-EX-14-5601) + `p006_markprint` (clone P130 — `MIHprintN +1`, max 50)
- **UI clone demo:** launcher **4 field 2×2** (วันที่ Invoice / ผู้สร้างเอกสาร / **คำนำหน้า 18 ค่า clone C# Designer** (default 1CBN) / **สถานะ 14 ค่า clone C# cb_status** (default 25-แจ้งหนี้เช็คคืน)) + ปุ่มค้นหา + Print Preview — default วันที่ = วันนี้ (pattern P019) — **ตัด วันที่สร้างเอกสาร + รหัสผู้แทน ออก (user 2026-10-09)** — layout 2×2 สมมาตร (span2 — row 1: วันที่ Invoice + ผู้สร้าง / row 2: คำนำหน้า + สถานะ)
- **ตาราง 9 คอลั่น:** checkbox select (select all + row click toggle) / ลำดับ / เลขที่ใบสำคัญ / รหัสลูกค้า / ชื่อลูกค้า / พื้นที่ / ยอดรวม / หมายเหตุ / จำนวนที่พิมพ์ (badge zero/printed) — sortable + quick search + footer (แสดง N รายการ + ยอดที่เลือก + ยอดรวมทั้งหมด) — **row แดง (LightCoral) ถ้า `cnt >= 11`** clone C# `Grid1_DataBindingComplete` L1534-1549
- **Report:** overlay + iframe `report/p006_report.html` (clone P130 pattern) — A4 portrait 2 หน้า/ใบ — font THSarabunNew — toolbar (ปิด/พิมพ์/↗ หน้าต่างใหม่) — ปิด overlay → refresh จำนวนที่พิมพ์
- **Report spec (user 2026-10-09 — วัด CDP):** **T1** (ชื่อลูกค้า→ขนส่ง) font 12pt ทั้งหมด **ยกเว้น DEBgrade 18pt** (ย้ายจากตรงกลางข้างล่าง MCIT → **ชิดขวาบรรทัด "กำหนดส่งของ"** — flex space-between — sameRow+gap 9px ✓) · **T2** คอลั่น MCIT **50/250/50/50/50/40/60** (7 คอลั่น) / พาราเทค **300/50/50/50/40/60** (6 คอลั่น) · **T3** (หมายเหตุ→ยอดชำระ) คอลั่น **250/110/110/80** + font 12pt + **แถวสูง 26px** (line-height 1) — **CSS specificity fix:** `table.rep-header`/`table.rep-totalsbox` (0,1,1) ไม่งั้นถูก `table.rep-table` (0,1,1) ครอบงำ font 12px (9pt)
- **CDP:** 20 rows (01/09–08/10, status 25, 1CBN) · "20 รายการ" · ฿559,486.00 · report overlay ✓ (MCIT header, หน้า 1 สำหรับลูกค้า) · 0 JS errors ✓

### 09/10 — P006 Print Invoice เช็คคืน — **ENCORE** (UI mock — ถูกแทนที่ด้วย READY ข้างบน)
- `assets/js/p006-print-invoice.js` (IIFE `window.P006PrintInvoice`) — **clone demo/P006-demo.html** — **cache v=20261009a** — commit `77684f7`
- **UI ครบตาม demo:** launcher 6 field (วันที่ Invoice / วันที่สร้างเอกสาร / ผู้สร้างเอกสาร / รหัสผู้แทน / คำนำหน้า 1CBN·CODN·IVVN / สถานะ 25·26·27) + ปุ่มค้นหา + Print Preview
- **ตาราง 9 คอลั่น:** checkbox select (select all + row click toggle) / ลำดับ / เลขที่ใบสำคัญ / รหัสลูกค้า / ชื่อลูกค้า / พื้นที่ / ยอดรวม / หมายเหตุ / จำนวนที่พิมพ์ (badge zero/printed) — sortable 6 คอลั่น + quick search + footer (แสดง N รายการ + ยอดที่เลือก + ยอดรวมทั้งหมด)
- **Modal Print Preview:** กระดาษ A4 landscape (บริษัท เอ็มซีไอที จำกัด + meta 4 cell + table 6 คอลั่น + total row + ลายเซ็น 3 แถว) — ปุ่มพิมพ์ (markAsPrinted + window.print) + ปิด + Escape + click backdrop — `@media print` = พิมพ์เฉพาะ #p006Paper
- **Mock data 8 rows** (ตาม demo — status/creator/salesperson เพิ่มสำหรับ filter) — **TODO: ต่อ API (SQL ตาม C#)**
- **C# source: ยังไม่มี** — ต้องหา `frm` ของ P006 ก่อนต่อ API
- **CDP:** 8 rows · "8 รายการ" · "แสดง 8 รายการ" · ฿255,971.00 · modal ✓ · 0 JS errors ✓

### 08/10 — P019 เช็คสถานะส่ง Invoice — **READY** (user ยืนยัน 2026-10-09 — **26 modules ready**)
- `assets/js/p019-invoice-status.js` (IIFE `window.P019InvoiceStatus`) — **clone demo/P019-demo.html + C# `frm_CheckStatusInvoiceGUI.cs` (AppCheckStatusInvoice)** — real data MAC5 2 APIs — **cache v=20261008a**
- **API:** `p019_invoices` (search — SQL clone C# L110-115: `MIH LEFT JOIN DEB ON DEBcode=MIHcus` + `MIHcancel=0 AND MIHtype='IS' AND MIHstatus IN (...)` + วันที่ range — ORDER BY MIHdate) + `p019_status` (สถานะจาก `AR_S` — `AR_Scode IN (62,63,65,67,68,70)` — clone C# L68)
- **UI ตาม demo:** วันที่ from–to (default 1 แห่งเดือนก่อน → วันนี้-3 — clone C# L48-51) + **สถานะ = dropdown multi-select** (checkbox 62 ADS ส่ง ACC / 63 รับเอง / 65 WH / 67 NOT SHIP / 68 SHIP / 70 LOG — check ทั้งหมดด้วย + ปุ่ม "สลับทั้งหมด") + ปุ่มค้นหา + quick search
- **ตาราง 6 คอลั่น:** วันที่ / เลขใบสำคัญ / รหัสลูกค้า / ชื่อลูกค้า / สถานะ (badge สี: green=68, orange=65, red=67, blue=70, purple=62, gray=63) / พนักงาน — sortable + row select + **pagination 15 รายการ/หน้า** + footer "แสดง X รายการ" + "สถานะที่เลือก N"
- **Test data:** 01/09–08/10/2026 = **74 rows** (API = 483 rows — range กว้าง) — CDP: rows 15 (page 1) · foot "แสดง 74 รายการ" · sum "เลือก 6 สถานะ" ✓

### 08/10 — P130 Print Invoice MCIT (BKK) — **READY**
- `assets/js/p130-invoice-mcit-bkk.js` (IIFE `window.P130InvoiceMCITBKK`) — **clone P064 + flag BKK** — 3 APIs `p130_invoices`/`p130_report`/`p130_markprint` — C# `MCIT_FrmPrintInvoiceMCTGUI.cs` — **cache v=20261008a** — menu แยกจาก P064 (กลุ่ม Print Invoice BKK)
- **Flag BKK (3 จุด):** T4 = 7 แถว (หน้า 1+3 — หมายเหตุ/รวมหน่วยบรรจุ rowspan 3 + จำนวนเงิน/ส่วนลดท้ายบิล x% `discHt`/ยอดหลังหัก + ช่องทางชำระเงิน rowspan 4 ไม่มีเส้นตาราง + QR TTB 90×90 ชิดซ้ายบน rowspan 4 + ยอดมัดจำ/ยอดชำระ/ว่าง 2 แถว) · COD → การชำระเงิน = ว่าง · ค่ายอดคง P064 (จำนวนเงิน = `MIHcog` · ยอดชำระ = `MIHnetSUM`)
- **Font THSarabunNew ทั้งหมด** (fonts.css + ตัด monospace — pattern P129) — CDP: fonts loaded 4 weights · body/td.code = THSarabunNew ✓
- **รายงาน 3 หน้า/ใบ:** 1 ใบแจ้งหนี้ (สำหรับลูกค้า — `.rep-inv`) · 2 ใบส่งสินค้า (`.rep-del-page`) · 3 Invoice copy (`.rep-inv` + QR Invoice)
- **Font size clone P129 spec:** T1 MCIT 32B/หน้า N 14/เลขที่-วันที่ 14/ชื่อ 18B/ย่อย 14/ลูกค้า 14 800/ที่อยู่-Tel 14/อ้างอิง-ขนส่ง 12 · T2 หน้า 1+3 หัว 12B/รายการ 12 (normal 12B) แถว 26px ไม่มีเส้นแถว · T4 12pt + paytitle 14B · ช่องลงนาม+footer 12pt (margin-top auto — ดันลงสุดหน้า)
- **หน้า 2 (delivery):** T2 font 12pt · thead 28px middle · แถว 40px ไม่มีเส้นแถว · T3 12pt · ช่องลงนาม+footer 12pt (margin-top auto)
- **Test data:** IVV7 + status 65 = 7 rows · status BKK (4/5/44/45) = 0 rows · IVVN = 0 (SQL `MIHtype='IS'` — IVVN ใช้กับ P129 เท่านั้น) — CDP flow PASS: 3 pages · payText 2 · qrImg 2 · t4rows 7

### 07/10 — P129 Print Invoice KTV (BKK) — **READY**
- `assets/js/p129-invoice-ktv-bkk.js` (IIFE `window.P129InvoiceKTVBKK`) — **clone P063 + flag BKK** — real data MAC5 3 APIs (`p129_invoices`/`p129_report`/`p129_markprint`) — C# `MCIT_FrmPrintInvoiceKTVGUI.cs` — **cache v=20261007c**
- **Flag BKK (3 จุด):** ช่องทางชำระเงิน + QR TTB 90×90 ใน T4 (หน้า 1+3) · footer rowspan 3 · COD → การชำระเงิน = ว่าง — QR Location ตัดออกแล้ว
- **หน้าค้นหา:** 6 filter fields · **pagination 15 รายการ/หน้า** · row select ข้ามหน้า · สร้างรายงาน = modal
- **รายงาน 3 หน้า/ใบ:** 1 ใบแจ้งหนี้ (สำหรับลูกค้า) · 2 ใบส่งสินค้า (Delivery Order) · 3 copy ใบแจ้งหนี้ (Invoice + QR)
- **Font THSarabunNew ทั้งหมด** (fonts.css + ตัด monospace) — หน้า 1+3: T1 MCIT 32B/หน้า N 14/เลขที่-วันที่ 14/ชื่อ 18B/ย่อย 14/ลูกค้า 14 800/ที่อยู่-Tel 14/อ้างอิง-ขนส่ง 12 · T2 หัว 12B/รายการ 12 (normal 12B) แถว 26px ไม่มีเส้นแถว · T4 12pt แถว 28px padding-top 10 (ช่องทางชำระเงิน+QR row 4-7 ไม่มีเส้นตาราง) · paytitle 14B · ช่องลงนาม+footer 12pt (margin-top:auto — ดันลงสุดหน้า)
- **หน้า 2 (delivery):** class `rep-del-page` — T2 font 12pt · thead 28px middle · แถว 43px ไม่มีเส้นแถว · T3 12pt · ช่องลงนาม+footer 12pt (margin-top:auto)
- **T4 = 7 แถว (หน้า 1+3):** หมายเหตุ/รวมหน่วยบรรจุ rowspan 3 + จำนวนเงิน/ส่วนลดท้ายบิล x% (discHt = MIHdiscHT1+MIHdiscHT2)/ยอดหลังหัก · ช่องทางชำระเงิน (rowspan 4 ไม่มีเส้นตาราง) + QR TTB 90×90 ชิดซ้ายบน (rowspan 4 ไม่มีเส้นตาราง) + ยอดมัดจำ/ยอดชำระ/ว่าง 2 แถว — T4 margin-top -1px ชิด T2
- **MCIT ชิด T1** (margin-bottom 0) — test CDP: ทุกค่า computed ตรง spec ✓ — modules.php status **ready** — **24 modules ready** (unique)

### 05-06/10 — P008 ใบปะหน้าเก็บบัญชี VAT, No VAT V2 — **READY**
- `assets/js/p008-collection-v2.js` (IIFE `window.P008CollectionV2`) — **real data MAC5 3 APIs** (`p008_search`/`p008_groups` 30 กลุ่ม/`p008_report`) — clone C# `MCIT_FrmAccountServiceGUI_VATversion_V2.cs` — **cache v=20261006g**
- **Phase 1:** search (จังหวัด/พนักงานขาย/กลุ่ม/วันที่) + checkbox ลูกหนี้ · **Phase 2:** report 3 หน้า
- **หน้า 1 (สรุป):** A4 margin 20mm — ตาราง 170mm (557f — 60/85/20/80/70/70/80/60/52f) — **ชื่อลูกหนี้ (cust-head) = แถวแรกบนตาราง** — แถว "รวม" ต่อลูกหนี้ + "รวมทั้งสิ้น" (grand) — **ระยะห่างตาราง loop = 15px (spacer row)** — **JS pagination:** clone วัด row height จริง → pack 974px/A4 → แตกหลาย `.p008r-page` (Chrome ไม่แตก absolute — print CSS `#p008Report` = static) — **Pitfall: table หน้าใหม่ต้องก๊อป colgroup + thead**
- **หน้า 2 (ส่งกลับบริษัท):** T1 80/397/100f · T2 317/60/200f · T3 70/90/157/70/60/60/70f (12 แถว/หน้า) · T4 200/377f — footer absolute bottom 15mm (note + T4) — **แถวรวม = บวก rows ทั้งหมด (ไม่ใช่แค่หน้าสุดท้าย)**
- **หน้า 3 (สำหรับลูกค้า):** T1-T3 เหมือนหน้า 2 + **T4 ใบเสร็จรับเงิน 107/160/90/220f** — ภาพ rowspan 9 เต็มช่อง (object-fit:contain) — row 3-8 สูง 26px — row สุดท้าย padding-top 30px
- **Font:** THSarabunNew ทั้งหมด — หน้า 1: title 18B/line 16/th 14B/td 12/รวม 14B pt · หน้า 2: T1 20B/15/16B · T3 th 13B/td 13 · cheque 14 · note 14B
- **Flow:** Print → POST → render → **modal ตัวอย่าง** (zoom) → ปุ่ม "พิมพ์" = window.print() — test CDP: 74110-176 = สรุป 2 หน้า + cover 6 หน้า · PDF ทุกหน้า 1123px ✓ — **22 modules ready**

### 01-03/10 — P051 รายงานการเก็บเงินสด — **READY**
- `assets/js/p051-cash-collection.js` (IIFE `window.P051CashCollection`) — **real data MAC5** (`api/p051_search.php`) — clone demo/P051-demo.html → เชื่อม DB
- **API search:** POST {connectionId, status, reportType} — `MIH LEFT JOIN DEB ON DEBcode=MIHcus` — `MIHtype LIKE 'IS'` + `MIHstatus IN (?)` (status = "43,44,60" parse comma — whitelist digits) + `MIHdesc LIKE '%เงินสด%'` (reportType=cash) — `ORDER BY MIHvnos ASC` — rows: document/date/customerCode/customerName (DEBnameT+DEBcontactT)/salesperson (MIHper)/amount (MIHnetSUM)
- **UI:** เงื่อนไข (radio ทั้งหมด/เงินสด + **สถานะ input text** = รหัสสถานะ — ไม่ใช่ยอดขั้นต่ำ!) + ปุ่มค้นหา (ไม่ค้นหาอัตโนมัติ) + **table 6 คอลั่น** (user ตัด "ลำดับ" ออก) + **pagination 15/หน้า** (ปุ่ม ‹ 1 2 … N › — active blue gradient — reset page=1 เมื่อ search/filter/sort) + quick search (client) + sort (default document) + row select + **พิมพ์ A4 landscape = ทั้งหมด** (beforeprint/afterprint _printAll)
- **Export CSV = server-side `api/p051_export.php`** — POST {connectionId, status, reportType, keyword} — **cp874 (TIS-620) + CRLF** — Excel Windows ไทยเปิดเป็นตาราง + ไทยถูก — JS: fetch + **arrayBuffer** (ห้าม r.text()) → Blob — **3 rounds:** UTF-8 BOM (ไทยเละ) → UTF-16 LE (ไทยได้แต่ 1 คอลั่น) → cp874 ✓ — `iconv("UTF-8","TIS-620//TRANSLIT//IGNORE")` (mb_convert_encoding ไม่รับ //IGNORE)
- test CDP: search 43,44,60 + ทั้งหมด = 24 rows · หน้า 1 = 15 rows "แสดง 1–15 จาก 24" · หน้า 2 = 9 rows · CSV cp874 decode ✓ — cache `p051-cash-collection.js?v=20261003c` — modules.php status **ready** — **21 modules ready**

### 30/09 — P053 สติ๊กเกอร์ 10x7.5 — rewrite ตาม C# `MCIT_Frm_FaceSheetProduct_10x7`
- `api/p053_search.php` — pattern เดียวกัน P052: **total = totalCopy** (รวม MILnotes ทั้งหมด → denom = total ทั้ง A+B) + **company** (typeReport — Company/NotCompany) — test: A `IVVN6909-0001` = 21/21 Company · B `TOUB6908-0008` = count 0 (ref2 ว่าง) → modal
- `assets/js/p053-sticker.js` — layout ตาม C#: sheet 282×210pt pad **2pt 1pt** · table **280pt (373px) 4 คอลั่น 30/65/90/95pt border 0** · font **THSarabunNew web font** — A: r1 DEBnameT+DEBcontactT 22pt B 90pt padL15 · r2 i/total 40pt B **right padR140** (C# ColumnText x=140 y=85) · r3 vnos+วันที่ 14pt padL20 · r4 address บริษัท 14pt padL15 **เฉพาะ type=Company** (NotCompany = แถวว่าง) — B: r1 MIHmemo 22pt B · r4 "จาก name contact / Tel" 16pt padL15
- CDP วัด: table 373×273px · cols 40/87/120/127 · font 29.3/53.3/18.7/21.3px ✓ — cache `?v=20260930b` — commit `fe877f2`

### 29-30/09 — P052 สติ๊กเกอร์ 10x10 (ใบปะ) — **READY**
- `assets/js/p052-sticker.js` (IIFE `window.P052Sticker`) — **real data MAC5** (`api/p052_search.php`) — **ตาม C# `MCIT_Frm_FaceSheetProductV2`** — clone P053 → rewrite
- **API:** POST {connectionId, vnos} — MIH + DEB by MIHvnos — **type B** = `MIHdesc LIKE '%ส่งต่อ%'` → count = MIHref2 (ไม่ check company) · **type A** = count = รวมตัวเลข MILnotes (MILstk NOT IN BI_CUBE.tb_FaceSheetSTK STKnotCount='1') — count <= 0 → modal ใส่จำนวน — **company** = MIHcus IN BI_CUBE.tb_FaceSheetDEB หรือ MILstk IN STKnotCompany='1' → NotCompany — ไม่ → Company — **total** = รวมตัวเลข MILnotes ทั้งหมด (ไม่ filter) → แสดง "i/total" — test: A `IVVN6909-0001` count 21/total 21/Company · B `TOUB6908-0008` count 0/total 0
- **ตั๋ว = กระดาษ 282×282pt (10×10cm) ขอบกระดาษ 0 — ตาราง 280pt (373px) 3 คอลั่น (10.7/50/39.3%) — ชิดบนกระดาษ — font THSarabunNew web font (@font-face 4 weights — จาก C# — fonts.css ?v=20260929a)**
- **Layout (user spec — วัด CDP):** r1 "กรุณาส่ง" 30pt B (pad 10/10) · r2 **130px** (pad-top 10) = DEBnameT + DEBcontactT (26pt B — **ทั้ง A + B**) · r3 barcode **170×45 CODE128** + i/total **40pt B valign middle rowspan 2** · r4 vnos + วันที่ 14pt (pad-top 0) · r5 **17px pad-top 0 pad-left 2 word-break** = A: ที่อยู่บริษัท 3 บรรทัด (br ×2) / B: "จาก DEBnameT DEBcontactT Tel : DEBtel" — **ไม่มีเส้นตาราง** (border 0 — user ตัดออก)
- **Preview:** zoom 100% (range 0.25–2.5) + พอดีจอ + wheel เลื่อนหน้า — **พิมพ์:** `.p052-printroot` + `@page{size:282pt 282pt;margin:0}` + sheet static + page-break-after — 1 ตั๋ว/หน้า
- test CDP: A `IVVN6909-0001` (21 หน้า) + B `TOUB6908-0008` — sheet 376×376px + table 373px + font sizes + padding + r5 wrap ไม่ล้น — cache `p052-sticker.js?v=20260929u` — modules.php status **ready** — **20 modules ready**

### 29/09 — P015 สถานะบิลค้างรับ — **READY**
- `assets/js/p015-bill-status.js` (IIFE `window.P015BillStatus`) — **real data MAC5 2 APIs** (`p015_search` / `p015_status`) — ตาม C# `Frm_CheckBillReceiptGUI` (AppCheckBillReceipt) + demo/P015-demo.html
- **search:** `api/p015_search.php` — POST {connectionId, keyword} — CFS (CFSclearALL=0 + net != 0) + DEB (ชื่อ/เขต) + `BI_CUBE.tb_CFS_bill_status` (Billing/AccruedBill/comment) — keyword LIKE 3 ช่อง (CFSvnosID/CFScusID/DEBnameT) — **ต้องมีค่า >= 1 ตัวอักษร** (block ว่าง — border แดง + toast) — ORDER BY CFScusID, DEBnameT — test: 10100-020 = 7 rows · IVVF6908 = ค้นหาโดยเลขที่ ✓
- **save:** `api/p015_status.php` — POST {connectionId, rows[]} — **upsert** `BI_CUBE.tb_CFS_bill_status` (key vnos+cus — UPDATE ถ้ามี / INSERT ถ้าไม่มี — transaction) — test round-trip: save → verify DB → revert ✓
- **UI 2 cards:** เงื่อนไขค้นหา (รหัสลูกหนี้ + ปุ่มค้นหา) + ตารางบิลค้างรับ (วันที่/เลขที่/รหัส/ชื่อ/เขต/ยอดหนี้/วางบิล tag/ค้างบิล tag/หมายเหตุ — **display เท่านั้น — table-layout:fixed — หมายเหตุ 26% กว้างที่สุด + wrap** — user iterated 5%→16%→26%) + **pagination 15 รายการ/หน้า** (pager กป๋านหัวหน้า) + sort column + **ยอดรวมฟุตเตอร์** (ยอดวางบิล/ยอดค้างบิล)
- **modal ต่อแถว (user spec 2026-09-29):** **ดับเบิลคลิกแถว = modal "บันทึกสถานะบิล"** (user เปลี่ยน click → dblclick) — info (เลขที่/วันที่/ลูกหนี้/ยอดหนี้) + checkbox **วางบิล/ค้างบิล exclusive** (ตาม C# CellClick — check หนึ่งอัน = อีกอัน uncheck) + หมายเหตุ textarea + ปุ่ม **✎ บันทึก = save 1 แถว** (toast "บันทึก XXX เรียบร้อยแล้ว") — ปิด = × / ปิด / mask click / Escape
- test CDP: mount ✓ · search 10100-020 = 7 rows ✓ · **empty search = block (border แดง + toast) ✓** · **dblclick row = modal ✓ (single click = ไม่เปิด)** · exclusive (billing on → accrued off) ✓ · **save round-trip: modal → DB (Billing=1, comment) → แถว = "✓ วางบิล" + ยอดรวม ฿3,960.00 → revert DB** ✓ — cache `p015-bill-status.js?v=20260929g` — modules.php status **ready** — **19 modules ready**

### 29/09 — P047 เช็คสถานะ Invoice — **READY**
- `assets/js/p047-invoice-status.js` (IIFE `window.P047InvoiceStatus`) — **real data MAC5** (`api/p047_search.php`) — ตาม C# `frm_CheckStatusInvoiceGUI` (AppCheckStatusInvoice) + demo/P047-demo.html
- **search:** range วันที่ (default **วันปัจจุบัน → วันปัจจุบัน** — user spec 2026-09-29) + สถานะ = dropdown checkbox (**user spec SQL 2026-09-29:** `AR_S WHERE AR_SnameT IS NOT NULL AND AR_Scode < 63 AND AR_Scode NOT IN (0,1,5,7,9,10,11,12,13,14,15,18,20,21,22,25,26,27,28,41)` — **32 สถานะ** — name = `code : nameT` เช่น "2 : ปกติ-ส่งขนส่ง" — check ทั้งหมด + ปุ่มเลือกทั้งหมด) — **rows** = MIH (IS, cancel=0, status IN, range วันที่) + DEB + `ISNULL(MIHprintN,0)`
- **UI 2 cards:** เงื่อนไขค้นหา (range + status dropdown) + ตาราง Invoice (วันที่/เลขที่/รหัส/ชื่อ/สถานะ badge (title = ชื่อ status)/จำนวนพิมพ์ — **table-layout:fixed + column width 11/17/14/30/14/14%**) + **pagination 15 รายการ/หน้า** (pager กป๋านหัวหน้า ‹ 1 2 3 › + "หน้า X / Y") + **quick search** (client) + **sort column** (วันที่ sort ใช้ iso) + **click row = select**
- test CDP: default = วันนี้~วันนี้ ✓ · dropdown h=268 ✓ · range 01/07-29/09 = 95 rows → 15 แถว/หน้า ‹1 2› หน้า 1/7 → หน้า 2 = ‹1 2 3› ✓ — cache `p047-invoice-status.js?v=20260929d` + `portal.js?v=20260929a` — modules.php status **ready** — **18 modules ready**

### 28/09 — P037 ตรวจสอบของจองที่มีการเปิดบิล — **READY**
- `assets/js/p037-inv-booking.js` (IIFE `window.P037InvBooking`) — **real data MAC5 2 APIs** (`p037_search` / `p037_items`) — ตาม C# `FrmINVGUI` + `INVResult` (AppINV) + demo/P037-demo.html
- **search:** วันที่ (default วันนี้) + ดำเนินหน้าใบ (IVV/IVN) + รหัสลูกค้า (exact) + เลขที่ใบสำคัญ (exact) + โทรขาย (LIKE) — **INV** = MIH (IS, vnos LIKE type%) + DEB + IC_S — วัน/เดือน/ปี = วันที่ค้นหา · **RSV** = MIH (SS, RSV%) + cancel=0 + status != 4 + เดือน/ปีเดียวกัน + `MIHcus IN (ลูกค้าจาก INV)`
- **UI 3 cards:** เงื่อนไขค้นหา + ตารางใบแจ้งหนี้ (No./วันที่/คus/ชื่อ/ใบสำคัญ/สถานะ badge/โทรขาย) + ตารางใบจอง (วันที่/คus/ชื่อ/ใบสำคัญ/สถานะ(ใบเบิก)/บันทึกภายใน/หมายเหตุ) — **click แถว INV = filter RSV ตามลูกค้า** (ไฮไลต์แถว) · **dblclick = modal items** (INV items vs RSV items — MIL+STK — รหัส/ชื่อ/qty=quan÷conv/หน่วย/VC)
- **สถานะ = IC_S** (1=Draft · 2=Verify+รอ Approve · 3=Approve · 4=Void รอแก้ไข (RSV ตัดออก) · 5=PACKING · 6=ติดท้ายรถ · 7=นัดส่ง · 8=รอโอนเงิน · 10=ยกเลิก) — status 32/42/60+ = ว่างใน IC_S → แสดง '-'
- test CDP: 28/09/2569 IVV = 185 INV + click row = RSV filter ✓ · items API IVVN6909-4436 + RSV16909-0082 ✓ — modules.php status **ready** — cache `p037-inv-booking.js?v=20260928a` + `portal.js?v=20260928a` — **17 modules ready**

### 26/09 — P092 Barcode/สคบ. (พิมพ์ Barcode/สติกเกอร์) — **READY**
- `assets/js/p092-barcode.js` (IIFE `window.P092Barcode`) — **real data MAC5 3 APIs** (`p092_search` / `p092_autocomplete` TOP20 / `p092_running` get+save STKrunning)
- รหัสสินค้า (autocomplete) → modal ตั้งค่า 3 blocks (① ประเภท สคบ./Barcode ② ขนาด เล็ก/กลาง/ใหญ่/ใหญ่ 10×7 — สคบ. = เล็กเสมอ ③ จำนวน int + หน่วย) → sticker sheet 1 ตัว/หน้า → print `@page size` ตามกระดาษ margin 0
- **Layouts ตาม C#:** สคบ. เล็ก 292×76pt (5 คอลั่น 92pt 6px) / กลาง 290×100pt (2 คอลั่น 143/145pt 8px) · Barcode เล็ก 289pt (93/5/93/5/93 — แถว 1 STKBarcode 30px · แถว 2 EAN13 110×60) / กลาง 269pt (20/122/5/20/122 — 3 แถว + S/N 2 ตัว/หน้า) / ใหญ่ 282×282pt (2 คอลั่น 100/180 — แถว 100/200/60px — border แถว 1) / ใหญ่ 10×7 282×210pt (โครงเดียวกัน — แถว 85/140/45px — font 12px label หนา)
- **EAN13 = JsBarcode SVG** (canvas เดิมผิด spec ตัด — ean13.ttf PUA only) + `compressEanDigits` (13 tspans spacing 0.60w) · `eanValue` = Barcode{unit} ≥12 ตัว — ว่าง = fallback รหัส pad 0 เป็น 12 ตัว · **S/N** = yyMMdd+running 6 ตัว (CODE128) — save = ceil(qty)×stickersPerPage + พิมพ้ก่อน save
- modules.php status **ready** (2 menus: การตลาด + คลังสินค้า) — cache `?v=20260926i` — **16 modules ready**

### 25/09 — P054 JOB pages (หน้าต่อไป — จาก C# Frm_BucketParts_Version2) — **READY**
- **1 กลุ่มตัวอักษรต้น MILvCol2 = 1 หน้า A4** — แทรกหลังหน้า 1 ของแต่ละ row ที่เลือก — renderPreview fetch 3 APIs (routes + items + **groups**)
- **API `api/p054_groups.php`** (POST `{connectionId, vnos[]}`) — conditions = ตัวอักษรแรกของแต่ละส่วนใน MILvCol2 (split `,` — หมดซ้ำ — เรียง A→Z) · items กลุ่ม = `MILtype='IS' AND MILvCol2 LIKE '%X%' AND STKsnsv != 3` · MIS (snsv=4) = `MIS WHERE MISvnos=? AND MISstk=? AND MISline=?` · packing = `TOP 1 BI_CUBE.dbo.tb_MILPacking.unitpacking` — **test: IVVN6909-3855 → l,m,n** ✓
- **`genStkRows`** (4 รูปแบบ — C# GenSTKTablePage): snsv=4 `A/2` = MIS แจก lot + desc `(q1,q2,...)` · `A/3` = 3 แถว qty=(quan/3)/conv · `A=5,B=3` = ตัดส่วนที่ตรงกับ cond · ปกติ = quan/conv
- **`createJobPage` — spec สุดท้าย (rounds 20260925b→w):**
  - **ตาราง 1 (header 550pt — 50/250/250pt):** col1 = Route (12px) + **ค่า route lookup** (18px 700 mono — เหมือนตาราง 1 หน้า 1) · col2 = **เลขที่ใบสำคัญ (14px mono 700) + barcode 150×50** · col3 = **JOB Open (14px mono 700) + barcode `O-เลขที่-กลุ่ม` 150×50**
  - **ตาราง 2 (ผู้รับ 550pt — 2 คอลั่น 50/500pt):** แถว 1 = colspan 2 "ผู้รับ" (30px 700 + padding-top 20px) · แถว 2 = col1 ว่าง + col2 = **DEBnameT \n DEBcontactT** (ตั้งตรง — ไม่ cleanProductDesc — **font ตาม input ขนาดอักษรชื่อผู้รับ — default 42** — 700 — padding-top 20px — แถวสูง 300px — `white-space: pre-line`) — **ถ้า MIHdesc มี "ส่งต่อ" → MIHmemo แทน**
  - **ตาราง 3 (items 550pt — 20/75/325/70/60pt):** หัวคอลั่น (16px 700) + items (16px — **แถว 30px** — **ไม่ pad**) + packing (20px right)
  - **ตาราง 4 (footer 550pt — 275/275pt):** **position absolute — ขยับขึ้นจากขอบล่าง 150px (bottom 170px) — กึ่งกลางหน้า** — แถว 1 = รหัส-กลุ่ม + JOB Close (14px) · แถว 2 = barcode `รหัส-กลุ่ม` / `C-รหัส-กลุ่ม` (**150×50**)
  - **เส้นตาราง:** ตาราง 1+2 = **เส้นออก ยกเว้นเส้น bottom (แถวสุดท้าย)** · ตาราง 3+4 = **ไร้เส้น** — **ระยะห่างระหว่างตาราง = 10px** (margin-top)
  - **barcode 4 ตัว/หน้า:** header `vn` + `O-vn-X` (150×50) · footer `vn-X` + `C-vn-X` (150×50)
- **หน้า P054 (rounds 20260925j→w):** **input "ขนาดอักษรชื่อผู้รับ"** (type number — value 42 — min 8 max 120 — label ข้างหน้า input ในบรรทัดเดียวกัน — actionbar **ก่อนปุ่ม Print Preview**) — `state.receiverFont` (save ข้าม re-render) — ควบคุม font ชื่อผู้รับตาราง 2 ทุกหน้า JOB · **วันที่ค้นหา = วันปัจจุบัน** (set อัตโนมัติ — reset = วันนี้) · **modal: ปุ่ม "พิมพ์" (primary) ข้างบน (head — ข้าง zoom) — ปุ่มปิด (p054BtnClose + modalfoot) ตัดแล้ว** (ปิด = × หรือ click backdrop)
- **test CDP mock fetch**: 1 ป้าย + 3 JOB pages = "1 ป้าย · 4 หน้า A4" · 12 barcodes · receiver = memo ✓ · items l: 10300158 qty=1 (จาก `l=1,m=1`) ✓
- **modules.php: P054 status ready** (user ยืนยัน 2026-09-25) — cache: `p054-packing.js?v=20260925w`

### 23/09 — P054 Packing Order/Cartonize/ใบจัดกล่อง — **DEV**
- **1 หน้า (ไม่มี tab)** — `assets/js/p054-packing.js` (IIFE `window.P054Packing`) — **real data MAC5** (`api/p054_search.php`)
- **SQL (user verbatim)**: MIH LEFT JOIN DEB — `WHERE MIHvnos IN (SELECT MILvnos FROM MIL WHERE ISNUMERIC(CONVERT(nvarchar(255),MILvCol2))=0 AND CONVERT(nvarchar(255),MILvCol2)!='' AND MILtype='IS' GROUP BY MILvnos)` + วันที่ (CONVERT DATE 103) + MIHstatus + MIHvnos LIKE — ORDER BY MIHvnos — SELECT: date/vnos/DEBcode/DEBnameT/DEBcontactT/status/desc/memo/notes/MIHjob — **test: 2026-09-22 + status 65 = 43 rows** ✓
- **สไตล์ลอก P063 รายการ Invoice** — CSS vars `--p054-*` (light/dark) — filter card (grid 3) + toolbar (h2 "รายการใบสำคัญ" + result text) + actionbar (selicon + "เลือกแล้ว N รายการ" + ปุ่มเลือกทั้งหมด/Print Preview) + table card (th uppercase / td 14px / row hover+selected / doc number = primary monospace)
- **Filter**: วันที่ + **สถานะ** (19 values — 32-Pack ปกติ (default) → 67-Not Ship) + **เลขใบสำคัญ** (search = document เท่านั้น) + ปุ่มค้นหา/ล้างค่า — **doSearch = fetch API** (loading + btn disabled)
- **ตาราง 7 คอลั่น** (checkbox | วันที่ | เลขที่ใบสำคัญ | รหัสลูกค้า | ชื่อลูกค้า | พื้นที่(=DEBcontactT) | สถานะ) — row click = toggle — 0 rows = empty row — **pagination 15/หน้า** (สไตล์ P063: "แสดง X-Y จาก N รายการ · หน้า i/total" + ‹ + ปุ่มเลข (สูงสุด 7, active) + › — เลือกทั้งหมด = รายหน้า — select คร่อมหน้า)
- **Actionbar**: ปุ่มเลือกทั้งหมด + Print Preview (route/font input ตัดแล้ว)
- **Preview modal (A4)** — title "Packing Order" — **zoom − / % / + / พอดีจอ** (25-250%) — 1 หน้า A4 = 794×1123px (padding **15pt** ทั้ง 4 ด้าน) — **4 ป้าย/หน้า** — **ป้าย = table 550pt × 65pt ขอบ 1px — colgroup 55pt/155pt/340pt — กึ่งกลางกระดาษ** (table-layout fixed): col1 **"Route" (12px) + [Route] (18px ตัวหนา)** (จาก BI_CUBE.dbo.JOB_TransportRoute ตาม JOBcode — fallback JOBcode — monospace) · col2 **text (12px monospace ตัวหนา — ข้างบน) + barcode CODE128 150×50px** (displayValue=false) · col3 "**ชื่อลูกค้า : DEBcode DEBnameT DEBcontactT**" (**16px ปกติ weight 400 — ชิดบน valign top**)
- **พิมพ์** — `.p054-printroot` ระดับ body (pattern P053) + `@page{size:A4;margin:0}` + `.p054-page` 210×297mm + page-break-after — **test: 9 ป้าย = 3 หน้า A4** ✓
- modules.php: P054 status **dev** — **ต่อไป: status ready (ถ้า user ยืนยัน) + test print จริง**

### 22-23/09 — P053 สติ๊กเกอร์ 10x7.5 (ใบปะ) — **READY**
- **1 หน้า (ไม่มี tab)** — `assets/js/p053-sticker.js` (IIFE `window.P053Sticker`) — real data MAC5 — form = เลขที่ใบสำคัญ (44px radius 11px + ปุ่ม gradient + search icon — แบบ P050) + ปุ่มสร้างชิด textbox
- **API `api/p053_search.php`** (POST `{connectionId, vnos}`) — Query 1: MIH LEFT JOIN DEB by MIHvnos — Query 2 (A): MILnotes ยกเว้น BI_CUBE.tb_FaceSheetSTK STKnotCount='1' — วันที่ = **พ.ศ.** (+543)
- **Logic A/B** (user spec): **B** = `MIHdesc LIKE '%ส่งต่อ%'` → count = ตัวเลข **MIHref2** (ถ้า ว่าง/0 → 1 หน้า "1/0" — ไม่มี modal) · **A** = ผลรวม MILnotes (ถ้า ≤0 → modal ใส่จำนวน — ตัวหลัง / = 0)
- **ตั๋ว = table 280×205px ขอบรอบตาราง 1px (ไม่มีเส้นภายใน)** — A: row1 DEBnameT+DEBcontactT 18px ซ้าย (h90) / row2 i/N 30px กลาง / row3 MIHvnos+MIHdate 12px ซ้าย / row4-5 fix text 12px ซ้าย — B: row1 MIHmemo / row3 h20 / row4 "จาก DEBnameT DEBcontactT" / row5 "Tel : DEBtel"
- **Preview = panel เต็มหน้า** (calc(100vh-300px)) — แสดงตลอด (empty state ก่อนสร้าง) — render **1 หน้า** + fit 1 หน้า (margin:auto กลาง wrap) — **zoom เริ่ม 100%** (range 0.25–2.5) — **toolbar ปุ่มกลุ่ม segmented**: [‹]`หน้า i/N`[›] + [−]`%`[+] + พอดีจอ + ปุ่มพิมพ์เขียว — wheel = เลื่อนหน้าถัด ๆ (throttle 300ms)
- **กระดาษ 282×210pt ขอบ 2pt — 1 ตั๋ว/หน้า** — print: render ทั้งหมดใน `.p053-printroot` ระดับ body + `body > *:not(.p053-printroot){display:none}` + `@page{size:282pt 210pt;margin:0}` + sheet static 210pt + page-break-after — วัด printToPDF: 20 sheets = 20 หน้า ✓ (PITFALL: visibility:hidden ยังครอบ layout → หน้าแรกเปล่า)
- test docs: A `IVVN6909-0001` (21 หน้า "1/21") · B `TOUB6908-0008` (ref2 ว่าง → "1/0") · B `IVVN6909-3467` (ref2=20 → "1/20")
- modules.php: P053 status **ready** — **14 modules ready**

### 21/09 — P033 รายงานลูกค้าที่มียอดค้างเกินวงเงิน — **READY**
- **1 หน้า (ไม่มี tab)** — `assets/js/p033-credit-report.js` (IIFE `window.P033CreditReport`) — real data MAC5 — ไม่ load ตอนเปิด (กด "แสดงรายการ" ก่อน) — 0 rows = ว่าง (ไม่มี mock) — **ไม่มี 4 summary cards** (user ตัดออก)
- **Form**: 3 modes (all / overCredit / inCredit) — **ตาราง 10 คอลั่น** (row click | รหัส | ชื่อ | เกรด | ค้างชำระ | คำสั่งส่ง | ค้างเช็ค | รออนุมัติ | วงเงิน | สถานะ) — sortable + quick search + **pagination 15/หน้า** — footer = ยอดค้างรวม + ยอดเกินวงเงิน (filtered ทั้งหมด)
- **API `api/p033_search.php`** (POST `{connectionId, mode}`) — DEB (grade NOT IN X,Z + nameT LIKE %(LM)%) + 4 subquery (sumCFS/sumCPS/sumCHQ/SO) + DEBlimit — mode filter: overCredit = (sum) − limit > 0 · inCredit = ≤ 0
- **Preview modal (A4 Landscape 1123×794px)** — ขอบกระดาษ บน 25pt / ล่าง 25pt / ซ้าย 20pt / ขวา 20pt (print `@page margin:25pt 20pt`) — header 3 จุด: ซ้าย "พิมพ์เมื่าอ dd/mm/พ.ศ. HH:MM:SS" · กลาง "รายงานลูกค้าที่มียอดค้างเกินวงเงิน" (absolute center) · ขวา "หน้า X จาก Y" — **ตาราง 10 คอลั่น fixed 800pt** (60/220/30/70×7 — border #000 — font th/td 10px) — **multi-page**: วัด row height ทุกแถว (probe visibility:hidden ที่ body — ชื่อ wrap 23/35px) + chunk ตาม cumulative height — zoom − / % / + / fit (เริ่ม **90%**) + ปุ่ม "พิมพ์เอกสาร" — **ไม่มี printN** (report ไม่ใช่เอกสาร)
- modules.php: P033 status **ready** — **13 modules ready**

### 21/09 — P013 ใบอนุมัติวงเงิน — **READY**
- **1 หน้า (ไม่มี tab)** — Tab 2 ถูกตัดออกทั้งหมด (search/quick search/pager/credit modal/SO modal/mock/API p013_a2 + p013_so_detail) — เหลือแค่ "เอกสารใบอนุมัติวงเงินรออนุมัติ"
- **Tab 1 = real data MAC5** — ค้นหา `api/p013_search.php` (DEB⋈MIH, status=20, type=PS) — 8 คอลั่น + checkbox + sort + pager 15 — ไม่ load ตอนเปิดหน้า
- **รายงานใบอนุมัติวงเงิน (preview modal) = real data ทั้ง 6 ตาราง** — paper F14 612×1009pt margin 30pt — multi-paper (1 ใบ/row ที่เลือก — clone template `#p013PaperTpl` + fetch cache per customer + Promise.all + `page-break-after:always`)
  - T1 ข้อมูล (11×6) — `p013_customer.php` + `p013_amounts.php` — barcode CODE128 (JsBarcode CDN — `first.doc`)
  - T2 รายการ SO/RSV/CN — `p013_lists.php` — T3 หนี้ค้างชำระ — `p013_debts.php` — T4 เช็ครอผ่าน + เฉลี่ย(วัน) — `p013_checks.php` (3 UNION + AVG per CHQno)
  - T5 รายการสั่งขายปัจจุบัน — `p013_so_items.php` (MIL) — T6 ติดตามทวงหนี้ Odoo — `p013_odoo.php` (PostgreSQL `c1788406918263` — **hide ทั้งตารางถ้า 0 rows**)
  - Footer: MIHkeyUser/keyDate/ครั้งที่(MIHprintN+1) + พิมพ์โดย machine + เวลาปัจจุบัน
- **ปุ่ม "พิมพ์เอกสาร" ใน modal** (ปุ่ม label เขียว 40px) — กด = `api/p013_print.php` (**UPDATE MIH SET MIHprintN=ISNULL(MIHprintN,0)+1** ราย doc ที่เลือก) → refresh ตาราง "จำนวนพิมพ์" → `window.print()`
- วงเงินเมื่ออนุมัติแล้ว = (CPS+CFS+CHQ+SO) − วงเงินปัจจุบัน + วงเงินปัจจุบัน (สูตร Row 3 รายงาน)
- modules.php: P013 status **ready** (2 menus — ลูกหนี้ + พิมพ์เอกสาร link) — 12 modules ready + P033 placeholder

### 📅 08/09/2026 — P064 + Docker
- **P064 (clone P063 KTV → MCIT)** — clone ครบทั้ง 8 ขั้นตอน (JS/API×3/report/portal/index/modules)
- P064 final state (หลัง user ปรับหลายรอบ):
  - List table: เพิ่มคอลัมน์ "วันที่ Invoice" (dateDisplay dd/MM/yyyy)
  - Report 3 หน้า: items row height p1/p3=41px, p2=51px; shipping-row 46px; footer margin-top 8px ทุกหน้า; MIN_ROWS=10
  - Items table 7 คอลัมน์ width 70/328/65/65/65/45/80px (col 3 = hidden MILnotes)
  - Totals: จำนวนเงิน=MIHcog, ส่วนลดท้ายบิล=MIHdisc, ยอดเงินหลังหัก=AfterDisc, VAT=MIHvatSUM, ยอดมัดจำ=MIHextraSUM, ยอดชำระ=MIHnetSUM
  - **11/09 ยืนยัน: IVV76909-0052 MIHnetSUM=0 เป็นข้อมูลถูกต้อง — render ตามนั้น อย่า fallback**
- **Docker package** — `C:\AppServ\www\TailorMade_web_docker\` + zip (web:8888 php:8.3-apache, mysql:8:3307) — caveat: image ไม่มี pdo_sqlsrv (P063/P064 report ใช้ไม่ได้ใน docker)

### 📅 09/09/2026 — P115 / P128 / Links / Toast
- **P115 TMS View Picture (ฝ่ายขาย)** — จาก demo: search (วันที่/เลขใบสำคัญ/ทะเบียนรถ) + ตาราง 5 คอลัมน์ + preview ภาพ (zoom 100% default, หมุน 90°, เต็มจอ overlay)
  - Data = Nas200, `tms_receive=1` — **row identity = DB `id`** (ไม่ใช่ tms_invoice_id — หนึ่งเลขที่มีหลายภาพ)
  - ปุ่ม "📄 คัดลอกลิงก์" (P115 เท่านั้น) — copy URL ภาพ
  - Image base = ลิงก์ระบบชื่อ `TMS` ใน settings
- **P128 (clone P115)** — `tms_receive=0` (จัดส่ง) — **ไม่มี** ปุ่มคัดลอกลิงก์ (user: "ใช้ไม่ได้" = หมายถึงเอาออก) — คอลัมน์ "คำสั่ง" = ปุ่ม "บันทึกรับเอกสาร" (save จริง: MAC5 + Nas200 คู่ — **user ทดสอบ save จริงผ่าน 11/09**)
- **No-data toast ทุกหน้า** — "⚠ ไม่พบข้อมูล — ไม่มีรายการที่ตรงกับเงื่อนไขค้นหา" (3200ms) เมื่อ search ได้ 0 — ใช้ใน P063/P064/P115/P128/P022/P031/P032/P111
- **System links (URL) settings** — `api/links.php` + `data/links.json` — section ใน settings (name+url+desc, CRUD) — ใช้กับ P115 (TMS) / P022 (BILLING)
- **P115 rename** — เดิม "TMS View Package V3" → "TMS View Picture (ฝ่ายขาย)"; delivery entry = P128

### 📅 10/09/2026 — P022 / P032
- **P022 View Billing Document** — Nas199: `BillDocument` + `MasterCustomer` — search (รหัส=prefix `code%`, ชื่อ=contains) — **ต้องกรอกรหัสหรือชื่อย่างน้อย 1 ช่อง** ไม่ก่อน toast
  - **SQL = window function** (ROW_NUMBER PARTITION BY cusID) — SQL เดิมของ user (correlated subquery) timeout 60s+ → rewrite = 2.3s broad / 70ms prefix
  - 2 ช่องภาพ (zoom/rotate/เต็มจอ ต่อช่อง) — base = ลิงก์ระบบชื่อ `BILLING` — ไม่มี URL ใต้ภาพ
  - ตาราง 3 คอลัมน์ (รหัส/ชื่อ/เขต) — pager 15/หน้า
- **P032 รายงานเงินมัดจำประจำวัน** — MAC5: CHQ+DEB+ACC — `CHQstatusN IN (5,6)`, CHQno LIKE DEP%/SOC%/SDEP%
  - Filter: ตั้งแต่/จนถึง (default = วันนี้) + รหัสพนักงาน (whitelist 7 ACC codes — server-side)
  - UI: 4 summary cards, ตาราง 8 คอลัมน์ sortable, pager 15/หน้า, dialog รายละเอียด, **ไม่มี** quick search / footer totals (user เอาออก)
  - **Print report** `report/p032_report.php` (.php ไม่ใช่ .html — `php_uname('n')`): A4 landscape ขอบ 20/15/13/13mm, ขาวดำ, 9 คอลัมน์, วันที่ พ.ศ., แถว "รวม" = จำนวนเงินเท่านั้น, "หน้า x/y" วัดจาก DOM probe (rowsPerPage=22 @12px), column widths 50/120/98/99/210/210/95/65/100px
  - **Date binding (SQL Server):** JS `yyyy-mm-dd` → PHP convert → `CONVERT(DATE, ?, 103)` (dd-mm-yyyy) — อย่า bind yyyy-mm-dd ตรง ๆ

### 📅 11/09/2026 — Font / P031 / P111 (วันใหญ่)
- **Font settings (final)** — `assets/js/font-settings.js` — **font family เท่านั้น** (ไม่ใช่ size — ซ้ำกับ UI Scale) — web fonts 4 ตัว (Chakra Petch, K2D, Prompt, Google Sans) ใน `assets/fonts/` + `assets/css/fonts.css` — dropdown ในกลุ่ม "ธีมราว่ำำการแสดงผล" ข้าง UI Scale — localStorage `erp_font_family` — `.app,.app *{font-family:...!important}` — **report (tab แยก) ไม่ได้รับผลกระทบ**
- **P031 รายงานเงินโอนประจำวัน** — clone P032 — SQL ต่าง: `CHQstatusN IN (2,12)`, 14 LIKE patterns (RER/RVA/CER/VCV/VCF/VAF/VSB/VF1/VF2/VF3/PCC1/PCT1/PCT2/PCT3), `ACC.ACCcode` ใน SELECT + mapping แต่ไม่แสดง
  - Report column widths (user set): **45/100/90/90/220/225/115/55/85px** (ต่างจาก P032!)
  - **P031 ช้า ~6.8s** (96 rows × discount subquery) — ไม่ใช่ bug — CDP test ต้อง wait 10-15s
  - Test: 10–11/09 All = 96 rows ฿1,134,552.31; ACC202 = 70 rows
- **P111 เปลี่ยนสถานะ SO รอโอน** (เริ่มชื่อ P033 — user ย้าย menu → rename ไฟล์ตาม) — **launch-button page** (ไม่ใช่ filter page):
  - **SQL ค้นหา (MAC5 — user ให้ verbatim):**
    ```sql
    SELECT
      CONVERT(DATE, STR(MIH.MIHday)+'-'+STR(MIH.MIHmonth)+'-'+STR(MIH.MIHyear),103) MIHdate,
      MIH.MIHtype, MIH.MIHvnos, MIH.MIHcus, DEB.DEBnameT, MIH.MIHdesc,
      MIH.MIHnetSUM, MIH.MIHextraSUM,
      CONVERT(VARCHAR(10),MIH.MIHstatus)+' : '+CONVERT(VARCHAR(100),AR_S.AR_SnameT) MIHstatus,
      MIH.MIHstatus [status]
    FROM MIH
    LEFT JOIN DEB ON DEB.DEBcode = MIH.MIHcus
    LEFT JOIN AR_S ON AR_S.AR_Scode = MIH.MIHstatus
    WHERE (MIH.MIHvnos LIKE 'SDEP%' OR MIH.MIHvnos LIKE 'SOCD%')
      AND MIH.MIHtype = 'PS'
      AND MIH.MIHstatus != 14
      AND (MIH.MIHnetSUM - MIH.MIHextraSUM) > 0
      AND MIH.MIHvnos IN (
        SELECT CPSvnosID FROM CPS
        WHERE (CPSvnosID LIKE 'SDEP%' OR CPSvnosID LIKE 'SOCD%')
          AND (CPSstkREQ - CPSstkCUT1) > 0
          AND CPSclearALL = 0
        GROUP BY CPSvnosID
      )
    ORDER BY MIHdate
    ```
  - **SQL เปลี่ยนสถานะ:** `UPDATE MIH SET MIHstatus = '14' WHERE MIHvnos = ?` (14 = รอโอน) — `api/p111_status.php` — whitelist prefix SDEP/SOCD (400), 404 ถ้า 0 rows
  - **UI (final 11/09):** launch bar = ปุ่ม "เริ่มตรวจสอบ" เท่านั้น (checkbox "Test ระบบ" เคยมี — ตัดเงื่อนไข status != 14 ตอน test — **ถูกเอาออกสุดท้าย**) + 3 summary cards (จำนวน/ยอดสุทธิรวม/ยอดมัดจำรวม — ใช้กับ ALL rows) + panel หัว "รายการ SO รอเปลี่ยนสถานะรอโอน" + ตาราง 9 คอลัมน์ (วันที่/เลขใบสำคัญ/รหัสลูกค้า/ชื่อลูกค้า/รายละเอียด/ยอดสุทธิ/ยอดมัดจำ/สถานะ badge/เปลี่ยนสถานะ ปุ่ม) + **footer = "แสดง x–y จาก N" + pager 15/หน้าเท่านั้น** (ไม่มียอดรวมด้านล่าง — user เอาออก) + **table ไม่มี max-height** (ไม่มี scrollbar แนวตั้ง — 15 rows เต็มหน้า)
  - **Status badge:** 14=รอโอน(blue) 15=กำลังตรวจสอบ(amber) 20=เสร็จสิ้น(green) 99=ยกเลิก(red) อื่น=gray (status 21 "อนุมัติสั่งขายได้" = gray)
  - **Dialog เปลี่ยนสถานะ:** 4 ช่อง (เลขใบสำคัญ/ลูกค้า "code - name"/ยอดสุทธิ/สถานะปัจจุบัน) + msg "ยืนยันการเปลี่ยนสถานะรายการ X ?" + footer: status box เขียว "สถานะเปลี่ยนเป็น / 14 : รอโอน" + ปุ่ม ยกเลิก/ยืนยัน — ยืนยัน = save + toast ✓ + refresh — ยกเลิก/esc/คลิกนอก = ปิด
  - **ไฟล์ (rename สุดท้าย):** `api/p111_SO_PendingTransfer.php`, `api/p111_status.php`, `assets/js/p111-SO_PendingTransfer.js` → `window.P111Overlimit`, DOM ids `p111-*`, root `p111Root`
  - **user ทดสอบ save จริงผ่าน — status ready**
- **ข้อยืนยันอื่น ๆ:** P128 real save ผ่าน (user ทำเอง), P064 MIHnetSUM=0 ถูกต้อง

---

## 3. Patterns ที่ใช้ทั่วไป (สำคัญมากสำหรับงานต่อ)

### 3.1 สร้าง program app ใหม่ (pattern มาตรฐาน)
1. `assets/js/p<id>-<name>.js` — IIFE: CSS string (classes ข้างหน้า `p<id>-` ทุกตัว — หลีกเลี่ยงชนกับ portal.css), inline SVG icons (ไม่ใช้ CDN — รัน offline), `window.P<id>Name = { mount }` — **ต้อง inject CSS สู่ DOM ใน mount** (สร้าง `<style>` append to head)
2. `portal.js` — 2 จุด: branch ใน `renderProgramPage` (breadcrumb + back button + `<div id="p<id>Root">`) + mount ใน `bindPageEvents` (`window.P<id>Name.mount(root)`)
3. `index.php` — `<script src="..."></script>` **ก่อน** `portal.js`
4. `data/modules.php` — program อยู่แล้ว (grep ก่อน) — เพิ่ม `"status" => "ready"` เมื่อ user ยืนยัน (program อาจอยู่ใน 2 groups — แก้ทุก occurrence)
5. API — `api/p<id>_*.php` — `require lib/db.php`, `getDb($connId)`, JSON out, **ป้องกัน PHP warning รั่ว** (รีด row key ที่ไม่อยู่ใน SELECT = warning → JSON พัง — ใช้ `?? ''` / `?? 0`)

### 3.2 Clone โมดูล (Python replace — token ยาวก่อนสั้น)
`p115-view-picture` → `p128-view-picture` ก่อน, `P115ViewPicture` → `P128ViewPicture`, แล้ว `p115` → `p128` — verify: `grep -c "p115\|P115"` ในไฟล์ใหม่ = 0

### 3.3 Pager pattern (user-final — ใช้ทุกหน้า)
- pager = แถวส่วนตัวด้านล่างตาราง (border-top, white bg) — `‹ [1][2][3] › ... "แสดง x–y จาก N รายการ"`
- numbered buttons (window `1 … k-1 k k+1 … last`, active = solid primary)
- **hide เมื่อ pages ≤ 1** — client-side pagination 15/หน้า (PAGE_SIZE=15)

### 3.4 Fullscreen overlay pattern
fixed inset:0, z-index 10000, dark bg — top bar (title + url + img) — ปิด: X / backdrop click (`e.target === this`) / Esc (module-level handler — removeEventListener ก่อน add ซ้ำ) — body overflow hidden ขณะเปิด

### 3.5 Print report pattern (P031/P032)
- **ต้องเป็น .php** (.html ไม่ execute `<?= ?>`) — `window.open` ด้วย filter ที่ใช้ค้นหา — refetch API เอง
- A4 landscape ขาวดำ — `@page` margin — "หน้า x/y" = วัด rowsPerPage จาก DOM probe (ไม่ใช่ hardcode) — วันที่ พ.ศ. — content width = (297 − L − R)mm × 96/25.4 — **ตรวจ total px ที่ user ให้ vs content width**

### 3.6 CDP test (เครื่องนี้)
- `browser_exec` **block localhost** — ใช้ CDP node script: spawn `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` (ไม่อยู่ PATH) + `--remote-debugging-port=94xx` + `--user-data-dir=<dedicated>` + `--window-size=1500,1000`
- ws module: `C:/Users/IT.DIV1/AppData/Local/Temp/node_modules/ws`
- `Runtime.evaluate` ต้อง `returnByValue: true` + IIFE `(function(){...})()` + `awaitPromise: true` ถ้ารีturn Promise
- Expression ใน page = ASCII เท่านั้น (Thai string ใน expression พังได้ — select by index)
- Cache-bust: append `&bust=<ts>` เมื่อ verify ซ้ำ (AppServ ไม่มี no-cache header)
- P031/P111 ช้า — wait 10-15s ก่อนอ่าน rows
- `vision_analyze` timeout กับภาพ >1000px — resize ก่อน
- **git-bash + Thai:** `python -c` / heredoc พัง — ใช้ `write_file` + `node script.js`

### 3.7 Pitfalls สำคัญ
- **patch tool กับ Thai text:** tone mark (่/้) พังได้ — verify codepoint + rewrite ทั้งบรรทัดด้วย Python (execute_code)
- **patch tool กับ multi-line:** บางครั้งแปลง quotes ผิด — ถ้าพัง patch ซ้ำหรือใช้ Python
- **ถ้าลบบรรทัด CSS สุดท้ายของ string concat:** ต้องเปลี่ยน `+' +` สุดท้ายเป็น `;` (ไม่ใช่ตัดเฉย ๆ)
- **curl exit 23** แม้ HTTP 200 — ใช้ Python `urllib.request`
- **Sibling subagent corruption:** ถ้า patch warn "modified by sibling" — RE-GREP ไฟล์
- **User language:** "ใช้ไม่ได้" / "ไม่ได้ใช้" = มักหมายถึง **เอาออก** (ไม่ใช่แก้) — ยืนยันก่อน debug
- **User pastes HTML/SQL:** implement verbatim — ถ้าไม่ตรง user บอก "เอาใหม่นะ"
- **User workflow:** ชอบ Q&A + plan ก่อนเริ่ม — "แค่ถาม" = อย่าทำ — "เพิ่มเลย"/"มาเริ่มเลย" = ทำ — progress update ทีละขั้นตอน — UI fix หน่อย ๆ ครั้งละครับ (3-4 rounds)
- **Date user-facing = พ.ศ.** (+543) — folder/label อย่างไรก็ตาม SQL Server date = ค.ศ.

---

## 4. สถานะปัจจุบัน + สิ่งที่ทำต่อได้

### เสร็จแล้ว (ready): P006, P008, P013, P015, P019, P022, P024, P025, P031, P032, P033, P034, P035, P037, P039, P045, P047, P050, P051, P052, P053, P054, P059, P063, P064, P072, P080, P081, P082, P083, P092, P103, P106, P111, P115, P128, P129, P130

### ทำต่อได้
- P036+ (บัญชี), P112, P113-P119 ฯลฯ — placeholders
- **P111 API `testMode` param** — API ยังรับอยู่ (harmless) — ลบได้ถ้าต้องการความสะอาด
- **P031 เร็วขึ้น** — ถ้า user ร้องเรียน: batch-join CQL/MIE ครั้งเดียวแทน per-row TOP 1 subquery

### ข้อมูล test ( ณ 11/09/2026)
- P111: search ปกติ (status != 14) = 0 rows; testMode = ~66-69 rows (status 14)
- P031: 10–11/09 All = 96 rows ฿1,134,552.31; ACC202 = 70 rows
- P032: 09–10/09 = 28 rows ฿652,770.06; ACC202 = 12 rows
- P115: ~200+ docs/วัน; P128: ~32 docs (08/09)

---

## 5. Reference files
- `demo/P032_demo.html`, `demo/P033_demo.html`, `demo/P115_Launcher_Pattern.html` — prototypes
- `docs/HANDOFF.md` — ไฟล์นี้
- Skill `thaimade-portal` (Hermes) — รายละเอียดเพิ่มเติม + references (p064-report-spec.md, tms-table.md, deb-table.md, edge_cdp_probe.js)
### 17/09 — P013 ใบอนุมัติสั่งขายราว่ำำปรับวงเงิน — **DEV (Tab1 real data MAC5 / Tab2 mock — ยังไม่เสร็จ)**
- `assets/js/p013-approval.js` — IIFE `window.P013Approval` mount `#p013Root` + `api/p013_search.php` (MAC5 `c1788406814359`)
- **Tab 1 "รายการรออนุมัติสั่งขาย" = real data** — ปุ่มค้นหา = `fetch('api/p013_search.php')` — SQL: `DEB INNER JOIN MIH ON MIHcus=DEBcode`, `MIHstatus=20`, `MIHtype='PS'`, date `BETWEEN`(103) + `MIHkeyUser LIKE ?` + `DEBnameT LIKE ?` (prepared, wrap `%...%`) — returns date/doc/code/name/note/amount/printN
- **ไม่ load ตอนเปิดหน้า** — กดค้นหาก่อนถึง fetch — empty state 2 แบบ (ยังไม่ค้นหา / ค้นหาแล้วไม่พบ)
- ตาราง **8 คอลั่น** (☐|วันที่|เลขที่|รหัส|ชื่อ|ยอดเงิน|**จำนวนพิมพ์**|หมายเหตุ) — sort — **ไม่ click/double-click แถว** (เลือก = checkbox, พิมพ์ = ปุ่มพิมพ์) — pagination 15/หน้า
- Tab 2 "อนุมัติสั่งขายราว่ำำปรับวงเงิน" = **mock** (ยังไม่มี SQL) — launcher 2 cards + ตารางดู (sort — ไม่เลือก — ไม่มี checkbox/preview) + credit modal **ปรับทั้งหมดตาม filter** (in-memory)
- ตัด: summary cards (Tab1 3 ใบ / Tab2 4 ใบ), ปุ่มตัวอย่างก่อนพิมพ์, Odoo, qsearch
- Tab animation `p013TabIn` 0.26s fade+slide
- modules.php: P013 status **dev** (ไม่ได้ ready — Tab2 ยัง mock) — 11 modules ready + P013 dev — P033 placeholder
- **CDP pitfall:** `awaitPromise:true` กับ expression สิ้นสุด (ไม่ใช่ promise) = **hang ตลอด** — ใช้ `returnByValue:true` + `await wait()` ข้าง Node สำหรับ sync steps
- **Next:** Tab 2 SQL (รอรหัสตาราง/condition) — credit modal API (ปัจจุบัน in-memory)

### 17/09 — P050 ใบวางบิล + ใบเสร็จรับเงิน — **READY**
- **Search** — `api/p050_search.php` — MAC5 (`c1788406814359`) — MIH+DEB — prefix select (19 ตัว) + status + วันที่ — **status default = "5" (ไม่ใช่ all)** — test: status ว่าง = 8,803 rows (status=5 = 0 rows — อย่าลืม set status ว่างตอน test)
- **ใบวางบิล** — paper 816×520px / 215.9×137.5mm — `@page margin 0` — 1 หน้า/ใบ + prev/next + keyboard + print ทุกหน้า
- **ใบเสร็จรับเงิน** — `api/p050_billing.php` (SQL เดียวกันกับใบวางบิล — MIH+DEB+PER, Duedate=MIHdate+30) — A4 794×1123px padding 56.69px — `@page{size:210mm 297mm;margin:15mm}` — 4 ตาราง + ลงนาม — layout สุดท้ายใน skill `thaimade-portal` → `references/p050-receipt-report.md`
  - T1: 3 คอลั่น 66.7/15.3/18% — rows 50/50/40/40/50/30px — ไร้ขอบ ไร้ bg — เส้นดำ 1px ใต้ KTV เท่านั้น — labels ตัวหนา — ชื่อ/ที่อยู่ wrap — วันที่ dd/MM/yyyy — แถว 2 (ใบเสร็จรับเงิน 18px) middle
  - T2: 5 คอลั่น 25/25/25/11.11/13.89% — 4 คอลั่น (เลขที่ D/O|ลงวันที่|วันครบกำหนด|จำนวนเงิน colspan=2) — header ตัวหนา — แถว 2 padding-top 10px + item 300px — วันครบกำหนด = blank — ข้อความแถว 3 = 11px
  - T3: 6 คอลั่น 27.78/22.22/19.44/5.56/11.11/13.89% — 11px (cols 5-6 = 12px) — underline inline — ชิด T2 — cols 5-6 มีขอบ
  - T4: 3 คอลั่น 11.76/54.76/21.43% — margin-top 30px — cols 1,3 ไร้ขอบ — col 2 middle — thaiBaht
  - ลงนาม: 2 box 160px h56 — margin-top 100px — font 12px
- **Preview** — 1 หน้า/ครั้ง — zoom localStorage `p050_preview_zoom` — default radio = billing
- modules.php: P050 status ready (11 modules ready — P033 placeholder)

### 14/09 — P034 ประวัติทางการเงินลูกหนี้ — **READY**
- **Data = MAC5 + Odoo 17 (PostgreSQL)** — customer detail page (ไม่ใช่ launcher)
- **ค้นหา = autocomplete** — `api/p034_search.php` — `DEB ⋈ DEG` (TOP 50, DEBhide=0, DEBlock=0) — `DEBcode LIKE ?% OR DEBnameT LIKE ? OR CONVERT(VARCHAR,DEBcontactT) LIKE ?` — item = code + ชื่อ + (อำเภอ) — textbox 50% ไม่มีปุ่มค้นหา — debounce 200ms + sequence guard (race condition)
- **7 cards** — `api/p034_cards.php` — ผู้แทน=DEBsalesP, เครดิต=DEBcreditTerm, วงเงิน=DEBlimit, **ยอด SO**=CPS (sumREQ-sumCUT1, clearALL=0), **ยอด INV**=CFS+CDC (CROSS JOIN), **ยอด Due**=CHQ (status=0, statusN=1), **ยอดเช็คคืนค้างชำระ**=CFS (CBA%)
- **หนี้ค้างชำระ** — `api/p034_debts.php` — CFS (IS, ไม่ใช่ CIV%) + CDC (AS/BS) UNION ALL — 6 col + total row (ยอดรวม = ยอด INV) — วันที่ พ.ศ.
- **เช็ครอผ่าน** — `api/p034_checks.php` — 3 CTE (Paid/ReturnedCheque/Pending) — **2 steps** (PDO ไม่ prepare TOP(@D3) — คำนวณ D1/D2/D3 ก่อน) — 8 col — **เฉลี่ย(วัน)** = AVG(DATEDIFF(MIRbinvDate...)) 1 query ใช้ IN
- **Odoo followup** — `api/p034_followups.php` — conn `c1788406918263` (MERP_live) — project_task ⋈ res_partner (active, stage≠68, project=4, company_registry) — 5 col — ความคิดเห็นกว้าง (table-layout:fixed) — **PostgreSQL lowercases ID → id**
- **Tables:** zebra + column separators + center (ยกเว้นมูลค่า/ยอดรวม right) — followup vertical-align:top — pager 15 ทุกตัว
- Test: 31260-009 (Due 22,587 + เช็ค avg 65), 24000-010 (INV=ยอดรวม 14,140), 34130-009 (Odoo 3 rows)
- **2 เมนู — หน้าเดียวกัน** (type `link`): บัญชี › สินเชื่อ + **ธุรการ › พิมพ์เอกสาร** (modules.php line ~145) — branch `programId === "P034"` — TEST 2026-09-14: ทั้ง 2 เมนูคลิกเปิด p034Ref + breadcrumb ถูกต้อง — **user ยืนยันแล้วทั้ง 2 เมนู**
### 12/09 — P106 Print Barcode — **READY**
- **Data = MAC5** — `api/p106_products.php` 3 SQL (TOP 50, require reference): product = `STK` (STKlock=0, STKhide=0), PO = `MIL⋈STK⋈MIH` MIHtype='PP', Receive = MIHtype='IP' — return STKcode/STKdescT1/STKdescE3/STKbarC1
- **รายละเอียดฉลาก (L/A4)** — `api/p106_details.php` — `BI_CUBE.dbo.STKguide ⋈ STK` (STKhide=0) → STKname/STKguide/STKwarning/CASE DefaultUnit 1-5→STKuname (หน่วย) — บริษัท/ที่อยู่ hardcode (มหาโชค มหาชัย)
- **ฉลาก 4 ขนาด (จาก C# iTextSharp user):** S=387×101px 3 ดวง 102.3×26.8mm margin 0 (name pad-top 10px); M=387×133px 2 ดวง 102.3×35.3mm margin 0; L=376×376px 1 ดวง 99.4×99.4mm margin 15px (name mt15 mb10); A4=794×1123px 8 ดวง (2×4) 210×297mm margin 0 — **1 ช่อง = 272f×205f = 96.22×72.15mm** จัดกลาง
- **Zoom default:** S/M/L = 100%, A4 = 75% (@page size ตามขนาดที่เลือก)
- **Label name = STKdescE3** (fallback STKdescT1) — table column แสดง STKdescT1
- Workspace 45:55, table 4-col (90/auto/110/75px), pager 15, toolbar ล่างชิดขวา
- Test: 10010671 = กรองแสง (descE3) + details ครบ (guide/warning/unit=Ea) — 4 ขนาดวัดจริงผ่าน

### 12/09 — P034 ประวัติทางการเงินลูกหนี้ (mock UI — รอ SQL)
- `assets/js/p034-debtor-history.js` (IIFE P034DebtorHistory) — design จาก demo/P034_demo.html — mock 3 ลูกหนี้ (C-1024/C-2048/C-3072)
- ค้นหารหัส (prefix) / ชื่อ (substring) + require * + toast ไม่พบข้อมูล
- Layout: panel ลูกหนี้ (รหัส+ชื่อ/ที่อยู่/โทร/เริ่มค้าขาย) + 6 cards (วงเงินเครดิต/INV/Due/ค้างชำระ/SO/ผู้แทน) + table หนี้ค้าง 6-col (badge เกินกำหนด=red/amber, รอชำระ=yellow) + table เช็ค/เงินโอน 6-col (ผ่านแล้ว/สำเร็จ=green, รอ clearing=yellow) + timeline ทวงหนี้ — tables pagination 15
- **รอ user:** SQL MAC5 (ค้นหาลูกหนี้, 6 cards, หนี้ค้าง, เช็ค/เงินโอน, ประวัติทวงหนี้ — table timeline มีใน DB ไหม?) → status ready

### 20/10 — P083: fix result-panel Thai titles (commit 14fca44)
- Result panel H2: ผลแการค้นหา PickList To Load (was old generate-doc prefix)
- Table 2 title: รายการสินค้า บาอะห฻ล่
- Table 3 title: รายการสินค้า บาตตเ่อรี
- cache bump index.php p083-picklist-load.js?v=20261020f
- Verified via codepoint dump (unicodedata) — all Thai strings correct

### 20/10 - P083: By Route column + API By Route query
- api/p083_search.php: added By Route query (user SQL 20/10) - route dropdown (all/Route1=M1,M2,M3/Route2=M4,M5/M6-M9) + warehouse checkboxes; returns route:[{STKcode,STKgroup,STKdescT1,STKdescT2,qty,Route}]
- JS: search sends status+route+warehouses; By Route table = 6 cols (5 + Route); subtitle = status + route label; count/toast include route rows
- cache bump p083-picklist-load.js?v=20261020h
- CDP 18/18 (status 17: sp 0 / qc 2 / route 20, route row 6 cells last=M9)

### 20/10 - P083: search button loading spinner (3a9f8e7)
- CSS spinner (p083-spin) in search button: hidden by default, .searching class toggles display + 0.7s rotation during API call; button disabled + cursor:wait
- cache bump p083-picklist-load.js?v=20261020i
- CDP 10/10 (spinner hidden->visible+animating->hidden)

### 20/10 - P083: generate button -> API (C# clone) (ab7126d)
- api/p083_generate.php now COMMITTED (was untracked): 3-section report per C# frm_PickListToLOAD_v2 (sp/qc getFilter + byRoute + getTotalStk grand/unit); route=all loops Route1,Route2,M6-M9
- JS doGenerate(): form submit -> API {status,route,groups} -> map items.rows -> customers -> sectionHtml -> modal A4; gen spinner (generating class) during call
- sectionTable grand cell: single string grand + 5 spaces + unit (C# getTotalStk format)
- cache bump p083-picklist-load.js?v=20261020j
- CDP 14/14 (status 17 route all: 2 sections Zone QC + Route M9, 22 product rows, modal sub 22 items)

### 20/10 - P083: generate guard (4d727f8)
- doGenerate() blocks when all 3 search tables (route/sp/qc) are empty: toast (Thai, codepoint-verified) + no API call
- cache bump p083-picklist-load.js?v=20261020k
- CDP 7/7 (no-modal/no-spin/enabled before search; toast cps exact; modal opens after search with 22 rows)

### 20/10 - P083: modal report = true A4 per C# (091ca41)
- reportDocHtml: .p083-page 210x297mm (793.7x1122.5px) overflow hidden, @page A4 margin 30pt 20pt (C# Document(PageSize.A4,20,20,30,30)), THSarabunNew
- table 550pt fixed 7 cols (sp/qc 70/220/70/65/60/30/35, route 80/200/...), thead bg #e6e6e6 14pt bold, grow row bg #f8f8f8 (stkcode bold + desc, grand cell border, [sto] right/bottom), crow 14pt
- section = new A4 page (C# doc.NewPage), footer (C# 0e2b 0e19 0e49 0e48 0e32 + page no) bottom-left via margin-top:auto
- pagination script (P081 pattern): rows overflowing 297mm split to .p083-cont pages, thead+colgroup repeated, page numbers renumbered
- route section: col1 = Route per row (API toItems now forwards Route), grow wh cell colspan 2
- cache bump p083-picklist-load.js?v=20261020l
- CDP 13/13 (page 793.7x1122.5, table 733.8px, colors, 14pt=18.667px, footer cps, 3 pages seq 1-2-3)

### 20/10 - P083: report header per page + uniform 7-col table (a10a359)
- User spec: header (title+meta) split per page; section titles: Zone SparePart / Zone QC / Route M1-M2-M3 (Route1), M4-M5 (Route2), M6..M9 direct
- ALL tables (sp/qc/route) = same 7 cols 70/220/70/65/60/30/35pt (route no longer 80/200/...)
- meta row = status + printed date only (removed machine/ดอย)
- pagination: continuation pages (.p083-cont) now repeat section title + meta (copied from first page) before thead
- cache bump p083-picklist-load.js?v=20261020m
- CDP 15/15 (A4 793.7x1122.5, table 733.8px, e6e6e6/f8f8f8, 14pt, footer, 2 unique section titles, 3 pages seq, cont-page has header+meta, meta no machine)

### 20/10 - P083: table col7 45pt (816294e)
- report table widths 70/220/70/65/60/30/45 (total 560pt), cache 20261020n, CDP 15/15 (table 747.2px)

### 20/10 - P083: report table grid borders (2657dee)
- .p083-table th,td border 1px solid #000 (all 3 tables), cache 20261020o, CDP 16/16

### 20/10 - P083: grow row no inner vertical line (ab9a4ff)
- .p083-grow .p083-qty border-right:none + .p083-whcell border-left:none (C# borders: qty TOP|LEFT|BOTTOM, wh TOP|RIGHT|BOTTOM), cache 20261020p, CDP 17/17

### 20/10 - P083: result table titles Zone SparePart / Zone QC (6da1b7f)
- table 2 title = รายการ Zone SparePart, table 3 = รายการ Zone QC (Thai word copied from TH_RIALANG constant)
- cache 20261020q, CDP 10/10 (sp-title/qc-title/rt-title exact)

### 20/10 - P083: panel H2 = 'PickList To Load' (cba4f1b)
- H2 removed Thai prefix, now exactly 'PickList To Load' (all ASCII)
- cache 20261020r, CDP 11/11 (h2-title exact)

### 21/10 - P022: fullscreen mouse-wheel zoom + auto-fit (pending commit)
- Fullscreen overlay: img auto-fit on load (scale to stage, max 100%), mouse wheel zoom 20%-800% (x1.1/step), zoom % badge in fs-bar, close = X button / Esc / click backdrop (existing)
- CSS: .p022-fs-stage img max-width/max-height none (scale via transform), .p022-fs-zoom badge
- cache v=20261021a (first ?v= on p022-billing-doc.js), CDP 7/7 (fit 73%, wheel in 73->80, out 80->73, close btn)

### 21/10 - P082: UI clone P080 + search API (5c71733)
- P082 PickList To Pack: UI clone from P080 (launcher date+status 12+search btn, panel 5-col table, empty state, toast) — `assets/js/p082-picklist-pack.js` (IIFE P082PickListPack), portal.js branch+mount (p082Root), index.php ?v=20261021b
- `api/p082_search.php` — clone P080 SQL, STKgroup NOT IN tb_GroupSparepart(Active) AND NOT IN tb_GroupBattery(Active) (P080 = IN battery only)
- Verified: status 42 → P080=3 (battery), P082=238, overlap=empty; CDP 16/16 (render + real search 238 rows)
- Generate button = stub (toast) — waiting C# reference

- 21/10: P082 remove head-date field (edcc5ad) - launcher = status + search only, subtitle no date, cache 20261021c, CDP 17/17

## P082 Status Dropdown Width (2026-10-22)

- Status dropdown (invoice status) shortened to 50% of launcher: `.p082-field{width:50%}`
- Launcher changed grid -> flex: search button sits right after the dropdown (gap 14px); mobile rule -> flex-wrap + field 100%
- Cache: p082-picklist-pack.js?v=20261022b — CDP: field = 48% of body, gap to button 14px

## P082 Sparepart Group Settings (2026-10-22)

- Settings button on the same row as the back link: Sparepart group -> CRUD `BI_CUBE.dbo.tb_GroupSparepart` via `api/p082_sparepart_groups.php` (clone of the reverted P083 pattern, single table)
- Modal: list + add/edit/delete, flash on save, confirm on delete, Esc/X/backdrop close
- portal.js: `#p082SettingsWrap` span next to back button (same flex row)
- Also fixed P082 `showToast` el.toast undefined bug (same as P083)
- Cache: p082-picklist-pack.js?v=20261022c, portal.js?v=20261022a
- CDP: 11/11 (button + modal + add/edit/delete round-trip + search still works; test row cleaned up)

## P082 Battery Group Settings (2026-10-22)

- Second settings button next to back link: Battery group -> CRUD `BI_CUBE.dbo.tb_GroupBattery` via `api/p082_battery_groups.php`
- Grp modal now mode-aware (sp/bat): `GRP_STATE.mode`, `grpApi()` picks endpoint, `openGrpModal(mode)`, title from GRP_TITLES
- Cache: p082-picklist-pack.js?v=20261022d
- CDP: 9/9 (2 buttons, battery modal 25 rows, add/delete round-trip, sparepart modal still 58 rows; test row cleaned up)

## P082 3 Result Tables (2026-10-22)

- Panel "ผลการสร้างเอกสาร PickList To Pack" = 3 tables (clone P083 pattern): Zone 01 (excl. spare/battery groups) / Zone SparePart (tb_GroupSparepart Active) / Zone QC (tb_GroupBattery Active)
- 5 cols each: รหัสสินค้า | กลุ่มสินค้า | ชื่อสินค้า | ชื่อสินค้า | จำนวน (SBLqty)
- api/p082_search.php: 3 queries, same base (MIH+MIL+STK, MILsto='01', MILcut=-1, SBLqty subquery SBLsto 01/03/04), group filter differs; returns zone01/sp/qc + count
- Cache: p082-picklist-pack.js?v=20261022e — CDP 10/10 (status 6: 25/1/0, counts + footer match)

## P082 Zone Tables Always Visible (2026-10-22)

- 3 zone tables (Zone 01 / Zone SparePart / Zone QC) now always visible on the panel — no more display:none before search (removed the show/hide toggle in render + HTML)
- Cache: p082-picklist-pack.js?v=20261022f — CDP 5/5 (visible before search with 0 rows, rows fill after search)

## P082 Search SQL = User Version (2026-10-22)

- api/p082_search.php rewritten to the user's exact SQL: all 3 tables use MIHstatus=? + MIHtype='IS' + MILcut=-1 + MIHcancel=0 + MILvCol2 first-char IN ('a'..'k'); NO MILsto='01', NO SBLqty — qty = SUM(MILquan/MILconv)
- Zone 01: + LEFT JOIN JOB_TransportRoute, NOT IN (sp UNION bat), NOT LIKE '%SP%' / Zone SparePart: IN tb_GroupSparepart(Active) OR LIKE '%SP%' / Zone QC: IN tb_GroupBattery(Active)
- JS: qty column reads r.qty (was r.SBLqty)
- Cache: p082-picklist-pack.js?v=20261022g — CDP 5/5 (status 43: 14/4/0 = 18 rows; status 6/17/42/50-55 = 0 rows — data currently has colv2 a-k only in status 43)

## P082 Generate -> A4 Report Modal (2026-10-22)

- สร้างเอกสาร button (was stub/toast) now works - clone C# `demo/file_ref/Tailor_Made/AppPickList/frm_PickListToPack.cs`
- `api/p082_generate.php` (NEW): POST {connectionId, status} -> 3 sections via `getPackFilter` (sp/qc/z01, clone C# getFilter 4-param: MILvCol2 a-k, sp=IN tb_GroupSparepart OR LIKE %SP%, qc=IN tb_GroupBattery, z01=NOT IN both + NOT LIKE %SP%) + `grandTotal` (clone C# getTotalStk: STKconv1/STKunit1-5, GrandTotal + uname). Returns sections:[{key,items:[{stk,desc1,sto,grand,unit,rows:[{name,contact,vnos,date,qty,unit}]}]}]
- Modal A4 report (clone P083 pattern): overlay + iframe srcdoc + zoom 50-200% (25% steps) + print + Esc. `reportDocHtml` builds the A4 doc (THSarabunNew, @page A4 margin 30pt 20pt, table 7col 70/220/70/70/60/30/35pt, grow row = รหัส + ชื่อสินค้า / grand total / [sto], page footer หน้่า N). `doGenerate` maps API sections -> sectionHtml, opens modal
- 3 sections in C# order: Zone SparePart (page 1) / Zone QC (page 2) / Zone 01 (page 3); titles `PickList [To Pack][Zone SparePart|QC|01]`
- JS: state += zoom/escBound/paperHtml/sections/products/filters; API.generate; copied from P083: fmtDate/fmtStamp/machineName/reportDocHtml/openReport/setZoomLevel/applyZoom/closeReport (renamed p083->p082); fresh: sectionTable/sectionHtml/doGenerate; rep-* CSS added to array
- Cache: p082-picklist-pack.js?v=20261022i - CDP: status 65 (129 rows) -> modal opens (flex), 12 pages (Zone 01 112 items paginate), 3 titles, thead 6 headers correct, 129 grow rows, footer หน้่า 1
- NOTE: test data now in status **65 (65-Test)** = 129 rows (sp 16 / qc 1 / z01 112); status 43/6/17/etc = 0 (user moved data to 65)

## P082 Clear Tables on Empty Search (2026-10-22)

- doSearch: when count=0, now clears all 3 zone tables (rows01/rowsSp/rowsQc innerHTML) + counts (c01/cSp/cQc = 0) + state arrays before render — previously old rows stayed visible
- Cache: p082-picklist-pack.js?v=20261022j - CDP: search 65 (112/16/1) then search 6 (empty) -> all 3 tables + counts = 0

## P082 Compact Panel Header + Title (2026-10-22)

- Panel H2: "ผลการสร้างเอกสาร PickList To Pack" -> "PickList To Pack" (user request)
- Header compact 77px -> 49px: .p082-panel-title h2 margin:0 (browser default h2 margin was the gap), p margin:1px 0 0, .p082-panel-header min-height 40 padding 6px 15px, header gen button inline row (flex-direction:row, min-height 34)
- Cache: p082-picklist-pack.js?v=20261022k - CDP: title="PickList To Pack", header 49px

## P082 Tighter Gap Below Title (2026-10-22)

- Gap below H2 reduced: .p082-panel-header padding 4px 15px 2px, .p082-res-tables padding 8px 15px gap 12, .p082-app gap 10
- Cache: p082-picklist-pack.js?v=20261022l - CDP: header 43px, gap below title 8px

## P082 READY (2026-10-22)

- User: P082 ready - data/modules.php: P082 status=ready + ready list updated (P082 added after P081)
- P082 full: search (user SQL, 3 zones a-k, qty=SUM) + empty search clears 3 tables + grp settings sp/bat + status 65-Test + generate -> A4 report modal (clone C# frm_PickListToPack) + compact header/title
- Cache: p082-picklist-pack.js?v=20261022l

## P082 Remove 65-Test Status (2026-10-22)

- User: remove 65 from status dropdown (test data done) - STATUS_OPTIONS back to 12 (last = 55-PL ถอนั BKK)
- Cache: p082-picklist-pack.js?v=20261022m - CDP: 12 options, no 65

## P079 UI Only (2026-10-22)

- User: P079 next - UI only, clone demo/P079_demo.html (PickList Marketplace)
- assets/js/p079-marketplace.js (new): IIFE window.P079Marketplace={mount} - launcher (doc date range + head date + status 27-Marketplace fixed disabled + customer group all/jam/beer/mkt + generate button)
  + summary 4 cards (docs/products/qty/group) + panel paper (7-col table, product grow rows + order rows, group tags jam/beer/mkt, platform tags) + empty state + print button (window.print)
- Data = 10 mock rows from demo (no API yet); filter by date range + group; group by productCode; dates พ.ศ. (+543)
- Thai: all extracted from demo file (file->file splice, no typed Thai); summary card labels composed from trusted fragments (จำนวน+เอกสาร/สินค้า)
- portal.js: P079 branch + mount (byte-identical to P082 block) - index.php: p079-marketplace.js?v=20261022b, portal.js?v=20261022b
- CDP 18/18 PASS (labels/status/h2/badge/summary 9/5/34/paper 5+9 rows/empty state)

## P079 UI Tweak (2026-10-22)

- User: remove 4 summary cards; status field same size as doc-date
- Removed: summary grid section + 4 cards + el.sum* refs + summary CSS + unused BOX/CHART/USERS icons
- Status field: span-2 (same 785px as doc-date field; empty spacer div after head date keeps row alignment); date-range width:100%
- Cache: p079-marketplace.js?v=20261022c - CDP: summaryCards=0, docFieldW=statusFieldW=785

## P079 Remove Paper Title (2026-10-22)

- User: remove paper H1 "PickList [Marketplace]" - removed h1 + .p079-paper-title CSS, paper-meta margin-top 0
- Cache: p079-marketplace.js?v=20261022d - CDP: title gone, paper+meta+5 rows ok

## P079 Remove Paper Table (2026-10-22)

- User: remove the whole paper table - removed table markup + tbody fill + groupByProduct + GROUP_INFO + esc + table/tag CSS (keep paper meta header: status/group/doc/head/printed)
- Cache: p079-marketplace.js?v=20261022e - CDP: table gone, meta shows, badge 8, empty state ok

## P079 Single-Row Launcher + Generate in Panel (2026-10-22)

- User: status = from-date width, group = to-date width, search button at end, generate btn moved to print area, head date removed
- Launcher now 1 row 6-col grid: [วันที่เริ่ม][ถึงวันที่][สถานะ][กลุ่มลูกค้า][ค้นหา] - from=status=192.8px, to=group=192.8px (CDP verified)
- Search button (type=submit, blue) in form; generate button (gradient) moved to panel header next to print; head date field removed (metaHead = isoToday)
- Thai labels from trusted bytes: วันที่เริ่ม (P013), ถึงวันที่ (P008), ค้นหา (P006); SEARCH_ICON from P082
- Cache: p079-marketplace.js?v=20261022f - CDP: labels/widths/buttons all ok, search+gen click work (8 รายการ)

## P079 Green Search Button + Icon Colors (2026-10-22)

- User: search button green + magnifier icon; icons must not be black
- Search button: green gradient (#34d399->#059669), white text/icon, magnifier (circle+handle) SEARCH_ICON
- Global rule `.p079-app svg{fill:none;stroke:currentColor;...}` - all icons inherit container color (cal/chev gray, panel blue, print blue, gen/search white)
- Fixed: `.p079-input-wrap svg` -> `.p079-input-wrap > svg` (search btn is inside input-wrap; old rule grayed + absolute-positioned its icon)
- Cache: p079-marketplace.js?v=20261022g - CDP: green bg, white magnifier, no black strokes

## P079 Remove Paper Meta Block (2026-10-22)

- User: remove paper meta lines (status/group/doc date/head date/printed) - removed .p079-paper-meta markup + el.meta* refs + assignments + fmtStamp + CSS; paper now empty article
- Cache: p079-marketplace.js?v=20261022h - CDP: paperMeta=false, paper empty, search/gen/badge ok

## P079 P082-Style Result Section (2026-10-22)

- User: not paper style - like P082 but 1 table - paper article replaced by .p079-res-tables > .p079-rt (white card) > .p079-rt-title (blue bar: รายการสินค้า Pick List Marketplace + count badge) > .p079-rt-wrap > .p079-ztable (5 cols: รหัสสินค้า/ชื่อสินค้า/ชื่อสินค้า/จำนวน/หน่วย, zebra+sticky+hover cloned from P082)
- id p079Paper kept on res-tables div (doPrint/empty toggle unchanged); count badge p079ItemsCount = row count; qty col number class
- Cache: p079-marketplace.js?v=20261022j - CDP: title+count+5 ths+8 rows PASS

## P079 Group Values EC/EC01/EC02/EC03 (2026-10-22)

- User: group values - EC=EC-Ecom-ทั้งหมด, EC01=EC-Ecom-(แยม), EC02=EC-Ecom-(เบียร์), EC03=EC-Ecom-MKT (labels unchanged)
- Changed: GROUP_FILTER_LABELS keys, MOCK_ORDERS group values, option values, filterOrders check ("all" -> "EC")
- Cache: p079-marketplace.js?v=20261022k - CDP: 4 options, filter EC=8 = EC01(2)+EC02(3)+EC03(3) PASS

## P079 API Search (2026-10-23)

- User: ปุ่มค้นหา = real SQL (MIH/MIL/STK + DEB EC group, status 27, MILtype IS, MILcut=-1, date range on MILday/month/year)
- api/p079_search.php (new): POST {connectionId, status, dateFrom, dateTo, group} - parameterized; group param -> DEBgroup LIKE 'EC%' (EC) / 'EC01%' etc; returns {ok, count, rows:[STKcode, STKdescT1, STKdescT2, qty, MILuname]}; connectionId MAC5 c1788406814359
- p079-marketplace.js: MOCK_ORDERS + filterOrders + renderDocument + old doGenerate removed; added MAC5_CONNECTION_ID, API, apiPost(), showToast() (+toast markup/CSS/spin), doSearch() (date validation, loading state on search button, render 5-col rows, badge + subtitle + toast, empty state on 0 rows), doGenerate -> doSearch, form submit -> doSearch
- Data note: EC-group status-27 data exists 2025-05-28..06 (2026 empty) - CDP 2025-05-28..06-05: EC=300 rows, EC01=104 rows; 2026 dates: 0 rows -> empty state + toast "ไม่พบรายการตามเงื่อนไขที่ค้นหา"
- Cache: p079-marketplace.js?v=20261022l - CDP: mount+search+rows+badge+Thai PASS

## P079 Status 65-test (2026-10-23)

- User: status select + 65-test (27-Marketplace default) - select now enabled (was disabled); API already parameterized on status
- Data: status 65 = 30 MIH (groups CRE-F/DEP-F, not EC) - EC + 65 = 0 rows correct
- Cache: p079-marketplace.js?v=20261022m - CDP: 2 options, switch to 65 OK

## P079 Status 65 -> 77-test (2026-10-23)

- User: 65-test -> 77-test (value 77)
- Cache: p079-marketplace.js?v=20261022n

## P079 Title + Remove Print Button (2026-10-23)

- h2 = PickList Marketplace (no prefix) + panel print button removed
- Cache: p079-marketplace.js?v=20261022o

## P079 Report Modal (PDF ตาม C#)

- ปุ่ม สร้างเอกสาร = สร้างเอกสาร + เปิด report modal (A4) ตาม C# frm_PickListMarketplaceGUI.cs
- report API = api/p079_report.php (2 query: header + detail, รวม total นู PHP, ~2s)
- modal: title Pick List Marketplace + ประจำวันที่ (พศ.) + gray row ต่อ STO + row รวม
- footer: พิมพ์เมื่าอ d/m/Y H:i โดย machine + ปุ่ม พิมพ์เอกสาร (window.print) + ปิด X
- font THSarabunNew + Bold

## P079 Table Always Visible + Generate Gate (2026-10-23)

- table + ตาราง always visible (no empty state, no display none)
- search 0 rows: table + ตาราง + 0 rows
- ปุ่ม สร้างเอกสาร = disabled เมื่อ ตาราง 0 rows (no modal)
- search >0 rows: ปุ่ม สร้างเอกสาร enabled -> report modal
- removed: empty state (HTML+CSS+INBOX_ICON) + paper display none/show
- Cache: p079-marketplace.js?v=20261022s
- CDP PASS 5/5: mount disabled+table, gen empty blocked, search enables 300 rows, gen opens report, zero disables+keeps table

## P079 Search Block Layout 6 Fields (2026-10-23)

- search block = 6 fields, 3 cols x 2 rows (grid repeat(3,1fr))
- row 1: วันที่เริ่ม / ถึงวันที่ / วันที่หัวเอกสาร
- row 2: สถานะใบแจ้งหนี้ / กลุ่มลูกค้า / search button
- วันที่หัวเอกสาร = report as-of date (C# dateTimeHeader) - not a search filter; default today
- report modal asof = fmtAsOf(el.headDate.value) -> dd <month> yyyy BE
- Cache: p079-marketplace.js?v=20261022w
- CDP PASS 2/2: layout 6 fields 3col + asof = head date (2025-06-01 -> dd month 2568)

## P079 Report Modal Zoom (2026-10-23)

- modal head: zoom group (- / % / +) before print button; CSS zoom on modal body
- range 50-200%, step 25, reset 100% on open; print CSS resets zoom to 1
- CDP PASS 6/6: buttons+100%, 125%, 150%, min 50% clamp, max 200% clamp, sheet size scales (397-1587px)
- Cache: p079-marketplace.js?v=20261022w

## P079 Report Modal = P083 Style (2026-10-23)

- overlay + iframe srcdoc (own A4 doc, THSarabunNew fonts, @page A4)
- head: title + sub (status — group — N รายการ) + zoom -/%/+ + close X
- footer: hint รายงาน A4 — พิมพ + ปุ่มพิมพ์ (iframe print)
- zoom 50-200% step 25 via iframe setZoom; reset 100% on open
- close = X / Esc / overlay click; loading spinner until API done
- CDP PASS 4/4: iframe sheet 1289 rows, zoom 125 applied, Esc closes
- Cache: p079-marketplace.js?v=20261022y

## P079 Report Sheet Spec (2026-10-24)

- table 7 cols in pt: 50/20/250/70/60/50/50 (table-layout fixed)
- title "Pick List Marketplace" centered; asof line centered (d MMMM yyyy พ.ศ.)
- status line: สถานะ : [status]  พิมพ์เมื่าอ : [printedAt] (left, under asof)
- cap row (พิมพ์เมื่าอ...โดย machine) removed from table
- rowspan STO per product group; dates dd/mm/yyyy พ.ศ. (Number() fix)
- CDP PASS 5/5: cols pt, title, status line, no cap row, dates ddmmyyyy
- Cache: p079-marketplace.js?v=20261022z

## P079 Report stline Row + Num Font (2026-10-24)

- status+printed line moved from under asof into first table row: colspan=7, border:0 (class .stline)
- qty/total numbers font Arial -> THSarabunNew (.p079-rt2 .num)
- CDP PASS 7/7: cols pt, title, stline, no cap row, dates, no status div, num font Sarabun
- Cache: p079-marketplace.js?v=20261023a

## P079 Report A4 Pagination (2026-10-24)

- sheet -> section.p079-page (210x297mm, overflow hidden, flex column)
- client-side pag(): split rows at page bottom, new section per page
- header (title + asof + table thead) repeated on every page
- page number "หน้า N" bottom-right (margin-top:auto), renumber after split
- STO rowspan rebuilt per page via data-sto + fixSto (groups split across pages)
- table width 550pt centered; @page margin 20pt 10pt (C#: L10 R10 T20 B20)
- zoom 50-200% still works (setZoom -> fit + pag)
- CDP PASS 7/7: 37 pages, pgno 1-37, thead each page, no data-sto left, sto cells, foot น, rows 1288; zoom 125 + page2 header verified
- Cache: p079-marketplace.js?v=20261023b

## P079 PickList Marketplace — READY (2026-10-24)

- user ยืนยันพร้อมใช้งาน — modules.php P079 -> status: ready (39 modules ready)
- สรุป: UI clone demo + search API (p079_search) + report modal P083-style (overlay + iframe srcdoc A4)
- search block 6 fields 3x2 (วันที่เริ่ม/ถึง/วันที่หัวเอกสาร + สถานะ 27/กลุ่ม/ค้นหา) — วันที่หัวเอกสาร = report as-of
- generate button disabled ถ้าตารางว่าง + ตารางแสดงเสมอ
- report: 7 cols pt (50/20/250/70/60/50/50), title/asof กลาง, stline (สถานะ/พิมพ์เมื่าอ) row แรกไม่มีเส้น, STO rowspan, dates dd/mm/yyyy พ.ศ., font THSarabunNew ทั้งหมด
- A4 pagination: แบ่งหน้า 297mm + หน้า N + header ซ้ำทุกหน้า + table กึ่งกลาง + margin ตาม C#
- zoom 50-200% step 25 + print + Esc/overlay close
- Cache: p079-marketplace.js?v=20261023c

## P084 PickList[IRW][Zone QC] — clone P080 (2026-10-24)

- user: copy P080 มาเลย, แตกต่างกันที่ SQL (เดี๋ยว user ให้ SQL P084)
- clone P080 (byte rename P080->P084, Thai ปลอดภัย):
  - assets/js/p084-picklist-irw.js (834 บรรทัด, export window.P084PickListIrw)
  - api/p084_search.php + p084_generate.php + p084_groups.php (SQL ยัง = P080 — รอ user ให้ SQL P084)
- wiring: portal.js program block P084 (breadcrumb + p084SettingsWrap + p084Root) + mount P084PickListIrw
- index.php: p084-picklist-irw.js?v=20261024a
- modules.php: P084 = placeholder (NOT ready - user ยืนยันรอ SQL P084)
- CDP PASS: root mount + settings btn + export P084PickListIrw + breadcrumb (ธุรการ › PickList (PD/QC) › P084)
- ต่อไป: user ให้ SQL P084 -> ดับเบิลเข้า p084_search.php + p084_generate.php

## P084 Status Options (2026-10-24)

- user: status = 18-PickList QC/PD + 26-PD/QC (เพิ่ม 18 + ตัด status อื่นออก)
- CDP PASS: 2 options (18 default)
- Cache: p084-picklist-irw.js?v=20261024c

## P084 Remove Settings + User SQL (2026-10-24)

- user: เอาปุ่ม "ตั้งค่ากลุ่มสินค้าแบตเตอรี" ออก — ตัด CSS .p084-settings-btn + .p084-grp-* + grp JS (GRP_STATE/grpLoad/grpSave/grpEdit/grpDel/openGrpModal) + ปุ่มใน mount + p084SettingsWrap ใน portal.js + API.groups
- default status = 18
- user SQL ปุ่มค้นหา (verbatim): ตัด filter กลุ่มแบตเตอรี (tb_GroupBattery) + เพิ่ม (MIHvnos LIKE 'IRW%' OR MIHvnos LIKE 'ICS%') — เข้า p084_search.php
- CDP PASS: root mount, settings wrap/btn หาย, status 18/26 (18 default), search status 18 = 1 row (SQL IRW/ICS ทำงาน)
- Cache: p084-picklist-irw.js?v=20261024d
- P084 ยัง placeholder (รอ SQL generate + user ยืนยันพร้อม)

## P084 Search SQL (2026-10-24)

- user ยืนยัน SQL ปุ่มค้นหา = เดียวกับที่อยู่ใน p084_search.php แล้ว (commit 483b20c) — ไม่มีอะไรเพิ่ม
- CDP PASS: search status 18 = 1 row (10360017)

## P084 Report Name + Search Table (2026-10-24)

- user: ปุ่มรายงาน = สร้างรายงาน (เดียว) + ชื่อรายงาน = Pick List[IRW][Zone QC]
- ตัดปุ่ม สร้างรายงาน (ซ่อนชื่อสินค้า) ออก (clone P080 มี 2 ปุ่ม — ปุ่ม ซ่อนชื่อสินค้า ไม่ใช่แบบ P084) + mode tech / barcode page ไม่ใช้งานแล้ว
- ชื่อ modal + sheet title = ' Pick List[IRW][Zone QC]' (แทน ' Pick List QC')
- ตารางผลค้นหา: table-layout fixed, colgroup (รหัส 110px, กลุ่ม 110px, ชื่อ 1/2 flex, คงเหลือ 90px), ชื่อสินค้า ยาว ellipsis
- CDP PASS: search 18 = 1 row, table fixed [100,100,479,479,100]
- Cache: p084-picklist-irw.js?v=20261024f
- P084 ยัง placeholder — รอปุ่น SQL สร้างรายงาน (p084_generate.php ยัง = P080)

## P084 Search Table 5 Cols (2026-10-24)

- user: รหัส/กลุ่ม/คงเหลือ = 100px, ชื่อสินค้า 1/2 ยืด — table-layout fixed + ellipsis
- commit 3b21b90 รวมชื่อเป็น 1 ช่องผิด spec → ย้อนกลับเป็น 5 คอลัมน์ (ชื่อสินค้า (1)/(2) แยก) commit 4365db2
- CDP PASS: 5 cols [100,100,479,479,100], Thai headers ตรง P080 (codepoint verify)
- Cache: p084-picklist-irw.js?v=20261024g

## P084 Pagination + h2 (2026-10-24)

- user: h2 = PickList[IRW][Zone QC] (ตัด 'ผลการสร้างเอกสาร') + ตารางผลค้นหาแบ่งหน้า 15 รายการ/หน้า + ปุ่มหน้าให้ดูสวยงาม
- h2: 'ผลการสร้างเอกสาร PickList[IRW][Zone QC]' -> 'PickList[IRW][Zone QC]'
- pagination: PER_PAGE=15, state.page, doSearch reset page=1, slice rows
- footer: 'แสดง X - Y · N รายการ' + pager (prev ‹ / numbers / next ›, ellipsis เมื่อ >7 หน้า, active = น้ำเงิน #1d4ed8, disabled opacity .4)
- CDP PASS (status 26 = 99 rows = 7 หน้า): page1 15 rows prev disabled, page3 31-45, next 46-60, page7 9 rows next disabled, prev 76-90, active btn blue
- Thai literals: harvest จาก function เก่า + cross-check P080 (codepoint verify) — ทุกคำตรง
- Cache: p084-picklist-irw.js?v=20261024h

## P084 Generate Button Gate (2026-10-24)

- user: ปุ่มสร้างรายงาน ไม่ทำงานถ้าไม่มีข้อมูลในตาราง
- syncGenBtn(): disabled = !(view=search && rows>0) — เรียกใน render ทั้ง 2 branch + doGenerate finally
- doGenerate guard: return ถ้าไม่มีข้อมูล; mount เรียก render() ตอนแรก (ปุ่ม disabled ในสถานะว่าง)
- CDP PASS: initial disabled, click guard (no loading/modal), search 26 (99 rows) -> enabled
- Cache: p084-picklist-irw.js?v=20261024i

## P084 Generate SQL = P080 (2026-10-24)

- user ยืนยัน: p084_generate.php ใช้ SQL ของ P080 (battery) ร่วมกันได้ — ไม่มีอะไรเพิ่ม
- P084 ครบชิ้นส่วน: search SQL (IRW/ICS) + generate SQL (P080) + UI + pagination + ready

## P038 Pending Push Check — UI (2026-10-24)

- Source: `demo/P038_demo.html` (1,345 lines) — clone UI ครบ (launcher filter + summary 4 ใบ + ตาราง 12 คอลัมน์ + print)
- ไฟล์ใหม่: `assets/js/p038-push-pending.js` (~58 KB) — IIFE `window.P038PushPending = { mount }`
- วิธีแปลง: Babel transpile ES5 (demo ใช้ arrow 44 / const-let / template literals) + CSS scope ใต้ `.p038-scope` + rename id เป็น `p038*`
- **ไม่ rename class** — demo generate HTML จาก JS (template literal) ถ้า rename เฉพาะ CSS/HTML จะไม่ match; ใช้ wrapper scope + specificity แทน
- Wiring: `portal.js` program block P038 (`p038Root`) + mount block; `index.php` script `?v=20261024b` + `portal.js?v=20261024k`
- Mock data ตาม demo (13 รายการ / ค้างส่ง 5.00 / จอง 1,933.00) — **ยังไม่มี API**
- CDP verify: mount OK, 12 คอลัมน์, sort/select/print/print-new/filter/empty state/date toggle ตรงกับ demo ทุกจุด
- `data/modules.php` ยังเป็น placeholder (UI only)

## P038 UI tweaks (2026-10-24)

- ตัดปุ่ม X (launcher-titlebar) ด้านบน launcher ออก + listener toggleLauncher
- ย้ายปุ่ม Print / Print ใหม่ จาก launcher ลงไป panel header "รายการสินค้าค้างส่ง / จอง" ด้านขวา (ข้าง badge)
- ตัด summary cards 4 ใบออก (จำนวนรายการ / ยอดค้างส่งรวม / ยอดเบิก/จองรวม / เลือกแล้ว) — HTML + CSS + JS update lines
- ปุ่มค้นหายังอยู่ใน launcher (submit ใน form) ใช้งานปกติ
- cache `p038-push-pending.js?v=20261024d`; CDP: titlebar/xbtn=false, panelBtns=[print,printNew], search+print work, no summary

## P038: Item 1 - Search API (2026-10-27)

- commit: 4e1831d
- `api/p038_search.php` (PHP 7.3, getDb($connectionId), PDO prepared statements)
  - logic from `demo/file_ref/Tailor_Made/AppBalanceCPS/FrmBalanceGUI.cs` Load_DataGrid
  - master: CPS (CPSclearALL=0, CPSsto IN warehouses, STKgroup<>'MKT', STKsnsv<>'3', REQ-CUT1<>0)
    + SBL pivot 7 warehouses [01],[01-B],[01-CL],[02],[03],[04-1],[04-2] + CPXqty + STRsubs
  - RSV: MIH+MIL (MILvnos LIKE 'RSV%', MILtype='SS', MIHcancel=0) merged with master
    (update RSVqty if same productCode, else insert)
  - date = TOP 1 CPSdateID per product (C# pattern); date filter applies to master only
  - filters: searchBy code/name/group (LIKE), warehouse, date range, pending >0/=0,
    reserve >0/=0, stock01 >0/=0, stock02 >0/=0, status 14 (MIHstatus='14', joinMIH) /
    31 (MILvCol1<>'') — status filter applies to master only (same as C#)
- `assets/js/p038-push-pending.js` (cache v=20261024f):
  - mock data removed; apiPost() fetch POST; search() async;
  - row with STRsubs => green background #d1f0d1 (C# pattern);
  - API_SEARCH = "api/p038_search.php", API_CONNECTION_ID = "c1788406814359"
- request: POST {connectionId, searchBy, searchText, warehouse, useDate, dateFrom, dateTo,
  pending, reserve, stock01, stock02, statusAll, statusChecks:[{value,checked}]}
- response: {ok, count, rows:[{date,groupCode,productCode,name,pending,reserved,pr,
  s01[3],s03,s04[2],unit,strsubs}]}
- verified: php -l OK; curl direct (status 14=347 / 31=301 / all-excl=873; date 10/20-31=655);
  browser CDP: mount=9 rows (group 1001-), search code 10010249=1 row, badge updates
- NOTE: API takes ~7-9s (heavy query, master+RSV 2 rounds) — button shows "ค้นหา..." while loading
- remaining: detail (item 2), print (item 3) — then ready + modules.php

## P038: Enter + default filters (2026-10-27)

- commit: (this entry)
- cache: p038-push-pending.js?v=20261027a
- 1. Enter key in search text box triggers search (keydown handler on p038searchText)
- 2. search() now uses searchSeq token: new search cancels stale response (old
  apiSearching guard blocked re-search while previous 7-9s query still running)
- 3. defaults: searchBy = code (was group), searchText empty (was 1001-),
  reserve = all (was has), status 14 + 31 both checked (was 31 only), statusAll checked
- verified CDP: DEFAULTS {searchBy:code, text:"", reserve:all, statusAll:true, st14:true, st31:true};
  Enter on 10010249 -> 1 row, badge updates, button re-enabled

## P038: Pagination 15/page (2026-10-27)

- commit: (this entry)
- cache: p038-push-pending.js?v=20261027b
- PAGE_SIZE = 15, client-side pagination over currentItems (sorted)
- pager div #p038pager under table: first/prev/numbers/next/last, ellipsis when
  pages > 7 (1 ... n-1 n n+1 ... last), active page = blue gradient, disabled state
- footer text: show range "from - to of N" (thai words harvested from file)
- select-all checkbox now applies to current page (pageItems), selection persists
  across pages via selectedIds
- page resets to 1 on new search and on sort
- verified CDP: P1 15 rows / badge 945 / footer range 1-15; next -> 16-30; last ->
  931-945; vision: layout clean, ellipsis + active state correct

## P038 item 2: row click -> detail modal + Edit -> comment modal (2026-10-27)

**Commit:** `297bf37` — cache `p038-push-pending.js?v=20261027c`

### UI
- Click any product row (not the checkbox) -> **detail modal** opens:
  - Title: "รายละเอียด — {productCode} {name}"
  - Table 12 cols (C# GridDetail): Edit | รหัสลูกค้า | ชื่อลูกค้า | เกรด | วันที่ | เลขที่ใบสำคัญ | รหัสสินค้า | จำนวน ขาย/จอง | จำนวนที่ส่ง | จำนวนค้างส่ง | สถานะ | หมายเหตุ
  - Loading / no-data / error states; X button + click-outside to close; hidden when printing
- Click **Edit** button in a detail row -> **comment modal** (small):
  - Title "Comment — {vnos}", textarea, ปิด / SAVE buttons
  - GET current MIHdesc on open; SAVE updates + refreshes detail row + toast
- CSS scope `.p038-scope`, ids: `p038detailOverlay/Title/Body/Close`, `p038commentOverlay/Title/Text/Save/Cancel/Close`

### API (new, PHP 7.3-compatible, getDb($connectionId))
- `api/p038_detail.php` — POST {connectionId, productCode, warehouse, useDate, dateFrom, dateTo, statusAll, statusChecks}
  - SQL = C# `CPS()`: part1 MIH LEFT JOIN CPS (CPSclearALL=0, CPSsto IN, CPSstkID) + DEB + AR_S + mil(PS)
    UNION ALL part2 RSV (MIHvnos LIKE 'RSV%', MILtype='SS', MIHcancel=0) + IC_S — ORDER BY CPScusID
  - status where-clause same logic as p038_search.php (14/31/exception)
  - Response {ok, count, rows:[{vnos,cusid,debname,debgrade,date,stkcode,req,cut,total,status,desc}]}
  - **Pitfall fixed:** `CPSsto IN ($stoSql)` — $stoSql already contains parens; double parens `IN ((...))` = SQL syntax error
- `api/p038_comment.php` — POST {connectionId, vnos} -> {ok, desc}; + desc -> UPDATE MIH SET MIHdesc (C# FrmEditComment.cs)
  - vnos whitelist `^[A-Za-z0-9-]+$`

### Tested
- curl: detail 10010249 -> 1 row (RSV16902-0163, status "7"); comment GET/UPDATE/GET-back PASS (test value restored after)
- CDP: 905 rows search, row click -> detail modal (12 th, 3 rows, Thai OK), edit click -> comment modal (ปิด/SAVE, Thai OK), both close OK; vision PASS both screenshots

## P038 item 4: Print V3 (2026-10-28)

- Button "Print V3" in panel-header (after Print V2) -> `printV3()` -> reuses `api/p038_v2.php` (same data: SumPriceCPS + CPS_detailReport)
- `api/p038_v2.php` detail rows now also return `datediff` (days since CPSdateID) — used by V3 sections
- Report = A4 PORTRAIT (C# PageSize.A4): named page `@page p038portrait { size: A4 }` + `#p038printArea.v3 { page: p038portrait }` (printArea gets class "v3" during print, reset after)
- 6 cols (C# widths 55/70/255/55/55/55 of 550 -> 10/12.7/46.4/10/10/10%): {glu,wanthi} / {rhas,lexthee} / {chue,raialueat} / {nuy,phaai} / {sungsue} / {kaangseng} — grey thead (repeats per page via browser thead)
- Product row `.prow` (blue, bold): group, stkcode, name, unit, sumstk, pending
- Detail rows: date (right), vnos (center), msg (pre-line: cus (grade) name contact per + @MILvCol1 + #MIHdesc), dep (center), order (right), balance (right)
- Section rows (C# datediff logic, once each per product on transition): "{up}" (colspan 2, bold, bottom border) when datediff > 15; "{down}" when <= 15
- CDP verified: select 2 -> Print V3 -> 6 th exact Thai match, both section rows, 1 prow, areaClass=v3 at print time, window.print called
- cache: `p038-push-pending.js?v=20261027k`

### Still open (P038, from C# FrmBalanceGUI.cs)

- (none — all C# features done: search, detail modal + comment, sub-detail table + customer print, Print V2 landscape, Print V3 portrait; C# btn_print V1 was commented out, Web Print/Print ๋ม่ exceeds it)
### Still open (P038, from C# FrmBalanceGUI.cs)
- item 3: Print V2 (PDF landscape), item 4: Print V3 (PDF portrait), item 5: customer level (GridDetail click -> dtSubDetail)
- data/modules.php still placeholder (not ready)


## P038 item 5: sub-detail table in detail modal (2026-10-28)

- Detail modal: 2 tables stacked (C# GridDetail + GridView_SubDetail), modal max-width 1360px
- Table 1 (rows from `api/p038_detail.php`) click -> loads Table 2 via `api/p038_subdetail.php`
  (POST `{connectionId, cusid, warehouse}` — warehouse REQUIRED, e.g. "01,01-B,01-CL,03,04-1")
  - SQL = C# `dtSubDetail(cusid)`: CPS (CPSclearALL=0, STKgroup!='MKT', STKsnsv!='3', qty!=0) UNION ALL RSV (MIHvnos LIKE 'RSV%', MILtype='SS', MIHcancel=0), ORDER BY CPSvnosID, CPSlistNo
  - response: `{ok, cus:{code,name,contact,group,grade}, count, rows:[{vnos,date,listNo,stkcode,group,desc,qty,rsv,balance,unit}]}`
- Table 2 always visible (empty until row click), print button `#p038subPrintButton` = C# btn_PrintCustomerCPSRSV (A4 landscape, 7 cols, RSV rows grey)
- Scroll architecture (user requirement: headers stay, only table scrolls):
  - modal-body `overflow: visible`
  - `#p038detailBody` = `flex:1 1 auto; min-height:96px; overflow:auto` + sticky `th` (top:0)
  - `.p038-sub` = flex column, `overflow:hidden`; `.p038-sub-head` (h4 + print btn) = `flex:0 0 auto` (fixed)
  - `#p038subBody` = `flex:1 1 auto; min-height:48px; overflow:auto` + sticky `th`
- CDP verified: sticky thTop-bodyTop=0 at scrollTop=500 (40 dummy rows), head fixed, both tables scroll independently; vision PASS

## P038 item 3: Print V2 (2026-10-28)

- Button "Print V2" in panel-header (after Print / Print ๋ม่) -> `printV2()` -> `api/p038_v2.php`
- Request: `{connectionId, products:[stkcode...], warehouse, useDate, dateFrom, dateTo, statusAll, statusChecks}` (same filter shape as search; products = checked rows only — toast if none)
- Response: `{ok, count, rows:[{group,stkcode,name,unit,sumstk,rsv,pending,balance,balance03,balance04,sumvalue, details:[{date,vnos,cus,msg,dep,order,rsv,balance,value,price,isRsv}]}]}`
- SQL:
  - header per product = C# `SumPriceCPS`: sumvalue (SBL 01 group), sumstk (SBL 03), pending (SBL 04-1/04-2), rsv (MIH/MIL RSV) — SBL subqueries use IN lists: sbl01=IN('01','01-CL','01-B'), sbl03=IN('03'), sbl04=IN('04-1','04-2'); CPSclearSTK=0 in sumvalue/sumstk only (NOT pending, NOT distinct)
  - distinct products = CPS (CPSclearALL=0) UNION RSV (MIL) — RSV-only products must appear (C# master grid merges RSV)
  - detail = C# `CPS_detailReport`: CPS UNION ALL RSV, 14 cols each branch (listno, vnostype, CPSdateID, datediff, CPSvnosID, CPScusID, DEBnameT, DEBgrade, DEBcontactT, total, MIHdesc, CPSper, DEPdescT, RSVqty, CPSstkREQ, CPSstkCUT1, CPSsumREQ, MILvCol1)
  - param order (CRITICAL): header = (sto,dates) x3 then sto,stk,stk; detail = sto,stk,dates(,stk when !reportRSV31)
- Report HTML (print area, A4 landscape via existing @page): title + "พิมพ์เมื่าอ" stamp (ค.ศ.), 10 cols: กลุ่ม/วันที่, รหัส/เลขที่, ชื่อ/รายละเอียด, หน่วย/ฝ่ายขาย, สั่งซื้อ, จอง, ค้างส่ง, คงเหลือ [01...]+[03,04...], ยอดเงิน, ราคา/ทุน — product rows `.prow` (blue bg, bold), detail rows below; col widths via nth-child (6.9/8.8/36/6.9/6.9/6.9/6.3/8.8/6.3/6.3%)
- CDP verified: 849 rows search -> select 2 -> Print V2 -> h1 + 10 th + product/detail rows rendered, Thai exact-match PASS, window.print called; vision PASS
- cache: `p038-push-pending.js?v=20261027j`

### Still open (P038, from C# FrmBalanceGUI.cs)

- item 4: btn_printV3 / bgWorker_DoWorkV3 — PDF portrait (~390 lines C#)
- C# btn_print (V1) is commented out — Web Print/Print ๋ม่ (browser print) exceeds it

## P038 Print V3 -> modal รายงาน A4 (2026-10-28)
- เปลี่ยน Print V3 จาก direct print เป็นเปิด modal แสดงรายงาน (pattern P083)
- Modal: overlay z-index 120 บน document.body, max-width 980px, head blue gradient, zoom -/+ (25-200% step 50%), ปุ่มพิมพ์, hint "A4 portrait - margins 20pt"
- iframe srcdoc: A4 210x297mm, @page{size:A4;margin:20pt}, padding 20pt, ฟอนต์ THSarabunNew @font-face ใน srcdoc (relative url — resolve ต่อ base URL ของ parent)
- ตาราง 1 header: 3 แถว — ชื่อ colspan6, พิมพ์เมื่าอ colspan6, หัว 6 คอลัมน์ (กลุ่มสินค้า/วันที่, รหัสสินค้า/เลขที่ใบสำคัญ, ชื่อสินค้า/รายละเอียด, หน่วย/ฝ่ายขาย, สั่งซื้อ, ค้างส่ง)
- ตาราง 2: 6 คอลัมน์กว้าง 55/70/255/55/55/55pt — แถวสินค้า (blue) + แถวกลุ่ม >15/<15 วัน (border-bottom) + แถวรายละเอียด
- ไม่ auto-print — view ก่อนแล้วกดปุ่มพิมพ์เอง (print = window.print ใน iframe)
- API ใช้ p038_v2.php เดิม (mี datediff)
- CDP verify: A4 793.67x1122.52px, padding 26.67px=20pt, Thai exact, fonts 400+700 loaded
- cache 20261027k -> 20261027l

## P038 fix: @media print missing closing brace (2026-10-28)
- Bug: the @media print CSS block (added in V2 patch) was missing its closing brace -> all CSS rules after it (V3 modal styles) got swallowed into the print block -> V3 modal invisible on screen (rendered in normal flow below the page) and its overlay blocked row clicks
- Fix: added the missing } to close @media print before .p038v3-overlay
- Verify CDP: V3 modal centered (backdrop + A4 sheet + data rows), close works (display:none), row click opens detail modal normally, no console errors
- cache 20261027l -> 20261027m
- Lesson: when CSS inside a style element is not applied, dump style.textContent and check brace balance (an unclosed block swallows everything after it)
## P038 V3 modal: near-fullscreen + auto-fit (2026-10-28)
- User: enlarge V3 modal so the whole A4 sheet is visible
- CSS: .p038v3-modal width calc(100vw - 24px) max-width 1400px, height calc(100vh - 16px) (height was missing before -> modal collapsed to 308px because iframe has no intrinsic height; max-height alone does not stretch)
- JS: v3Fit() on open — waits for iframe pages, zoom = min(bodyW/794, bodyH/(pages*1123+(pages-1)*10))*100, clamped 25-200; zoom +/- buttons snap to multiples of 25
- Added id="p038v3Body" to the body div
- Verify CDP: modal 1400x884 @1440x900, zoom 67%, A4 sheet 532x752 fits fully (scrollTop 0), vision PASS
- cache 20261027n -> 20261027o
## P038 V3 modal: 100% zoom + table 2 lines (2026-10-29)
- User: show V3 modal at 100% (not auto-fit); table 2 (data table) lines not visible
- Root cause of missing lines: at 67% auto-fit, 1px borders render sub-pixel/invisible
- Change: printV3 now calls v3SetZoom(100) instead of v3Fit()
- Table 2 borders already defined (.p038v3-tbl th,td{border:1px solid #000}); at 100% they render as visible black grid
- Verify CDP: zoomLabel 100%, detail-row td border-top/left = 1px rgb(0,0,0); vision PASS (100% + grid lines visible)
- cache 20261027o -> 20261027p
## P038 V3: table 1 = document header (2026-10-29)
- User: table 1 rows 1 (title) & 2 (print date) should have no grid lines; table 1 defined as the document header
- CSS added in v3DocHtml: .p038v3-hdr tr:nth-of-type(1) td,.p038v3-hdr tr:nth-of-type(2) td{border:0;background:transparent}
- Column-header row (tr.h) keeps 1px black grid + grey #dcdcdc background
- Verify CDP: r1/r2 border 0px, r3 border 1px + grey bg; vision PASS
- cache 20261027p -> 20261027q
## P038 V3: header on every page + page number (2026-10-29)
- User: when the report spans pages, the document header (table 1) must repeat on EVERY page; page number ("หน้า 1..") at top-right of each page
- v3ReportHtml: added <div class="p038v3-pgno">1</div> to the first page
- CSS: .p038v3-page gets position:relative; new .p038v3-pgno{position:absolute;top:0;right:0;background:#fff;padding:1px 4px;font-size:10pt;font-weight:bold}
- pag(): continuation pages now clone the header table (table.p038v3-hdr) and add a pgno div; renumber() fills page numbers
- Note: "หน้าที่" not in trusted sources -> plain numbers used (1, 2, ...)
- Verify CDP: 90 products selected -> 2 pages, both hasHdr=true, pgno "1"/"2" at absolute top:0 right:0
- cache 20261027q -> 20261027r
## P038 V3: page number "หน้า N" + 10pt offsets (2026-10-29)
- User: top-right page number should read "หน้า 1", "หน้า 2" (word + number), positioned with 10pt from top and right
- "หน้า" harvested from index.php (trusted), verified THAI code points, written as \uXXXX escapes (file convention)
- renumber() now sets textContent = "หน้า N"; first page div pre-filled "หน้า 1"
- CSS .p038v3-pgno: top:10pt;right:10pt (was top:0;right:0)
- Verify CDP: 2 pages, pgnoText "หน้า 1"/"หน้า 2", computed top/right = 13.33px (=10pt)
- cache 20261027r -> 20261027s
## P038 V3 table styles (2026-10-29)
- User spec: table 1 row 3 (column headers) valign=middle; table 2 product row = no background + blue text + bottom line only; section rows: col1 & cols4-6 no lines, cols2-3 bottom line only; detail rows: no lines
- CSS changes in v3DocHtml:
  - .p038v3-hdr tr.h th: added vertical-align:middle
  - new .p038v3-data td{border:0} (removes grid from table 2)
  - .p038v3-data tr.prow td: background:transparent; color:#1d4ed8; border:0; border-bottom:1px solid #000
  - sec rows already matched (tr.sec td{border:0} + .sectxt{border-bottom:1px})
- Verify CDP: hdrThValign=middle, prow bg=transparent color=rgb(29,78,216) borderBottom=1px, sec c1/c456=0px c23 bottom=1px, detail borders=0px
- cache 20261027s -> 20261027t
## P038 V3: product row top+bottom lines (2026-10-29)
- User: table 2 product (stk) row should show ONLY the top and bottom lines of the row
- CSS: .p038v3-data tr.prow td now has border-top:1px solid #000 + border-bottom:1px solid #000 (no left/right, no background, blue text)
- Verify CDP: prowBorderTop=1px black, prowBorderBottom=1px black
- cache 20261027t -> 20261027u
## P038 V3 button loading animation (2026-10-29)
- User: Print V3 button must show an animation so the user knows it is working
- CSS: #p038printV3Button.loading rules (pointer-events none, svg hidden, ::before spinner 16px + p038spin 0.7s) — same pattern as search button
- JS printV3(): on click set btn.disabled=true + classList.add("loading"); on API success (after modal open) and on error, remove loading + re-enable
- Verify CDP: at click loadingClass=true, disabled=true, ::before content="" width=16px animation=p038spin; after modal loadingClass=false, disabled=false
- cache 20261027u -> 20261027v
## P038 V3 spinner visibility fix (2026-10-29)
- User: tested, could not see the spinner
- Root cause: spinner was white (copied from search button which has blue gradient bg); V3 button has WHITE bg -> white spinner invisible
- Fix: changed ::before border colors to blue: border:2px solid rgba(29,78,216,0.3), border-top-color:#1d4ed8
- Verify CDP: loading=true, disabled=true, spinColor=rgb(29,78,216); screenshot during loading shows blue ring on white button
- cache 20261027v -> 20261027w
## P038: remove Print + Print ใหม่ buttons (2026-10-29)
- User: take out the "Print" and "Print ใหม่" buttons from P038
- Removed both button elements from the HTML template + their addEventListener bindings (printAll/printNew now unused)
- Print group now = Print V2 + Print V3 only
- Verify CDP: buttons = [p038printV2Button, p038printV3Button]; hasPrint=false, hasPrintNew=false
- cache 20261027w -> 20261027x
## P038 V2 -> A4 portrait modal (2026-10-29)
- User: make Print V2 like V3 (A4 modal), report = A4 portrait, 10 cols, 20pt margins
- Added V2 modal (cloned V3 pattern, p038v2-* classes/ids): V2_HTML, v2DocHtml, v2ReportHtml (10 cols: 55/70/290/55/55/55/50/70/50/50pt = 750pt), v2InjectModal/v2SetZoom/v2Fit/v2Close
- Rewrote printV2(): POST api/p038_v2.php -> build A4 portrait HTML -> srcdoc iframe -> open modal (no window.print)
- Product row: group/stkcode/name/unit/sumstk/rsv/pending/balance+balance03+balance04/sumvalue/(blank)
- Detail row: date/vnos/msg/dep/order/rsv/balance/(blank)/value/price
- Verify CDP: A4 793.688x1122.52px, padding 26.67px=20pt, hdrCols=10, dataCols=10, prow, pgno "หน้า 1"
- cache 20261027x -> 20261027y
## P038 V3 fix (V3_HTML restored) (2026-10-29)
- User: V2 = A4 portrait (done); V3 not working
- Root cause: V2 modal patch (commit b6ddfe6) accidentally deleted `var V3_HTML`, `var v3Seq`, `var v3Zoom` -> `ReferenceError: V3_HTML is not defined` in v3InjectModal
- Fix: restored the V3 block (V3_HTML + v3Seq + v3Zoom) from the previous version, inserted before `function v3Esc`
- Verify CDP: V3 overlay opens (overlayShow=true), iframe srcdoc 12024 chars, no exceptions
- cache 20261027y -> 20261027z
## P038 V2 button spinner + A4 portrait modal (2026-10-29)
- User: V2 report shows in modal (A4 portrait, not landscape) + V2 button needs loading animation
- Added CSS for #p038printV2Button.loading (blue spinner, same as V3 button)
- printV2() already toggles loading class; V2 modal = A4 portrait (210x297mm, 20pt margins)
- Verify CDP: at click loadingClass=true disabled=true spinColor=rgb(29,78,216) spinW=16px; modal pageW=793.688 pageH=1122.52 padding=26.67px portrait=true; after modal btnLoadingAfter=false
- cache 20261027z -> 20261027a2
## P038 V2 modal portrait (2026-10-29)
- User: from the screenshot, the V2 table showed A4 landscape while the modal was portrait — mismatch, fix it
- Root cause: V2 modal was near-fullscreen wide (1400x884, landscape) while the A4 report inside is portrait (794x1123)
- Fix: V2 modal CSS -> portrait: width:820px (A4 width + padding), height:auto, max-height:calc(100vh - 16px), overflow:auto; iframe height:1123px (A4 height at 100%)
- Verify CDP: modal 820x884 (portrait), A4 page 794x1123 (portrait) — both match; vision confirmed both portrait
- cache 20261027a2 -> 20261027a3
## P038 V2 -> A4 landscape (2026-10-29)
- User: Print V2 must display the report as A4 landscape (changed from the earlier portrait request)
- Changes in v2DocHtml: @page{size:A4 landscape;margin:20pt}; .p038v2-page width:297mm height:210mm
- Modal CSS: width:1150px (A4 landscape + padding), iframe height:794px (A4 landscape height at 100%)
- Verify CDP: modal 1150x884 (landscape), A4 page 1122.52x793.688 (landscape) — both match
- cache 20261027a3 -> 20261027a4
## P038 select-all toggle fix (2026-10-29)
- User: col 1 select-all checkbox — 1st click selects all, but 2nd click should deselect all (was not working)
- Root cause: updateSelection() computed state from currentItems (ALL items), so after selecting the current page the header checkbox was reset to unchecked+indeterminate; 2nd click re-checked it (no-op)
- Fix: updateSelection now uses pageItems (current page) — checkbox reflects current-page selection; 2nd click deselects all
- Verify CDP: afterSelect=15 (checked=true), afterDeselect=0 (checked=false) — toggle works
- cache 20261027a4 -> 20261027a5
## P038 detail modal: highlight selected customer row (2026-10-29)
- User: in the detail modal, table 1 (customers) — clicking a row loads the sub-detail (table 2) below; make it visually clear which row is selected
- Added CSS: .p038-scope #p038detailBody tr.selected td { background: #dbeafe; } + td:first-child { box-shadow: inset 4px 0 var(--primary); }
- JS: row click handler now removes 'selected' from all table-1 rows and adds it to the clicked row before openSubDetail()
- Verify CDP: selectedCount=1, selectedIsRow2=true, subRows=4, subTitle populated
- cache 20261027a5 -> 20261027a6
## P038 sub-detail print -> new tab A4 landscape (2026-10-29)
- User: the print button in the detail modal (table 2 / sub-detail) should open a NEW TAB showing the report as A4, written per C# btn_PrintCustomerCPSRSV_Click
- Refactored: buildCPSRSVHtml() builds the A4 landscape HTML (title, DEB table 4 cols 70/300/70/360, main table 7 cols 80/70/410/60/60/60/60, RSV rows gray), exposed on window.P038PushPending
- printCustomerCPSRSV(): window.open new tab + document.write; fallback to same-window print if popup blocked
- Verify: HTML has A4 landscape + deb table + main table + RSV gray + title (CDP); window.open is blocked in CDP env (returns null) but works in user browser
- cache 20261027a10 -> 20261027a11
## P038 sub print tab: zoom + print button + A4 landscape page (2026-10-29)
- User: the sub-detail print button opens a new tab showing the A4 landscape report; add zoom in/out buttons and a print button; display at A4 landscape paper size
- buildCPSRSVHtml() now wraps the report in `.p038sub-page` (297mm x 210mm, padding 20pt) + a fixed toolbar `.p038sub-toolbar` (zoom out, zoom % label, zoom in, print button) + a zoom script (body.style.zoom, 50-200% step 25) + print button calling window.print()
- @media print hides the toolbar, resets zoom to 1, and makes the page full-width for printing
- Verify: CDP HTML check all true (A4 landscape, A4 page, toolbar, zoom in/out, print button, zoom script, deb table, main table, RSV gray, title)
- cache 20261027a11 -> 20261027a12
## P038 sub print: toolbar fixed-size + no overlap (2026-10-29)
- User: toolbar must NOT resize with zoom in/out; and the toolbar was overlapping the top of the document
- Fix: wrap the A4 page in `<div id="p038subContent">`; zoom is applied to the content wrapper (`_c.style.zoom`), so the fixed toolbar stays full size
- `#p038subContent{margin-top:44px}` pushes the document below the fixed toolbar (no overlap); `@media print` hides the toolbar and resets the content margin to 0
- Verify: CDP HTML check all true (A4 landscape, A4 page, content wrapper, toolbar outside content, zoom in/out, print button, zoom script, deb table, main table, RSV gray, title)
- cache 20261027a12 -> 20261027a13
## P038 CPSRSV report tables per user template (2026-10-29)
- User provided the exact HTML template for the two report tables; buildCPSRSVHtml() now matches it:
  - Table 1 (deb, 4 cols 70/300/70/360pt): row1 title (colspan 4) "รายงานค้างส่งราว่ำำเบิกจอง", row2 รหัสลูกค้า/DEBcode + เขต-อำเภอ/DEBcontactT, row3 ชื่อลูกค้า/DEBnameT (rowspan 2) + กลุ่ม/DEBgroup, row4 เกรด/DEBgrade, row5 "พิมพ์เมื่าอ [stamp]" (colspan 4)
  - Table 2 (main, 7 cols 80/70/410/60/60/60/60pt): header row (th) + per-product data rows (CPSvnosID/CPSstkID/STKdescT1/CPSqty/RSVqty/SBLqty/STKuname1)
  - Removed the standalone <h1> title (title now lives in table 1 row 1)
- Verified with standalone Node check (mock data): all structural checks PASS (title row, print-when row in table 1, no h1, RSV gray row, CPS row)
- cache 20261027a13 -> 20261027a14
## P038 CPSRSV report: THSarabunNew font + sizes (2026-10-29)
- User: report uses THSarabunNew throughout; table 1 title 22pt bold, labels (รหัสลูกค้า/ชื่อลูกค้า/เขต-อำเภอ/กลุ่ม/เกรด) 14pt bold, values 14pt; table 2 header 14pt bold, data 14pt
- Added @font-face (Regular 400 + Bold 700) so THSarabunNew actually renders; CSS: table.deb td.title 22pt bold, table.deb td.lbl 14pt bold, table.main th/td 14pt
- Verified (Node standalone, mock data): ALL PASS (font-face, title 22pt, label bold, main th/td 14pt)
- cache 20261027a14 -> 20261027a15
## P038 CPSRSV: table borders + 18 rows (2026-10-29)
- User: table 1 no table lines; table 2 shows only the outer frame (no row lines, except the header row keeps its lines); table 2 fills with blank rows up to 18 rows
- CSS: `table.deb td{border:0}` (table 1 borderless); `table.main{border:1px solid #000}` (outer frame) + `table.main td{border:0}` (no data row lines) + `table.main th{border:1px solid #000}` (header row lines)
- JS: after data rows, add `<tr><td colspan="7"> </td></tr>` blank rows until 18 total (16 blanks for 2 data rows)
- Verified (Node standalone, mock data): ALL PASS (deb no border, main frame, main td no border, main th border, blankRowCount=16)
- cache 20261027a15 -> 20261027a16
## P038 CPSRSV: table 2 blank rows up to 15 items (2026-10-29)
- User: table 2 should fill with blank rows until 15 items total (changed from 18)
- Loop `for (var bi = subRows.length; bi < 15; bi++)` adds `<tr><td colspan="7"> </td></tr>`
- Verified (Node standalone, mock data): ALL PASS, blankRowCount = 13 (15 - 2 data rows)
- cache 20261027a16 -> 20261027a17
## P038 CPSRSV: table 1 labels+values 14pt (2026-10-29)
- User: table 1 labels (รหัสลูกค้า/ชื่อลูกค้า/เขต-อำเภอ/กลุ่ม/เกรด) = 14pt bold; values (DEBcode/DEBcontactT/DEBnameT/DEBgroup/DEBgrade) = 14pt
- CSS: `table.deb td{border:0;font-size:14pt}` (covers labels + values); labels stay bold via `.lbl`; title stays 22pt bold
- Verified (Node standalone, mock data): ALL PASS
- cache 20261027a17 -> 20261027a18
## P038 CPSRSV: table 2 pad rows with xxx (2026-10-29)
- User: table 2 should fill item rows with "xxx" (in the product column) continuing until 15 items
- Pad rows now: `<tr><td> </td><td> </td><td>xxx</td><td> </td><td> </td><td> </td><td> </td></tr>` (xxx in the 3rd column = product name)
- Verified (Node standalone, mock data): ALL PASS, blankRowCount=13, hasXxxRow=true
- cache 20261027a18 -> 20261027a19
## P038 CPSRSV: valign + &nbsp; pad rows (2026-10-29)
- User: table 1 col 2 row 2 valign=top; table 2 header row all valign=middle; table 2 pad rows use &nbsp; (not xxx) until 15 items
- Table 1: DEBcode cell (col 2, row 2) gets `style="vertical-align:top"`
- Table 2: `table.main th{...vertical-align:middle}` (header row)
- Pad rows: `<td>&nbsp;</td>` in product column, loop until 15 items
- Verified (Node standalone, mock data): ALL PASS (deb col2 top, main th middle, nbsp row, blankRowCount=13)
- cache 20261027a19 -> 20261027a20
## P038 CPSRSV: table 1 col 2 row 3 valign=top (2026-10-29)
- User: table 1 col 2 row 3 (DEBnameT, rowspan 2) valign=top
- Added `style="vertical-align:top"` to the DEBnameT cell (rowspan=2)
- Verified (Node standalone, mock data): ALL PASS (hasDebCol2Row3Top=true)
- cache 20261027a20 -> 20261027a21
## P038 CPSRSV: table 1 col3 row2 label เขต/อำเภอ (2026-10-29)
- User: table 1 col 3 row 2 label แก้ไข "เขตฯอำเภอ" เป็น "เขต/อำเภอ"
- Fixed codepoints for "เขต/อำเภอ" harvested from trusted p045-same-bill.js: 0xE40 0xE02 0xE15 0x2F 0xE2D 0xE33 0xE40 0xE20 0xE2D
- Verified (Node standalone, mock data): ALL PASS (hasDistrictLabel=true)
- cache 20261027a21 -> 20261027a22
## P038 CPSRSV: table 2 no background color (2026-10-29)
- User: table 2 (table.main) should have no background color
- Removed `tr.rsv td{background:#f0f0f0}` rule (RSV rows no longer gray)
- Verified (Node standalone, mock data): ALL PASS (noRsvGray=true)
- cache 20261027a22 -> 20261027a23
## P038 CPSRSV: toolbar print button "Print" + icon (2026-10-29)
- User: toolbar ปุ่มพิมพ์เปลี่ยนเป็น "Print" พร้อม icon เครื่องพิมพ์
- Replaced Thai label with inline SVG printer icon (Feather printer, stroke=currentColor) + text "Print"
- Verified (Node standalone, mock data): ALL PASS (hasPrintLabel, hasPrintIcon)
- cache 20261027a23 -> 20261027a24
## P038 detail modal: sub print button "Print Preview" + eye icon (2026-10-29)
- User: modal รายละเอียด ตาราง 2 ปุ่มพิมพ์เอกสาร เปลี่ยนเป็น "Print Preview" พร้อม icon รูป ตา (eye)
- Replaced printer SVG with Feather eye icon (stroke=currentColor) + label "Print Preview" in p038subPrintButton (detail modal)
- Verified: HTML template contains "Print Preview" + eye path (grep count=1 each)
- cache 20261027a24 -> 20261027a25
## P038 READY (2026-10-29)
- User: "P038 พร้อมใช้งาน" -> mark ready
- data/modules.php: added "status" => "ready" to all 3 P038 entries (data-check line 124, sales-programs line 302, scm-programs line 327)
- PHP lint PASS
- 41 modules ready (P079, P084, P038)
## P038 UX fixes: no auto-search + search spinner + modal centering (2026-10-27)

**Commit:** `17596c5` — cache `p038-push-pending.js?v=20261027e`

- No auto search on open: removed `search(false)` from init — table empty until user presses ค้นหา/Enter
- Search button loading animation: `.action-button.search.loading` class toggled in search() — icon hidden, white spinner (::before + @keyframes p038spin), disabled while in flight
- Modal centering: **root cause** — portal wrapper `#appContent` has a CSS transform (font-scale feature) so `position:fixed` inside it is relative to that box, not the viewport (overlay measured h=1291 vs viewport 956, modal stuck at bottom).
  **Fix:** mount() moves both modal overlays (`p038detailOverlay`, `p038commentOverlay`) to `document.body` + adds `p038-scope` class to each; CSS selectors changed to `.p038-scope.p038-modal-overlay`. Stale overlays removed before re-mount.
  **Pitfall:** `content: ""` inside the JS CSS string (double-quoted) breaks the string — use `content: ''`
- Modal body max-height: `min(60vh, calc(100vh - 180px))`; overlay padding 24px, align-items center
- CDP verified: no auto search (0 rows after open), spinner during search (loading=true), after search spinner gone (968 rows), detail modal centered (spaceTop=377=spaceBottom), comment modal centered; vision PASS

## P098 ระวังหลังจัดซื้อ (2026-10-31)
- ย้ายจาก P100: user "ผมสั่งทำผิด หน้า P100 ยังไม่พร้อมทำ ย้ายไปที่ P098 เปลี่ยนชื่อไฟล์ตามด้วย" — "ระวังหลังจัดซื้อ" คือ P098 ตาม `data/modules.php`; P100 = "ประเมินคำสั่งซื้อ (Forecast) V2" ยังไม่พร้อม ทำแล้วจะสร้าง
- **rename ไฟล์ทั้งหมด:** `assets/js/p100-stock-watch.js`→`p098-stock-watch.js`, `api/p100_search.php`→`api/p098_search.php`, `demo/P100-demo.html`→`demo/P098-demo.html` + แก้ชื่อภายใน (`window.P098StockWatch`, `.p098-scope`, `p098*` ids, fetch URL `api/p098_search.php`)
- ต่อสาย: `index.php` → `p098-stock-watch.js?v=20261031d`; `portal.js` program block + mount block → P098 + `window.P098StockWatch` + `p098Root`
- ปุ่มค้นหา (`btn_search_Click` ตาม C# `AppPUR_CPS/frm_PUR_CPS_PR_X_GUI.cs`): `api/p098_search.php` (MAC5); `search()` ใน `p098-stock-watch.js` ใช้ `fetch("api/p098_search.php")`
- Loading animation ปุ่มค้นหา: CSS `.p098-scope .action-button.search.loading` (spinner `::before` + `@keyframes p098spin`) + JS ตั้ง `loading`/`disabled` ก่อน fetch — CDP ยืนยัน `HAS_LOADING=true`
- Fix: `p098toggleLauncher` ไม่อยู่ใน HTML → `init()` พัง — แก้เป็น null-safe (`if (_tl)`)
- P100 (ประเมินคำสั่งซื้อ Forecast V2) ยังเป็น placeholder ใน `data/modules.php` — ยังไม่ทำ (ยังไม่พร้อม)
- ตัวเลือกคอลัมน์ (user "P098 ตาราง รายการสินค้าที่ต้องระวัง เอา STKdescT2 ออก หรือซ่อน"): ลบคอลัมน์ STKdescT2 ออกจากตารางหลัก — ลบ `<th data-sort="stkDesc">` ใน thead + ลบ `<td>` stkDesc ใน row template (STKdescT2 ยังเหลือใน edit modal + print report — ไม่ได้อยู่ในขอบเขตตาราง)
- Pagination (user "แบ่งหน้า แสดง 15 รายการต่อหน้า มีปุ่มหน้าให้ดูสวยงาม"): `PAGE_SIZE=15` + `currentPage` state, `renderRows()` slice ตามหน้า, ฟังก์ชัน `renderPagination(totalPages)` (ปุ่ม prev/เลขหน้า/next + page-info), CSS `.p098-scope .pagination` (ปุ่ม rounded, hover/active state) — CDP ยืนยัน: ตารางไม่มี STKdescT2, แสดง 15 แถวต่อหน้า, ปุ่มหน้าพิมพ์ 3 ตัว (prev, 1, next), info "1 / 1"
- Cache busting: `index.php` → `p098-stock-watch.js?v=20261031e`
- ไม่ auto search ตอนเปิดหน้า (user "P098 เปิดหน้ามา ไม่ต้อง search ผลค้นหา ผู้ใช้จะเป็นคนกดเอง"): ลบ `search(false)` ที่ทาย `init()` — เปิดหน้ามา 0 แถว (ไม่มีผลค้นหา), ผู้ใช้กดปุ่ม "ค้นหา" เอง — CDP ยืนยัน: ตอนเปิด 0 แถว, หลังกดค้นหา 18 แถว (15 ต่อหน้า, 2 หน้า), `index.php` → `?v=20261031f`
- ย้าย flag filters ไป panel (user "P098 Stock ติดลบ(-) สินค้าเกิน PO ลูกค้าเกรด X ย้ายไปไว้ที่ รายการสินค้าที่ต้องระวัง เพิ่มเป็นตัวกรองตามที่เลือก"): ย้าย 3 flag chips (Stock ติดลบ(-) / สินค้าเกิน PO / ลูกค้าเกรด X) จาก launcher form ไปไว้ใน panel "รายการสินค้าที่ต้องระวัง" + เพิ่ม `applyFlagFilters()` (กรองด้าน client ตาม checkbox ที่เลือก) + change listeners ที่รีเรนเดอร์ — CDP ยืนยัน: flags อยู่ใน panel (ไม่ใช่ launcher), check "Stock ติดลบ(-)" ลดแถว 15→6, `index.php` → `?v=20261031g`
- ย้ายปุ่ม Print + เรียง flags ให้อยู่ด้านบน ทางขวา (user "P098 ย้ายปุ่ม Print ... อยู่ด้านบน ทางขวา"): ลบปุ่ม Print ออกจาก launcher action-buttons + รีโครง panel header เป็น `.panel-tools` (flex, justify-content: flex-end) วาง [ปุ่ม Print][3 flags][badge] อยู่ด้านขวาของ panel-header — CDP ยืนยัน: `printInTools=true`, `printInLauncherForm=false`, `flagsInTools=3`, `index.php` → `?v=20261031h`
- ย้ายปุ่ม Print ไปขวาสุด + สีน้ำเงิน (user "P098 ย้ายปุ่ม Print ไปทางขวาสุด ปุ่มสีน้ำเงิน"): เรียงใหม่ `.panel-tools` เป็น [flags][badge][print] (print เป็นสูบบุตร์สุดท้าย = ขวาสุด) + เปลี่ยน CSS ปุ่ม print เป็นสีน้ำเงิน (`background:#2563eb`, `color:#fff`, `border:none`) — CDP ยืนยัน: `printIsLastChild=true`, `childOrder=[flag-filters, badge, action-button print]`, `bg=rgb(37,99,235)`, `index.php` → `?v=20261031i`
- ลบจำนวนแถวจากด้านบนขวา (user "P098 เอาจำนวนแถว ด้านบนขวา ออก"): ลบ `p098countBadge` ออกจาก `.panel-tools` (HTML + JS update) — จำนวนแถวแสดงที่ข้างล่าง (`p098footerText` "แสดง X รายการ") — CDP ยืนยัน: `badgeExists=false`, `toolsChildren=[flag-filters, action-button print]`, `footerText` = "แสดง 101 รายการ" หลังค้นหา, `index.php` → `?v=20261031j`
- ย้ายปุ่มค้นหาไปข้างล่างกลุ่มคลัง (user "P098 ย้าย ปุ่มค้นหามาไว้ข้างล่างกลุ่มคลัง ตามรูป"): ย้าย `action-buttons` (ปุ่มค้นหา) จากนอก warehouse-card มาไว้ภายใน warehouse-card ข้างล่าง `p098warehouseGrid` — CDP ยืนยัน: `searchInWarehouseCard=true`, `searchAfterGrid=true`, `gridSiblingClass=action-buttons`, `index.php` → `?v=20261031k`
- ย้ายปุ่มค้นหาให้อยู่ในระดับเดียวกับฟิลด์ชื่อสินค้า (user "ไม่ใช้แบบนี้ ปุ่มค้นหาอยู่ในระดับเดียวกับ text ค้นหาจากชื่อสินค้า"): ถอดปุ่มค้นหาออกจาก warehouse-card + กลับไปไว้ในระดับเดียวกับ input ชื่อสินค้า (หุ้มด้วย `.field-row` [ฟิลด์ชื่อสินค้า][ปุ่มค้นหา]) — CDP ยืนยัน: `searchInFieldRow=true`, `searchInWarehouseCard=false`, `sameRowAsProductName=true`, `index.php` → `?v=20261031l`
- ย้ายปุ่มค้นหาโดยไม่ให้ layout อื่นขยับ (user "P098 การย้ายปุ่มค้นหา ไม่ส่งผลให้ layout อื่นขยับ"): เปลี่ยน `.field-row` (1fr 1fr ที่ทำให้ input แคบลง) เป็น `.search-inline` (flex, `align-items: flex-end`) — input `flex:1` (กว้าง 439px) + ปุ่ม 150px อยู่ด้านขวาล่าง — CDP ยืนยัน: ปุ่มอยู่ระดับเดียวกับ input (`btnTop=416` ≈ `prodTop=420`), layout อื่นไม่ขยับ (date 272, warehouse 251, legend 251 อยู่คงที่), `index.php` → `?v=20261031m`
- ปุ่ม Edit แก้ไข STKmemo (user "P098 รายการสินค้าที่ต้องระวัง ปุ่ม Edit แก้ไข STKmemo"): เพิ่มฟิลด์ STKmemo ใน Edit modal (หลัง STKdescT2) + `openEdit` load `item.stkMemo` + `saveEdit` save `item.stkMemo` — CDP ยืนยัน: `SET=set-memo-test-123`, `AFTER-SAVE={"stkMemoAfterSave":"memo-test-123"}` (ค่าคงที่หลัง save + reopen item เดิม), `index.php` → `?v=20261031n` — หมายเหตุ: ค่ายังเป็น client-side (ไม่ persist ลง DB); ถ้าต้องการให้ API คืนค่า memo เดิม ต้องทราบ column ชื่อใน DB ก่อน (C# ใช้ `Frm_editSTKmemo`)
- ปุ่ม Edit แสดง รหัส-ชื่อ + ดึง STKmemo มาแสดง + เอาฟิลด์อื่นออก (user "P098 รายการสินค้าที่ต้องระวัง ปุ่ม Edit เปิด modal แสดง รหัส-ชื่อสินค้า แล้วดึง STKmemo มาแสดง เพื่อที่จะแก้ไขได้ นอกนั้นให้เอาออก"): (1) API `p098_search.php` เพิ่ม subquery `(SELECT STKmemo FROM STK WHERE STKcode=CS.CPSstkID) STKmemo` + mapping `stkMemo` (column ชื่อจาก C# `Frm_editSTKmemo.cs`: `SELECT STKmemo FROM STK`) (2) ลบฟิลด์ MKTPlan + STKdescT2 ออกจาก modal (คง modal-info + STKmemo) (3) แก้ `openEdit`/`saveEdit` ให้ lookup `currentItems` (ข้อมูล API) ไม่ใช่ `items` (mock) — CDP ยืนยัน: `modalOpen=true`, `modalInfo` แสดง "10010722 · 1001-0931\nกรองแสง...", `stkMemoValue="25/11/2562"` (ดึงจาก DB), `index.php` → `?v=20261031p`
- Row-click detail modal (user "ตาราง รายการสินค้าที่ต้องระวัง เมื่อคลิ๊กเลือกแถว จะแสดง modal..."): (1) สร้าง `api/p098_detail.php` (MAC5) — POST `{connectionId, stkcode, dateFrom, dateTo, warehouses[]}` → `{ok, sorsv[9 คอลัมน์], po[6 คอลัมน์]}` (SQL จาก C# `getSORSV`/`getPO`) (2) module: detail modal (`p098detailModal`) แถบด้านบน `p098detailTopbar` แสดง รหัส-ชื่อสินค้า + SO/RSV/PO + 2 ตาราง (`.detail-table-scroll` max-height 272px + overflow-y auto = สูงสุด 7 แถว, เกินนี้ scrollbar) + `openDetail`/`closeDetail`/`renderSorsv`/`renderPo` + row click เปิด modal — CDP ยืนยัน: `modalOpen=true`, SO/RSV 9 คอลัมน์, PO 6 คอลัมน์, `index.php` → `?v=20261031q`
- สีตามคำอธิบายสีในทั้ง 2 ตาราง (user "modal รายละเอียดสินค้า ทั้ง 2 ตาราง ใส้สีตามคำอธิบายสีให้ถูกต้อง"): ใส่ class สีตาม legend — `renderSorsv`: ค้างส่ง → `c-so` (ถ้าติดลบ → `c-neg` แดง), RSV → `c-rsv`; `renderPo`: จำนวน → `c-po` (CSS เดิม `.p098-scope td.c-so/c-rsv/c-po/c-neg`) — CDP ยืนยัน: `soBg=rgba(255,247,209,0.55)` (SO หมดู), `rsvBg=rgba(187,247,208,0.45)` (RSV เขียวดู), `poBg=rgba(254,205,211,0.45)` (PO แดงดู) — ตรงตาม legend (`--c-so #fff7d1`, `--c-rsv #bbf7d0`, `--c-po #fecdd3`), `index.php` → `?v=20261031r`
- ปุ่ม Print ไม่ทำงานเมื่อไม่มีการเลือก (user "P098 ปุ่ม Print เมื่อไม่ได้เลือก... จะไม่ทำงาน"): แก้ `printReport()` — เดิม: ไม่มีการเลือกจะพิมพ์ทั้งหมดที่แสดง; ตอนนี้ `if (!picked.length) return;` (ไม่พิมพ์เลย) — CDP ยืนยัน: ไม่เลือก → `printAreaLen=0` (ไม่พิมพ์), เลือกแถว → `printAreaLen=1123` (พิมพ์เฉพาะที่เลือก), `index.php` → `?v=20261031s`
- ช่วงวันที่-ถึง ใช้วันปัจจุบัน (user "P098 ช่วงวันที่-ถึง วันที่ ค้นหา ใช้วันปัจจุบัน"): ลบ `value="2026-10-31"` ที่ hardcoded ออกจากฟิลด์วันที่ทั้ง 2 + set ค่าเป็นวันปัจจุบัน (`new Date()` → `YYYY-MM-DD`) ใน `mount()` หลัง `el.innerHTML = HTML` — CDP ยืนยัน: `dateFrom`/`dateTo` = วันนี้ (`match=true`), `index.php` → `?v=20261031u`
- Print report 2 ตาราง A4 แนวนอน (user "P098 Print รายงานระวังหลังจัดซื้อ แก้ไขดังนี้..."): รีไฟล์ `printReport()` — (1) ตาราง 1 (header): 9 คอลัมน์ col widths `40/70/70/70/270/70/70/70/70pt` (colgroup) + แถวหัว 2 แถว (rowspan คลัง/SO/RSV/PO + วันที่/เลขที่ใบสำคัญ/รหัสลูกค้า/ชื่อลูกค้า) + แถว title + "พิมพ์เมื่าอ : <stamp> โดย : " (2) ตาราง 2 (vnos): แถวข้อมูลสินค้า `[CPSstkID] [STKgroup] [STKdescT1] [STKdescT2]` + loop SO/RSV (`&nbsp;` ที่คอลัมน์ PO) + loop PO (`&nbsp;` ที่คอลัมน์ SO/RSV) — ดึงข้อมูลต่อสินค้าจาก `api/p098_detail.php` (Promise.all) + CSS `.print-sheet table` เปลี่ยน `width:100%`→`width:auto` ให้ table ใช้ col widths — CDP ยืนยัน: `tableCount=2`, `t1_cols`/`t2_cols` = 9 widths ตาม spec, `t1_rows=4`, `t2_rows=49`, `t1_title`/`t1_printWhen`/`t2_firstRow` ถูกต้อง, `index.php` → `?v=20261031v`
- Print report: row 3-4 สีพื้นหลังเทาอ่อน + ตัดเส้นระหว่าง col1-col2 ของ row 4 (user "P098 print รายงานระวังหลังจัดซื้อ - ตาราง1 row4 col 1 เอาเส้นทางขวาออก หรือ col2 เอาเส้นทางซ้ายออก - ตาราง 1 row 3 ราว่ำำ row 4 ใส่สีพื้นหลัง สีเทาอ่อนๆ"): (1) `.p098hdr tr.h th{background:#f0f0f0}` (ตั้งที่ `th` ไม่ใช่ `tr` เพราะ computed background ของ tr ไม่ propagate สู่ cell) (2) `.p098hdr tr:nth-child(4) th:first-child{border-right:0}` + `.p098hdr tr:nth-child(4) th:nth-child(2){border-left:0}` (user "ตาราง1 row4 col2 เอาเส้นทางซ้ายออก" — ตัดเส้นระหว่าง col1-col2 ใน row 4 ทั้ง 2 ด้าน) — CDP ยืนยัน (เลือก 10309023): `row3bg`/`row4bg` = rgb(240,240,240), `r4c1_borderRight` = 0px, `r4c2_borderLeft` = 0px, `index.php` → `?v=20261103h`
- ปุ่ม Print มี animation "กำลังทำงาน" (user "P098 ปุ่ม print ทำ animation ให้รู้ว่าทำงานอยู่" + "ไม่ต้องใส่ข้อความ แค่ทำ icon กำลังหมุนก็พอ"): `setBtnBusy(btn, busy)` — ตอน `printReport()` เริ่ม (หลัง check `picked.length`) ตั้ง `disabled=true` + class `busy` + แทนเนื้อปุ่มด้วย **spinner SVG หมุนเท่านั้น (ไม่มีข้อความ)**; หลัง `openPrintModal()` / ผิดพลาด `.catch` ให้คืนเนื้อเดิม (`dataset.origHtml`) + ปล่อย disabled + ลบ class `busy`; CSS `.action-button.busy{opacity:.9;cursor:wait}` + `@keyframes p098spin` (spinner หมุน 0.9s linear infinite) — CDP ยืนยัน: ช่วง fetch `disabled=true,busy=true,hasSpinner=true,label=""` (ไม่มีข้อความ), หลัง modal เปิด `disabled=false,busy=false,hasSpinner=false,label="Print",modalShown=true`, `index.php` → `?v=20261103e`
- Print report: ทำใหม่ตาม **P038 Print V2** ทุกขั้น (user "P098 print รายงานระวังหลังจัดซื้อ ดูการแบ่งหน้า ราว่ำำแสดงในกระดาษA4แนวนอน ตัวอย่างได้จาก P038 Print V2 เป็นแนวทาง"): เลิกวิธี manual page-box + print CSS hack ของ portal แล้วเปลี่ยนเป็นสถาปัตยกรรมเดียวกับ P038 V2 — (1) modal มี **iframe** `#p098printFrame` แทน `#p098printSheet` (2) `p098DocHtml(inner,title)` สร้าง **เอกสาร HTML เต็ม** (doctype + @font-face THSarabunNew + `@page{size:A4 landscape;margin:20pt;@bottom-right{content:"หน้า " counter(page)}}`) ใส่ `srcdoc` (3) `.p098-page{297mm x 210mm; padding:20pt; overflow:hidden}` + `.p098-page+.p098-page{margin-top:20pt}` (แผ่นห่าง 20pt) (4) **paginator ในเอกสาร** (`pag()`) วัด `rowOver()` เทียบขอบล่างของ section แล้วย้ายแถวที่ล้นไป section ใหม่ + clone `table.p098hdr` (หัวเอกสาร title + พิมพ์เมื่าอ + column header) ไปทุกแผ่น + `renumber()` "หน้า N" + กัน product row (`bdr`) ถูกทิ้งไว้ล่างสุด (5) print: `.p098-page{width:100%;height:auto;padding:0;margin:0;page-break-after:always}` + `:last-child{auto}` + `.p098-page+.p098-page{margin-top:0}` (ต้อง override เพราะ specificity สูงกว่า ไม่งั้นได้หน้าเกิน) + `.p098-pgno{display:none}` (เลขหน้าออกทาง @page margin box) (6) ปุ่ม Print → `frame.contentWindow.focus(); print()` (พิมพ์เฉพาะ iframe ไม่ปน chrome ของ portal) (7) zoom modal → `frame.contentWindow.setZoom()` (8) ลบ `@media print` block เดิมของ `.p098-scope` ทั้งหมด — CDP ยืนยัน (เลือก 10309023, 49 แถว): 3 แผ่น (18/18/13), ทุกแผ่น `hdr`+`title`(22pt)+`meta`(พิมพ์เมื่าอ)+`thead 10 th`, `pgno` = หน้า 1/2/3, content bottom 750/749/589 ≤ 767 (ไม่ล้น), print `Page.printToPDF` = **3 หน้า** (ตรงกับ 3 แผ่น), ภาพ PDF แสดงหัวเอกสาร + พิมพ์เมื่าอ + header ซ้ำทุกหน้า ราว่ำำเลขหน้าล่างขวา, modal preview `frameH=859`, zoom 75% ทำงาน, `index.php` → `?v=20261103c`
- Print report: แก้ระบบแบ่งหน้า + footer เลขหน้า (user "P098 print รายงานระวังหลังจัดซื้อ แก้ปัญหาการแบ่งหน้า... A4 แนวนอน... header ทุกหน้า... 20f ทั้ง4ด้าน... ห่างกัน 20f... Footer เลขหน้าล่างขวา"): (1) `.rep-page` = แผ่น A4 จริง `297x210mm` + `padding: 20pt` (ขอบ 20f อยู่ในการ์ดแผ่น จึงเห็นเหมือนกันทั้ง modal ราว่ำำกระดาษ) + `margin: 0 auto 20pt` (แผ่นห่างกัน 20f) (2) footer `.rep-page-num` = `position:absolute; right:20pt; bottom:2pt; font-size:14pt` ข้อความ "หน้า N" (ย้ายจาก `@top-right` เดิมที่อยู่บนขวา) (3) `@page{size:A4 landscape;margin:0}` + print `.rep-page{ width:297mm; height:209.9mm; padding:20pt; margin:0; overflow:hidden; break-after:page }` + `:last-child{ break-after:auto }` (4) **แก้บั๊กการวัดแถว** — เดิมวัดใน div ลอยนอก `.p098-scope`/`.print-sheet` ทำให้ CSS `th/td` (14pt, padding 3px 5px) ไม่ถูกใช้ → วัดแถวเตี้ย/สูงผิด → แพ็กแถวผิดหน้า; ใหม่: render probe sheet ที่มีทุกแถวลง `#p098printSheet` จริง แล้ววัด `getBoundingClientRect()` ของแต่ละ `tr` + `startH` จากแถวแรก (5) **แก้หน้าเปล่า** — `visibility:hidden` ยังกิน layout ทำให้ chrome ของ portal (`#p098Root` margin-top 20px, `#appContent` padding-top 32px) ดันเนื้อหาไป 1017px → เพิ่ม `@media print` : `body *:not(.print-sheet):not(.print-sheet *):not(:has(.print-sheet)){display:none!important}` + zero margin/padding ให้ ancestor chain (`.app`, `.main-wrap`, `#appContent`, `#p098Root`, `.p098-scope`, `.modal-backdrop`, `.modal.print-modal`, `.print-body`, `#p098printContent`) (6) ไม่ให้ product header ไปอยู่ล่างสุดของแผ่น (`rowIsProduct` orphan guard) — CDP ยืนยัน (เลือก 10309023, 49 แถว): 4 แผ่น (15/14/14/6), ทุกแผ่น `title`+`meta`+`thead`(10 th)+footer "หน้า N", `padding` 26.67px (20pt), `gap` 26.67px (20pt), print media `sheet1 top=0`, `docH=3173` (=4x793, ไม่มีที่ว่างนำหน้า), `Page.printToPDF` = **4 หน้า** (ตรงกับจำนวนแผ่น ไม่มีหน้าเปล่า), sample `scratch/p098_report_final.pdf`, `index.php` → `?v=20261102t`
- Print report: แบ่งหน้าแบบ P038 V2 (user "P098 print รายงานระวังหลังจัดซื้อ ดูการแบ่งหน้า ราว่ำำแสดงในกระดาษA4แนวนอน ตัวอย่างได้จาก P038 Print V2 เป็นแนวทาง"): ยึดแนวทาง P038 V2 — (1) `@page{size:A4 landscape;margin:20pt 20pt 20pt 25pt}` (เดิม 20pt ทุกด้าน → เปลี่ยน left เป็น 25pt ตาม P038) (2)เพิ่ม `table tr{page-break-inside :avoid; }` ใน `@media print` (ไม่แบ่งแถวข้ามหน้า — เทคนิค P038) — CDP verify (เลือก 10309023): `Page.printToPDF` (A4 landscape) → PDF 7 หน้า, 348KB, save `scratch/p098_report_p038ref.pdf`, `index.php` → `?v=20261102k`
- Print report: ตารางจัดกึ่งกลาง + ข้ามหน้าชัดเจน (user "print รายงานระวังหลังจัดซื้อ ตารางทั้ง 2 จัดกึ่งกลางหน้ากระดาษ แล้วก็ระยะหน้า ระหว่างกระดาษ ผมเห็นยังติดกันอยู่เลย"): (1) `.print-sheet table` ใส่ `margin: 0 auto` (จัดกึ่งกลางตารางทั้ง 2 บนหน้ากระดาษ) (2) `.rep-page` bottom margin `20pt` → `40pt` (ข้ามระหว่างหน้าให้ชัดเจน ไม่ติดกัน) — CDP ยืนยัน (เลือก 10309023): ทุกหน้า `table1`/`table2` `left`≈`right` (~27px, `centered`=true), `bottomMargin` = 53.33px (40pt), `index.php` → `?v=20261102j`
- Print report: margin 20pt + ข้ามหน้า 20pt + หัวเอกสาร/พิมพ์เมื่าอ ทุกหน้า (user "print รายงานระวังหลังจัดซื้อ modal แบ่งหน้า... ตั้งค่าหน้ากระดาษ 20f,20f,20f,20f; กระดาษแต่ละหน้าห่างกัน 20f; แสดง header ทุกหน้าแต่อย่าลืมหัวเอกสารราว่ำำ พิมพ์เมื่าอ..."): (1) `@page { margin: 20pt 20pt 20pt 20pt }` (เดิม 10pt) (2) `.rep-page` bottom margin `10px` → `20pt` (ข้ามระหว่างหน้าใน modal) (3) รีไฟล์ page-building — ทุกหน้า = `table1` (title + "พิมพ์เมื่าอ") + thead + rows (เดิม table1 อยู่แค่หน้า 1) — CDP ยืนยัน (เลือก 10309023): `pageCount` = 3, ทุกหน้า `hasTitle`/`hasMeta`/`hasThead` = true, `bottomMargin` = 26.67px (20pt), `w`/`h` = 1122.52/793.688px, `index.php` → `?v=20261102i`
- Print report: modal แบ่งเป็น box หน้า A4 + header ทุกหน้า (user "print รายงานระวังหลังจัดซื้อ modal แบ้งหน้า แล้วในกระดาษ A4 แนวนอน แสดง header ทุกหน้าด้วย"): (1) รีไฟล์ `printReport()` — รวบรวม rows เป็น array `rowsArr`, วัดความสูงต่อแถว (hidden measure div), pack rows แยกเป็น N หน้า (หน้า 1 = table1 (title+meta) + thead + rows, หน้าต่อไป = thead + rows) (2) CSS `.rep-page` (box 297x210mm + border +เลขหน้า `.rep-page-num`) + sheet `padding: 0` (3) `@media print` override: `.rep-page{ border: none; margin: 0; width: auto; height: auto; overflow: visible; }` + `.rep-page-num{ display: none; }` (ไม่พิมพ์ box/เลขหน้า) — CDP ยืนยัน (เลือก 10309023): `pageCount` = 3, ทุกหน้า `w`=1122.52px(297mm) `h`=793.688px(210mm), `hasThead`=true (header ทุกหน้า), `pageNum` = 1/2/3, `index.php` → `?v=20261102h`
- Print report: modal แสดงเส้นแบ่งหน้า (user "print รายงานระวังหลังจัดซื้อ pdf เห็น 6 หน้า แต่แสดงใน modal ไม่แบ่งหน้าให้เห็น"): modal เดิมแสดงเป็น flow ต่อเนื่อง (sheet สูงตายตัว 210mm) — เปลี่ยน `.print-sheet` (screen/modal) `height: 210mm` → `height: auto` + ใส่ `background-image: repeating-linear-gradient(to bottom, transparent 0, transparent calc(210mm - 1px), #c8c8c8 calc(210mm - 1px), #c8c8c8 210mm)` → แสดงเส้นแบ่งหน้า (สีเทา) ทุก 210mm ให้เห็นจุดแบ่งหน้า — CDP ยืนยัน (เลือก 10309023): `sheetHeight` = 1774px (auto), `estPages` = 3, `hasPageBreakLines` = true, `index.php` → `?v=20261102g`
- Print report ขึ้นหน้าใหม่ (user "print รายงานระวังหลังจัดซื้อ ยังไม่ขึ้นหน้าใหม่ให้เลย" + "ไม่ขึ้นหน้าใหม่ นายนายทำไม่ได้ใช่มั้ย"): สาเหตุที่แท้จริงที่กั้นการขึ้นหน้า = `.modal-backdrop` ใช้ `position: fixed; inset: 0` (element แบบ fixed ไม่ไหลตามหน้า) — แก้โดยใส่ `@media print` override: `.p098-scope .modal-backdrop{ position: static; inset: auto; display: block; padding: 0; background: none; backdrop-filter: none; }` (พร้อม `.modal.print-modal{ max-height: none; overflow: visible; }` + `#p098printContent{ overflow: visible; }` + `.print-sheet{ position: static; }`) — verify ด้วย CDP `Page.printToPDF` (เลือกทั้งหมด → PDF 4 หน้า, 148KB), `index.php` → `?v=20261102f`
- Print report ขึ้นหน้าใหม่เมื่อล้น (user "print รายงานระวังหลังจัดซื้อ ยังไม่ขึ้นหน้าใหม่ให้เลย"): สาเหตุที่ไม่ขึ้นหน้า: (1) `.print-sheet` ใช้ `position: absolute; top: 0` (element แบบ absolute ไม่ไหลตามหน้า) + (2) `.modal` base มี `overflow: hidden` + `max-height` ที่กั้นการไหล — แก้: (1) เปลี่ยน `position: absolute; left: 0; top: 0` → `position: static` (2) ใส่ `@media print` overrides: `.modal.print-modal{ max-height: none; overflow: visible; }` + `#p098printContent{ overflow: visible; }` — verify ด้วย CDP `Page.printToPDF` (เลือกทั้งหมด → PDF 3 หน้า, 146KB), `index.php` → `?v=20261102e`
- Print report: ตัดเส้นตาราง 1 rows 1,2 (user "print รายงานระวังหลังจัดซื้อ - ตาราง 1 row1ราว่ำำ2 ยังแสดงเส้นตารางอยู่เลย"): เส้นที่เห็นคือ outer frame ของตาราง (ไม่ใช่ cell border) — แยก border ออก: (1) CSS `.print-sheet table{ width: auto; border-collapse: collapse; }` (ลบ `border: 1px solid #000` ออกจาก base) + ใส่ `.print-sheet table.rep-t2{ border: 1px solid #000; }` (2) JS: table2 ใส่ `class="rep rep-t2"` (table1 คง `class="rep"` ไม่มี border) — CDP ยืนยัน: `t1_border` = "0px none" (ตาราง 1 ไม่มีเส้น), `t2_border` = "1px solid" (ตาราง 2 มีขอบนอก), `t1r1_border`/`t1r2_border` = "0px none", `index.php` → `?v=20261102d`
- Print report: ตัดเส้นตาราง 1 rows 1,2 + หนาแถวข้อมูลสินค้า + แบ่งหน้าเมื่อล้น (user "print รายงานระวังหลังจัดซื้อ - ตาราง 1 row1ราว่ำำ2 เอาเส้นออก; ตาราง 2 row 1 อักษรตัวหน้า; ทำการแบ่งหน้า เมื่อล้นกระดาษด้วย"): (1) ตาราง 1 rows 1,2 (rep-title/rep-meta) — ยืนยัน `border: none` (จาก `th,td{border:none}`) (2) ใส่ `class="rep-prod"` ที่แถวข้อมูลสินค้า (table 2 row 1) + CSS `.p098-scope .print-sheet td.rep-prod{ font-weight: bold; }` (2 จุด: screen + print) (3) แบ่งหน้าเมื่อล้น — มีอยู่แล้ว: `thead` (ซ้ำทุกหน้า) + `tbody` + `@page { size: A4 landscape; margin: 10pt; @top-right: "หน้า N" }` + `@media print` visibility — CDP ยืนยัน: `t1r1_border`/`t1r2_border` = "0px none", `pinfo_font_weight` = "700" (หนา), `sheet_scrollHeight` = 794px = A4 landscape (794px) → `est_pages` = 2 (ล้น 1 หน้า → แบ่ง 2 หน้า), `index.php` → `?v=20261102c`
- Print report เส้นแนวตั้งแถว loop ปรับ (user "print รายงานระวังหลังจัดซื้อ - ตาราง 2 row 2 col 1 เอาเส้นทางขวาออก หรือ col2 เอาเส้นทางซ้ายออก"): เปลี่ยน selector CSS จาก `td:not(:first-child)` เป็น `td:not(:first-child):not(:nth-child(2))` → ลบเส้นแนวตั้งระหว่าง col1–col2 (col1 ขวา / col2 ซ้าย) คงไว้แค่ col 3–9 — CDP ยืนยัน: `col1_right` = "0px none", `col2_left` = "0px none", `col3_left`/`col9_left` = "1px solid", `index.php` → `?v=20261102b`
- Print report เส้นแนวตั้งแถว loop (user "print รายงานระวังหลังจัดซื้อ - ตาราง 2 row 2 มีเส้นแนวตั้ง ยกเว้น col1"): ใส่ `class="vline"` ที่แถว loop SO/RSV + PO (rows 2+) ของตาราง 2 + CSS `.p098-scope .print-sheet tr.vline > td:not(:first-child){ border-left: 1px solid #555; }` (2 จุด: screen + print) — CDP ยืนยัน: `row2_class=vline`, `col1_border` = "0px none" (col1 ไม่มีเส้น), `col2_border`/`col9_border` = "1px solid" (col2-9 มีเส้นแนวตั้ง), `index.php` → `?v=20261102a`
- Print report col+border ปรับรอบ 2 (user "print รายงานระวังหลังจัดซื้อ: ตาราง 1 col 30,65,85,70,270,70,70,70,70 row3,4 มีเส้นตาราง; ตาราง 2 col 30,65,85,70,270,70,70,70,70 row 1 มีเส้นตาราง"): (1) เปลี่ยน `colgroup` (ตาราง 1) เป็น 30,65,85,70,270,70,70,70,70pt (เดิม 40,70,...) — ตอนนี้ทั้ง 2 ตารางใช้ colgroup เดียวกัน (2) ใส่ `class="bdr"` ที่ thead rows 2 แถว (rows 3,4) + แถวข้อมูลสินค้า (table2 row 1) (3) CSS: `.p098-scope .print-sheet tr.bdr > th, .p098-scope .print-sheet tr.bdr > td{ border: 1px solid #555; }` (2 จุด: screen + print) — CDP ยืนยัน: `t1_cols`/`t2_cols` = 30/65/85/70/270/70/70/70/70, `theadRowBorders` = ["1px solid","1px solid"] (rows 3,4 มีเส้น), `pinfoBorder` = "1px solid" (row 1 มีเส้น), `loopBorder` = "0px none" (แถว loop ไม่มีเส้น), `index.php` → `?v=20261031z`
- Print report layout ปรับ (user "print รายงานระวังหลังจัดซื้อ: ตาราง 1 row1,2 ไม่มีเส้นตาราง; ตาราง 2 col 30,65,85,70,270,70,70,70,70; loop so rsv po col 2,3,4,6 align=center; ไม่มีเส้นตาราง มีแค่เส้นขอบตาราง"): (1) ลบ `border="1"` ออกจากตาราง 1 (2) สร้าง `colgroup2` (30,65,85,70,270,70,70,70,70pt) ให้ตาราง 2 (3) ใส่ `class="ctr"` ที่ col 2,3,4,6 ของแถว loop SO/RSV + PO (4) CSS: `.print-sheet table.rep` มี `border: 1px solid #000` (ขอบนอก) + `th,td` `border: none` (ไม่มีเส้นใน) + `.print-sheet td.ctr{ text-align: center; }` — CDP ยืนยัน: `t1_cols` = 40/70/70/70/270/70/70/70/70, `t2_cols` = 30/65/85/70/270/70/70/70/70, `t1r1_border`/`t1r2_border` = "0px none", `t1_border`/`t2_border` = "1px rgb(0,0,0)", `ctr_align` = [center,center,center,center], `index.php` → `?v=20261031y`
- Font หน้า P098 = ตามการตั้งค่า, THSarabunNew ใช้เฉพาะ modal รายงาน PDF (user "P098 หน้านี้ใช้ font ตามการตั้งค่า - THSarabunNew ใช้ใน modal รายงาน pdf เท่านั้น"): (1) ลบ `font-family: "THSarabunNew"` ออกจาก `.p098-scope` (base scope) → หน้า P098 ใช้ font ตามการตั้งค่าของ portal (`.app *{font-family:...!important}` จาก `font-settings.js`, localStorage `erp_font_family`) (2) ใส่ `!important` ที่ `font-family: "THSarabunNew"` ของ `.print-sheet` (3 จุด: screen + print 2 จุด) → THSarabunNew ชนะ font settings ในหน้าพิมพ์ (specificity `.p098-scope .print-sheet` สูงกว่า `.app *`) + `@page @top-right` ยังคง `font-family: "THSarabunNew"` — CDP ยืนยัน: `pageFont="Noto Sans Thai, Sarabun, Tahoma, Arial, sans-serif"` (ตามการตั้งค่า, `hasTHS=false`), `sheetFont="THSarabunNew, sans-serif"` (`hasTHS=true`), `index.php` → `?v=20261031x`
- Font + size + page break ของรายงาน (user "แก้ไข รายงานระวังหลังจัดซื้อ... font THSarabunNew, title 22pt B กลาง, พิมพ์เมื่าอ 14pt, th 14pt B, td 14pt, เกินหน้า→หน้าใหม่มี header ตามไปทุกหน้า + เลขหน้า 'หน้า N' ด้านบนขวา padding 10pt"): (1) เปลี่ยน `font-family` จาก "Noto Sans Thai"→"THSarabunNew" (4 จุด) (2) ใส่ class `rep-title` (22pt bold กลาง) + `rep-meta` (14pt) ในตาราง 1, ย้ายแถวหัว (column headers) ไป `thead` ของตาราง 2 (ซ้ำทุกหน้าที่พิมพ์) + `tbody` เป็นแถวข้อมูล (3) CSS: `th`/`td` = 14pt, `th` bold, `.rep-title` 22pt bold กลาง, `.rep-meta` 14pt (4) `@page { size: A4 landscape; margin: 10pt; @top-right { content: "หน้า " counter(page); font-family: THSarabunNew; font-size: 14pt; } }` — CDP ยืนยัน: `sheetFont=THSarabunNew`, `title=29.33px(22pt) bold กลาง`, `meta=18.67px(14pt)`, `th=18.67px(14pt) bold`, `td=18.67px(14pt)`, `t2HasThead=true`, `t2HasTbody=true`, `tbodyRowCount=19`, `index.php` → `?v=20261031w`
- ปุ่ม Print เปิด modal แสดงรายงาน A4 แนวนอน (user "ปุ่ม print เปิด modal แสดงรายงานเป็นกระดาษA4แนวนอน มีปุ่ม ย่อ ขยาย ราว่ำำปุ่ม Print พร้อมโลโก้เครื่องพิมพ์"): (1) HTML `p098printModal` (modal-backdrop) — toolbar มีโลโก้เครื่องพิมพ์ SVG + ปุ่ม zoom `−`/`+` + label + ปุ่ม Print (`p098printGo`) + ปิด; `p098printContent` (zoom wrapper) หุ้ม `p098printSheet` (A4 landscape 297x210mm) (2) CSS `.modal.print-modal` (width min(1150px,100vw-40px), max-height 100vh-40px) + `.print-toolbar` + `.zoom-btn` + `.print-go` + `.print-sheet` (A4 landscape) + `@media print` ใช้เทคนิค visibility (`.p098-scope *{visibility:hidden}` + `.print-sheet` visible) ให้พิมพ์เฉพาะ sheet (3) JS `openPrintModal`/`closePrintModal`/`setPrintZoom` + `printReport()` build report ไป `p098printSheet` + เปิด modal (ไม่ใช่ `window.print` ตรง ๆ) + ปุ่ม `p098printGo` ค่อย `window.print()` — CDP ยืนยัน: `modalOpen=true`, `sheetLen=1123`, zoom-in `zoomStyle=1.25`/`125%`, zoom-out กลับ `1`/`100%`, print-go `printed=1`, `index.php` → `?v=20261031t`


## P098 READY (2026-11-02)
- User: "P098 พร้อมใช้งาน" → เพิ่ม `"status" => "ready"` ที่ P098 ใน `data/modules.php` (line 276) — `php -l` ผ่าน
- สถานะ P098 ระวังหลังจัดซื้อ เสร็จ: search API (MAC5), detail modal (SO/RSV + PO), print report ตาม P038 V2 (modal + iframe + srcdoc + paginator ในเอกสาร), ปุ่ม print animation (spinner เท่านั้น), ตาราง 1 row 3-4 สีเทาอ่อน + row 4 ไม่มีเส้นระหว่าง col1-col2

## P017 บิลเงินสดที่ยังไม่รับเงิน — UI + mock data (2026-11-02)
- User: "หน้าต่อไป P017 ดูตัวอย่างได้จาก demo/P017-demo.html ทำแค่ UI ราว่ำำ mock data ไปก่อน"
- สร้าง `assets/js/p017-cash-bill-unreceived.js` — IIFE `window.P017CashBill = { mount }`, CSS scoped `.p017-scope` + classes ข้างหน้า `p017-`, mock 10 บิลจาก demo (NET 6 + ลด 3% 4 = ฿18,959.85)
- `portal.js` — branch P017 ใน `renderProgramPage` (`#p017Root`) + mount ใน `bindPageEvents`
- `index.php` — `<script src="assets/js/p017-cash-bill-unreceived.js?v=20261102a">` ก่อน `portal.js`
- `data/modules.php` — P017 มีอยู่แล้ว (line 61, ไม่มี status = ยังไม่ ready)
- ฟีเจอร์ตาม demo: ค้นหา (Vnos/DEP/รหัสลูกค้า/PER/ชื่อลูกค้า) + ประเภท (ทั้งหมด/เงินสด (NET)/ลด 3%) + sort + row select + 4 summary cards + Print (window.print + @media print แสดงเฉพาะ `#p017printArea`) + Export CSV + Refresh
- CDP ยืนยัน (localhost:8080): `rootLen=12631`, `rowCount=10`, `summaryBills="10 ใบ"`, `summaryAmount="฿18,959.85"`, `summaryNet="6 ใบ"`, `summaryDiscount="4 ใบ"`; ฟิลต์ DEP=`DIV2.TEL2` → 6 rows / ฿12,265.75; type=net → 6 rows — screenshot `scratch/p017_shot.png`

## P017 — ลบปุ่ม Refresh + การ์ด 4 ใบ + ย้าย textbox ออกจาก group (2026-11-02)
- User: "P017 ปุ่ม refresh นำออก กาดทั้ง 4 ใบ นำออก" แล้ว "P017 textbox ทั้ง 4 เอาออกจาก group จัดวาง textbox ให้พอดีราว่ำำสวยงาม"
- `p017-cash-bill-unreceived.js`:
  - ลบ ปุ่ม Refresh (HTML + ฟังศัพท์ `refreshData` + ผูก event)
  - ลบ `<section class="summary-grid">` (การ์ด 4 ใบ) + CSS `.summary-grid/.summary-card/.summary-icon/.summary-text` ทั้งหมด
  - ย้าย 5 textbox ออกจาก group "ค้นหา" — เปลี่ยน `<div class="search-fields">` + `<h2>` เป็น `<div class="search-row">` (1 แถว 5 คอลั่นเสมอ)
  - แก้ grid `launcher-body` (เดิม `auto minmax(430px,1fr) 150px` ที่คงอยู่หลังลบ refresh) เป็น `minmax(760px,1fr) 150px` + `.filters` เป็น `1fr 220px`
  - `index.php` → `p017-cash-bill-unreceived.js?v=20261102d`
- CDP: `.search-row` 5 คอลั่นเท่ากัน (~125px), `.filters` = 675px | 220px, ไม่มี h2 ในแถว — สกรีนชอต `scratch/p017_shot3.png` ยืนยัน layout สะอาด

## P017 — ปุ่ม Print ย้ายไปตาราง + jัดวาง textbox 2 แถว (2026-11-02)
- User: "P017 ย้ายปุ่ม Print ไปไว้ที่ตาราง รายการบิลเงินสดที่ยังไม่ได้รับเงิน ด้านบนขวา + จัดวาง textbox: แถว1 = เลขที่vnos, รหัสลูกค้า, ชื่อลูกค้า, ประเภท, ค้นหา; แถว2 = DEP, PER, Export Excel"
- `p017-cash-bill-unreceived.js`:
  - HTML: `.filters` เรียงใหม่เป็น 2 แถว (5 คอลั่น `1fr 1fr 1fr 220px auto`): แถว1 = vnos/รหัสลูกค้า/ชื่อลูกค้า/type-box/ปุ่มค้นหา, แถว2 = DEP/PER/Export Excel (col 5)
  - ปุ่ม Print ย้ายจาก action-stack ไป `.panel-header` (d้านบนขวาของตาราง) เป็น `.tool-btn` สีน้ำเงิน #2563eb
  - ลบ CSS สิ้นคงอยู่: `.search-row`, `.action-stack`, `.action.print`, `.launcher-body` กลับเป็น 1fr
  - `index.php` → `p017-cash-bill-unreceived.js?v=20261102e`
- CDP ยืนยัน: filtersCols `225px 225px 225px 220px 131px`, ลำดับ children ตรง, `printInPanelHeader=true`, กด Print → `p017printArea` มี 11 rows — สกรีนชอต `scratch/p017_shot4.png`

## P017 — ย้าย DEP/PER ขึ้นมาชิดกับ vnos (2026-11-02)
- User: "P017 textbox DEP ราว่ำำ PER เอาขึ้นไปชิดกับ เลข vnos ตามรูป"
- `p017-cash-bill-unreceived.js`: ลำดับ `.filters` = vnos, DEP, PER, รหัสลูกค้า, ชื่อลูกค้า, ประเภท, ปุ่มค้นหา (แถว 1) + Export Excel (แถว 2 มุมขวา)
- CSS `.filters` = 7 คอลั่น `1fr 1fr 1fr 1fr 1fr 220px auto`, `.filters .action.export{ grid-column: 7 }`
- `index.php` → `p017-cash-bill-unreceived.js?v=20261102f`
- CDP: คอลั่น `130px×5, 220px, 131px`; tops ยืนยัน 6 items แถว 1 + search bottom-aligned + export แถว 2 col 7 — สกรีนชอต `scratch/p017_shot5.png`

## P017 — ลบ textbox ทั้งหมด (2026-11-02)
- User: "P017 เอา textbox ทั้ง 4 ออก"
- `p017-cash-bill-unreceived.js`: ลบ field div ทั้ง 5 (vnos/dep/per/cuscode/cusname) ออกจาก `.filters` — เหลือ type-box + ปุ่มค้นหา + ปุ่ม Export Excel
- CSS `.filters` = `220px auto auto`, ปุ่ม `align-self: start`
- JS `applyFilters` — อ่าน input แบบ null-safe (`el ? el.value... : ""`) ไม่ error เมื่อไม่มี input
- `index.php` → `p017-cash-bill-unreceived.js?v=20261102g`
- CDP ยืนยัน: `textInputs=0`, `filterKids=[type-box, action search, action export]`, type=net → 6 rows — สกรีนชอต `scratch/p017_shot6.png`

## P017 — quick search + ย้าย Export Excel ไปข้าง Print (2026-11-02)
- User: "P017 เพิ่ม quick search ก่อนปุ่ม Print ราว่ำำย้าย Export Excel ไปไว้ทางขวาของปุ่ม Print"
- `p017-cash-bill-unreceived.js`:
  - panel-header: `[badge] [quick-search input] [Print] [Export Excel]` — quick search อยู่ก่อน Print, Export Excel อยู่ขวาที่สุด
  - ลบปุ่ม Export Excel ออกจาก `.filters` (เหลือ type-box + ปุ่มค้นหา), CSS `.filters` = `220px auto`
  - JS: `quickTerm` state + เงื่อนไข OR (vnos/cuscode/cusname/dep/per/desc) ใน `applyFilters` + `input` listener ที่ `p017quickSearch` (filter แบบ real-time)
  - CSS `.quick-search` (180px, 34px, focus ring) + `.tool-btn.green` (สีเขียว #047857)
- `index.php` → `p017-cash-bill-unreceived.js?v=20261102h`
- CDP ยืนยัน: `qs-left-of-print`, `exportRightOfPrint=true`, ค้นหา "G03" → 2 rows / "2 รายการ" — สกรีนชอต `scratch/p017_shot7.png`

## P017 — ปุ่มค้นหาขนาดพอดี (2026-11-02)
- User: "P017 ปุ่มค้นหา ยาวเกินไป เอาแค่พอดีกับ text"
- `p017-cash-bill-unreceived.js`: `.filters` grid `220px auto` → `220px max-content` — ปุ่มค้นหาไม่โดน stretch ล้น panel
- `index.php` → `p017-cash-bill-unreceived.js?v=20261102i`
- CDP ยืนยัน: ปุ่มกว้าง 85px (fit กับ "ค้นหา"), คอลั่น 2 = 85.3px — สกรีนชอต `scratch/p017_shot8.png`

## P017 — ปเง่ซงนพะ animation + quick search placeholder (2026-11-03)
- User: "P017 ปเง่ซงนพะ ่î animation ุหืยูืวาง ซคแ่ซงนพะ / ยา๙ซย่วแหัแ่นะพศî๙า่่แงพยัุ่นะพ quick search ่î placeholder ซงนพะ..."
- `p017-cash-bill-unreceived.js`:
  - ปเง่ซงนพะ: append spinner span (SVG arc, `@keyframes p017spin` 0.8s linear infinite), display none โดยตั้น
  - submit: เติม class `busy` + `disabled=true` + spinner แสดง (หมุน) — คืนสถานะหลัง 400ms
  - quick search: แก้ placeholder เป็น "ซงนพะ..." (ข้อความเดิมในไฟล์พัง)
- `index.php` → `p017-cash-bill-unreceived.js?v=20261103a`
- CDP ยืนยัน: placeholder codepoints = ซงนพะ..., spinner display none→block→none, busy class toggle — สกรีนชอต `scratch/p017_anim_shot.png`

## P017 — ปเง่ซงนพะ UTF-8 + charset attribute (2026-11-03)
- User: "P017 ปเง่ซงนพะ หุู่้้โงนะ่ ลองแปลงเป็น utf8 รึยัง / placeholder ใน quick search ด้วย"
- ตรวจสอบ: ไฟล์ `p017-cash-bill-unreceived.js` เป็น UTF-8 ดีแล้ว (ไม่มี BOM, decode ผ่าน) — ไม่ได้ต้องแปลง
- `index.php`: script tag เพิ่ม `charset="utf-8"` + bump `?v=20261103b` (ฝังให้ browser ดึงสคริปต์ใหม่)
- ลบ `assets/js/.htaccess` ที่สร้างไว้ — Apache `AllowOverride None` จึง ignore .htaccess (ไม่จำเป็นต้องแก้ httpd.conf)
- CDP ยืนยัน: DOM codepoints ถูกต้อง, สกรีนชอตแสดง "ปเง่ซงนพะ" / placeholder "ซงนพะ..."
- สกรีนชอต `scratch/p017_utf8_shot.png`

## P017 — เปลี่ยน ซงนพะ เป็น "search" (2026-11-03)
- User: "ไหนลองเปลี่ยน ซงนพะ เป็น search ซิ"
- `p017-cash-bill-unreceived.js`: replace ซงนพะ → "search" ทั้ง 2 จุด (label ปุ่มค้นหา + placeholder quick search) — ไม่มี Thai อีก, ล้างปัญหา mojibake
- `node --check` ผ่าน, `index.php` → `?v=20261103c`
- CDP + สกรีนชอตยืนยัน: ปุ่ม "search", placeholder "search..." — สกรีนชอต `scratch/p017_search_shot_small.png`

## P017 — เปลี่ยน search เป็น ซงนพะ + charset (2026-11-03)
- User: "แล้วลองเปลี่ยน จาก search เป็น ซงนพะ ต่อได้ไหม"
- `p017-cash-bill-unreceived.js`: replace "search" → ซงนพะ ทั้ง 2 จุด (label ปุ่มค้นหา + placeholder quick search) — ไฟล์เป็น UTF-8 ถูกต้อง (bytes decode = e0b e07 e19 e1e e30)
- `node --check` ผ่าน, `index.php` → `?v=20261103d`
- ปัญหา render: response .js ไม่มี charset header → browser ตีความผิด (เห็น "ซงนพะ" / tofu box)
- `httpd.conf`: enable `mod_headers` + `LocationMatch .js` ส่ง `Content-Type: application/javascript; charset=utf-8` — config ผ่าน (`Syntax OK`) แต่ต้อง restart Apache ด้วยสิทธิ์ admin
- `index.php`: script tag มี `charset="utf-8"`
- ต้องการ: รัน `C:\AppServ
estart-apache-php8.bat` แบบ Run as administrator, แล้ว Ctrl+Shift+R

## P017 — นำ loaddata() จาก C# มาใส่ปุ่มซงนพะ (2026-11-03)
- User: "P017 จาก source c# นำ loaddata() มาใส่ในปุ่มซงนพะ"
- อ่าน `demo/file_ref/Tailor_Made/AppCashBillNotReceivedMoney/frm_NotReceivedMoney.cs`:
  - `loaddata()`: อ่าน radio type → สร้าง condition (typeAll/typeNet/typeDis3per) → ดึงข้อมูลจาก MAC5 → set grid → update count → ถ้า 0 แถวแสดง "ไม่พบข้อมูล"
  - `rdo_typeX_CheckedChanged` → `loaddata()` + `resetAllText()`
- `p017-cash-bill-unreceived.js`:
  - สร้าง `loaddata()` (port ของ C#) — filter ซ้ำ mock data ตาม type + quickTerm, render, update count, empty state
  - ปุ่มซงนพะ (submit) เรียก `loaddata()` (แทน `applyFilters(true)`)
  - type radio buttons: `change` listener เรียก `loaddata()` (ตรงกับ C# radio CheckedChanged)
- `node --check` ผ่าน, `index.php` → `?v=20261103e`
- CDP ยืนยัน: ปุ่มซงนพะ → 10 รายการ (all), type=net → 6, type=discount → 4 — สกรีนชอต `scratch/p017_loaddata_check.js`
## P017 — SQL ปุ่มซงนพะ เชื่อมต่อ MAC5 (2026-11-03)
- User: "P017 SQL ปุ่มซงนพะ" + SQL (CFS LEFT JOIN DEB/MIH, CFSclearALL=0, MIHtype='IS', MIHnetSUM>0 + type condition)
- สร้าง `api/p017_search.php` — รัน SQL นี้กับ MAC5 (c1788406814359), รับ ปเง่ (all/net/discount), คืน { ok, count, rows } 
  - type=all: `AND (MIHdiscHT1 LIKE '3' OR MIHdesc LIKE '%cash%')`
  - type=net: `AND MIHdiscHT1 NOT LIKE '3' AND MIHdesc LIKE '%cash%'`
  - type=discount: `AND MIHdiscHT1 LIKE '3' AND MIHdesc LIKE '%cash%'`
  - PHP 7.3-compatible, `php -l` ผ่าน
- `p017-cash-bill-unreceived.js`:
  - `loaddata()` fetch `api/p017_search.php` (relative path, ตรงกับ pattern P098) → set `loadedData` → `applyFilters(true)`
  - `applyFilters` filter `loadedData` (ไม่ใช่ mock `bills`)
  - `mount()` เรียก `loaddata()`
  - `fmtDate` แก้ให้ parse datetime "2026-10-05 00:00:00.000" (substring 0,10) — แก้ปัญหา "NaN/10/2026"
- `node --check` ผ่าน, `index.php` → `?v=20261103h`
- ทดสอบ: curl API → all=31, net=0, discount=0; browser load ข้อมูลหัวิ 31 rows / ฿136,038.51, row แรก 5/10/2026 — สกรีนชอต `scratch/p017_realdata_shot.png`

## P017 - Thai mangle in SQL (2026-11-03)
- Symptom: LIKE '%เงินสด%' was replaced by wrong chars, query returned 31 rows (wrong)
- Root cause: built Thai from GUESSED codepoints (0xe0b=SO SO, NOT KHO KHWAI; 0xe40=SARA E, NOT RO RUA)
- Rule: build Thai ONLY via `unicodedata.lookup('THAI CHARACTER ...')`, never guessed codepoints / direct typing in scripts
  - เงินสด = SARA E+NGO NGU+SARA I+NO NU+SO SUA+DO DEK
  - ค้นหา = KHO KHWAI+MAI THO+NO NU+HO HIP+SARA AA
- Files fixed: `api/p017_search.php` (LIKE x3 + error msg), `assets/js/p017-cash-bill-unreceived.js` (toast x2)
- Verified real: all=48 / 204,747.50 | net=17 / 68,708.99 | discount=25 / 110,537.56
- Browser CDP: btn 'ค้นหา' cps e04 e49 e19 e2b e32, placeholder 'ค้นหา...', 48 rows, first desc reads 'คุณ เบีย e-com จ่ายเงินสดสิ้นเดือน 10/69'
- index.php -> ?v=20261103i

## P017 — โหลดข้อมูลเฉพาะกดปุ่มค้นหา (2026-11-03)
- User: "เปิดหน้ามา ไม่ต้องโหลดข้อมูล / เลือกประเภทก็ไม่ต้องโหลด / โหลดเฉพาะกดปุ่มค้นหาเท่านั้น"
- ลบ `loaddata()` ออกจาก `mount()` (ไม่โหลดอัตโนมัติจัดตัว)
- ลบ event listener ของ radio ประเภทที่เรียก `loaddata()` (เลือกประเภทแค่ลงสถานะ, ไม่มี request)
- `loaddata()` เหลือถูกเรียกจากปุ่มค้นหา (form submit) เท่านั้น — type ที่เลือกจะถูกใช้ตอนกด
- `node --check` ผ่าน, `index.php` -> `?v=20261103k`
- ทดสอบ CDP: เปิดหน้า=0 rows, เลือก discount=0 rows, กดค้นหา=25 rows / 110,537.56 — สกรีนชอต `scratch/p017_manualload_shot.png`

## P017 — Export Excel เป็น CP874/TIS-620 (2026-11-03)
- User: "ปุ่ม Export excel ออกมาแล้ว อ่านภาษาไทยไม่ออก" (ได้ตัวอย่างตัวอักษรเพี้ยน)
- สาเหตุ: export เดิมเขียน UTF-8 + BOM แต่ Excel ภาษาไทยอ่าน byte เป็น CP874 จึงได้ตัวอักษรเพี้ยน
- แก้: เพิ่ม `toCp874()` — map ตัวอักษรไทย U+0E00..U+0E7B -> byte 0xA0..0xFB (ตรงกับ C# เดิมที่ export TIS-620), ลบ BOM
- `node --check` ผ่าน, `index.php` -> `?v=20261103l`
- ทดสอบ CDP: blob 8224 bytes, BOM=false, ตัวอักษรไทย 3239 byte ทั้งหมดอยู่ใน 0xA0-0xFB, decode ย้อนกลับได้คำถูกต้อง — สกรีนชอต `scratch/p017_cp874_shot.png`

## P017 — แบ่งหน้า 15 รายการ/หน้า + ปุ่มหน้า/ถัด (2026-11-03)
- User: "ตาราง รายการบิลเงินสดที่ยังไม่ได้รับเงิน แบ่งหน้า 15รายการต่อหน้า มีปุ่มหน้า สวยงาม"
- `pageSize = 15`, `page` state; `renderRows` slice ตามหน้า, `renderPager()` สร้าง ปุ่ม ‹ 1..N ›
- filter/quick search เปลี่ยน → `page = 1`
- CSS: `.p017-pager` (flex center, gap 8px, border-top) + `.pager-btn` (34x34, radius 9px, active=blue, disabled=opacity .4)
- `node --check` ผ่าน, `index.php` -> `?v=20261103m`
- ทดสอบ CDP: หน้า 1 = 15 rows (pager: prev(disabled) 1(active) 2 3 4 next), หน้า 2 = 15 rows, หน้าสุดท้าย = 4 rows + next disabled — สกรีนชอต `scratch/p017_pager_shot.png`

## P017 — ลบยอดรวมมุมล่างขวา (2026-11-03)
- User: "ผลรวมข้างล่างขวา เอาออก"
- ลบ `<span class="total-box" id="p017footerAmount">` ออกจาก HTML template
- ลบบรรทัด `p017footerAmount` + `total` ออกจาก `updateSummary`
- ลบกฎ CSS `.p017-scope .total-box`
- `node --check` ผ่าน, `index.php` -> `?v=20261103n`
- ทดสอบ CDP: footer เหลือเพียง SPAN#p017footerText ("แสดง 47 รายการ"), totalBoxExists=false — สกรีนชอต `scratch/p017_nototal_shot.png`

## P017: ปุ่ม พิมพ์เมื่า เปิด modal แสดงรายงาน A4 แนวนอน (2026-11-03)

- ปุ่ม พิมพ์เมื่า ใน panel header เปิด modal (#p017printModal) มี toolbar (zoom -/+ , % , ปุ่ม พิมพ์เมื่า , ปิด)
- กระดาษ A4 แนวนอน (297mm x 210mm) ขอบกระดาษ 25pt ทั้ง 4 ด้าน (@page size:A4 landscape; margin:25pt)
- ตาราง 1 (header) แสดงทุกหน้า: คอลั้น 9 สัน แห่ง 60,60,60,120,70,70,70,220,70 pt
- คอลั้น: วันที่ / ลเขใทับาูศำคสี / รหัสลูกค้า / ชื่อลูกค้า / DEP / PER / จำนวน / วทิธ่วฅเ / (ว่าง)
- ตาราง 2 (body) แสดงรายละเอียด เมื่อล้นหน้าจะขึ้นหน้าใหม่ (test: 44 rows = 6 หน้า)
- Footer: เลขหน้า "หน้า N" มุมขวาล่างกระดาษ padding-right 15pt / padding-bottom 15pt
- แก้ ลเขใทับาูศำคสี: เดิมห่างคำ "ที่" (0E17 0E31) — ปัจจุบันตรง spec
- ไข้ @page ท้าย array CSS (ถ้าวางที่หลักจะห่าง rule ที่เหลือ) — test 17 rules ทั้งหมด
- test CDP: pageWidth 1122px (297mm), pageHeight 794px (210mm), padding 33px (25pt), pgno absolute right/bottom 20px (15pt), colgroup 9 สัน 6 หน้า, 44 rows
- cache: ?v=20261103q


## P017:งัฌยิูบยจำนวนคบลู + font รายงานบิลเงินสด พิมพ์เมื่า (2026-11-03)

- คบลู 9 ฌยา: 60, 70, 60, 120, 70, 70, 60, 220, 70 pt (col2: 60→70, col7: 70→60) — ลศ้ทัลศ้ รศวา่ำำ 1 (header) ราว่ำำรศวา่ำำ 2 (body)
- บัรวเระจ 1 (วันที่ ...): font 22pt Bold
- บัรวเระจ 2 (พิมพ์เมื่า): font 14pt
- บัรวเระจ 3 (th): font 14pt Bold
- รศวา่ำำ 2: font 14pt ธวย รศวา่ำำ
- พิมพ์เมื่ธวย CDP: hdrCols = 60pt,70pt,60pt,120pt,70pt,70pt,60pt,220pt,70pt (หน้า หน้า, 5 หน้า), row1 29.33px(22pt) B, row2 18.67px(14pt), row3 18.67px(14pt) B, table2 18.67px(14pt)
- cache: ?v=20261103r

## P017 - ราปอวูำชอลูม 60, 75, 60, 120, 70, 70, 60, 220, 65 (pt)
- ตราวูำ 1 (header) ละวอำ ตราวูำ 2 (body): ชอลูม 60pt, 75pt, 60pt, 120pt, 70pt, 70pt, 60pt, 220pt, 65pt
- หู้า 3 col 2 (th): ลเขทุบาูศำคุูี
- พิมพฺ modal: A4 landscape, หู้า 15 จำูวู/หู้า, พิมพฺ ่ำ้าหู้า, ลเขหู้า มุมขว้าลุำำ
- ศำเทูอบีีืนีูน: CDP ีืนีูน ชอลูม ขานด 2 ตราวูำ = 60,75,60,120,70,70,60,220,65 (5 หู้า ่ำ้า), th row col 2 = ลเขทุบาูศำคุูี
- cache-buster ?v=20261103t


## P017 - ราปอวูำชอลูม 55, 80, 60, 140, 60, 60, 60, 220, 65 (pt)
- ตราวูำ 1 (header) ละวอำ ตราวูำ 2 (body): ชอลูม 55pt, 80pt, 60pt, 140pt, 60pt, 60pt, 60pt, 220pt, 65pt
- ศำเทูอบีีืนีูน: CDP ีืนีูน ชอลูม ทู้ำ 2 ตราวูำ = 55,80,60,140,60,60,60,220,65 (4 หู้า ่ำ้า), modal show + srcdoc set
- cache-buster ?v=20261103u

## P017 - ราปอวูำชอลูม 55, 80, 60, 150, 60, 55, 55, 220, 65 (pt) + ตราวูำ 2 valign=top
- ตราวูำ 1 (header) ละวอำ ตราวูำ 2 (body): ชอลูม 55pt, 80pt, 60pt, 150pt, 60pt, 55pt, 55pt, 220pt, 65pt
- ตราวูำ 2: ทู้ำตราวูำ valign=top (CSS .p017data td{vertical-align:top})
- ศำเทูอบีีืนีูน: CDP ีืนีูน ชอลูม ทู้ำ 2 ตราวูำ = 55,80,60,150,60,55,55,220,65 (4 หู้า ่ำ้า), ตราวูำ 2 valign=top
- cache-buster ?v=20261103v


## P017 - ราปอวูำปุุม Print ทู้ำ modal: label = "Print" (ASCII)
- ตราวูำ 1 (header) ละวอำ ตราวูำ 2 (body): ชอลูม 55pt, 80pt, 60pt, 150pt, 60pt, 55pt, 55pt, 220pt, 65pt
- ศำเทูอบีีืนีูน: CDP ีืนีูน ปุุม Print ทู้ำ modal "Print" (codepoints 32 80 114 105 110 116)
- cache-buster ?v=20261103w


## P017 - ราปอวูำ: ทู้ำ modal - ลบ print-brand (icon + text)
- ตราวูำ 1 (header) ละวอำ ตราวูำ 2 (body): ชอลูม 55pt, 80pt, 60pt, 150pt, 60pt, 55pt, 55pt, 220pt, 65pt
- ศำเทูอบีีืนีูน: CDP ีืนีูน print-brand ่ำ้า (brandExists=false, toolbar = print-tools)
- cache-buster ?v=20261103x

## P017 - ราปอวูำ ทู้ำ modal - หู้า paper margin: ละวอำ bottom 30pt, ทู้ำ 3 หู้า 25pt
- ศำเทูอบีีืนีูน: CDP ีืนีูน @page margin = 25pt 25pt 30pt 25pt (top/right/bottom/left)
- cache-buster ?v=20261103y

P017: ขยับเลขหน้าเล่มา (bottom 15pt→8pt) + rowOver ไล่ออ่วันทุ้น 36px ข้างล่าง ศักด์เครื่องก่อนเลขหน้า — วัดมุการทับทั้ง 5 หน้า (แถวต่อหน้า 9,12,13,13,2)
## P071 MCIT Print Invoice พิเศษ — READY (2026-11-09)
- User: "P071 พร้อมใช้งาน" → `data/modules.php` P071 status=ready (42 modules ready)
- สร้างจาก P069 เป็นไฟล์ของตัวเอง (ไม่กระทบ P069):
  - `assets/js/p071-dropsip-invoice.js` (window.P071DropShip) — ตัด checkbox 2 อย่าง (Invoice/DO) — preview ใช้ `docs="inv"` เสมอ
  - `report/p071_report.html` — รายงาน 2 หน้า (invoice1+invoice2, ไม่มี DO) — fetch `../api/p071_report.php` + `../api/p071_markprint.php`
  - `api/p071_search.php` — SQL ปุ่มค้นหาตาม C# `MCIT_FrmPrintInvoiceSpecialGUI.cs` (คำสั่ง SQL ของ user ไม่เปลี่ยน)
  - `api/p071_report.php` — แยก `JOBcode`, `JOBdescT`, `JOBdescE` เป็น field แห่งตัว
  - `api/p071_markprint.php` — บันทึก `MIHprintN +1`
- ทีเนียส: `MCIT Print Invoice Drop Ship` → `MCIT Print Invoice พิเศษ`; `รายการ Invoice สำหรับ Drop Ship` → `รายการ Print Invoice พิเศษ`; modal `<h3>Print Preview - Invoice พิเศษ</h3>`
- table1 (หน้า invoice): row3 col1 `ผู้ส่ง :` → `ชื่อลูกค้า`; row5 col1 `ส่งต่อ :` → `ขนส่ง :` (12pt) + ค่า `[JOBcode],[JOBdescT].[JOBdescE]`
- table3 (totalsbox): 4 คอลั่น 335/130/173/80px — col1 `หมายเหตุ` rowspan=5, col2 `รวมหน่วยบรรจุ` rowspan=5, ลบ row4 (col3 `ส่วนเพิ่มท้ายบิล`/MIHvatSUM + col4) — เหลือ 5 แถว: จำนวนเงิน (MIHcog) / ส่วนลดท้ายบิล (MIHdisc) / ยอดเงินหลังหักส่วนลด (AfterDisc) / ยอดมัดจำ (MIHextraSUM) / ยอดชำระ (MIHnetSUM)
- ตารางค้นหา: คอลั่น หมายเหตุ ลดจาก 134px → 90px (class `col-notes` + CSS `.p071-scope th.col-notes, .p071-scope td.col-notes { width: 90px; }`)
- Doctype options: IVN, CBA, CBC, ICN, IMV, IMN, ICS, IVVN, 1CB7, 2CBN, ICVN, IMV7, IMVN, IVSP
- Status options: 3-ด่วน, 4-ปกติ - BKK, 5-ด่วน - BKK, 6-ลูกค้ารับเอง, 17-ติดท้ายรถ, 18-PickList QC/PD, 23-ค่าขนส่ง, 24-รายได้อื่น, 25-เช็คคืน, 32-Pack - ปกติ, 33-Pack - ด่วน, 34-Pack - ปกติ BKK, 35-Pack - ด่วน BKK, 42-INV - ปกติ, 43-INV - ด่วน, 44-INV - ปกติ BKK, 45-INV - ด่วน BKK, 50-PL ปกติ, 51-PL ด่วน, 52-Picking List ปกติ, 53-Picking List ด่วน, 54-PL ปกติ BKK, 55-PL ด่วน BKK, 60-ADS, 61-ADS ส่ง WH, 62-ADS ส่ง ACC, 65-WH, 67-Not Ship
- Cache: `p071-dropsip-invoice.js?v=20261109e`
- Probe ยืนยัน: report 2 หน้า, table3 rowspan=5 + 5 แถว, คอลั่น หมายเหตุ 90px, P069 files ไม่ถูกแก้

## P072 MCIT Print Invoice รับเอง — READY (2026-11-11)
- User: "P072 พร้อมใช้งาน" → `data/modules.php` P072 status=ready ใน 2 จุด (กลุ่มหลัก + กลุ่ม P131) — 43 modules ready
- P072 ไม่มี report file ของตัวเอง — ใช้ `report/p069_report.html` ร่วมกับ P069/P131; ทุกการแก้ไข P072 ต้อง scoped ด้วย `docs === "p072"` + body class `.p072` — P069/P131 ไม่ได้รับผลกระทบ (probe ยืนยันแล้ว)
- `assets/js/p072-invoice-preview.js` (`window.P072InvoicePreview = { mount }`):
  - หน้าค้นหา: วันที่ Invoice เริ่ม-ถึง = วันปัจจุบันทั้ง 2 ช่อง (ไม่ออโตค้นหา — ผู้ใช้กดเอง)
  - ตาราง 7 คอลั่น (คอลั่น select row คืนกลับตามคำสั่ง "เอากลับมา") — เมื่อค้นหาพบข้อมูล **ไม่ออโตเลือก** (`selectedIds = new Set()`)
  - pagination 15 รายการ/หน้า + ปุ่มเลขหน้า 5 ปุ่ม (sliding window)
  - ปุ่ม "Print Preview" สีเขียว (gradient #10b981→#059669, อักษรขาว)
  - Toast self-contained (append ที่ body, inline style — หลีก cascade/`!important` ที่ครอบงำ) — show 3s แล้ว hide (visibility/opacity/transform ชัดเจน)
  - Modal "Print Preview - Invoice รับเอง": iframe โหลด `report/p069_report.html?ids=<vnos>&conn=<id>&docs=p072&src=P072` + toolbar zoom/พิมพ์ — modal เต็มหน้า (`grid-template-columns: minmax(0,1fr)` + `height: 92vh`) — wrapper `display: contents` (ไม่มีพื้นที่ว่าง)
- `report/p069_report.html` mode `docs=p072` (P069 ไม่เปลี่ยน):
  - ลำดับหน้า: invoice2 (renderReport) → DO1 (renderDeliveryOrder) → invoice1 (renderInvoiceCopy) — ตัวนับเลขหน้า reset ต่อ 1 รายการที่เลือก (หน้า 1,2,3) — P069 ยังนับต่อเนื่อง
  - `headerBlockP072(row, h, pageNo, barcode, pageType, idx)`:
    - ตาราง 1: 3 คอลั่น 239px/239px/240px (719px) — td 12pt, padding 4px 8px, line-height 1.1
    - invoice1 row1 col3 = "ใบแจ้งหนี้ ( Invoice )" ชิดซ้าย padding-left 10px + QR "Invoice" ด้านขวา
    - DO1 row1 col3 = "ใบรับสินค้า" align=center valign=middle
    - invoice2 row1 col3 = "ใบแจ้งหนี้ (สำหรับลูกค้า)" align=center
    - row3 col1 "ชื่อลูกค้า" height 100px padding-top 10px · row5 col1 "ส่งต่อ" 12pt bold + [MIHmemo] 12pt
  - DO1: ซ่อน `rep-do-company` (div ว่าง font 22pt) → หัว MCIT ห่างขอบบน 30px · MCIT font 32pt bold · มุมบนขวายังคง `rep-do-topright` (jobgroup "DS" + "หน้า N") ที่เดิม
  - ตาราง 3: row4 col3 = "ภาษีมูลค่าเพิ่ม (7%)" (หน้า invoice1+invoice2) · DO1 row1 col3 = "ยอดสุทธิ :" (P069 ยัง "จำนวนเงิน") · หมายเหตุ line-height 1.6
- Cache: `p072-invoice-preview.js?v=20261110w`
- Probe ยืนยัน: คอลั่น select คืน (7 คอลั่น, ไม่ออโตเลือก), P072 report 2 ใบ × 3 หน้า, P069 `docs=both` ไม่มี class `.p072`

## P024 ตรวจสอบมูลหนี้เฝ้าระวัง — READY (2026-11-11)
- User: "P024 พร้อมใช้งาน" → `data/modules.php` P024 status=ready — 44 modules ready
- `assets/js/p024-credit-check.js` (`window.P024CreditCheck = { mount }`):
  - Panel title "รายการตรวจสอบข้อมูลหนี้เฝ้าระวัง" — ห้าม auto-search เมื่อเปิดหน้า (0 แถว/0 ปุ่ม pagination) — ผู้ใช้กดค้นหาเอง
  - แถว filter 1 แถว: รหัสจังหวัด (2 ตัวเลข) | รหัสพนักงาน | มูลค่ารวม | ปุ่ม "ค้นหา" (loading animation)
  - ตาราง 5 คอลั่น + sort column (default = รหัสลูกค้า asc — indicator ▲ ที่หัวคอลั่น)
  - Pagination 15 แถว/หน้า + ปุ่มเลขหน้า 5 ปุ่ม (sliding window) + prev/next
  - Toast อยู่ใน `.p024-app` — hidden เมื่อเปิดหน้า (show rule ทิ้งไว้ตามสั่ง "ไม่ต้องแล้ว")
  - ปุ่ม "Print Preview" มุมบนขวา panel
- `api/p024_search.php` — POST `{connectionId, province, employee, amount}` — SQL จาก C# `btn_check_Click` (CFS + DEB + MIH — filter `CFScusID LIKE '<province>%'` + `DEBsalesP LIKE '%<employee>%'` + `CFSclearALL=0`, outer `A.CFSsum > amount`, `ORDER BY A.CFScusID`) — ผล: province=10 → 137 แถว / +G01+0 → 38 / amount=50000 → 8
- Print Preview (modal "Print Preview - ตรวจสอบมูลหนี้เฝ้าระวัง"):
  - กระดาษ A4 portrait 794×1123 ตาม C# `bgWorker_DoWork` — 5 คอลั่น (รหัสพนักงาน | รหัสลูกหนี้ | ชื่อลูกค้า (เกรด) | ยอดชำระสูงสุด | ยอดหนี้รวม) + "พิมพ์โดย : P024 Web / พิมพ์เมื่อ : stamp" + "หน้า N" ล่างหน้า
  - **แบ่งหน้าเมื่อล้น**: วัดความสูงบรรทัด/หัว/หมายเลขหน้า runtime → `rowsPerPage` (หักสุขาติ 2 แถว) — 134 รายการ = 5 หน้า (32 แถว/หน้า) — print CSS `page-break-after:always` (last-child auto)
  - Zoom 0.5–2.0 (ก้าว 0.1) ทำงานกับทุกหน้า
  - Font: base ตาม font-settings.js (default Noto Sans Thai) — h1 20px · meta/th/td 11px · คอลั่นยอด (p024-num) = Arial สะทัวขวา
- Cache: `p024-credit-check.js?v=20261111r`
- Probe ยืนยัน: default sort รหัสลูกค้า asc (▲ ที่หัวคอลั่น), 5 หน้า × 32 แถว, paper สูง 1123px พอดี A4, zoom 120%/80%, ปิด modal ถูกต้อง

## P025 ตรวจสอบบิลเกิน due — READY (2026-11-12)
- User: "P025 พร้อมใช้งาน" → `data/modules.php` P025 status=ready
- `assets/js/p025-due-bill-check.js` (`window.P025DueBillCheck = { mount }`):
  - UI copy จาก P024 — panel "รายการตรวจสอบบิลเกิน due" — ห้าม auto-search เมื่อเปิดหน้า — ผู้ใช้กดค้นหาเอง
  - แถว filter: รหัสจังหวัด (2 ตัวเลข) | รหัสพนักงาน | จำนวนวัน (value 65, step 1) | ปุ่ม "ค้นหา"
  - ตาราง 7 คอลั่น (หน้าจอ): รหัสพนักงาน | รหัสลูกค้า | ชื่อลูกค้า | เกรด | วันที่บิล | เลขที่บิล | ยอดหนี้
  - หน้า P025 ใช้ font ตามการตั้งค่าจาก `font-settings.js` (ตัดฟอนต์ตายตัวออกแล้ว)
  - `api/p025_search.php` — POST `{connectionId, province, employee, days}` — SQL จาก C# `frm_CheckDebtDue.cs` `btn_check_Click` — ผล: จว.10+65 วัน = 18–20 แถว / ทั้งหมด (days=0) = 545–550 แถว
- Print Preview (modal "Print Preview - ตรวจสอบบิลเกิน due"):
  - กระดาษ A4 portrait 794×1123 ตาม C# `bgWorker_DoWork` — 6 คอลั่น (รหัสพนักงาน | รหัสลูกหนี้ | ชื่อลูกค้า (เกรด) | วันที่บิล | เลขที่ Invoice | ยอดหนี้) + แถว "รวม" ท้ายหน้าสุดท้าย
  - ความกว้าคอลั่นตาม C# SetWidths {70,80,305,85,105,80} → วัดได้ [69,79,302,84,104,79] px — `table-layout:fixed`
  - **แบ่งหน้าเต็มหน้า (ไม่มีพื้นที่เหลือ)**: วัดส่วนคงที่ (หัว+meta+thead+เลขหน้า รวม margin) + วัดความสูงทุกแถว runtime → fill ตาม budget — 550 รายการ = 19 หน้า — print CSS `page-break-after:always`
  - **รอ font โหลดก่อนวัด** (`document.fonts.load("12px 'THSarabunNew'")`)
  - Font รายงาน = **THSarabunNew จาก `assets/fonts`** (`!important` ครอบทั้งใบกระดาษ — ชนะ `.app *{font-family:Prompt !important}` ของ font-settings.js) — หน้าจอยังคงใช้ font ตามการตั้งค่า
  - ขนาด font: h1 20pt B · meta 12pt · th 12pt B · td 12pt · เลขหน้า 11pt
  - ช่องว่างระหว่างบรรทัด: padding แถว 3px (ลดจาก 7px)
  - Zoom 0.5–2.0 ทำงานกับทุกหน้า
- Cache: `p025-due-bill-check.js?v=20261111r`, `portal.js?v=20261111c`
- Probe ยืนยัน: ทุกกระดาษ 794×1123 (A4 พอดี), 19 หน้า, แถว "รวม" ท้ายหน้าสุดท้าย, computed font = THSarabunNew, col widths [69,79,302,84,104,79]

## P127 Barcode ห้าง (Barcode Store) — READY (2026-11-13)
- User: "P127 พร้อมใช้งาน" → `data/modules.php` P127 status=ready (กลุ่ม `mt-print` Moderntrade)
- C# source: `demo/file_ref/Tailor_Made/AppBarcodeStore/frm_configBarcodeStore.cs` — `createPdf()` → `frm_printPreview.ShowDialog()`
- `assets/js/p127-barcode-store.js` (`window.P127BarcodeStore = { mount }`):
  - หน้ารายการ: real data MAC5 `api/p127_list.php` — 15 รายการ/หน้า + pagination
  - Modal เพิ่มสินค้า: ฟิลด์ขัดต้อง (รหัสสินค้า (ห้าง)/ขนาด/หน่วย/รหัสบาร์โค้ด) — วาลิเดิ้ทับที่ JS + `api/p127_save.php` (server-side check เดียวกัน) — **toast ย้ายไป `document.body`** (transform ของ `#appContent` ครอบงำ position:fixed)
  - Modal แก้ไข: วาลิเดิ้ MAC5 code → `api/p127_update.php` (UPDATE `BI_CUBE.dbo.tb_ConfigBarcodeStore` WHERE STKcode)
  - Autocomplete รหัสสินค้า MAC5: `api/p127_search.php` (TOP 15)
  - **Print Preview modal** (ตาม `createPdf()`):
    - กระดาษ `@page{size:282pt 210pt; margin:1pt}` (C# `new Document(new Rectangle(282f, 210f), 1f, 1f, 1f, 1f)`)
    - Font: `@font-face` THSarabunNew (4 variant) + **EAN13** (`assets/fonts/ean13.ttf`)
    - Label: label (ตัวอักษร) **12pt bold** / value **12pt** / ข้อควรระวัง **14pt bold** / barcode ฟอนต์ EAN13 **30pt** ตำแหน่ง **right:5pt; bottom:10pt** (C# `ShowTextAligned(..., 100f, 20f, 0)` → ปรับตาม user)
    - ช่องว่างระหว่างบรรทัด 1px — label ขาว vs พื้นหลัง modal `#e3eaf3`
- Cache: `p127-barcode-store.js?v=20261113o`
- Probe ยืนยัน: label 99.7mm, font size ถูกต้อง, `@page` 282pt 210pt margin 1pt, EAN13 @font-face parse, request ไม่มี fail

## P116 ตรวจสอบลูกค้าที่สังสินค้าซ้ำ — READY (2026-11-14)
- User: "P116 พร้อมใช้งาน" → `data/modules.php` P116 status=ready (กลุ่ม SCM `scm-programs`)
- C# source: `demo/file_ref/Tailor_Made/AppForCheck/frm_checkCUS_STK_duplicate.cs`
- `assets/js/p116-repeat-order.js` (`window.P116RepeatOrder = { mount }`):
  - Launcher: รหัสลูกค้า + รหัสสินค้า + ปุ่ม "ค้นหา" (ปุ่มอยู่ในระดับเดียวกับ textbox) — **ห้าม auto-search เมื่อเปิดหน้า — ผู้ใช้กดค้นหาเอง**
  - ตาราง 5 คอลั่น: รหัสลูกค้า | ชื่อลูกค้า | เขต/อำเภอ (`DEBcontactT`) | รหัสสินค้าที่ซ้ำ | จำนวนที่ซ้ำ
  - แบ่งหน้า 15 รายการ/หน้า — pager « ‹ 1 › » (5 ปุ่ม)
  - คลิกแถว → เปิด modal แสดงตารางรายละเอียดสินค้า (วันที่ | ลำดับ | เลขที่ | รหัส | รายละเอียด | จำนวน | หน่วย) — หัว modal แสดงรหัส-ชื่อลูกค้า
  - ปุ่มค้นหา: animation loading (spinner หมุน) ขณะ API ทำงาน
- `api/p116_search.php` — query ค้นหา (C# `btn_search_Click`) — หาคู่ ลูกค้า+สินค้าที่สังซ้ำ (COUNT>1)
- `api/p116_detail.php` — query รายละเอียด (C# `GetSTK`) — แสดงใน modal
- เชื่อมต่อ: MAC5 (`c1788406814359`, sqlserver `M5CM-AA-01`)
- Cache: `p116-repeat-order.js?v=20261114k`
- Probe ยืนยัน: search คืน 33 รายการ, detail (10280-043+100****1166) = 3 แถวตรงรูป, คอลั่นเขต/อำเภอ = `DEBcontactT`, animation loading ทำงาน, chip รายการที่เลือกถูกลบ

## P041 สินค้าจ่ายที่ไม่อ้างถึง SO — READY (2026-11-16)
- User: "P041 พร้อมใช้งาน" → `data/modules.php` P041 status=ready (ทั้งกลุ่ม `data-check` (admin) และ `sales-programs`)
- C# source: `demo/file_ref/Tailor_Made/AppReserveNotLink/FrmReserveNotLinkGUI.cs`
- `assets/js/p041-reserved-so-check.js` (`window.P041ReservedSoCheck = { mount }`):
  - Auto-load จาก MAC5 เมื่อเปิดหน้า (เหมือน C# `_Load → LoadData()`), ปุ่ม Refresh ก็เรียก `loadData(true)` หน้าที่เดียวกัน
  - ตารางหลัก 5 คอลั่น: วันที่ | เลขที่ (RSV) | รหัสลูกค้า | ชื่อลูกค้า | จำนวนสินค้า (คง 5 คอลั่นเดิม)
  - แบ่งหน้า 15 รายการ/หน้า — pager « ‹ 1 › » (5 ปุ่ม)
  - คลิกแถว → เปิด modal, hัวแสดง "รหัสลูกค้า · ชื่อลูกค้า" + "เลขที่ใบสำคัญ <vnos>", ตัวตาราง fetch `api/p041_detail.php` (รหัสสินค้า | ชื่อสินค้า | จำนวน | หน่วย | มูลค่า)
- `api/p041_search.php` — query LoadData (C# `LoadData`): `MIH LEFT JOIN MIL LEFT JOIN DEB`, เงื่อนไข `MIHtype='SS' AND MIHvnos LIKE 'RSV%' AND MIHcancel=0 AND (MILlinkVCno ว่าง/NULL)` = สินค้าจ่ายที่ไม่อ้างถึง SO
- `api/p041_detail.php` — query รายละเอียด (C# `dtMIL`): `SELECT MILstk, MILdesc, (MILquan/MILconv), MILuname, MILsum FROM MIL WHERE MILvnos=?`
- เชื่อมต่อ: MAC5 (`c1788406814359`, sqlserver `M5CM-AA-01`)
- Cache: `p041-reserved-so-check.js?v=20261114w`
- Probe ยืนยัน: search คืน 6 รายการ, detail (RSV16911-0357) = 4 แถว, auto-load + Refresh + modal ทำงาน

## P093 ใบอนุมัติ PO — READY (2026-11-18)
- User: "P093 พร้อมใช้งาน" → `data/modules.php` P093 status=ready (กลุ่ม `po-document` โมดูลจัดซื้อ)
- C# source: `demo/file_ref/Tailor_Made/AppApprovePO/frm_ApprovePO_GUI.cs`
- `assets/js/p093-po-approval.js` (`window.P093PoApproval = { mount }`, cache `?v=20261118s`):
  - Filter 5 คอลั่น × 2 แถว — row1: วันที่เริ่ม | วันที่สิ้นสุด | เลขที่ PO (span 2) | (ว่าง); row2: รหัส Vendor (span 2) | ชื่อ Vendor (span 2) | ปุ่มค้นหา
  - ห้าม auto-search — ผู้ใช้กดค้นหาเอง (loading animation); วันตั้น = วันนี้−1 ถึง วันนี้
  - ตารางหลัก 11 คอลั่น เรียงตามวันที่ PO, แบ่งหน้า 15/หน้า
  - Preview (A4): ตาราง 1 vendor (80,100,185,185) col3 "ใบอนุมัติ PO" 14pt B center | ตาราง 2 stk 11 คอลั่น (35,25,50,70,155,40,30,30,35,30,50) เส้นหัว+เส้นล่างเท่านั้น, แถว PO loop สีเท่าอ่อน col 2–11, col 7/8/9 ล้าง trailing zero | RE loop ที่ PO loop | ตาราง 3 detail 13 คอลั่น px (60,45,191,40×5,45×4,40) + fixed 716px, th เล็ก 9pt B (col 4/9/10/11), td 10pt, Price 1–5 ตัวหนา, row2/3 col2 ขอบขวา 0, col3 ขอบซ้าย 0 + left, row3 col1 = F_MKTIMPlan (ค่าจริง: 0 → "0", "Just In time" → "Just In time") | ตาราง 4 stock 10 คอลั่น ×55pt, row1 = th (ไม่มีพื้น), row2 โค้ดตัวหนา | ตาราง 5 inventoryDay 8 คอลั่น (68,69,69,69,68,69,69,69)
  - ตาราง 3/4/5 loop ตามแถวหลัก stk ของตาราง 2 — แต่ละกลุ่ม = `.p093-stk-block` (ไม่แยกข้ามหน้า)
  - กระดาษ A4: 794×1123px (พื้นขาว, ขอบ #94a3b8, เงา, ห่าง 10px), ล้น → ขึ้นหน้าใหม่อัตโนมัติ (`paginateReport`), print = 1 PO ต่อ 1 หน้า
- APIs (POST JSON, PHP 7.3, MAC5 `M5CM-AA-01`, `connectionId` = `[REDACTED]`):
  - `api/p093_search.php` (C# `loadMaster`), `api/p093_detail.php` (C# `getStkPo`), `api/p093_subdetail.php` (C# `getVnosPO`), `api/p093_re.php` (C# `getVnosRE`), `api/p093_stkmaster.php` (C# `get_STKmaster` + `priceperUnit`), `api/p093_balance.php` (C# `getSTKBalance`, N/M คิดใน PHP), `api/p093_inventory.php` (`OPENQUERY(SERVERBI)` → `vw_stkAVGday`)
- Probe ยืนยัน: search 7 วัน = 139 รายการ; preview PO016910-0127 (4 stk) = 2 หน้า A4; `Page.printToPDF` = 2 หน้า; filter 5 คอลั่น วัด grid placement ถูกต้อง

## P094 PO Dropship — สร้างตาม C# (2026-11-19)
- C# source: `demo/file_ref/Tailor_Made/AppPOdropship/frm_POdropship_GUI.cs`
- `assets/js/p094-dropship.js` (`window.P094Dropship = { mount }`, cache `?v=20261119g`):
  - Launcher: ช่องวันที่ PO (เริ่ม/ถึง) + เลขใบสำคัญ + ปุ่มค้นหา อยู่ระดับเดียวกัน; วันที่ตั้น = วันนี้ทั้ง 2 ช่อง; ห้าม auto-search
  - ตาราง 8 คอลั่น (ลำดับ C#): วันที่ PO | เลขใบสำคัญ | รหัสลูกค้า | ชื่อลูกค้า | มูลค่า | รายการสินค้า | จำนวนพิมพ์ | เงื่อนไขการชำระเงิน
  - Preview modal (layout ตาม C# PDF): หัวบริษัท มหาโชค มหาชัย อินเตอร์เทรด + ที่อยู่/โทร-แฟกซ์, ข้อมูลลูกค้า/เลขที่/วันที่ (dd MMMM yyyy ภาษาไทย)/กำหนดการชำระเงิน X วัน, bl็อกต่อ job (ลูกค้า [grade] + ขนส่ง) + ตาราง 7 คอลั่น (No.|สินค้า|Check OK/ASK|จำนวน|ราคา|ส่วนลด|มูลค่า) + รวม/รวมทั้งสิ้น + หมายเหตุ 2 ข้อ + ชื่อรองเท็จ 3 ช่อง + รหัสแบบฟอร์ม FM-PS-00-02
  - **แบ่งหน้ารายการ 15 รายการ/หน้า** + ปุ่มหน้า `« ‹ 1..N › »` (≥5 ปุ่ม) — ค้นหา/เรียงลำดับ → ย้อนหน้า 1
  - **Print Preview หลายหน้า A4**: 1 รายการที่เลือก = 1 หน้า (794×1123px บนจอ; พิมพ์ `@page A4 margin 8mm`, `page-break-after`); ปุ่ม Print Preview สีเขียว `#16a34a`
- APIs (POST JSON, PHP 7.3, MAC5 `M5CM-AA-01`, `connectionId` = `[REDACTED]`):
  - `api/p094_search.php` (C# `btn_search_Click`): `MIH LEFT JOIN CRE ON CREcode=MIHcus`, `MIHtype='PP'`, `MIHcancel=0`, `MIHvnos LIKE '<poNo>%'`, วันที่ >= / <=, `ORDER BY date, MIHvnos`
  - `api/p094_detail.php` (C# `getPOjob` + `getPOdetail` + `checking` + `getCRE`): คืน `{poNo, cus{code,nameT,add1,tel,fax}, jobs[{cusCode,cusName,grade,contact,job,jobDescT,jobDescE,details[{stk,desc,quan,unit,uprice,sum,discA,check}]}]`
- Probe ยืนยัน: search 18 พ.ย. 2569 = 45 รายการ; preview PMTO6911-0013 และ PO016911-0436 — 1 job block, check OK/ASK, รวมทั้งสิ้น, FM-PS-00-02, modal เปิดถูกต้อง
- **Status = ready** — ผู้ใช้ประกาศ "P094 พร้อมใช้งาน" (2026-11-19); ตั้ง `data/modules.php` P094 status ready

## P040 ตรวจสอบค้างส่งสินค้า LOT — สร้างตาม C# (2026-11-20)
- C# source: `demo/file_ref/Tailor_Made/AppCheckCPSProductLot/FrmCheckCPSproductLotGUI.cs` (อ่าน/วิเคราะห์แล้วนำมาใช้)
- UI: `assets/js/p040-lot-pending.js` (`window.P040LotPending = { mount }`, cache `?v=20261120h`)
  - สร้างจาก `demo/P040-demo.html` (mock เดิม) แล้วเปลี่ยนเป็นข้อมูล MAC-5 จริง
  - Launcher: 17 checkbox กลุ่มสินค้า (1056, 1057, 1067, 1068, 1069, 1070, 1074, 1078, 1101, 1108, 1111, 1113, 1170, 1194, 1298, 3000, ACC — 1056 checked โดยตั้น) + 3 radio รับสินค้า (เสร็จแล้ว/ยังไม่เสร็จ/ไม่ใช้ filter) + ปุ่ม Search
  - ลบการ์ดสูมมารี 4 ใบ; กลุ่ม checkbox `repeat(auto-fill,minmax(90px,1fr))` responsive; ปุ่ม Print Preview สีเขียว `#16a34a` ย้ายมาหัวตาราง (`.p040-panel-header`) + loading animation ปุ่ม Search/Preview (spinner 400ms)
  - ตาราง 9 คอลั่น 15 รายการ/หน้า + pager `« ‹ 1..N › »` (≥5 ปุ่ม); ค้นหา/เรียง → หน้า 1
  - **Print Preview มีปุ่มย่อ/ขยาย**: `−` / `+` / `พอดีหน้า` + แสดง % (25–200% step 10, เปิดมา = พอดีหน้าจอ, Ctrl+ล้อเมาส์) — zoom ด้วย `transform:scale()` และ print reset `transform:none`
  - **แก้ modal จมหายด้านบน**: `.content.page-anim` มี `transform` ทำให้ `position:fixed` อ้างกรอบ ancestor → ย้าย modal ไป `#p040ModalHost` (class `p040-app`) ท้าย `body` + overlay `flex/overflow:auto` + box `margin:auto;max-height:calc(100vh-40px)` (cache `?v=20261120k`)
  - **จำนวนรายการชิดปุ่ม Preview + ตัด chip เลือก** (ผู้ใช้สั่ง): badge `#p040ResultBadge` อยู่ในกลุ่ม `.p040-header-actions` (flex, gap 12px) ชิดกับปุ่ม Print Preview ที่หัวตาราง; ตัด `.p040-footer-chip`/`#p040SelectedText` ("เลือก: เลขที่ใบสำคัญ · รหัสสินค้า") ท้ายตารางออก — footer เหลือ "แสดง N รายการ" (cache `?v=20261120l`)
  - **ปุ่ม X ที่ title bar ของ modal** — ถูกลบออกแล้วผู้ใช้สั่ง "ย้อนกลับ" → **ตั้นคืน** ปุ่ม X (`.p040-modal-close`/`#p040ClosePreview`) (cache `?v=20261120n`)
  - **รายงาน preview ตาม C# `bgWorker_DoWork` + `_events.OnEndPage`**: A4 landscape 297×210mm แบบ flow หลายหน้า — ทุกหน้ามี หัว "รายงานค้างส่งสินค้าลอต" 18pt BOLD + "วันที่ dd MMMM พ.ศ. / จากกลุ่ม ..." 14pt BOLD + หัวตาราง 8 คอลั่น 80/40/65/70/345/60/60/60pt (มีเส้น) + แถวข้อมูล 14pt ธรรมดา (ไม่มีเส้น) + "หน้า N" มุมขวาบน (C# x=800, y=550); แบ่งหน้าโดยวัด `scrollHeight > clientHeight` หลังรอฟอนต์โหลด; พิมพ์ผ่าน `#p040PrintRoot` (clone ท้าย body) + `@page A4 landscape` + `page-break-after:always`
- APIs (POST JSON, PHP 7.3, MAC5 `M5CM-AA-01`, `connectionId` = `[REDACTED]`):
  - `api/p040_groups.php` (C# `getSTKgroup`): `SELECT DISTINCT LEFT(STKgroup,4) FROM STK WHERE STKsnsv=4 AND (STKlock=0 OR STKhide=0)`
  - `api/p040_search.php` (C# `btn_search_Click`): `SELECT *, (tableA.unit-tableA.unit2) AS sumUnit FROM (SELECT CPS.CPSvnosID, CPS.CPSlistNo, CPS.CPSstkID, STK.STKgroup, STK.STKdescT1, MIL.MILuname, (CPS.CPSstkREQ/MIL.MILconv) AS [unit], (subquery COUNT MIS JOIN MIL type='IS' ไม่ใช่ RSV) AS [unit2] FROM CPS LEFT JOIN STK LEFT JOIN MIL WHERE CPS.CPSclearALL=0 AND LEFT(STKgroup,4) IN (...) **)) AS tableA** + เงื่อนไขรับ (unit-unit2 = 0 / > 0) — **ORDER BY ใน derived table ล้มเหลวผ่าน ODBC Driver 18 → สอร์ตทำใน PHP (`usort` ตาม CPSvnosID, CPSlistNo)**
- Probe ยืนยัน: กลุ่ม 1056 → ทั้งหมด 73 รายการ / ค้างส่ง 48 / เสร็จ 25; 15/หน้า (หน้า 1 = 15, หน้า 2 = 15), pager 8 ปุ่ม; **รายงาน 73 รายการ = 3 หน้า (25/25/23 แถว), `Page.printToPDF` = 3 หน้า 841.9×595.9pt, หัวรายงานซ้ำทุกหน้า + "หน้า 1..3" มุมขวาบน**
- **Status = ready** — ผู้ใช้ประกาศ "P040 พร้อมใช้งาน" (2026-11-20); ตั้ง `data/modules.php` P040 status ready (ทั้ง 2 กลุ่ม: ตรวจสอบข้อมูล + รายการระดับ SCM)

## P132 ตรวจสอบแต้มลูกค้า — สร้าง UI จาก demo (2026-11-20)
- ผู้ใช้สั่ง "หน้าต่อไป P132 ดู demo ได้ที่ demo/point_customer-demo.html ทำแค่ UI เท่านั้น"
- `assets/js/p132-customer-point.js` (`window.P132CustomerPoint = { mount }`, cache `?v=20261120b`) — **แปลงจาก demo ตรงตามต้นฉบับ** (รอบ 2: แก้คำเป็น "คะแนนจากการจ่าย/ซื้อ/ที่ใช้แล้ว" + หน่วย "Point", พื้นหลัง `#edf4f8` + radial + padding 24px ตาม demo):
  - window สไตล์ titlebar 48px (★ + "×" ซ่อน/แสดง 31px) + form 3 คอลัมน์ (110px / ≤320px / auto) + input 42px + กล่องชื่อลูกค้า
  - 4 แถวแต้ม (value กว้าง 178px ฟอนต์ 23px สีแดง) + status-card: วง conic-gradient 185px หมุน + แต้มคงเหลือ + badge ระดับ (Bronze <5k < Silver <10k < Gold <25k < Platinum) + sparkles
  - mock 4 ลูกค้า (20000-003, 10270-006, 74110-129, 63110-041); โหลด 20000-003 อัตโนมัติตอน mount
  - footer "อัปเดตข้อมูลล่าสุด: …" + ปุ่ม "↻ Refresh คะแนน" + toast + responsive 760px; CSS inject ครั้งเดียว (`#p132Styles`)
- `portal.js` (cache `?v=20261120b`): renderer P132 (`#p132Root`) + mount `window.P132CustomerPoint`
- ตรวจเทียบค่า demo ทีละตัว (browser วัดทั้ง 2 หน้า): titlebar 48 ✓ input 42 ✓ value 178 ✓ ring 185 ✓ close 31 ✓ label 18px ✓ value 23px ✓ app padding 24px ✓ labels/units ตรง
- ทดสอบข้อมูล: 20000-003 = 6,800/23,459/19,549 → 10,710 (Gold); 74110-129 = 9,200/31,500/12,000 → 28,700 (Platinum); รหัสไม่มี = toast "ไม่พบข้อมูลลูกค้าตามรหัสที่ระบุ"
- **P132 ตัด UI ตามสั่ง (2026-11-23)**: ตัด 6 สิ่ง — ปุ่มเลือก / แถวคะแนนจากการจ่าย / badge ระดับสมาชิก / ข้อความบรรยายสถานะ / "อัปเดตข้อมูลล่าสุด: …" / ปุ่ม × สีแดงมุมบน — ตรวจแล้วหมด (rows เหลือ 3: ซื้อ/ใช้แล้ว/รวม, footer เหลือแค่ปุ่ม Refresh) (cache `?v=20261120c`)
- **P132 ชื่อลูกค้า → textarea + ล้าง mock data (2026-11-23)**: `#p132CustomerName` เป็น `<textarea rows=3>` (CSS `resize:none; font-family:inherit`), `CUSTOMERS = {}` ว่าง, ข้อความรหัสลูกค้าไม่มีค่าล่วงหน้า; ค้นหารหัสใด ๆ = toast "ไม่พบข้อมูลลูกค้าตามรหัสที่ระบุ" (cache `?v=20261123a`)
- **P132 "ชื่อลูกค้า" ย้ายไป row 2 (2026-11-23)**: ตัดคอลั่น `auto` ที่เหลือ (ปุ่มเลือกออกแล้ว) → grid 2 คอลั่น `110px minmax(180px,320px)`, textarea `grid-column:2 / -1` — label "ชื่อลูกค้า" + textarea อยู่ row 2 (วัด: label top 123, textarea top 74, row 1 = รหัส top 34) (cache `?v=20261123b`)
- **P132 status-card ย้ายมาข้างล่าง (2026-11-23)**: `.p132-point-section` เป็น 1 คอลั่น — แถวแต้ม (summary) ข้างบน, status-card ข้างล่างเต็มความกว้าง (border-top แทน border-left), เนื้อในวงเปลี่ยนเป็น "รวม [ตัวเลข] Point" (วัด: card top 174, กว้าง 629/631, วง = "รวม | 0 | Point") (cache `?v=20261123c`)
- **P132 ย้าย 3 แถวแต้มไปข้างบนรหัสลูกค้า (2026-11-23)**: `.p132-point-summary` (ซื้อ/ใช้แล้ว/รวม) ย้ายมาจากภายใน section มาอยู่บนสุดหน้า `main-content` — ลำดับ: summary (top 18) → form รหัส/ชื่อ (top 183) → section status-card (top 396); ลด `min-height` ของ section 420→290px (cache `?v=20261123d`)
- **P132 แถวแต้มระดับเดียวกับรหัสลูกค้า (2026-11-23)**: ย้าย summary มาไว้ในคอลั่น 3 ของ form (จุดที่ปุ่มเลือกเคยอยู่) — form กลับไป 3 คอลั่น `110px minmax(180px,320px) auto` + `align-items:start`, summary `padding:0 12px` — วัดแล้ว: input top 22 = row1 top 22 (ระดับเดียวกัน) (cache `?v=20261123e`)
- **P132 layout ตาราง 8 คอลั่น (2026-11-23)**: form เป็น grid 8 คอลั่น `110px 110px 110px 110px 12px 90px 178px 66px`:
  - row 1: รหัสลูกค้า (c1) | textbox (c2-4, rowspan ไม่มี) | &nbsp; (c5) | INV (c6) | textbox (c7) | Point (c8)
  - row 2: ชื่อลูกค้า (c1, rowspan 2) | textarea (c2-4, rowspan 2) | &nbsp; (c5) | Redeem (c6) | textbox (c7) | Point (c8)
  - row 3: (c1-c4 ถูกลบด้วย rowspan) | &nbsp; (c5) | รวม (c6) | textbox (c7) | Point (c8)
  - JS: `total = inv + redeem` (`p132InvPoint` / `p132RedeemPoint` / `p132TotalPoint`); mobile <760px: 6 คอลั่น `90px 1fr 10px 80px 140px 55px`
  - วัด: row 1 top 22 (label c1, input c2-4 w354, INV c6, value c7) · row 2 top 74 (name label c1 rowspan, textarea c2-4 rowspan, Redeem) · row 3 top 138 (รวม) · spacer 3 ตัว ✓ (cache `?v=20261123f`)
- **P132 font ตามการตั้งค่า (2026-11-23)**: ตัด `font-family` ที่ hardcode ใน P132 ทั้งหมด (`.p132-app`, `.p132-code-input`, `.p132-customer-name`, `.p132-point-value`, `.p132-point-unit`, `.p132-ring-content strong`) — P132 สืบทอด font จาก portal: ไม่มีการตั้งค่า = `"Noto Sans Thai", Sarabun, Tahoma, Arial, sans-serif` (portal.css) · เมื่อตั้งค่า font (เช่น Prompt) = `Prompt, "Noto Sans Thai", Tahoma, sans-serif` ผ่าน `.app *{font-family:...!important}` (font-settings.js) — วัดแล้วทุกエレメンต์ P132 ตามการตั้งค่า ✓ (cache `?v=20261123g`)
- **P132 CSS textbox/textarea ให้ดูสวยงาม (2026-11-23)**:
  - `.p132-code-input`: border-radius 10px, hover เข้มขึ้น, focus = ขอบสีฟ้า `var(--blue)` + เงารอบ `0 0 0 3px rgba(37,99,235,.18)`, placeholder เขียวเทา
  - `.p132-customer-name` (textarea): border-radius 10px + hover/focus ดังกล่าว
  - `.p132-point-value` (ตัวเลข): border-radius 8px + เงา inset นิ้ว
  - วัด: input radius 10px, textarea radius 10px, value radius 8px + inset shadow ✓ (cache `?v=20261123h`)
- **P132 autocomplete รหัสลูกค้า + readonly (2026-11-23)**:
  - `api/p132_autocomplete.php`: `SELECT TOP 10 DEBcode, DEBnameT, DEBcontactT FROM DEB WHERE DEBcode LIKE :like` (parameterized, PHP 7.3, getDb)
  - JS: กรอกรหัส → debounce 250ms → POST `api/p132_autocomplete.php` → dropdown `.p132-ac-list` (chั้นบน `body` เพราะ ancestor มี transform) แสดง code + name + contact; คลิก/Enter = ปรับ code + ใส่ชื่อใน textarea
  - `#p132CustomerName` textarea `readonly`; ตัวเลข `p132InvPoint` / `p132RedeemPoint` / `p132TotalPoint` มี `readonly`
  - ทดสอบ: กรอก "20000" → dropdown 10 รายการ; คลิก item แรก → code 20000-001, ชื่อ "เจ้งเว้ง(ปิดกิจการ)" ✓ (cache `?v=20261123i`)
- **P132 API ค้นหาแต้มเมื่อเลือก ลูกค้า (2026-11-23)**:
  - `api/p132_search.php`: SQL สเปซผู้ใช้ (derived table `CUS` จาก DEB + subquery MIL/MIH, `Point_Total = Point_INV - Point_Redeem`), POST `{connectionId, code}`
  - **Pitfall ODBC Driver 18**: `FLOOR(SUM(...))` (ฟังชั่นห่อ aggregate ใน subquery) ล้มเหลว "Incorrect syntax near the keyword 'WHERE'" — แก้โดยลบ `FLOOR` ล้อมนอก (ค่าใน CASE เป็นจำนวนเต็มอยู่แล้ว ดังนั้นผลเท่าเดิม)
  - JS: `loadCustomer` เรียก `api/p132_search.php` เมื่อ submit/refresh/เลือก autocomplete; ตัวเลขจาก `Point_INV` / `Point_Redeem` / `Point_Total` ของ API (ไม่ใช้ `inv + redeem` อีกต่อไป)
  - ทดสอบ: 20000-003 = INV 13,842 / Redeem 19,549 / รวม -5,707 (ลูกค้านี้ใช้แต้มมากกว่าสะสม) ✓; 20000-001 = 0/0/0 ✓; รหัสไม่มี = toast "ไม่พบข้อมูลลูกค้าตามรหัสที่ระบุ" ✓; เลือกจาก autocomplete → ค้นหาอัตโนมัติ ✓ (cache `?v=20261123j`)
- **P132 ปุ่ม Reset รหัสลูกค้า (2026-11-24)**: เพิ่มปุ่ม "↺ Reset" ด้านล่างซ้าย (สีแดงอ่อน) — คลิกแล้ว: ล้างช่องรหัส + ล้างชื่อลูกค้า (textarea) + ตัวเลข 4 ตัว (INV/Redeem/รวม/วง) กลับ 0 + ปิด dropdown + toast "รีเซตรหัสลูกค้าแล้ว" (cache `?v=20261123k`)
- **P132 label ระดับเดียวกับ textbox (2026-11-24)**: ใช้ `align-self:center` ให้ label (`label`, `.p132-point-label`) + กล่องตัวเลข (`.p132-point-value`) + หน่วย Point (`.p132-point-unit`) คิดตรงกันในแต่ละแถว — วัดแล้ว: INV label/value/unit center = 43 · Redeem = 100 · รวม = 163 (ทั้ง 3 แถวตรงกัน) (cache `?v=20261123m`)
- **P132 แก้ SQL ค้นหาแต้มเป็นสูตรใหม่ (2026-11-24)**: `Point_INV` เปลี่ยนเป็น `FLOOR(SUM(CASE MIHtype WHEN 'BS' THEN -((MIHcog-MIHdiscHF1)/50) ELSE ((MIHcog-MIHdiscHF1)/50) END))` — ตัด `FLOOR` ในแต่ละ CASE branch ออก ไปปิดที่ SUM ทั้งก้อน (ตาม SQL ผู้ใช้) · ทดสอบ: 20000-003 = INV 13,891 / Redeem 19,549 / รวม -5,658 (เดิม 13,842/-5,707 — ต่างเพราะปัดเศษครั้งเดียวท้ายสุด) ✓; 20000-001 = 0/0/0 ✓
- **Status = ready** — ผู้ใช้ประกาศ "P132 พร้อมใช้งาน" (2026-11-24); ตั้ง `data/modules.php` P132 status ready (กลุ่มการตลาด)
- **P132 แก้ SQL คำนวณแต้มลูกค้าเป็นสูตร UNION 2 ฐานข้อมูล (2026-11-26)**: ผู้ใช้สั่ง "P132 แก้ไข SQL คำนวณแต้มลูกค้า" — แก้ `api/p132_search.php`:
  - `Point_Redeem`: `SUM(MILquan)` จาก **UNION** `[M5CM-AA-01].dbo.MIL` + `[M5CM-XL-01].dbo.MIL` (`MILstk='REDEEM'`, `MILtype='PS'`)
  - `Point_INV`: `SUM(INV.Point)` จาก **UNION** `[M5CM-AA-01].dbo.MIH` + `[M5CM-XL-01].dbo.MIH` — ต่อแต่ละใบ (GROUP BY `MIHcus, MIHvnos`) ค่า `FLOOR(SUM(CASE MIHtype WHEN 'BS' THEN -FLOOR((MIHcog-MIHdiscHF1)/50) ELSE FLOOR((MIHcog-MIHdiscHF1)/50) END)`
  - เงื่อนไข: `MIHtype IN ('IS','BS')` + `MIHcancel=0` + ตัดบิล `CBA` · filter วันเริ่ม **เฉพาะฝั่ง XL-01**: `CONVERT(DATE, STR(MIHyear*10000+MIHmonth*100+MIHday)) >= '2020-01-01'`
  - ทดสอบ curl: `20000-003` = INV **20,615** / Redeem 19,549 / รวม **1,066** (เดิม 13,891/-5,658 — ต่างเพราะรวมข้อมูล 2 ฐานข้อมูล + วันเริ่ม 2020) ✓ · `20000-001` = 0/0/0 ✓
  - หมายเหตุ: `FLOOR(SUM(...))` ภายใน derived table ไม่เกิดข้อผิดผันผ่าน ODBC (ต่างจากกรณีเดิมที่หุ้ม aggregate ทั้งก้อน)
- **P132 แก้ SQL: วันเริ่ม 2022-01-01 ทั้ง 4 ฝั่ง (2026-11-26)**: ผู้ใช้สั่งแก้ SQL อีกครั้ง — วันเริ่ม `2022-01-01` ใช้กับ **ทั้ง 4 ฝั่ง**:
  - `Point_Redeem`: เติม filter วัน `CONVERT(DATE, STR(MILyear*10000+MILmonth*100+MILday)) >= '2022-01-01'` ทั้ง 2 ฝั่ง MIL (AA-01 + XL-01)
  - `Point_INV`: filter วัน `>= '2022-01-01'` ทั้ง 2 ฝั่ง MIH (AA-01 เดิมไม่มี filter, XL-01 เดิม `2020-01-01` → เปลี่ยนเป็น 2022)
  - ทดสอบ curl: `20000-003` = INV **17,405** / Redeem 19,549 / รวม **-2,144** (เดิม 20,615/1,066 — ต่างเพราะ filter วัน 2022 ตัดบิลก่อน 2022 ออก) ✓ · `20000-001` = 0/0/0 ✓
- **P132 combobox "เริ่มนับแต้ม" 2 ช่อง (2026-11-26)**: ผู้ใช้สั่ง "แก้ไข filter เพิ่ม combobox 2 field ด้านบนรหัสลูกค้า" (กรอบสีแดงในรูป) —
  - UI (`assets/js/p132-customer-point.js`, cache `?v=20261126a`): เพิ่มแถวบนสุดของ form: combobox "เริ่มนับแต้ม INV" (`#p132InvStart`) + combobox "เริ่มนับแต้ม Redeem" (`#p132RedeemStart`) — options ปี 2020-2026, ค่าเริ่มต้น 2022; CSS ย้าย grid-row ของแถวเดิมทั้งหมด +1
  - API (`api/p132_search.php`): รับ `invStart`/`redeemStart` (ปี) → ค่าที่ไม่อยู่ใน 2020-2026 กลับเป็น 2022; ใช้เป็น filter วัน: MIH (แต้ม INV) ใช้ `invStart-01-01` ทั้ง 2 ฝั่ง, MIL (แต้ม Redeem) ใช้ `redeemStart-01-01` ทั้ง 2 ฝั่ง
  - ทดสอบ curl: 2022/2022 = INV 17,405 / Redeem 19,549 / รวม -2,144 ✓ · invStart=2020 → INV 20,615/รวม 1,066 ✓ · invStart=2024 → INV 10,718/รวม -8,831 ✓
  - ทดสอบ browser: combobox 7 options (2020-2026) + label ถูกต้อง ✓ · เปลี่ยนปีแล้วกด Refresh ตัวเลขอัปเดตตาม API ✓ · 2024 → ตัวเลขลดลง ✓ · ปุ่ม Reset คืน combobox เป็น 2022 + ล้างทั้งหมด ✓
- **P132 filter layout ตามตาราง C# (2026-11-27)**: ผู้ใช้สั่ง "P132 แก้ไข filter ใหม่แบบนี้" + ตาราง 10 คอลั่น —
  - grid เปลี่ยนเป็น 10 คอลั่น `110px 110px 110px 110px 66px 90px 120px 70px 66px 12px` (col 5 กว้าง 66px เพื่อให้ "Point" ในแถวรวมเข้า)
  - แถว 1 = labels: "เริ่มนับแต้ม INV" (col 2) + "เริ่มนับแต้ม Redeem" (col 4) · แถว 2 = comboboxes: `#p132InvStart` (col 2) + `#p132RedeemStart` (col 4) — ค่า option เป็นวันเต็ม `2020-01-01 ... 2026-01-01`
  - แถว 3: รหัสลูกค้า (col 1) + textbox (cols 2-4) + INV (col 6) + value (cols 7-8) + Point (col 9)
  - แถว 4: ชื่อลูกค้า (col 1, rowspan 2) + textarea (cols 2-4, rowspan 2) + Redeem (col 6) + value (cols 7-8) + Point (col 9)
  - แถว 5: รวม (col 2) + value (cols 3-4) + Point (col 5)
  - API: `invStart`/`redeemStart` รับค่าวันเต็ม (whitelist 2020-01-01..2026-01-01, ค่าอื่นๆ กลับ 2022-01-01)
  - ทดสอบ browser: แถว/คอลั่นตรงตามตาราง ✓ · 2022/2022 = INV 17,405 / Redeem 19,549 / รวม -2,144 ✓ · INV start 2020-01-01 = INV 20,615 / รวม 1,066 ✓ (cache `?v=20261126d`)
- **P132 filter layout v2 — แก้บั๊ก grid (2026-11-27)**: ผู้ใช้ส่งตารางซ้ำเพราะหน้าจอยังเพี้ยน —
  - บั๊ก 1: `.p132-point-unit` 3 ตัวไม่มี class วางตำแหน่ง (ไม่มี `p132-inv-unit`/`p132-redeem-unit`/`p132-total-unit`) → grid auto-place ไปกองแถว 1 ("Point" โผล่ข้าง label) — เติม class ใน markup + `.p132-code-label{grid-row:3;grid-column:1}` ให้ label รหัสลูกค้า
  - บั๊ก 2: แถว "รวม" วาง col 2/3-4/5 → ทับ textarea (จริงๆ rowspan ของ "ชื่อลูกค้า" ดันเซลล์ row 5 ไปทางขวา = ใต้ Redeem) — แก้เป็น label col 6, value cols 7-8, Point col 9
  - บั๊ก 3: fixed px 1052px ล้น container (~770px ในพอร์ทัล) → เปลี่ยนเป็น fr: `1.25fr 1.9fr 1fr 1.9fr .55fr .8fr 1.05fr .6fr .55fr 12px` + label `white-space:nowrap` (ยืดซ้าย ไม่ตัดคำ) + media query ปรับ font 13px
  - ทดสอบ (วัดจริง): label INV กับ select ชิด L439/R546 ทั้งคู่ ✓ · Redeem L612/R751 ทั้งคู่ ✓ · แถวรวม L813/899/1009 ตรงกับ Redeem ✓ · ไม่มี overflow · ค้นหา 20000-003 = 17,405/19,549/-2,144 ✓ · INV=2020 → 20,615/1,066 ✓ (cache `?v=20261126k`)
  - **เว้นระยะ label 2 ตัว (2026-11-27)**: ผู้ใช้บอก "เริ่มนับแต้ม Redeem ชิดกันกับ เริ่มนับแต้ม INV" — เดิม label ชิดขวา (text-align:right) ทำให้ข้อความ Redeem ยื่นซ้ายไปทับช่องว่าง → เปลี่ยนเป็น `text-align:left` (ชิดขอบซ้ายของ select ตัวเอง) + col 3 เป็น `minmax(42px,1.5fr)` · วัดแล้ว: ระยะห่าง label→label = **66px** (= ระยะ select→select 66px), label กับ select ขอบซ้ายตรงกัน (L159/L332) และไม่ล้นกรอบ (cache `?v=20261126n`)
  - **ย้าย combobox Redeem มาชิด INV (2026-11-27)**: ผู้ใช้สั่ง "ย้าย dropdown เริ่มนับแต้ม Redeem มาชิดซ้ายกับ dropdown INV + label ชิดซ้ายทั้ง 2 field" — ย้าย label+select Redeem จาก col 4 → **col 3** (ติดกับ INV) + grid `1.25fr 1.9fr 1.9fr 1fr .55fr .8fr 1.05fr .6fr .55fr 12px` (col 4 เป็น spacer) · วัดแล้ว: label gap 12px = select gap 12px (ชิดกันตามสั่ง), label ทั้งคู่ text-align:left ตรงขอบซ้าย select (L159/L278 ตรงกัน), ไม่ล้นกรอบ · ปรับ media query mobile ตามด้วย (cache `?v=20261126o`)
  - **label INV ชิดซ้าย field จริง (2026-11-27)**: specificity bug — `.p132-customer-form label` (0,1,1) override `text-align:left` ของ `.p132-invstart-label` (0,1,0) ทำให้ label ยังชิดขวา → เปลี่ยน selector เป็น `.p132-customer-form .p132-invstart-label` / `.p132-customer-form .p132-redeemstart-label` (0,2,0) · วัดแล้ว: computed text-align = left ทั้งคู่, label.left = field.left (159/159, 278/278) ✓ (cache `?v=20261126p`)
- **P132 แก้ filter layout ตามตาราง C# + ค่า combobox เป็นวันเต็ม (2026-11-26)**: ผู้ใช้สั่ง "P132 แก้ไข filter ใหม่" (แนบตาราง C# 10 คอลั่น) —
  - UI (`assets/js/p132-customer-point.js`, cache `?v=20261126c`): grid 10 คอลั่น `110px 110px 110px 110px 12px 90px 120px 70px 66px 12px` ตามตาราง:
    - แถว 1: label "เริ่มนับแต้ม INV" คอลั่น 2 + label "เริ่มนับแต้ม Redeem" คอลั่น 4
    - แถว 2: combobox อยู่ใต้ label (คอลั่น 2 / คอลั่น 4) — options ค่าเป็นวันเต็ม `2020-01-01` ... `2026-01-01` (label แสดงปี)
    - แถว 3: รหัสลูกค้า (คอลั่น 2-4) | INV | value (คอลั่น 7-8) | Point
    - แถว 4: ชื่อลูกค้า (rowspan 2) | Redeem | value | Point
    - แถว 5: "รวม" อยู่ในคอลั่น spacer (12px) ตามตาราง C# + value คอลั่น 6-7
    - แก้ bug: div ตัวเลขมี class `p132-point-value` เดียว → rule `grid-column` ไม่ดี — เติม class `p132-inv-value` / `p132-redeem-value` / `p132-total-value` ใน markup
    - วัดใน browser: label/combobox ตรงกัน (203/447) · value box กว้าง 202/222px · "รวม" ในคอลั่น 12px ✓
  - API (`api/p132_search.php`): รับ `invStart`/`redeemStart` เป็น **วันเต็ม** (whitelist `2020-01-01` ... `2026-01-01`, ค่าอื่นๆ ใช้ `2022-01-01`) — ทดสอบ curl: 2022/2022 = INV 17,405/รวม -2,144 ✓ · invStart=2020-01-01 → INV 20,615/รวม 1,066 ✓ · invStart=2024-01-01 → INV 10,718/รวม -8,831 ✓ · วันผิด → ใช้ 2022-01-01 ✓
- **เพิ่ม `MILlistNo` ในฝั่ง Redeem (2026-12-04)**: ผู้ใช้สั่ง "P132 แก้ไข sql นับแต้ม เพิ่ม field MILlistNo เข้ามาในฝั่ง Redeem" — เพิ่ม `MILlistNo` ใน SELECT ของ derived table `RED` ทั้ง 2 สาขา UNION (`[M5CM-AA-01].dbo.MIL` + `[M5CM-XL-01].dbo.MIL`) — ไม่กระทบผลรวมเพราะ outer ยัง `SUM(RED.MILquan) GROUP BY RED.MILcus`
  - ตรวจ `MILlistNo` มีจริงทั้ง 2 ฐาน (`INFORMATION_SCHEMA.COLUMNS` = `smallint`) ✓
  - ทดสอบ `api/p132_search.php` code `90110-068` = `{ok:true, Point_INV:15952, Point_Redeem:11100, Point_Total:4852}` — ผลเท่าเดิม ✓ (`MILvnos` RED6607-0001, `MILlistNo` 2, `MILquan` 11100)

## P018 รับบิลที่ส่งของแล้ว — สร้าง UI จาก demo + สเปซ C# (2026-11-25)
- ผู้ใช้สั่ง "หน้าต่อไป P018 ดูตัวอย่างได้ที่ demo/P018-demo.html ทำแค่ UI เท่านั้น"
- `assets/js/p018-bill-received.js` (`window.P018BillReceived = { mount }`, cache `?v=20261125b`) — แปลงจาก demo (class เติม prefix `p018-`, CSS inject ครั้งเดียว `#p018Styles`):
  - titlebar 48px "✓ รับบิลที่ส่งของแล้ว" (ไม่มีปุ่ม × — ตามแบบ P132 ที่ผู้ใช้ไม่ต้องการ)
  - 4 tab: รับบิลจาก LOG / รับบิลจาก ADS / ส่งบิลให้สินเชื่อ / รับบิลไม่ผ่านจัดส่ง (ชื่อ tab ตามที่ผู้ใช้แก้ไข)
  - หมายเหตุ แต่ละ tab (ตามสั่ง): LOG `***หมายเหตุ Status 70 => 75` + `หมายเหตุ Status 23 => 75` · ADS `***หมายเหตุ Status 62 => 75` · ส่งบิลให้สินเชื่อ `***หมายเหตุ Status 75 => 76` · ไม่ผ่านจัดส่ง `***หมายเหตุ Status 63 => 75` + `หมายเหตุ Status 68 => 75`
  - form เลขที่ใบสำคัญ + Result (Success/Not Found) + ปุ่ม บันทึก/รีเซ็ต + ประวัติการเปลี่ยนสถานะ (mock data — ยังไม่มี API)
  - สถานะใหม่ในฟุตเตอร์ตาม tab: LOG/ADS/ไม่ผ่านจัดส่ง = 75, ส่งบิลให้สินเชื่อ = 76
- `portal.js` (cache `?v=20261125a`): renderer P018 (`#p018Root`, กลุ่มลูกหนี้) + mount `window.P018BillReceived`
- **สเปซจาก C# `demo/file_ref/Tailor_Made/AppChangeStatuusBill/frm_ChangeBill_ACC.cs` (2026-11-25)**:
  - **C# ทำอะไร**: 4 tab แยกตัว (ทุก tab มี input + result + table + ปุ่มบันทึกของตัวเอง), Enter ในช่อง = ตรวจ status ใน MAC-5 (`SELECT MIHstatus FROM MIH WHERE MIHtype='IS' AND MIHvnos=...`)
  - **กฎ status แต่ละ tab**: LOG: 70/23 → 75 · ADS: 62 → 75 · ส่งบิลให้สินเชื่อ: 75 → 76 · ไม่ผ่านจัดส่ง: 63/68 → 75
  - ผล: "Not Found!" (แดง) / "Success" (เขียว) / "บิลซ้ำ" (แดง, แสดงวัน/เวลาจาก log table) / "ยังไม่พร้อมรับบิล" (แดง)
  - บันทึก: ยืนยัน "คุณต้องการบันทึก การเปลี่ยน Status นี้ใช่หรือไม่?" → `INSERT [BI_CUBE].[dbo].[tb_ChangeStatusBill_log]` + `UPDATE MIH SET MIHstatus`
  - รีเซ็ต: คลียร์ทุก tab + ล้างช่อง + ล้างผล
  - **นำมาใช้กับ P018 web**: mock records ตรงกฎ C# (ADS = 62→75), record ที่เพิ่มใหม่ใช้ status/ตาม tab, สถานะใหม่ฟุตเตอร์ตาม tab (75/76), รีเซ็ตวางทิ้งทุก tab
  - ทดสอบ browser: LOG 3 รายการ 70→75 · ADS 2 รายการ 62→75 · ส่งบิลให้สินเชื่อ 1 รายการ 75→76 (newStatus 76) · ไม่ผ่านจัดส่ง 1 รายการ 63→75 · record ใหม่ (tab ไม่ผ่านจัดส่ง) = 63→75 · รีเซ็ต = 0 รายการ + ล้างช่อง/ผล + toast ✓ (cache `?v=20261125b`)
  - **TAB1 กด Enter = Chang_Status (2026-11-25)**: ผู้ใช้สั่ง "textbox เลขที่ใบสำคัญ กด enter จะทำการตรวจสอบตาม function Chang_Status" — ขยับข้อพิพัฒน์ `checkStatus()` ออกจาก submit handler + ใส่ `keydown` Enter ใน `#p018BillNo` (ตรง C# `txt_vnos_KeyDown`); submit ปุ่มบันทึกเรียก `checkStatus()` ด้วยเดียวกัน · ทดสอบ: พิมพ์ `CODN6911-0500` + Enter = record ที่ 4 (70→75) + Success + toast ✓; Enter ตอนว่าง = "กรุณาระบุเลขที่ใบสำคัญ" (แดง) ✓ (cache `?v=20261125c`)
  - **เชื่อม API ตรวจสอบ status (2026-11-25)**: ผู้ใช้สั่งให้กด Enter = ตรวจสอบ status ก่อน (`SELECT MIHstatus FROM MIH WHERE MIHtype='IS' AND MIHvnos='<เลข>'`):
    - `api/p018_check.php` (PHP 7.3): POST `{connectionId, vnos, change}` → `{ok, found, status, duplicate}`; status เป้า (75/76) → ดึง record log `[BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos=... AND change=...`
    - JS: `CONNECTION_ID` + `apiPost()` + `tabSourceStatuses` (log: 70/23, ads: 62, cash: 75, pending: 63/68) + modal บิลซ้ำ (`#p018DuplicateModal` + backdrop, ปิดที่ปุ่ม/backdrop)
    - flow: status ถูกต้อง → เพิ่ม/ไฮไลท์ใน dataTable (status = status ปัจจุบัน) · status = เป้า → "บิลซ้ำ" + modal record log · อื่น ๆ → "ยังไม่พร้อมรับบิล" (toast + Result แดง) · found:false → "Not Found!" + toast "ไม่พบเลขที่ใบสำคัญนี้"
    - ทดสอบ curl: `CODN6911-0157` → `{found:true, status:"70"}` ✓; ว่าง → error "กรุณาระบุเลขที่ใบสำคัญ" ✓
    - ทดสอบ browser: status 70 = ไฮไลท์แถว 3 (70→75) + Success ✓ · `ZZZ9999-999` = "Not Found!" (แดง) + toast ✓ · ว่าง = "กรุณาระบุเลขที่ใบสำคัญ" ✓ (cache `?v=20261125d`)
    - หมายเหตุ: เคส "บิลซ้ำ" (status 75/76) ยังไม่ได้ทดสอบใน browser เพราะยังไม่มี vnos status 75 จริงสำหรับทดสอบ (probe ถูก stop) — โค้ด modal ครบที่ `showDuplicateModal`
  - **เอา mock data ออก (2026-11-25)**: ตัด mock records 7 แถว + ค่าเริ่มต้น `CODN6911-0157` ในช่อง + "Success" ใน result ออก — table เริ่มว่าง (0 รายการ), rows เพิ่มเมื่อ Enter ตรวจ status ผ่าน API · ทดสอบ: เปิดหน้า = 0 รายการ/ช่องว่าง/result ว่าง ✓ · Enter `CODN6911-0157` (status 70) = 1 รายการ (70→75) + Success + toast ✓ · tab ADS = 0 รายการ + "No Data" ✓ (cache `?v=20261125e`)
  - **รหัสผ่านเข้าหน้า + ห้ามสลับ tab (2026-11-25)**: ผู้ใช้สั่ง "P018 ห้ามเข้ายกเว้นจะป้อนรหัสผ่านเข้ามาได้ แต่เข้ามาแล้วไม่สามารถสลับ Tab ไปมาได้ เข้าผ่านหน้าหลักเท่านั้น" — ป้ายรหัสผ่าน (`#p018Gate`: input password 4 หลัก + ปุ่ม "เปิด" + ข้อความผิด "รหัสผ่านไม่ถูกต้อง") ปรากฏก่อนหน้า P018; tabs ซ่อนจนผ่านรหัส; เมื่อผ่าน → เปิด tab ตามรหัส + หนีดับฟลิกส์ทุกปุ่ม tab (`.p018-tab:disabled` opacity .45):
    - `9513` → tab1 (log) · `4871` → tab2 (ads) · `4275` → tab3 (cash) · `1574` → tab4 (pending)
    - ทดสอบ: รหัสผิด = "รหัสผ่านไม่ถูกต้อง" + ป้ายยังอยู่ ✓ · 4 รหัสเปิด tab ถูกต้อง + ทุกปุ่ม tab ถูก หนีดับฟลิกส์ ✓ (cache `?v=20261125g`)
    - ถ้าไม่ปิด workspace แล้วจะเห็นหน้า P018 ลุดออกมาก่อนป้อนรหัส (ผู้ใช้ถาม "ทำไมมีหน้าหลุดออกมาให้ใช้งาน") — ซ่อน `#p018WindowContent` จนผ่านรหัส: markup `style="display:none"` + `openGate` เปลี่ยนเป็น `block` · ทดสอบ: ก่อนรหัส = มีแต่ป้ายรหัสผ่าน (tabs + workspace ซ่อน) ✓ · หลัง `9513` = workspace แสดง + tab1 + ปุ่ม tab ดับฟลิกส์ ✓ (cache `?v=20261125h`)
    - แก้ bug: id modal ใน markup เป็น `p018ModalBackdrop`/`p018ModalClose` แต่ listener ใช้ `p018Duplicate*` → TypeError ดับฟลิกส์การจัดการงานทั้งหมด — เปลี่ยน id markup เป็น `p018DuplicateBackdrop`/`p018DuplicateClose`
  - **modal รหัสผ่านแทนป้าย inline (2026-11-27)**: ผู้ใช้สั่ง "P018 พอเลือกเปิดหน้า P018 ให้เปิด modal ขึ้นมาให้ป้อนรหัสผ่านแทนแบบเดิม" — ตัดป้าย inline `#p018Gate` ออก, ใส่ `#p018GateBackdrop` + `#p018GateModal` (h3 "กรุณาป้อนรหัสผ่าน" + input password maxlength 4 + ปุ่ม "เปิด" + error) — ตอน mount จะ `classList.add("p018-show")` ทั้งคู่ + `#p018GateCode.focus()` อัตโนมัติ; เมื่อป้อนรหัสถูกต้อง → `closeGateModal` + แสดง tabs/workspace + `changeTab` + disable ทุกปุ่ม tab
    - ทดสอบ: เปิดหน้า = modal ขึ้นมา + focus ช่องป้อน + workspace/tabs ซ่อน ✓ · รหัสผิด = "รหัสผ่านไม่ถูกต้อง" + modal ยังเปิด ✓ · `9513` = tab1(log) · `4871` = tab2(ads) · `4275` = tab3(cash) · `1574` = tab4(pending) — ทุกกรณี modal ปิด + workspace แสดง + 4 ปุ่ม tab ดับฟลิกส์ ✓ (cache `?v=20261127a`)
    - แก้ bug ซ่อนอยู่: `showDuplicateModal` ใช้ `$("p018ModalBackdrop")` (ไม่มีใน DOM) → TypeError — เปลี่ยนเป็น `p018DuplicateBackdrop` (เคส "บิลซ้ำ" ยังไม่ได้ทดสอบใน browser เพราะไม่มี vnos status 75 จริง; probe ถูก stop)
  - **ปุ่มบันทึกใช้งานได้จริง (2026-11-27)**: ผู้ใช้ถาม "P018 ปุ่มบันทึก สามารถใช้งานได้จริงหรือไม่" → "ทำได้เลย" — สร้าง `api/p018_save.php` (PHP 7.3, เดิมปุ่มบันทึกทำได้แค่ checkStatus):
    - flow (ตาม C# `btn_save_Click`): ยืนยัน `window.confirm("คุณต้องการบันทึก การเปลี่ยน Status นี้ใช่หรือไม่?")` → `apiPost("p018_save.php", {vnos, change, desc})`
    - API: 1) อ่าน status ปัจจุบัน (`SELECT MIHstatus FROM MIH WHERE MIHtype='IS'`) · 2) ตรวจบิลซ้ำ (`SELECT vnos,CREATE_DATE,CREATE_TIME FROM [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] WHERE vnos=? AND change=?`) → พบ = คืน `duplicate` (ไม่เขียน) · 3) ไม่พบ = `INSERT` log (CREATE_BY='WEB-P018') + `UPDATE MIH SET MIHstatus='<change>' WHERE MIHvnos='<vnos>'`
    - JS: เพิ่ม `tabDesc` (description ตาม C# setData: "บัญชี-รับบิลจาก LOG" ฯลฯ) + ฟังก์ชัน `saveBill()`; submit form = `saveBill()` (Enter ในช่องยัง = `checkStatus()` ตาม C#)
    - ทดสอบ curl: `CODN6911-0193` (status 70, ยังไม่มี log row) → `{ok,found,status:"70",saved:true}` ✓ · ร้องขอซ้ำ → `duplicate` (ไม่เขียนซ้ำ) ✓ · กลับค่าเดิม: `MIHstatus` คืน 70 + ลบ log row (`log_rows_left:0`) ✓
    - ทดสอบ browser: ปุ่มบันทึก → result "บันทึกแล้ว" + 1 แถวประวัติ ✓ · บันทึกซ้ำ → modal บิลซ้ำแสดง record log (vnos + วัน/เวลา) ✓ · กลับค่าเดิมแล้วอีกครั้งหลังทดสอบ ✓ (cache `?v=20261127b`)
  - **modal ยืนยันแทน window.confirm (2026-11-27)**: ผู้ใช้ไม่ชอบ `window.confirm` — เปลี่ยนเป็น modal ยืนยัน (user เลือก "Modal ยืนยัน"): `#p018ConfirmBackdrop` + `#p018ConfirmModal` (h3 "คำเตือน" + p "คุณต้องการบันทึก การเปลี่ยน Status นี้ใช่หรือไม่?" + ปุ่ม ยกเลิก/ใช่) — ปุ่มบันทึก = `saveBill()` เปิด modal, ปุ่ม "ใช่" = `doSave()` (POST `p018_save.php`), "ยกเลิก"/backdrop = ปิด modal ไม่เขียน
    - ทดสอบ: คลิกบันทึก = modal ขึ้นมา (คำถาม + ปุ่มทั้ง 2) ✓ · ยกเลิก = modal ปิด ไม่มีการเขียน ✓ · ใช่ = บันทึกจริง + "บันทึกแล้ว" + 1 แถวประวัติ ✓ · กลับค่าเดิม DB: status คืน 70 + ลบ log row (`log_rows_left:0`) ✓ (cache `?v=20261127c`)
  - **แก้ label ตารางเป็น "รายการใบสำคัญ" (2026-11-27)**: ผู้ใช้สั่ง "P018 แก้ไข label table ประวัติการเปลี่ยนสถานะ เป็น รายการใบสำคัญ" — เปลี่ยน h2 ของ `.p018-history-header` จาก "ประวัติการเปลี่ยนสถานะ" → "รายการใบสำคัญ" · ทดสอบ: label แสดง "รายการใบสำคัญ" + count "0 รายการ" ✓ (cache `?v=20261127d`)
  - **Enter = selectAll (2026-11-27)**: ผู้ใช้สั่ง "เมื่อกด enter ที่ textfield ให้ทำการ selectAll text เพื่อพร้อมสำหรับกรอกเลขที่ใบสำคัญใบถัดไป" — ใน keydown Enter ของ `#p018BillNo`: `checkStatus()` + `$("p018BillNo").select()` · ทดสอบ: หลังกด Enter = selStart 0 / selEnd 13 (เลือกทั้งข้อความ) ✓ · checkStatus รันถูกต้อง ("ยังไม่พร้อมรับบิล" สำหรับ status 77) ✓ (cache `?v=20261127e`)
  - **ล้าง status เดิมของบิลที่จะบันทึก (2026-12-02)**: ผู้ใช้สั่ง "P018 ล้าง status เดิมของบิลที่จะบันทึก" — แก้ `api/p018_save_batch.php`: INSERT log ไม่เขียน status เดิม (คอลั่น `status` = ว่าง) · ทดสอบ: save `CODN6911-0190` (70) + `IVV6707-0148` (23) → log row `status` = "" (cleared) ✓ · กลับค่าเดิม DB: status คืน 70/23 + `log_rows_left:0` ✓
  - **บันทึกหลายบิลรอบ + modal สรุป (2026-12-02)**: ผู้ใช้สั่ง "P018 เมื่อกดบันทึก แล้วกดยืนยัน จะ loop บันทึก ในรายการใบสำคัญ แล้วสรุปออกมาว่า บันทึกใบไหนได้บ้าง และ บันทึกไม่สำเร็จ ใบไหนบ้างเพราะอะไร แสดงใน modal จากนั้น ให้รีเซต รายการใบสำคัญ" — สร้าง `api/p018_save_batch.php` (POST `{connectionId, vnosList, change, desc}`, PHP 7.3): loop ต่อแถว = อ่าน status ปัจจุบัน → เช็คบิลซ้ำ → ไม่ซ้ำ = INSERT log + UPDATE MIH; คืนค่า `results:[{vnos, ok, status, newStatus, reason, duplicate}]` · JS: `doSave()` ส่ง `vnosList` จากตาราง "รายการใบสำคัญ" ของ tab ปัจจุบัน (ถ้าว่างใช้ค่าในช่อง) → modal สรุป 2 ส่วน "บันทึกสำเร็จ (N)" + "บันทึกไม่สำเร็จ (M + เหตุผล)" → จากนั้นรีเซตตาราง (ลบ records ของ tab ปัจจุบัน + ล้างช่อง) · ทดสอบ curl: 3 หัวนุชา (70/23/70) = ทั้ง 3 บันทึกสำเร็จ + 1 หัววันเกา = "ไม่พบบิลนี้ใน MIH" ✓ · ทดสอบ browser: 3 แถว → บันทึก → ยืนยัน = modal สรุป (3 สำเร็จ / 0 ล้มเหลว) + ตารางกลับเป็น "0 รายการ" ✓ · ทดสอบเขียน DB ถูกกลับค่าเดิมแล้ว (status คืน 70/23/70, log_rows_left 0) (cache `?v=20261127f`)
- **Status = ready** — ผู้ใช้ประกาศ "P018 พร้อมใช้งาน" (2026-12-02): ตั้ง `data/modules.php` P018 status ready; API ครบ: ตรวจสอบ status (`api/p018_check.php`) + บันทึกเดี่ยว (`api/p018_save.php`) + บันทึกหลายบิล (`api/p018_save_batch.php`: loop INSERT log (status เดิมถูกบันทึก) + UPDATE MIH + modal สรุป + รีเซตตาราง)

## P036 รับบิลจากบัญชี — copy จาก P018, tab เดียว + status 76→77 (2026-12-02)
- ผู้ใช้สั่ง "หน้าต่อไป P036 copy จากหน้า P018 ได้เลย ความแตกต่าง - P036 จะมี tab เดียวคือ รับบิลจากบัญชี - P036 จะเปลี่ยนสถานะจาก 76→77 ทำได้เลย"
- สเปซ C#: `demo/file_ref/Tailor_Made/AppChangeStatuusBill/frm_ChangeBill_Finance.cs` — `Chang_Status`: อ่าน `MIHstatus` → ถ้า 76 = `UPDATE MIH SET MIHstatus='77'` + `INSERT [BI_CUBE].[dbo].[tb_ChangeStatusBill_log]` (desc "สินเชื่อ-รับบิลจากบัญชี", status=76, change=77) · ถ้า 76 ไม่ตรง = "ยังไม่พร้อมรับบิล" · 77 = บิลซ้ำ + modal `frm_messageChangeStatusDuplicate`
- `assets/js/p036-bill-from-account.js` (`window.P036BillFromAccount = { mount }`, cache `?v=20261202b`): copy โครง P018 — ต่างคือ **tab เดียว "รับบิลจากบัญชี"** (ไม่มี gate — P018 มี gate รหัสผ่านสำหรับเลือก tab, P036 เปิดหน้าได้ทันที) + **status 76→77** + remark "***หมายเหตุ Status 76 => 77" + ฟุตเตอร์ "สถานะใหม่: 77"
- **API แห่ง P036** (ผู้ใช้สั่ง "P036 ต้องมี API แยกเป็นของตัวเอง" 2026-12-03): สร้าง `api/p036_check.php` (POST `{connectionId, vnos, change}` — check status + บิลซ้ำ) + `api/p036_save_batch.php` (POST `{connectionId, vnosList, change, desc}` — loop INSERT log (CREATE_BY='WEB-P036') + UPDATE MIH) — PHP 7.3 (ห้าม fn()) · JS P036 เปลี่ยนสัง่ `p036_check.php` / `p036_save_batch.php` (ไม่ใช้ P018 อีก) (cache `?v=20261202b`)
- **แก้ `api/p018_check.php`**: เงื่อนบิลซ้ำเดิม hardcode `status === "75"` (เฉพาะ P018 TAB1) → เปลี่ยนเป็น `status === $change` (generic) — P036 (status 77 = เป้า 77) ต้องดึง log row วัน/เวลาสำหรับ modal บิลซ้ำ
- `portal.js` (cache `?v=20261202a`): renderer P036 (`#p036Root`, กลุ่มสินเชื่อ/บัญชี) + mount `window.P036BillFromAccount`; `index.php` เพิ่ม `<script src="assets/js/p036-bill-from-account.js?v=20261202b">`
- ทดสอบ curl: `p036_check.php` (change=77) = `{ok,found,status:"76"}` ✓ · `p036_save_batch.php` (2 หัวนุชา 76 + 1 หัววันเกา) = 2 บันทึกสำเร็จ + 1 "ไม่พบบิลนี้ใน MIH" ✓ · log row = CREATE_BY "WEB-P036" ✓ · ทดสอบเขียน DB ถูกกลับค่าเดิมแล้ว (status คืน 76, log_rows_left 0)
- ทดสอบ browser: หน้า P036 = tab เดียว "รับบิลจากบัญชี" (disabled) + statusใหม่ 77 + "0 รายการ" ✓ · Enter ×2 (CDP) = `api/p036_check.php` ถูกสัง 2 ครั้ง + 2 แถวในตาราง ✓ · ปุ่มบันทึก → modal ยืนยัน → "ใช่" = `api/p036_save_batch.php` ถูกสัง 1 ครั้ง + modal สรุป "บันทึกสำเร็จ 2 ใบ" + 0 ล้มเหลว + ตารางรีเซต "0 รายการ" ✓
- **รหัสเข้าหน้า P036 = 8293** (ผู้ใช้สั่ง "P036 มีรหัสเข้าหน้าเว็บ คือ 8293" 2026-12-03): gate modal "กรุณาป้อนรหัสผ่าน" (password maxlength 4 + ปุ่ม "เปิด" + error "รหัสผ่านไม่ถูกต้อง") ขึ้นมาตอนเปิดหน้า — ก่อนผ่านรหัส: `#p036Tabs` + `#p036WindowContent` ซ่อน (`display:none`) · รหัสผิด = แสดง error + modal อยู่ดู · รหัส 8293 = ปิด modal + แสดง tabs (flex) + workspace (block) + ห้ามสลับ tab (cache `?v=20261202c`)
- **Status = ready** — ผู้ใช้ประกาศ "P036 พร้อมใช้งาน" (2026-12-03): ตั้ง `data/modules.php` P036 status ready (badge "Status" อยู่แล้ว)
- **เอาปุ่มบันทึก/รีเซต/ตารางออก (2026-12-03)**: ผู้ใช้สั่ง "P036 ไม่มีปุ่มบันทึก,รีเซต และไม่มีตารางรายการใบสำคัญ เอาออก" — ตัด `.p036-action-bar` (ปุ่มบันทึก+รีเซต) + `.p036-history-card` (ตาราง "รายการใบสำคัญ") + modal ยืนยัน + modal สรุป + CSS/JS ที่เกี่ยวกัน (records/currentRecords/renderHistory/saveBill/doSave) — **Enter = check + บันทึกทันที** (ตรงตาม C# — status 76 = บันทึกทันทีผ่าน `api/p036_save_batch.php`) (cache `?v=20261203a`)
  - layout เปลี่ยนเป็นคอลั่นเดียว (ไม่มี right-column)
  - ทดสอบ browser: ไม่มี saveBtn/resetBtn/historyCard ✓ · Enter `IVVN6812-5434` (status 76) = "Success" + footer "บันทึก IVVN6812-5434 เรียบร้อยแล้ว" ✓ · DB test row ถูกกลับค่าเดิม (status คืน 76, log_rows_left 0) ✓

## P123 รับบิลจากธุรการ — copy จาก P036, tab เดียว + status 61→65 / 63→65 (2026-12-04)
- ผู้ใช้สั่ง "หน้าต่อไป P123 โดยคัดลอกจาก P036 - P123 มี API แยกเป็นของตัวเอง - มี 1 tab รับบิลจากธุรการ เปลี่ยนสถานะจาก 61=>65, 63=>65"
- C# อ้างอิง: `frm_ChangeBill_Store.cs` — `Chang_Status()`: status 61 → UPDATE 65 + INSERT log (status='61', change='65', desc='คลังสินค้า-รับบิลจากธุรการ') · status 63 → UPDATE 65 + INSERT log (status='63', change='65') · status 65 → บิลซ้ำ + modal · อื่น ๆ → "ยังไม่ส่งบิล"
- `assets/js/p123-bill-from-office.js` (`window.P123BillFromOffice = { mount }`, cache `?v=20261204a`): copy โครง P036 — ต่างคือ **tab เดียว "รับบิลจากธุรการ"** + **status 61→65 และ 63→65** (`tabSourceStatuses = ["61","63"]`) + remark "***หมายเหตุ  Status 61 => 65 / Status 63 => 65" + ฟุตเตอร์ "สถานะใหม่: 65" + **ไม่มี gate** (ผู้ใช้ยังไม่ระบุรหัส)
- **API แห่ง P123**: `api/p123_check.php` (POST `{connectionId, vnos, change}` — check status + บิลซ้ำ, change=65) + `api/p123_save_batch.php` (POST `{connectionId, vnosList, change, desc}` — loop INSERT log (CREATE_BY='WEB-P123') + UPDATE MIH, desc="คลังสินค้า-รับบิลจากธุรการ") — PHP 7.3 (ห้าม fn())
- `portal.js` (cache `?v=20261204a`): renderer P123 (`#p123Root`, กลุ่มคลังสินค้า/รายการระดับคลังสินค้า) + mount `window.P123BillFromOffice`; `index.php` เพิ่ม `<script src="assets/js/p123-bill-from-office.js?v=20261204a">`
- ทดสอบ curl: `p123_check.php` (change=65) = `{ok,found,status:"61"}` / `{ok,found,status:"63"}` / `{ok,found:false}` ✓ · `p123_save_batch.php` = 61→65 สำเร็จ (log status='61') + 63→65 สำเร็จ (log status='63') ✓ · บิลซ้ำ = `{ok:false, reason:"บิลซ้ำ (บันทึกแล้ว)"}` + duplicate record ✓ · ทดสอบเขียน DB ถูกกลับค่าเดิมแล้ว (status คืน 61/63, log_rows 0)
- ทดสอบ browser: หน้า P123 = tab เดียว "รับบิลจากธุรการ" (disabled) + statusใหม่ 65 + remark 2 บรรทัด ✓ · Enter `IVN6612-4925` (status 61) = "Success" + footer "บันทึก IVN6612-4925 เรียบร้อยแล้ว" ✓ · DB test row ถูกกลับค่าเดิมแล้ว
- **Status = ready** — ผู้ใช้ประกาศ "P060 และ P123 พร้อมใช้งานแล้ว" (2026-12-04): ตั้ง `data/modules.php` P060 (2 จุด: บัญชี + คลังสินค้า) + P123 status ready
- **รหัสเข้าหน้า P123 = 2846** (ผู้ใช้สั่ง "P123 รหัสผ่านเข้าคือ 2846" 2026-12-04): gate modal "กรุณาป้อนรหัสผ่าน" (password maxlength 4 + ปุ่ม "เปิด" + error "รหัสผ่านไม่ถูกต้อง") ขึ้นมาตอนเปิดหน้า — ก่อนผ่านรหัส: `#p123Tabs` + `#p123WindowContent` ซ่อน (`display:none`) · รหัสผิด = แสดง error + modal อยู่ดู · รหัส 2846 = ปิด modal + แสดง tabs (flex) + workspace (block) + ห้ามสลับ tab (cache `?v=20261204b`)

## P091 ตั้งราคาสินค้า — 6 tabs (UX/UI จาก demo, ยังไม่มี API) (2026-12-08)
- ผู้ใช้สั่ง "หน้าต่อไป P091 ดูตัวอย่างได้ที่ demo/P091-demo.html ทำแค่ UX/UI เท่านั้น"
- C# อ้างอิง: ยังไม่มี (demo HTML เท่านั้น)
- `assets/js/p091-product-price.js` (`window.P091ProductPrice = { mount }`, cache `?v=20261208a`): copy จาก demo — 6 tabs: **ราคาขาย / ราคาซื้อ / ตั้งราคาสินค้าล่วงหน้า / ตั้งราคาสินค้าล่วงหน้า Odoo / Check Price / Check Price Group**
  - Search panel: ตั้งราคาตาม (dropdown: สินค้า/กลุ่มสินค้า/ยี่ห้อสินค้า) + รหัสสินค้า (input) + ปุ่ม "เลือก" + ชื่อสินค้า (display)
  - ตาราง 2 section: **เก่า** (อ่านอย่างเดียว) + **ใหม่** (แก้ไขได้: คำอธิบายราคา, ราคา, หน่วยนับ)
  - ปุ่ม: **บันทึก** (เขียว) + **Reset** (เทา)
  - Footer: ข้อความสถานะ + รหัสสินค้า
  - Toast notifications
  - Mock data: 2 สินค้า (10300019, 10010246) — ยังไม่มี API จริง
- `portal.js` (cache `?v=20261208a`): renderer P091 (`#p091Root`, กลุ่มจัดซื้อ/Price Config) + mount `window.P091ProductPrice`; `index.php` เพิ่ม `<script src="assets/js/p091-product-price.js?v=20261208a">`
- ทดสอบ browser: 6 tabs ✓ · active tab = "ราคาขาย" ✓ · product code 10300019 + ชื่อสินค้า ✓ · old rows 3 + new rows 14 ✓ · คลิกแถว → selected ✓ · แก้ราคา → บันทึกสำเร็จ (toast + footer) ✓ · Reset ✓ · สลับสินค้า 10010246 ✓ · สลับ tab "ราคาซื้อ" ✓
- **แยกหน้าตาม tab (2026-12-08)**: ผู้ใช้สั่ง "P091 แบ่งหน้าต่างๆ ออกเป็น Tab แยกจากกัน ตอนนี้มีแค่ tab ราคาขาย เมื่อเปิด Tab อื่นๆ ก็จะไม่เห็นหน้านี้ ให้แสดงหน้าอื่น ซึ่งตอนนี้หน้าอื่นยังไม่มีให้ขึ้นว่า รอดำเนินงาน" — เพิ่ม `#p091SaleContent` (เนื้อหา ราคาขาย) + `#p091PlaceholderContent` (placeholder "รอดำเนินงาน" + ไอคอน 🚧) + CSS `.p091-placeholder` + JS `updateTabContent()` สลับแสดง/ซ่อนตาม `activeTab` — tab "sale" = แสดงเนื้อหา, tab อื่น = แสดง placeholder (cache `?v=20261208b`)
  - ทดสอบ: tab1 = แสดงเนื้อหา ✓ · tab2 = แสดง placeholder "รอดำเนินงาน" ✓ · กลับ tab1 = แสดงเนื้อหา ✓
- **Tab2 ราคาซื้อ — UX/UI จาก demo (2026-12-08)**: ผู้ใช้สั่ง "P091 tab2 ราคาซื้อ ดู demo ได้ที่ demo/P091-supplier-demo.html ทำ Ux/UI เท่านั้น" — เพิ่ม `#p091PurchaseContent` + CSS + JS logic (cache `?v=20261208c`):
  - Search panel: ตั้งราคาตาม (สินค้า/กลุ่มสินค้า/Supplier) + รหัสสินค้า + ปุ่ม "เลือก" + ชื่อสินค้า + ปุ่ม "ตรวจสอบรายการซื้อที่ต้องรวม VAT" (เหลือง)
  - Supplier toolbar: ปุ่ม "Add Supplier" (เขียว) + "Delete Supplier" (แดง)
  - ตาราง 10 คอลัมน์: รหัสสินค้า / รายละเอียดสินค้า / STPsp / No. / คำอธิบายซื้อ (แก้ไขได้) / ต้นทุน (แก้ไขได้) / ส่วนลด% รายการ 1 (แก้ไขได้) / ส่วนลด% รายการ 2 (แก้ไขได้) / ราคาหลังหักส่วนลด (คำนวณอัตโนมัติ) / หน่วยนับ (dropdown)
  - ปุ่ม: SAVE (เขียว) + Reset (เทา)
  - Footer: ข้อความสถานะ + รหัสสินค้า
  - Mock data: 2 สินค้า (11100079, 10300019) — ยังไม่มี API จริง
  - ฟังก์ชัน: `calculateNetPrice()` คำนวณราคาหลังหักส่วนลด 2 ชั้น · `renderPurchaseRows()` วาดตาราง · `loadPurchaseProduct()` โหลดสินค้า · Add/Delete Supplier · SAVE/Reset · ตรวจสอบ VAT
  - ทดสอบ: tab2 = แสดงเนื้อหา ราคาซื้อ ✓ · Add Supplier (2→3 แถว) ✓ · Delete Supplier (3→2 แถว) ✓ · แก้ต้นทุน + SAVE = footer "บันทึก Supplier 2 รายการแล้ว · มูลค่าราคาซื้อรวม ฿828" ✓ · สลับ tab1/tab3 = แสดง/ซ่อนถูกต้อง ✓
- **เอาปุ่ม "ตรวจสอบรายการซื้อที่ต้องรวม VAT" ออก (2026-12-08)**: ผู้ใช้สั่ง "P091 Tab2 ปุ่มตรวจสอบรายการซื้อที่ต้องรวม VAT เอาออก" — ตัด `#p091VatButton` จาก markup + CSS `.p091-vat-button` + JS event listener (cache `?v=20261208d`)
  - ทดสอบ: ปุ่ม VAT หายไป ✓ · เนื้อหาราคาซื้อยังทำงานปกติ ✓
- **Tab1 "ตั้งราคาตาม" เหลือแค่ "สินค้า" (2026-12-08)**: ผู้ใช้สั่ง "P091 tab1 ตั้งราคาตาม Option มีแค่ สินค้า" — ตัด option "กลุ่มสินค้า" + "ยี่ห้อสินค้า" จาก `#p091PriceType` dropdown (cache `?v=20261208e`)
  - ทดสอบ: dropdown มีแค่ "สินค้า" (1 option) ✓
- **Tab2 "ตั้งราคาตาม" เหลือแค่ "สินค้า" (2026-12-08)**: ผู้ใช้สั่ง "P091 tab2 ตั้งราคาตาม Option มีแค่ สินค้า" — ตัด option "กลุ่มสินค้า" + "Supplier" จาก `#p091PurchasePriceBy` dropdown (cache `?v=20261208f`)
  - ทดสอบ: dropdown มีแค่ "สินค้า" (1 option) ✓
- **เชื่อม API จริง + Follow C# Logic (2026-12-08)**: ผู้ใช้สั่ง "P091 source C# ของ Tab1 และ Tab2 ... ให้อ่านแล้ววิเคราะห์ เอามาปรับใช้ให้เหมาะสมกับ P091" + ตอบคำถาม "1. ต้องการให้ทำตาม C# 2. ยัง ต้องสร้างใหม่ 3. 'คำอธิบาย [cost/dis1/dis2]' ตามนี้เลย" — สร้าง 4 APIs + แก้ JS ตาม C# (cache `?v=20261208g`):
  - **APIs ใหม่**:
    - `api/p091_sale_load.php` — โหลดราคาขาย (STPsp='1') จากตาราง STP + STK
    - `api/p091_sale_save.php` — บันทึกราคาขาย (UPDATE/INSERT ตาม STPchar)
    - `api/p091_buy_load.php` — โหลดราคาซื้อ (STPsp='2') จาก STP + tb_STPdetail
    - `api/p091_buy_save.php` — บันทึกราคาซื้อ (2 ตาราง: STP + tb_STPdetail, STPdesc = "คำอธิบาย [cost/dis1/dis2]")
  - **Tab1 (ราคาขาย) — Edit Restriction ตาม C#**:
    - แถว 5-7 (F, G, H) — แก้ได้เฉพาะราคา (STPprice), STPdesc เป็น readonly
    - แถวอื่น — แก้ไข STPdesc + STPprice + STPunit ได้
  - **Tab2 (ราคาซื้อ) — Calculator + Validation ตาม C#**:
    - `calculator()` — คำนวณราคาอัตโนมัติเมื่อแก้ cost/dis1/dis2: `price = cost * (1 - dis1/100) * (1 - dis2/100)`
    - `dis2 validation` — ต้องมี dis1 > 0 ก่อนแก้ไข dis2 (ถ้า dis1=0 → toast "โปรดระบุส่วนลดรายการที่ 1")
    - `STPdesc format` — บันทึกเป็น "คำอธิบาย [cost/dis1/dis2]" ตาม C#
  - **ทดสอบ API**: `p091_sale_load.php` (vnos=10300019) = `{ok:true, rows:[3 แถว]}` ✓ · `p091_buy_load.php` (vnos=10300019) = `{ok:true, rows:[]}` (ไม่มีข้อมูลราคาซื้อ — ถูกต้อง) ✓
- **Autocomplete + Clear Button (2026-12-08)**: ผู้ใช้สั่ง "P091 tab1 และtab2 - เอาปุ่มเลือก ออก - TextField รหัสสินค้า ใช้เป็น Autocomplete... - TextField รหัสสินค้า เมื่อเลือกรายการแล้วจะมีปุ่มที่กด x เพื่อเคลียร์ textfield" — สร้าง `api/p091_autocomplete.php` + แก้ JS (cache `?v=20261208h`):
  - **API ใหม่**: `api/p091_autocomplete.php` — ค้นหาสินค้า (TOP 10) จาก STK ตามเงื่อนไข: `STKgroup != '996' AND STKhide = 0 AND STKlock = 0 AND STKcode LIKE '%keyword%'`
  - **Tab1 + Tab2 — Autocomplete**:
    - ลบปุ่ม "เลือก" ออกจากทั้ง 2 tabs
    - เพิ่ม autocomplete dropdown แสดงผลเมื่อพิมพ์ (debounce 300ms)
    - แสดง STKcode + STKdescT1 ใน dropdown
    - คลิก Item → เลือกสินค้า + โหลดข้อมูลอัตโนมัติ
    - กด Enter → โหลดสินค้าจากรหัสที่พิมพ์
  - **Tab1 + Tab2 — Clear Button (×)**:
    - แสดงปุ่ม × เมื่อมีข้อความใน TextField
    - คลิก × → เคลียร์ข้อความ +ซ่อน dropdown + focus กลับมาที่ TextField
    - CSS: ปุ่มกลมสีเทาposition:absolute ขวาใน input
  - **ทดสอบ API**: `p091_autocomplete.php` (keyword=103) = `{ok:true, rows:[10 รายการ]}` ✓
- **เปิดหน้าเปล่า — ไม่โหลดข้อมูลอัตโนมัติ (2026-12-08)**: ผู้ใช้สั่ง "P091 tab1,2 เปิดหน้ามาไม่มีข้อมูล ไม่มีการดึงข้อมูลขึ้นมาแสดง ผู้ใช้จะเป็นคนทำเอง" — แก้ JS (cache `?v=20261208i`):
  - ลบค่า default จาก input fields (Tab1: `value="10300019"` → `value=""`, Tab2: `value="11100079"` → `value=""`)
  - แก้ initialization code: ไม่โหลด mock data เมื่อเปิดหน้า — เริ่มด้วยตารางว่าง
  - ผู้ใช้ต้องค้นหา/เลือกสินค้าเองผ่าน autocomplete หรือพิมพ์รหัสแล้วกด Enter
- **Clear Button สำหรับชื่อสินค้า + Label position (2026-12-08)**: ผู้ใช้สั่ง "tab1 tab2 - textfield รหัสสินค้า clearText - textarea ชื่อสินค้า ClearText - lable ชื่อสินค้า ต้องลงมาอยู่หน้า Textarea" — แก้ JS (cache `?v=20261208j`):
  - **Tab1 + Tab2 — ชื่อสินค้า (Product Name)**:
    - เพิ่ม wrapper div (`.p091-product-name-wrapper`) + clear button (×)
    - Label "ชื่อสินค้า" มี `for` attribute ชี้ไปที่ product name div
    - Clear button แสดงเมื่อมีชื่อสินค้า — คลิก × → เคลียร์ชื่อสินค้า
    - CSS: `.p091-product-name-wrapper{position:relative;grid-column:2/4}` + clear button positioned absolute
  - ** renderAll() + renderPurchaseRows()**: แสดง/ซ่อน clear button ตามชื่อสินค้ามีอยู่หรือไม่
- **เอา Clear Button ออกจากชื่อสินค้า (2026-12-08)**: ผู้ใช้สั่ง "tab1 tab2 - รหัสสินค้า เริ่มต้น ไม่มีค่า value = '' - textarea ชื่อสินค้า ไม่ต้องมีปุ่ม ClearText" — แก้ JS (cache `?v=20261208k`):
  - **Tab1 + Tab2 — ชื่อสินค้า (Product Name)**:
    - ลบ clear button (×) ออกจากชื่อสินค้าทั้ง 2 tabs
    - ลบ wrapper div — กลับไปเป็น `<div class="p091-product-name">` ตรงๆ
    - ลบ CSS `.p091-product-name-wrapper`
    - ลบ event listeners + renderAll/renderPurchaseRows ที่แสดง/ซ่อน clear button
  - **Tab1 + Tab2 — รหัสสินค้า (Product Code)**:
    - ค่าเริ่มต้น: `value=""` (ว่างเปล่า) ✓
    - Clear button (×) remains — คลิก → `value=""` + ซ่อน dropdown + focus
- **แก้ Default Values ที่ยังเหลืออยู่ (2026-12-08)**: ผู้ใช้แจ้งว่า "P091 tab1 เปิดหน้าขึ้นมายังเห็น textfield รหัสสินค้า มีค่า 10300019 อยู่เลย tab2 ด้วยยังเห็นค่า textfield มีค่า 10300019 และ ชื่อสินค้ายังแสดงอยู่เลย" — แก้ JS (cache `?v=20261208l`):
  - **ปัญหา**: Variables `currentProductCode` และ `currentPurchaseProductCode` ยังถูก initialize ด้วยค่า default ("10300019" และ "11100079") + Footer HTML มีค่า hardcoded
  - **แก้ไข**:
    - `var currentProductCode = ""` (แทน "10300019")
    - `var currentPurchaseProductCode = ""` (แทน "11100079")
    - Footer HTML: `<strong id="p091FooterProduct"></strong>` (ว่างเปล่า)
    - Footer HTML: `<strong id="p091PurchaseFooterProduct"></strong>` (ว่างเปล่า)
  - **ผลลัพธ์**: เปิดหน้า → TextField ว่างเปล่า + Footer ว่างเปล่า + ตารางว่างเปล่า
- **Reset Button — เคลียร์ทุกอย่าง (2026-12-08)**: ผู้ใช้สั่ง "tab 1 tab 2 ปุ่ม reset เป็นการเคลียทุกอย่างเดหมือนเปิดหน้าขึ้นมาใหม่" — แก้ JS (cache `?v=20261208m`):
  - **Tab1 Reset**: `currentProductCode = ""` + `workingData = { name: "", old: [], new: [] }` + เคลียร์ TextField + Footer + ตาราง
  - **Tab2 Reset**: `currentPurchaseProductCode = ""` + `purchaseWorkingRows = []` + เคลียร์ TextField + Footer + ตาราง
  - **พฤติกรรม**: คลิก Reset → กลับสู่สถานะเริ่มต้น (เหมือนเปิดหน้าใหม่) — ว่างเปล่าทั้งหมด
- **แก้ Autocomplete SQL — starts with (2026-12-08)**: ผู้ใช้สั่ง "แก้ไข sql autocomplete จากเงื่อนไข WHERE STKcode LIKE '%<keyword>%' เป็น AND STKcode LIKE '<keyword>%'" — แก้ `api/p091_autocomplete.php`:
  - **เปลี่ยน**: `LIKE '%keyword%'` (contains anywhere) → `LIKE 'keyword%'` (starts with)
  - **ผลลัพธ์**: ค้นหาเฉพาะรหัสสินค้าที่ **เริ่มด้วย** keyword (ไม่ใช่แค่มี keyword อยู่ในข้อความ)
  - **ทดสอบ**: keyword="103" → พบ 10 รายการ (10300000, 10300001, ...) ✓ · keyword="10300029" → ไม่พบ (เพราะ `STKhide = -1`)
- **แก้ Bug — Tab2 ไม่แสดงข้อมูล (2026-12-08)**: ผู้ใช้แจ้งว่า "แล้วทำไม ไม่มีข้อมูลใน dataTable" — แก้ JS (cache `?v=20261208n`):
  - **ปัญหา**: `renderPurchaseRows` พยายามเข้าถึง `purchaseProducts[currentPurchaseProductCode].name` ซึ่ง `purchaseProducts` เป็น mock data เก่าที่ไม่มีสินค้าที่โหลดจาก API → `undefined.name` → Error
  - **แก้ไข**:
    - เพิ่มตัวแปร `currentPurchaseProductName` เพื่อเก็บชื่อสินค้าจาก API
    - `loadPurchaseProduct`: บันทึก `currentPurchaseProductName = data.rows[0].STKdescT1`
    - `renderPurchaseRows`: ใช้ `currentPurchaseProductName` แทน `purchaseProducts[...].name`
  - **ทดสอบ**: สินค้า 10300000 (มีราคาซื้อ STPsp='2') → แสดงข้อมูลในตารางถูกต้อง ✓
- **Tab2 Autocomplete — เฉพาะสินค้าที่มีราคาซื้อ (2026-12-08)**: ผู้ใช้สั่ง "tab2 แก้ไข autocomplete" + SQL ที่ LEFT JOIN กับ STP (STPsp='2') — สร้าง `api/p091_autocomplete_buy.php` (cache `?v=20261208o`):
  - **SQL ใหม่**: LEFT JOIN กับ subquery `(SELECT STPcode, STPsp FROM STP WHERE STPsp='2' GROUP BY STPcode, STPsp)` + เงื่อนไข `SP.STPcode IS NOT NULL`
  - **ผลลัพธ์**: แสดงเฉพาะสินค้าที่มีราคาซื้อ (STPsp='2') เท่านั้น
  - **ทดสอบ**: keyword="103" → พบ 10 รายการ (มีราคาซื้อ) ✓ · keyword="10300004" → ไม่พบ (ไม่มีราคาซื้อ) ✓
  - **JS**: Tab2 autocomplete เรียก `p091_autocomplete_buy.php` (แทน `p091_autocomplete.php`)
- **เอา "ตั้งราคาตาม" ออก (2026-12-08)**: ผู้ใช้สั่ง "tab1,2 เอา ตั้งราคาตาม ออก" — แก้ JS (cache `?v=20261208p`):
  - **Tab1**: ลบ `<label for="p091PriceType">ตั้งราคาตาม</label>` + `<select id="p091PriceType">` + `<span></span>`
  - **Tab2**: ลบ `<label for="p091PurchasePriceBy">ตั้งราคาตาม</label>` + `<select id="p091PurchasePriceBy">` + `<span></span>`
  - **ผลลัพธ์**: Search panel เหลือแค่ "รหัสสินค้า" + "ชื่อสินค้า" — ไม่มี dropdown "ตั้งราคาตาม"
- **Tab1 — ขยายขนาด Textfield/Textarea 2 เท่า (2026-12-08)**: ผู้ใช้สั่ง "tab1 จัดเรียง textfield ค้นหาใหม่ดังนี้ รหัสสินค้า [textfield] เพิ่มขนาด textfield 2เท่า ชื่อสินค้า [textarea] เพิ่มขนาด textarea 2เท่า" — แก้ CSS (cache `?v=20261208q`):
  - **รหัสสินค้า (Product Code)**: `grid-template-columns: 85px 205px auto` → `85px 410px auto` (2x)
  - **ชื่อสินค้า (Product Name)**: `min-height: 48px` → `min-height: 96px` (2x)
  - **ผลลัพธ์**: Textfield รหัสสินค้า กว้างขึ้น 2 เท่า, Textarea ชื่อสินค้า สูงขึ้น 2 เท่า
- **Tab1 — ย้าย "ชื่อสินค้า" ไปซ้าย (2026-12-08)**: ผู้ใช้สั่ง "tab1 ย้ายชื่อสินค้า ไปไว้ทางซ้ายของหน้า" — แก้ JS (cache `?v=20261208r`):
  - **สลับลำดับ HTML**: "ชื่อสินค้า" (label + textarea) อยู่ก่อน, "รหัสสินค้า" (label + input) อยู่หลัง
  - **ผลลัพธ์**: "ชื่อสินค้า" อยู่ทางซ้าย/บน, "รหัสสินค้า" อยู่ทางขวา/ล่าง
- **Tab1 — กลับลำดับเดิม (2026-12-08)**: ผู้ใช้สั่ง "TAB1 ควรเห็น 'รหัสสินค้า' อยู่ก่อน (ซ้าย/บน), 'ชื่อสินค้า' อยู่หลัง (ขวา/ล่าง)" — แก้ JS (cache `?v=20261208s`):
  - **กลับลำดับ HTML**: "รหัสสินค้า" (label + input) อยู่ก่อน, "ชื่อสินค้า" (label + textarea) อยู่หลัง
  - **ผลลัพธ์**: "รหัสสินค้า" อยู่ทางซ้าย/บน, "ชื่อสินค้า" อยู่ทางขวา/ล่าง (กลับเป็นลำดับเดิม)
- **Tab1 — "ชื่อสินค้า" อยู่ row ถัดไป (2026-12-08)**: ผู้ใช้สั่ง "tab1 ชื่อสินค้า อยู่ row ถัดไป" — แก้ CSS (cache `?v=20261208t`):
  - **เพิ่มระยะห่าง**: `gap: 8px 10px` → `gap: 16px 10px` (ระยะห่างแนวตั้งมากขึ้น)
  - **จัดตำแหน่ง**: `align-items: center` → `align-items: start` (จัดตำแหน่งบน)
  - **Label**: เพิ่ม `padding-top: 8px` (จัดตำแหน่งให้ตรงกับ input)
  - **ชื่อสินค้า**: `grid-column: 2/4` → `grid-column: 1/4` (span ทุกคอลัมน์) + `margin-top: 8px` (เพิ่มระยะห่าง)
  - **ผลลัพธ์**: "ชื่อสินค้า" อยู่ row ถัดไปอย่างชัดเจน พร้อมระยะห่างที่เหมาะสม
- **Tab1 — Grid 2 คอลัมน์ (2026-12-08)**: ผู้ใช้สั่ง "row 1 col 1 รหัสสินค้า, row1 col 2 textfield, row 2 col 1 ชื่อสินค้า, row 2 col 2 textarea" — แก้ CSS (cache `?v=20261208u`):
  - **Grid 2 คอลัมน์**: `grid-template-columns: 85px 410px auto` → `grid-template-columns: 85px 410px`
  - **ชื่อสินค้า**: ลบ `grid-column:1/4` + `margin-top:8px` (อยู่ col 2 ตาม grid)
  - **ผลลัพธ์**: 
    - Row 1, Col 1: "รหัสสินค้า" (label, 85px)
    - Row 1, Col 2: textfield (410px)
    - Row 2, Col 1: "ชื่อสินค้า" (label, 85px)
    - Row 2, Col 2: textarea (410px)
- **Tab2 — Grid 2 คอลัมน์ (2026-12-08)**: ผู้ใช้สั่ง "ทำแบบเดียวกันกับ Tab2" — แก้ CSS (cache `?v=20261208v`):
  - **Grid 2 คอลัมน์**: `grid-template-columns: 74px 215px auto` → `grid-template-columns: 85px 410px`
  - **เพิ่มระยะห่าง**: `gap: 8px 10px` → `gap: 16px 10px`
  - **จัดตำแหน่ง**: `align-items: center` → `align-items: start`
  - **Label**: เพิ่ม `padding-top: 8px`
  - **ผลลัพธ์**: Tab2 ใช้ Grid 2 คอลัมน์เหมือน Tab1 — Row 1: รหัสสินค้า + textfield, Row 2: ชื่อสินค้า + textarea
- **Tab2 — แก้ Reset ไม่เคลียร์ชื่อสินค้า (2026-12-08)**: ผู้ใช้แจ้งว่า "tab2 ปุ่ม reset กดแล้ว textarea ชื่อสินค้า ไม่ถูก clear" — แก้ JS (cache `?v=20261208w`):
  - **ปัญหา**: Reset handler ไม่เคลียร์ `currentPurchaseProductName` → textarea ยังแสดงชื่อสินค้าเก่า
  - **แก้ไข**: เพิ่ม `currentPurchaseProductName = ""` ใน Reset handler
  - **ผลลัพธ์**: คลิก Reset →เคลียร์ทั้งรหัสสินค้า + ชื่อสินค้า + ตาราง
- **Tab2 — Add/Delete Supplier constraints (2026-12-08)**: ผู้ใช้สั่ง "tab2 ปุ่ม Add Supplier และปุ่ม Delete Supplier ถ้าไม่มี row ใน dataTable ก็ไม่ทำงาน - ปุ่ม Add Supplier addได้ถึง Z เท่านั้น" — แก้ JS (cache `?v=20261208x`):
  - **Add Supplier**: เพิ่มตรวจสอบ `if (purchaseWorkingRows.length >= 26)` → toast "เพิ่มได้สูงสุด 26 รายการ (A-Z)" + return
  - **Delete Supplier**: มีตรวจสอบอยู่แล้ว `if (!purchaseWorkingRows.length)` → toast "ไม่มี Supplier ให้ลบ" + return
  - **ผลลัพธ์**: 
    - Add Supplier: ไม่ทำงานเมื่อถึง Z (26 แถว)
    - Delete Supplier: ไม่ทำงานเมื่อไม่มีแถว
- **Tab2 — Add Supplier ต้องโหลดสินค้าก่อน (2026-12-08)**: ผู้ใช้สั่ง "tab2 ปุ่ม Add Supplier ถ้าไม่มี row ใน dataTable ก็ไม่ทำงาน" — แก้ JS (cache `?v=20261208y`):
  - **เพิ่มตรวจสอบ**: `if (!currentPurchaseProductCode)` → toast "กรุณาค้นหาสินค้าก่อนเพิ่ม Supplier" + return
  - **ผลลัพธ์**: ต้องค้นหาสินค้าก่อนจึงจะเพิ่ม Supplier ได้
- **Tab1 — Datatable สีพื้นหลังตามการแก้ไขได้ (2026-12-08)**: ผู้ใช้สั่ง "P091 tab1 datatable ใหม่ col คำอธิบายราคา ช่องไหนแก้ไขไม่ได้ให้พื้นหลังเป็นสีขาว ช่องไหนแก้ไขได้ให้เป็นสีเขียวตามเดิม" — แก้ JS (cache `?v=20261208z`):
  - **CSS เพิ่ม**: `.p091-readonly-cell input` → พื้นหลังสีขาว (`#ffffff`)
  - **renderNewRows**: แถว 5-7 (F, G, H) ใช้ class `p091-readonly-cell` แทน `p091-editable-cell p091-description`
  - **ผลลัพธ์**: 
    - แถว 0-4, 8-13 (แก้ไขได้) → พื้นหลังสีเขียว
    - แถว 5-7 (F, G, H — แก้ไขไม่ได้) → พื้นหลังสีขาว
- **Tab1 — แก้ปัญหาคลิกแล้วพิมพ์ไม่ได้ (2026-12-09)**: ผู้ใช้แจ้งว่า "คลิกที่ input field แล้วเริ่มพิมพ์ -> ไม่สามารถพิมพ์ได้" — แก้ JS (cache `?v=20261209a`):
  - **ปัญหา**: Click event listener บน `p091NewRows` เรียก `renderNewRows()` ทุกครั้งที่คลิก → input field loses focus ทันที
  - **แก้ไข**: เพิ่มตรวจสอบ `if (target.tagName === "INPUT" || target.tagName === "SELECT") return;` — ไม่ re-render เมื่อคลิกที่ input/select
  - **ผลลัพธ์**: 
    - คลิกที่ input field → สามารถพิมพ์ได้ปกติ (ไม่ lose focus)
    - คลิกที่ select → สามารถเลือกได้ปกติ (ไม่ lose focus)
    - คลิกที่แถว (นอก input/select) → ยังเลือกแถวได้ตามเดิม
- **Tab2 — แก้ปัญหาคลิกแล้วพิมพ์ไม่ได้ (2026-12-09)**: ผู้ใช้แจ้งว่า "tab2 ตาราง สินค้า col คำอธิบายซื้อ|colต้นทุน|colส่วนลด%รายการ1|colส่วนลด%รายการ2|colหน่วยนับ ก็เป็นเหมือนกัน" — แก้ JS (cache `?v=20261209b`):
  - **ปัญหา**: Click event listener บน `p091SupplierRows` เรียก `renderPurchaseRows()` ทุกครั้งที่คลิก → input field loses focus ทันที
  - **แก้ไข**: เพิ่มตรวจสอบ `if (target.tagName === "INPUT" || target.tagName === "SELECT") return;` — ไม่ re-render เมื่อคลิกที่ input/select
  - **ผลลัพธ์**: 
    - คลิกที่ input field (คำอธิบายซื้อ, ต้นทุน, ส่วนลด) → สามารถพิมพ์ได้ปกติ
    - คลิกที่ select (หน่วยนับ) → สามารถเลือกได้ปกติ
    - คลิกที่แถว (นอก input/select) → ยังเลือกแถวได้ตามเดิม
- **Tab2 — แก้ปัญหาพิมพ์ตัวเลขแล้ว cursor หลุด (2026-12-09)**: ผู้ใช้แจ้งว่า "tab2 ตาราง สินค้า colต้นทุน|colส่วนลด%รายการ1|colส่วนลด%รายการ2 คลิกช่องแล้วพิมพ์ตัวเลข ได้แค่ตัวเดียวก็หลุด cursor ไปเลย" — แก้ JS (cache `?v=20261209c`):
  - **ปัญหา**: Input event listener เรียก `renderPurchaseRows()` ทุกครั้งที่พิมพ์ → table re-render → cursor หลุด
  - **แก้ไข**: 
    - ลบ `renderPurchaseRows()` ออกจาก input event listener
    - แทนที่ด้วยอัปเดต price cell โดยตรง: `priceCell.textContent = formatPrice(row.price)`
  - **ผลลัพธ์**: 
    - พิมพ์ตัวเลขในช่องต้นทุน/ส่วนลด → cursor ไม่หลุด (สามารถพิมพ์ต่อเนื่องได้)
    - ราคาหลังหักส่วนลด อัปเดตอัตโนมัติ (อัปเดตเฉพาะ cell ราคา)
    - ไม่ re-render table ทั้งตาราง
- **Tab1,2 — เอา event Enter ออกจาก textfield รหัสสินค้า (2026-12-09)**: ผู้ใช้สั่ง "tab1,2 textfield รหัสสินค้า เอา event กดปุ่ม enter แล้วค้นหาออกไป" — แก้ JS (cache `?v=20261209d`):
  - **Tab1**: ลบ `$("p091ProductCode").addEventListener("keydown", ...)` — ไม่ค้นหาเมื่อกด Enter
  - **Tab2**: ลบ `$("p091PurchaseProductCode").addEventListener("keydown", ...)` — ไม่ค้นหาเมื่อกด Enter
  - **ผลลัพธ์**: กด Enter ในช่องรหัสสินค้า → ไม่ทำอะไร (ต้องคลิกที่ autocomplete dropdown เพื่อเลือกสินค้า)
- **Tab1 — ดึงหน่วยนับจากตาราง STK (2026-12-09)**: ผู้ใช้สั่ง "tab1 ตารางใหม่ colหน่วยนับ แก้ไขให้ ดึงจาก STK ได้ไหม" — แก้ JS + สร้าง API (cache `?v=20261209e`):
  - **สร้าง API ใหม่**: `api/p091_get_units.php` — ดึงชื่อหน่วยนับจากตาราง STK (STKuname1-5)
  - **เพิ่มตัวแปร**: `productUnits = []` — เก็บหน่วยนับที่โหลดมา
  - **แก้ `loadProduct()`**: โหลดหน่วยนับจาก API หลังโหลดข้อมูลสินค้า
  - **แก้ `renderNewRows()`**: สร้าง unit options จาก `productUnits` แทน hardcode
  - **แก้ `loadProduct()` mapping**: ใช้ `row.STPunit` (ID) แทน `row.STKuname` (ชื่อ)
  - **แก้ `saveButton`**: ส่ง `STPunit: String(row.unit)` โดยตรง (ไม่ต้องแปลงจากชื่อเป็น ID)
  - **ทดสอบ**: `p091_get_units.php` (vnos=10300000) → `{ok:true, units:[{ID:"1", Uname:"Set"}]}` ✅
  - **ผลลัพธ์**: หน่วยนับจะดึงจากฐานข้อมูลตามสินค้าแต่ละตัว (ตรงกับ C#)
- **Tab2 — ดึงหน่วยนับจากตาราง STK (2026-12-09)**: ผู้ใช้สั่ง "tab2 ตารางสินค้า colหน่วยนับ แก้ไขให้ ดึงจาก STK เหมือน ใน tab1" — แก้ JS (cache `?v=20261209f`):
  - **แก้ `loadPurchaseProduct()`**: โหลดหน่วยนับจาก API หลังโหลดข้อมูลสินค้า
  - **แก้ `renderPurchaseRows()`**: สร้าง unit options จาก `productUnits` แทน hardcode
  - **แก้ `loadPurchaseProduct()` mapping**: ใช้ `row.STPunit` (ID) แทน `row.STKuname` (ชื่อ)
  - **แก้ `saveButton`**: ส่ง `STPunit: String(row.unit)` โดยตรง (ไม่ต้องแปลงจากชื่อเป็น ID)
  - **ผลลัพธ์**: หน่วยนับใน Tab2 จะดึงจากฐานข้อมูลตามสินค้าแต่ละตัว (ตรงกับ Tab1 และ C#)
- **Tab1,2 — เพิ่มการยืนยันก่อนบันทึก (2026-12-09)**: ผู้ใช้สั่ง "tab1 ,2 ปุ่มบันทึก เมื่อคลิกมีการยืนยันก่อนบันทึกหรือไม่" → "ใช่ เพิ่มให้ที" — แก้ JS (cache `?v=20261209g`):
  - **Tab1**: เพิ่ม `confirm("คุณต้องการ บันทึกใช่หรือไม่?")` ก่อนบันทึก
  - **Tab2**: เพิ่ม `confirm("คุณต้องการ บันทึกใช่หรือไม่?")` ก่อนบันทึก
  - **ผลลัพธ์**: ผู้ใช้ต้องกดยืนยันก่อนบันทึก (กด "ยกเลิก" → ไม่บันทึก) — ตรงกับ C#
- **Tab1,2 — เปลี่ยน confirm() เป็น modal สวยๆ (2026-12-09)**: ผู้ใช้สั่ง "Tab1,2 การยืนยันก่อนบันทึก เปลี่ยนจาก showToast มาเป็น modalให้ดูสวยๆ ดีกว่า" — แก้ JS (cache `?v=20261209h`):
  - **สร้าง modal HTML**: `#p091ModalBackdrop` + `#p091Modal` (หัวข้อ, ข้อความ, ปุ่ม ยกเลิก/บันทึก)
  - **เพิ่ม CSS**: `.p091-modal-backdrop`, `.p091-modal`, `.p091-modal-btn` (gradient, shadow, hover effect)
  - **เพิ่ม JS functions**: `showModal(title, message, callback)`, `hideModal()`
  - **แก้ `p091SaveButton`**: แทนที่ `confirm()` ด้วย `showModal()` — callback = บันทึกข้อมูล
  - **แก้ `p091PurchaseSaveButton`**: แทนที่ `confirm()` ด้วย `showModal()` — callback = บันทึกข้อมูล
  - **ผลลัพธ์**: แสดง modal สวยๆ แทน `confirm()` — ผู้ใช้กด "บันทึก" → บันทึก, "ยกเลิก" → ไม่บันทึก
- **Tab2 — เปลี่ยนข้อความปุ่มบันทึกเป็นภาษาไทย (2026-12-09)**: ผู้ใช้สั่ง "tab2 ปุ่ม save แก้ไข text เป็น บันทึก" — แก้ JS (cache `?v=20261209i`):
  - **แก้ `p091PurchaseSaveButton`**: เปลี่ยนข้อความจาก "SAVE" → "บันทึก"
  - **ผลลัพธ์**: ปุ่มบันทึกใน Tab2 แสดงข้อความ "บันทึก" (ตรงกับ Tab1)
- **Tab1 — ตรวจสอบแถวในตารางก่อนแสดง modal (2026-12-09)**: ผู้ใช้สั่ง "tab1 ปุ่มบันทึก ควรตรวจสอบแถวในตารางก่อน ค่อยแสดง modal ยืนยัน" — แก้ JS (cache `?v=20261209j`):
  - **เพิ่มการตรวจสอบ**: `validRows = workingData.new.filter(row => row.price > 0)` — นับแถวที่มีราคา > 0
  - **ตรวจสอบ 1**: ถ้าไม่มีแถวที่มีราคา > 0 → แสดง toast "ไม่มีแถวที่มีราคา > 0 — กรุณากรอกราคาก่อนบันทึก" → ไม่แสดง modal
  - **ตรวจสอบ 2**: ถ้ามีราคาติดลบ → แสดง toast "พบราคาติดลบ — กรุณาแก้ไขราคาให้ถูกต้อง" → ไม่แสดง modal
  - **ผลลัพธ์**: ตรวจสอบข้อมูลก่อนแสดง modal — ถ้าข้อมูลไม่ถูกต้องจะไม่แสดง modal
- **ยังไม่ได้ตั้ง status = ready** — รอผู้ใช้ประกาศ "P091 พร้อมใช้งาน"

## P125 Update การจัดส่ง — 4 tabs (ขึ้นของแล้ว/ยังไม่ส่งของ/ส่งของไม่ได้/ส่งของแล้ว) + API แยก (2026-12-04)
- ผู้ใช้สั่ง "หน้าต่อไป P125 คัดลอกมาจาก P123 ได้เลย - P125 มี API แยกเป็นของตัวเอง - P125 มี 4 tab ดังนี้"
- C# อ้างอิง: `frm_ChangeBill_PrepDelivery.cs` — "Update การจัดส่ง"
  - tab1 ขึ้นของแล้ว: 65→68, 67→68 (desc="จัดส่ง-ขึ้นของแล้ว") · รหัส 1597
  - tab2 ยังไม่ส่งของ: 65→67 (desc="จัดส่ง-ยังไม่ส่งของ") · รหัส 6539
  - tab3 ส่งของไม่ได้: 68→67 (desc="จัดส่ง-ส่งของไม่ได้") · รหัส 7573
  - tab4 ส่งของแล้ว: 65→70, 68→70 (desc="จัดส่ง-ส่งของแล้ว") · รหัส 5371
- `assets/js/p125-update-delivery.js` (`window.P125UpdateDelivery = { mount }`, cache `?v=20261204a`): copy โครง P123 + เพิ่ม 4 tabs — แต่ละ tab มีรหัสผ่านต่างกัน, Enter = check + บันทึกทันที, remark ตาม tab, ฟุตเตอร์ "สถานะใหม่" ตาม tab
- **API แห่ง P125**: `api/p125_check.php` (POST `{connectionId, vnos, change}` — check status + บิลซ้ำ) + `api/p125_save_batch.php` (POST `{connectionId, vnosList, change, desc}` — loop INSERT log (CREATE_BY='WEB-P125') + UPDATE MIH) — PHP 7.3 (ห้าม fn())
- `portal.js` (cache `?v=20261204b`): renderer P125 (`#p125Root`, กลุ่มจัดส่ง/รายการระดับจัดส่ง) + mount `window.P125UpdateDelivery`; `index.php` เพิ่ม `<script src="assets/js/p125-update-delivery.js?v=20261204a">`
- ทดสอบ curl: `p125_check.php` (change=68) = `{ok,found,status:"65"}` / `{ok,found,status:"68",duplicate:...}` ✓ · `p125_save_batch.php` = 65→68 สำเร็จ (log status='65', desc="จัดส่ง-ขึ้นของแล้ว") ✓ · ทดสอบเขียน DB ถูกกลับค่าเดิมแล้ว (status คืน 65, log_rows 0)
- ทดสอบ browser: gate รหัส 1597 = เปิด tab1 "ขึ้นของแล้ว" ✓ · Enter `COD76912-0009` (status 65) = "Success" + footer "บันทึก COD76912-0009 เรียบร้อยแล้ว" ✓ · DB test row ถูกกลับค่าเดิมแล้ว
- **Tab1 เพิ่ม 3 dropdown fields (2026-12-04)**: ผู้ใช้สั่ง "P125 Tab1-ขึ้นของแล้ว เพิ่ม Dropdown 3 field" — เพิ่ม `api/p125_dropdown_data.php` (GET/POST `{connectionId}` → คืน `{ok, cars:[{id,CarID}], drivers:[{id,empName}]}`) + JS เพิ่ม 3 select fields ใน tab1:
  - ทะเบียนรถ: `SELECT id,CarID FROM BI_CUBE.dbo.tb_CarID` (DisplayMember=CarID, ValueMember=id)
  - พนักงานขับรถ: `SELECT id,empName FROM BI_CUBE.dbo.tb_empDriver` (DisplayMember=empName, ValueMember=id)
  - รอบที่: fixed values 1,2,3,4,5
  - Validation: tab1 ต้องเลือกทั้ง 3 dropdown ก่อนบันทึก (toast "กรุณาเลือก...")
  - Dropdowns แสดงเฉพาะ tab1 (ขึ้นของแล้ว) — ซ่อนใน tab2/3/4
  - ทดสอบ: dropdown โหลด 10 cars + 12 drivers + 5 rounds ✓ · validation ทำงาน ✓ · บันทึกสำเร็จเมื่อเลือกครบ ✓ · DB ทดสอบกลับค่าเดิมแล้ว (cache `?v=20261204b`)
- **เพิ่ม 3 ฟีเจอร์จาก C# (2026-12-04)**: ผู้ใช้สั่ง "เพิ่มทั้ง 3 ฟีเจอร์" (saveShipment, MIHdelvDate, MIHref3) — แก้ `api/p125_save_batch.php` รับพารามิเตอร์เพิ่ม `tab`, `carID`, `driverID`, `round`:
  - **Tab 1 (loaded)**: 
    - 65→68: UPDATE `MIHdelvDate` + `MIHref3='[DriverName][yyyy-MM-dd]'` + INSERT `tb_ShipmentLog`
    - 67→68: UPDATE `MIHref3` เท่านั้น (ไม่อัปเดต MIHdelvDate) + INSERT `tb_ShipmentLog`
  - **Tab 4 (sent)**:
    - 65→70: UPDATE `MIHdelvDate`
  - JS ส่งพารามิเตอร์เพิ่มตาม tab (Tab 1 = carID/driverID/round, Tab 4 = tab="sent")
  - ทดสอบ curl: Tab 1 (65→68) = status=68, MIHdelvDate=2026-12-08 16:12:13, MIHref3=กสิน[2026-12-08], tb_ShipmentLog: car=81-5565, driver=กสิน, round=1 ✓ · Tab 4 (65→70) = status=70, MIHdelvDate=2026-12-08 16:12:21 ✓ · DB ทดสอบกลับค่าเดิมแล้ว (cache `?v=20261204c`)
- **Status = ready** — ผู้ใช้ประกาศ "P125 พร้อมใช้งาน" (2026-12-08): ตั้ง `data/modules.php` P125 status ready

## P060 ส่งบิลให้สโตร์ — copy จาก P018, 4 tabs + API แยกของตัวเอง + รหัสผ่านต่างกันต่อ tab (2026-12-03)
- ผู้ใช้สั่ง "หน้าต่อไป P060 คัดลอกจาก P018 ได้เลย P060 มี API แยกเป็นของตัวเอง — 4 TAB คล้ายกันและมีรหัสผ่านที่ต่างกัน: tab1 ส่งบิลให้สโตร์ (รหัสผ่าน=1379, status 60→61) · tab2 ส่งบิลโรงงาน (รหัสผ่าน=3917, status 2→62) · tab3 ส่งบิล MarketPlace (รหัสผ่าน=2648, status 27→61) · tab4 ส่งบิลห้าง (รหัสผ่าน=1904, status 22→61)"
- `assets/js/p060-bill-send.js` (`window.P060BillSend = { mount }`, cache `?v=20261203a`): copy โครง P018 — 4 tabs: **ส่งบิลให้สโตร์ / ส่งบิลโรงงาน / ส่งบิล MarketPlace / ส่งบิลห้าง**, status เป้าตาม tab (61/62/61/61) + remark + ฟุตเตอร์ "สถานะใหม่" ตาม tab
- **API แห่ง P060**: สร้าง `api/p060_check.php` (POST `{connectionId, vnos, change}` — check status + บิลซ้ำ) + `api/p060_save_batch.php` (POST `{connectionId, vnosList, change, desc}` — loop INSERT log (CREATE_BY='WEB-P060') + UPDATE MIH SET MIHstatus) — PHP 7.3 (ห้าม fn()) · JS P060 สัง่ `p060_check.php` / `p060_save_batch.php`
- **รหัสผ่านต่างกันต่อ tab**: `gateCodes = {1379:store, 3917:factory, 2648:marketplace, 1904:hang}` — gate modal ขึ้นตอนเปิดหน้า; ก่อนผ่านรหัส tabs/workspace ซ่อน; รหัสผิด = error; รหัสถูกต้อง = เปิด tab ตามรหัส + ห้ามสลับ tab
- `portal.js` (cache `?v=20261203a`): renderer P060 (`#p060Root`, กลุ่มลูกหนี้) + mount `window.P060BillSend`; `index.php` เพิ่ม `<script src="assets/js/p060-bill-send.js?v=20261203a">`
- **ชื่อโปรแกรม = "ส่งบิลให้สโตร์" (2026-12-03)**: ผู้ใช้ถาม "P060 ชื่อโปรแกรมทำไมเปลี่ยน" → "ใช้ชื่อเดิม P060 ส่งบิลให้สโตร์" — เปลี่ยน `data/modules.php` P060 name เป็น "ส่งบิลให้สโตร์" + titlebar/futter ใน `p060-bill-send.js` (cache `?v=20261203b`)
- ทดสอบ curl: `p060_check.php` (store, change=61) = `{ok,found,status:"60"}` ✓ · `p060_save_batch.php` (2 หัวนุชา status 60 + 1 หัววันเกา) = 2 บันทึกสำเร็จ + 1 "ไม่พบบิลนี้ใน MIH" ✓ · log row = CREATE_BY "WEB-P060" + status เดิม "60" ✓ · ทดสอบเขียน DB ถูกกลับค่าเดิมแล้ว (status คืน 60, log_rows_left 0)
- ทดสอบ browser: gate (รหัสผิด = error, 1379 = tab สโตร์ + tabs disabled) ✓ · Enter ×2 = 2 แถว ✓ · ปุ่มบันทึก → modal ยืนยัน → "ใช่" = modal สรุป "บันทึกสำเร็จ 2 ใบ" + 0 ล้มเหลว + ตารางรีเซต "0 รายการ" ✓
- **ตรงตาม C# `frm_ChangeBill_ADS.cs` (2026-12-03)**: ผู้ใช้สั่ง "source c# ของ P060 demo\file_ref\Tailor_Made\AppChangeStatuusBill\frm_ChangeBill_ADS.cs วิเคราะห์ แล้วเปรียบเทียบ เพื่อเอาไปใช้ สอบถามก่อนลงมือทำ" — สอบถามแล้วผู้ใช้เลือก: (1) เพิ่มเช็ค "ยกเลิกแล้ว" (status=1 + MIHcancel=-1) (2) ใช้ desc "ธุรการ-" (3) เพิ่ม parse "vnos|netsum" + เช็คยอดเงิน — สรุป:
  - `api/p060_check.php`: SELECT `MIHstatus, MIHnetSUM, MIHcancel` + เช็ค `netsum_mismatch` (MIHnetSUM != netsum → "ยอดเงินไม่ตรงกัน") + เช็ค `cancelled` (status=1 + MIHcancel=-1 → "ยกเลิกแล้ว") + รับรูปแบบ `vnos|netsum` (QR code)
  - `assets/js/p060-bill-send.js`: parse `|` ในช่องเลขที่ (vnos = ก่อน `|`, netsum = หลัง `|`) + ส่ง `netsum` ไป API + แสดงผล "ยกเลิกแล้ว" / "ยอดเงินไม่ตรงกัน" (cache `?v=20261203c`)
  - desc log = "ธุรการ-ส่งบิล..." (ตรงตาม C#) — JS `tabDesc` + API default
  - ทดสอบ curl: netsum ผิด = `netsum_mismatch:true` · netsum ถูก = ไม่มี flag · ยกเลิก = `cancelled:true` · QR `vnos|netsum` = parse ผ่าน API ✓
  - ทดสอบ browser: `IVF6711-0231|999` = "ยอดเงินไม่ตรงกัน" · `IVN6710-0061` = "ยกเลิกแล้ว" · `IVN6712-4374` = 1 แถว + "Success" ✓ (ไม่มีการเขียน DB — check เท่านั้น)
- **เอาปุ่มบันทึก/รีเซต/ตารางออก (2026-12-03)**: ผู้ใช้สั่ง "P060 ไม่มีปุ่มบันทึก,รีเซต และไม่มีตารางรายการใบสำคัญ เอาออก" — ตัด `.p060-action-bar` (ปุ่มบันทึก+รีเซต) + `.p060-history-card` (ตาราง) + modal ยืนยัน + modal สรุป (ไม่ถูกเรียกแล้ว) + CSS/JS ที่เกี่ยวกัน — **Enter = check + บันทึกทันที** (ตรงตาม C# Chang_Status: UPDATE + INSERT log ในอ้อมเดียวกัน) (cache `?v=20261203d`)
  - ทดสอบ browser: ไม่มี saveBtn/resetBtn/historyCard ✓ · Enter `IVN6712-4374` = "Success" + footer "บันทึก ... เรียบร้อยแล้ว" ✓ · Enter ซ้ำ = "บิลซ้ำ" + modal log row 1 แถว ✓ · DB ถูกกลับค่าเดิม (status คืน 60, log_rows_left 0) ✓
- **รูปแบบช่องเลขที่ = "เลขที่ใบสำคัญ|ยอดเงิน" + functions แห่ง tab ตาม C# (2026-12-03)**: ผู้ใช้สั่ง "P060 เลขที่ใบสำคัญ มีแบบที่ถูกต้องคือ เลขที่ใบสำคัญ|ยอดเงิน เช่น IVVN6802-0891|100.00 ถ้าใส่รูปแบบไม่ถูกต้องให้แจ้งเตือน toast ทันที; เมื่อกด Enter ให้แยก (Split('|')) เป็น 2 ค่า (เลขที่, ยอดเงิน) เพื่อใช้ใน functions ตาม source C#: Chang_Status / Chang_Status2 / Chang_Status3 / Chang_Status4" — ทำแล้ว:
  - `assets/js/p060-bill-send.js` (cache `?v=20261203e`):
    - **validate ทันที**: listener `input` ที่ `#p060BillNo` (debounce 400ms) — ผิดรูปแบบ = toast "รูปแบบไม่ถูกต้อง — ใช้ 'เลขที่ใบสำคัญ|ยอดเงิน' (เช่น IVVN6802-0891|100.00)"
    - **Enter = Split('|')**: `checkStatus()` แยก `vnos` (ก่อน `|`, uppercase) + `netsum` (หลัง `|`) แล้วส่งไป API
    - **4 functions ตาม C#**: `changStatus(vnos, netsum)` (tab1 สโตร์ 60→61) · `changStatus2` (tab2 โรงงาน 2→62) · `changStatus3` (tab3 MarketPlace 27→61) · `changStatus4` (tab4 ห้าง 22→61) — ทั้ง 4 เรียก `runTabCheck(tab, vnos, netsum)` (check → status ปติ = save ทันที)
  - ทดสอบ browser: type "ABC" = toast "รูปแบบไม่ถูกต้อง..." (show=true) ✓ · type "IVVN6802-0891|100.00" = ไม่มี toast ✓ · Enter `IVF6711-0231|1040` = "Success" + footer "บันทึก ... เรียบร้อยแล้ว" ✓ · DB test row ถูกกลับค่าเดิม (status คืน 60, log row ล้างหมด) ✓
- **Validate = ต้องมี "|" ในข้อความ (2026-12-03)**: ผู้ใช้สั่ง "P060 textfield check Validate ไม่ถูกต้อง ต้องมี | ในข้อความ" — เปลี่ยนจาก regex รูปแบบเต็ม เป็นเช็ค `trimmed.indexOf("|") === -1` → toast "ต้องมี \"|\" ในข้อความ — ใช้ \"เลขที่ใบสำคัญ|ยอดเงิน\" (เช่น IVVN6802-0891|100.00)" (cache `?v=20261203f`)
  - ทดสอบ browser: type "ABC" (ไม่มี `|`) = toast "ต้องมี \"|\" ในข้อความ..." (show=true) ✓ · type "IVVN6802-0891|100.00" (มี `|`) = ไม่มี toast ✓
- **Enter = Validate "ต้องมี | เพื่อนำมา Split" (2026-12-03)**: ผู้ใช้สั่ง "P060 textfield check Validate ต้องมี | ในข้อความ เพื่อนำมา Split ถ้าไม่พบให้แจ้งเตือน แล้วหยุดการทำงาน" — เพิ่ม guard ใน `checkStatus()`: `raw.indexOf("|") === -1` → `setError` + `showToast` + `return` (หยุด, ไม่เรียก API) (cache `?v=20261203g`)
  - ทดสอบ browser: "ABC" + Enter = status "ต้องมี \"|\" ในข้อความ" + footer "ไม่สามารถบันทึกเอกสารได้" (หยุดการทำงาน) ✓ · "IVF6711-0231|1040" + Enter = "Success" + footer "บันทึก IVF6711-0231 เรียบร้อยแล้ว" ✓ · DB test row ถูกกลับค่าเดิม (status 60, log61 = 0) ✓
- **ตัวอักษรเตือน = "รูปแบบไม่ถูกต้อง" (2026-12-03)**: ผู้ใช้สั่ง "การแจ้งเตือน status 'ต้องมี \"|\" ในข้อความ' + toast 'ต้องมี \"|\" ในข้อความ' ให้เปลี่ยนเป็น 'รูปแบบไม่ถูกต้อง'" — เปลี่ยนข้อความ status + toast ทั้ง 2 ชุด (input-time toast + Enter guard) เป็น "รูปแบบไม่ถูกต้อง" (cache `?v=20261203h`)
  - ทดสอบ browser: input "ABC" = toast "รูปแบบไม่ถูกต้อง" (show=true) ✓ · Enter = status "รูปแบบไม่ถูกต้อง" + footer "ไม่สามารถบันทึกเอกสารได้" (หยุดการทำงาน) ✓
- **placeholder ช่องเลขที่ = "เลขที่ใบสำคัญ|ยอดเงิน" (2026-12-03)**: ผู้ใช้สั่ง "P060 textfield ใส่ placeholder เลขที่ใบสำคัญ|ยอดเงิน" — เพิ่ม `placeholder="เลขที่ใบสำคัญ|ยอดเงิน"` ที่ `#p060BillNo` (cache `?v=20261203i`)
  - ทดสอบ browser: `document.querySelector('#p060BillNo').placeholder` = "เลขที่ใบสำคัญ|ยอดเงิน" ✓
- **Status = อยู่ระหว่างพัฒนา** — entry `data/modules.php` P060 (badge "Status") ยังไม่ตั้ง status; จะตั้ง ready เมื่อผู้ใช้ประกาศ "P060 พร้อมใช้งาน"
- หมายเหตุ: tab "ส่งบิลห้าง" (status 22) ยังไม่มีข้อมูล status 22 ใน MIH (count 0) — ไม่มีแถวทดสอบ; โค้ดเดียวกับ tab อื่นๆ (status เป้า 61)
- ผู้ใช้สั่ง "หน้าต่อไป P113 ดู demo ได้ที่ demo/P113-demo.html ทำแค่ UI เท่านั้น"
- `assets/js/p113-barcode-mrdiy.js` (`window.P113BarcodeMrdiy = { mount }`, cache `?v=20261124a`) — แปลงจาก demo ตรงตามต้นฉบับ (class เติม prefix `p113-`, CSS inject ครั้งเดียว `#p113Styles`):
  - titlebar 48px "▥ Barcode Mr.DIY" (ไม่มีปุ่ม × — ตามแบบ P132 ที่ผู้ใช้ไม่ต้องการ)
  - form-area พื้น `#e1fbfc`: form-card 410px (Code text 30 ตัว / Packing number 2 ช่องคั่น "/" / Ctn number) + ปุ่ม Generate gradient 150×50
  - summary-bar: ข้อความ "สร้าง Barcode Label สำหรับ N กล่อง · Packing x/y" + chip รหัสสีฟ้า
  - preview-area พื้น `#94a3b8` สูง 610px: label-sheet 590×330 พื้นขาว (Code 47px / Packing 44px / Ctn 44px + แถบ barcode ทำด้วย `repeating-linear-gradient` 52px + เลขบาร์โค้ด letter-spacing 4px)
  - toolbar ลอยล่างกลาง: พิมพ์ / ก่อนหน้า / เลขหน้า / ถัดไป / ซูมออก / ซูมเข้า; toast มุมขวาล่าง
  - JS: submit → ตรวจ `packingCurrent > packingTotal` (toast error) แล้ว reset หน้า 1 + updatePreview; prev/next ตามจำนวน Ctn; ซูม 0.75–1.25 step 0.05 (`transform:scale`); พิมพ์ = clone label ไป `#p113PrintHolder` ที่ `body` แล้ว `window.print()` + cleanup (afterprint/3s) — เลี่ยงปัญหา ancestor มี transform
  - `@page A4 portrait margin 15mm`; responsive <700px (form ตั้ง, label ย่อ font 30px, แถว grid 82px)
  - demo มีบั๊ก `elements.toggleButton` (ไม่มีใน markup → TypeError ทำให้สคริปต์ demo ตายท้ายไฟล์) — โมดูลไม่พอร์ตส่วนนี้
- `portal.js` (cache `?v=20261124a`): renderer P113 (`#p113Root`) + mount `window.P113BarcodeMrdiy`
- ทดสอบ browser: mount OK (title/code 12345678900/carton 3/summary "3 กล่อง · Packing 2/5"/หน้า 1-3) · เปลี่ยน code 88501234567 + Packing 3/4 + Ctn 5 → submit = preview ตรง, หน้า 1/5, prev disabled · next ×2 = หน้า 3/5, ไปหน้าสุดท้าย = 5/5 next disabled · ซูมเข้า 2 ครั้ง = scale(1.1), ออก 4 ครั้ง = scale(0.9) · Packing 9/4 = toast error · ปุ่มพิมพ์ = `window.print()` ถูกเรียก 1 ครั้ง + holder ที่ body มี clone · วัดฝั่ง demo: "Packing :" สูง 70px (ตัด 2 บรรทัด) — โมดูลได้ผลเดียวกัน
- **Status = อยู่ระหว่างพัฒนา (UI only)** — ยังไม่มี API, ยังไม่ตั้ง status ใน `data/modules.php`
- **Status = ready** — ผู้ใช้ประกาศ "P113 พร้อมใช้งาน" (2026-11-25); ตั้ง `data/modules.php` P113 status ready (กลุ่มฝ่ายขาย)
- **P113 เอา Barcode ออกจากรายงาน (2026-11-24)**: ผู้ใช้สั่ง "รายงาน ไม่มี Barcode เอาออก" — ตัด `.p113-barcode-visual` (แถบเส้น `repeating-linear-gradient`) + `.p113-barcode-number` (`#p113BarcodeNumber`) ออกจาก label + ตัด CSS/JS ที่อ้างถึง; label เหลือ Code / Packing / Ctn · ทดสอบ: visual 0, number 0, submit ยังอัปเดต preview/หน้าได้ปกติ (cache `?v=20261124b`)
- **P113 นำสเปซจาก C# มาใช้ (2026-11-24)** — อ่าน `demo/file_ref/Tailor_Made/AppStickerMrDIY/frm_StickerMrDIY.cs` + `.Designer.cs`:
  - **C# ทำอะไร**: ฟอร์ม 984×661 (panel4 การ์ด 348×159, ปุ่ม Generate 120×50, panel3 = `axAcroPDF` แสดง PDF), `btn_generate_Click` ตรวจ `txt_cnt` ว่าง → "โปรดระบุจำนวน" / `<= 0` → "โปรดระบุจำนวน มากกว่า 0" แล้วสร้าง PDF `ReportFile/Report_StickerMrDIY.pdf` (iTextSharp) โหลดเข้า viewer ที่ zoom 100
  - **สเปซสติกเกอร์**: หน้า `Rectangle(282f, 210f)` (10×7 ซม.) margin 0/0/1/1 · ตาราง 3 คอลัมน์ `TotalWidth 270` widths `70/20/180` · ต่อ 1 ดวง = 3 แถว `FixedHeight 60f` (colspan: Code/Packing/Ctn label + value) · ขอบล่าง value 1f · ฟอนต์ Helvetica 20 (label) / 30 (value) · วน `i = 1..cnt` → **cnt หน้า = cnt ดวง**, ไม่มีบาร์โค้ด
  - **ค่าที่พิมพ์**: Code = txt_code (MaxLength 11), Packing = `innerPacking + "/" + AllPacking` (MaxLength 5), Ctn = `i + " / " + cnt` (txt_cnt default "1", MaxLength 5); `fontSara20/30` ประกาศไว้แต่ไม่ถูกใช้
  - **นำมาใช้ใน P113 web**: label sheet = `282pt × 210pt` (วัด 376×280px), แถว `60pt` (80px), grid ต่อแถว `70pt 200pt` / `90pt 180pt` / `70pt 200pt` (ตรงกับ 70/20/180), ฟอนต์ 20pt/30pt, Helvetica/Arial; `maxlength` 11 (code) + `max` 99999 (ช่องตัวเลข), default Ctn = 1, ไม่บังคับ `required` (validate เองเป็นภาษาไทยตาม C#)
  - **พิมพ์**: `@page{size:282pt 210pt;margin:0}` + `body>*{display:none}` เหลือ `#p113PrintHolder` (แปะที่ body), clone label ต่อหน้า i/cnt แล้ว `break-after:page`; ตรวจด้วย `Page.printToPDF` = **4 หน้า, MediaBox 0 0 282 210** ตรงจำนวน Ctn
  - หมายเหตุ: `visibility:hidden` ไม่พอ (content ยังกินพื้นที่ → เกิน 1 หน้าเปล่า) ต้องใช้ `display:none` (cache `?v=20261124f`)
- **P113 ให้รายงานแสดงตอนเปิด + require ค่า (2026-11-24)**: ผู้ใช้แจ้ง "เปิดหน้า P113 ไม่มีรายงานแสดง" และ "require Code, Packing และ Ctn มากกว่า 0"
  - ใส่ค่าเริ่มต้นใน markup: Code `12345678900` (maxlength 11), Packing `1/1`, Ctn `1` → เปิดหน้ามีสติกเกอร์แสดงทันที (เดิมว่างเพราะค่าเริ่มต้นเป็นค่าว่างตาม C#)
  - ผูก `input` listener ทั้ง 4 ช่อง → `updatePreview()` อัปเดตรายงานทันทีขณะพิมพ์ (ไม่ต้องกด Generate)
  - validate ตอน submit: Code ว่าง → "โปรดระบุ Code" · Packing ว่าง → "โปรดระบุ Packing" · Packing ≤ 0 → "Packing ต้องมากกว่า 0" · Ctn ว่าง → "โปรดระบุจำนวน" · Ctn ≤ 0 → "โปรดระบุจำนวน มากกว่า 0" · Packing current > total → guard เดิม
  - ทดสอบ: เปิดหน้า = Code 12345678900 / 1/1 / 1-1 ✓; เคสผิดทั้ง 4 แบบขึ้น toast ตรง ✓; กรอกถูก = 2/5, 1/3 ✓; พิมพ์ Code ใหม่ = preview/chip อัปเดตทันที ✓ (cache `?v=20261124g`)
- **P113 เอา mock data ออก (2026-11-24)**: ผู้ใช้สั่ง "เอา mock data ออกไปเลย" — ตัดค่าเริ่มต้น Code `12345678900` และ Packing `1/1` ออก (ช่องว่างทั้งหมด) เหลือเฉพาะ Ctn = 1 ตาม default ของ C#; summary ตัด "· Packing x/y" เมื่อยังไม่กรอก; เปิดหน้ายังเห็นสติกเกอร์เปล่า (sheet 280px) + พิมพ์แล้วอัปเดตทันที; validate ยังทำงาน (Code ว่าง = "โปรดระบุ Code") (cache `?v=20261124h`)
