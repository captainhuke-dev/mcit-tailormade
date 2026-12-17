# TailorMade_web ERP Portal — เอกสารองค์ความรู้ (Handoff)

> สรุปงานทั้งหมดรายวัน เพื่อให้ AI อื่น (เช่น ChatGPT) เข้ามาทำงานต่อได้
> วันที่สรุป: 11/09/2026 (พ.ศ. 2569)

> **See docs/PLAN.md for roadmap. See docs/log/ for work history. See AGENTS.md for AI conventions.**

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

> **Module status:** read from `data/modules.php` (source of truth). Roadmap: `docs/PLAN.md`. Work history: `docs/log/`.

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

## 5. Reference files
- `demo/P032_demo.html`, `demo/P033_demo.html`, `demo/P115_Launcher_Pattern.html` — prototypes
- `docs/HANDOFF.md` — ไฟล์นี้
- Skill `thaimade-portal` (Hermes) — รายละเอียดเพิ่มเติม + references (p064-report-spec.md, tms-table.md, deb-table.md, edge_cdp_probe.js)
