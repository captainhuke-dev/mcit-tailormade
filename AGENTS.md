# AGENTS.md — ข้อตกลงสำหรับ AI (ไฟล์แรกที่ session ใหม่ต้องอ่าน)

## 0. คำตอบด่วน (สองคำถามที่ session ใหม่ต้องตอบได้)

**"จะเพิ่มโมดูลต้องแตะจุดไหน?"** → 4 จุด: `assets/js/p<id>-<name>.js` (IIFE + `window.P<id>Name = { mount }`) → `portal.js` (branch + mount) → `index.php` (`<script>` ก่อน portal.js) → `data/modules.php` (status ready เมื่อผู้ใช้ยืนยันเท่านั้น) — รายละเอียด §3

**"ตรวจงานยังไง?"** → ในโคลนนี้: `php tools/check.php` (exit 0 = ผ่าน) · ทดสอบจริงที่เครื่อง AppServ (curl API + browser CDP) — ดู `docs/HANDOFF.md` §3.6 · ถ้าเขียน DB ต้องกลับค่าเดิม — รายละเอียด §7

## 1. ภาพรวม repo

ERP portal "TailorMade_web" — PHP API + Vanilla JS SPA (ไม่มี framework) พอร์ตแอป C# WinForms เป็นเว็บ
**โคลนนี้คือ MIRROR**: ไม่มี dev server ไม่มี DB (`data/connections.json` ถูก gitignore และไม่มีในโคลน) — ในโคลนทำได้เฉพาะ static check; ทดสอบจริงที่เครื่อง AppServ (`C:\AppServ\www\TailorMade_web` → `http://localhost:8080/TailorMade_web`)

## 2. ข้อจำกัด stack (สำคัญ)

- **API PHP ต้องรองรับ PHP 7.3** — ห้าม arrow function `fn()`, `??=`, `?->`, `match`, enum, readonly, attributes
  (Apache รัน PHP 8.3 แต่ `php` ใน git-bash CLI = 7.3 — โค้ดต้องรันได้ทั้งสองเครื่อง)
- **Vanilla JS ไม่มี framework/build** — โมดูลเป็น IIFE, CSS inject ใน `mount()`, ไม่ใช้ CDN (รัน offline)
- **Cache-bust ทุก `<script>`/`<link>`** ด้วย `?v=YYYYMMDDx` — เพิ่มตัวอักษร (a, b, c…) เมื่อแก้ไฟล์เดิมในวันเดียวกัน

## 3. กายวิภาคโมดูล — จุดลงทะเบียน 4 ที่ (เมื่อเพิ่มโมดูลใหม่ Pxxx)

1. `assets/js/p<id>-<name>.js` — IIFE exposing `window.P<id>Name = { mount }` (**ถ้าไม่ expose จะ mount เงียบ**)
2. `assets/js/portal.js` — 2 จุด: branch ใน `renderProgramPage` (breadcrumb + `<div id="p<id>Root">`) + mount ใน `bindPageEvents` (`window.P<id>Name.mount(root)`)
3. `index.php` — `<script src="assets/js/p<id>-<name>.js?v=...">` **ก่อน** `portal.js`
4. `data/modules.php` — entry ของ program (**grep ก่อน — program อาจอยู่ใน 2 groups ต้องแก้ทุก occurrence**) — เพิ่ม `"status" => "ready"` เมื่อผู้ใช้ยืนยันเท่านั้น

API: `api/p<id>_*.php` — `require lib/db.php`, `getDb($connId)`, JSON out, **ป้องกัน PHP warning รั่ว** (รีด row key ที่ไม่อยู่ใน SELECT = warning → JSON พัง — ใช้ `?? ''` / `?? 0`)

ตัวอย่างจริง — การลงทะเบียน P036 (รับบิลจากบัญชี):
1. `assets/js/p036-bill-from-account.js` → `window.P036BillFromAccount = { mount }`
2. `portal.js` → branch `#p036Root` + `window.P036BillFromAccount.mount(root)`
3. `index.php` → `<script src="assets/js/p036-bill-from-account.js?v=20261202b"></script>`
4. `data/modules.php` → P036 (กลุ่มสินเชื่อ/บัญชี) + `"status" => "ready"`

## 4. ข้อตกลง API

- POST `{connectionId, ...}` → `{ok: bool, ...}` (error ก็ต้อง `{ok:false, ...}` — ห้าม HTML/warning รั่ว)
- `connectionId` มาจาก `data/connections.json` — เช่น `c1788406814359` = MAC5 (SQL Server 192.168.0.10)
- ไฟล์ password ใน `data/connections.json` — **อย่า leak ไปภายนอก**

## 5. Pattern ที่ใช้บ่อย (สรุป — รายละเอียดใน `docs/HANDOFF.md` §3)

- **Pager**: แถวล่างตาราง, client-side 15/หน้า (PAGE_SIZE=15), hide เมื่อ pages ≤ 1
- **Fullscreen overlay**: fixed inset:0 z-index 10000 — ปิดด้วย X / backdrop click / Esc
- **Print report**: ต้องเป็น .php (ไม่ execute `<?= ?>` ใน .html) — A4 ขาวดำ, วันที่ พ.ศ., "หน้า x/y" วัดจาก DOM
- **Gate modal**: รหัสผ่านต่อ tab สำหรับโมดูลเปลี่ยนสถานะบิล (P018/P036/P060/P123/P125) — ก่อนผ่านรหัส tabs/workspace ซ่อน
- **ตระกูลโมดูลเปลี่ยนสถานะบิล** (P018/P036/P060/P123/P125): แต่ละโมดูลมี `api/p<id>_check.php` + `api/p<id>_save_batch.php` ของตัวเอง — Enter = check + บันทึกทันที (ไม่มีปุ่มบันทึก), log INSERT `tb_ChangeStatusBill_log` (CREATE_BY='WEB-P<id>'), รหัส gate อยู่ในการสั่งผู้ใช้/บันทึกงาน — อย่าเผยแพร่

## 6. กับดักภาษาไทย (สำคัญมาก)

- คำ "สินค้า" ต้องใช้ SARA I `0E34` (0E2A 0E34 0E19) — ห้าม `0E37` (SARA U)
- **Tone mark พังได้ผ่าน patch tool** — verify codepoint หลังแก้; ถ้าพังให้เขียนทั้งบรรทัดใหม่
- วันที่ user-facing = พ.ศ. (+543) แต่ SQL Server เก็บ ค.ศ.
- git-bash + Thai: `python -c` / heredoc พัง — ใช้ `write_file` + `node script.js`

## 7. วิธีตรวจงาน

- **ในโคลนนี้ (mirror)**: `php tools/check.php` — syntax check ทุก API + JS (exit 0 = ผ่าน)
- **ทดสอบจริง**: ที่เครื่อง AppServ — curl API + browser CDP (ดู pattern ใน `docs/HANDOFF.md` §3.6)
- **ถ้าต้องเขียน DB ตอนทดสอบ: ต้องกลับค่าเดิมเสมอ (restore)** และรายงานผลในบันทึกงาน

## 8. ที่อยู่ที่ของสเปก

สเปก C# ต้นฉบับของทุกโมดูลอยู่ใน `demo/file_ref/Tailor_Made/...` บนเครื่อง AppServ — โฟลเดอร์นี้ **ไม่อยู่ใน repo** (gitignore) และไม่มีในโคลนนี้
เมื่อต้องการอ่านสเปกให้ขอผู้ใช้เพิ่มโฟลเดอร์ `C:\AppServ\www\TailorMade_web\demo` เข้า session

## 9. แผนผังเอกสาร

| ไฟล์ | หน้าที่ |
|---|---|
| `AGENTS.md` (ไฟล์นี้) | ข้อตกลง + วิธีทำงานสำหรับ AI |
| `docs/HANDOFF.md` | ความรู้ถาวร + patterns + pitfalls |
| `docs/PLAN.md` | แผนงาน / สถานะโมดูล |
| `docs/log/YYYY-MM.md` | บันทึกงานรายวัน (append-only) |
| `data/modules.php` | **แหล่งความจริงของสถานะโมดูล** |
| `menu_map.txt` | แผนเมนูเต็ม P001–P132+ |

## 10. สิ่งที่ต้องห้าม

- ห้ามประกาศสถานะโมดูลนอก `data/modules.php` — เอกสารอื่น (รวม `docs/PLAN.md`) สะท้อนเท่านั้น
- ห้าม leak เนื้อหา `data/connections.json` (รหัสผ่าน) ไปภายนอก
- ห้ามใช้ CDN / ไลบรารีภายนอกใน JS โมดูล (ต้องรัน offline)
- ห้ามเขียน DB ตอนทดสอบโดยไม่กลับค่าเดิม (restore) แล้วรายงานผล
- ห้ามแก้บรรทัดเดิมใน `docs/log/YYYY-MM.md` (append-only)