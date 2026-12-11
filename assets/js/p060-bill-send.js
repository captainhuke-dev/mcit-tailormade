/* P060 — ส่งบิลให้สโตร์ (4 tabs: สโตร์/โรงงาน/MarketPlace/ห้าง, API แยกของตัวเอง)
 * UI copy จาก P018 (MAC-5 API):
 *   ช่องเลขที่ใบสำคัญ = ต้องมี "|" ในข้อความ (รูปแบบ "เลขที่ใบสำคัญ|ยอดเงิน", เช่น IVVN6802-0891|100.00) — ไม่มี "|" = toast เตือนทันที
 *   Enter = Validate ต้องมี "|" ในข้อความ (เพื่อนำมา Split) — ถ้าไม่พบ = แจ้งเตือนแล้วหยุดการทำงาน · พบ "|" = Split('|') แยก 2 ค่า (เลขที่, ยอดเงิน) แล้วเรียก function ตาม tab (ตรงตาม C#):
 *     tab1 สตร์ = Chang_Status(vnos, netsum) (status 60 → 61)
 *     tab2 โรงงาน = Chang_Status2(vnos, netsum) (status 2 → 62)
 *     tab3 MarketPlace = Chang_Status3(vnos, netsum) (status 27 → 61)
 *     tab4 ห้าง = Chang_Status4(vnos, netsum) (status 22 → 61)
 *   check (api/p060_check.php) → status ปติ = บันทึกทันที (api/p060_save_batch.php): INSERT log (CREATE_BY='WEB-P060') + UPDATE MIH — **ไม่มีปุ่มบันทึก/รีเซต/ตารางรายการใบสำคัญ** (ตรงตาม C# — check + save ในอ้อมเดียวกัน)
 *   status = เป้า (61/62) → บิลซ้ำ + modal record log · ยกเลิก (1 + cancel -1) → "ยกเลิกแล้ว" · ยอดเงินไม่ตรงกัน → "ยอดเงินไม่ตรงกัน" · อื่น ๆ → "ยังไม่พร้อมส่งบิล"
 *   เข้า P060 ได้ผ่านหน้าหลักเท่านั้น: เปิดหน้าจะเปิด modal รหัสผ่านให้ป้อน (1379/3917/2648/1904)
 *   หลังผ่านรหัส ไม่สามารถสลับ tab ไปมาได้
 */
(function () {
  "use strict";

  /* ---------- API (MAC-5) ---------- */
  var CONNECTION_ID = "c1788406814359"; // MAC5 (sqlserver, M5CM-AA-01)

  function apiPost(path, body) {
    return fetch("api/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ connectionId: CONNECTION_ID }, body || {}))
    }).then(function (r) { return r.json(); });
  }

  /* ---------- CSS (ค่าเดิมจาก demo, scope ใน .p060-app) ---------- */
  var CSS = [
    ".p060-app{--p060-primary:#2563eb;--p060-primary-dark:#1e40af;--p060-primary-soft:#eff6ff;--p060-success:#059669;--p060-success-soft:#ecfdf5;--p060-danger:#dc2626;--p060-danger-soft:#fef2f2;--p060-warning:#d97706;--p060-warning-soft:#fffbeb;--p060-text:#172033;--p060-muted:#64748b;--p060-border:#cbd5e1;--p060-bg:#f1f5f9;--p060-panel:#e0fbfc;--p060-white:#ffffff;--p060-radius:14px;--p060-shadow:0 14px 35px rgba(15,23,42,.12);",
    "width:min(100%,1300px);min-height:100vh;margin:0 auto;padding:22px;color:var(--p060-text);",
    "background:radial-gradient(circle at top left,rgba(37,99,235,.12),transparent 30%),var(--p060-bg);font-family:'Noto Sans Thai',sans-serif}",
    ".p060-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p060-app button,.p060-app input{font:inherit}",
    ".p060-app button{cursor:pointer}",
    ".p060-app button:focus-visible,.p060-app input:focus-visible{outline:3px solid rgba(37,99,235,.25);outline-offset:2px}",
    ".p060-app svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}",
    /* window */
    ".p060-window{overflow:hidden;border:1px solid #64748b;border-radius:var(--p060-radius);background:var(--p060-white);box-shadow:var(--p060-shadow)}",
    ".p060-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 9px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--p060-primary))}",
    ".p060-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p060-title-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    /* tabs */
    ".p060-tabs{display:flex;gap:3px;padding:14px 18px 0;border-bottom:1px solid var(--p060-border);background:var(--p060-panel);overflow-x:auto}",
    ".p060-tab{padding:8px 14px;color:#334155;border:1px solid transparent;border-bottom:0;border-radius:9px 9px 0 0;background:transparent;font-size:12px;font-weight:700;white-space:nowrap}",
    ".p060-tab:hover{background:rgba(255,255,255,.55)}",
    ".p060-tab.p060-active-tab{position:relative;color:var(--p060-primary-dark);border-color:var(--p060-border);background:#fff}",
    ".p060-tab.p060-active-tab::after{position:absolute;right:0;bottom:-1px;left:0;height:2px;background:#fff;content:''}",
    /* content */
    ".p060-workspace{min-height:590px;padding:24px;background:var(--p060-panel)}",
    ".p060-content-grid{display:grid;grid-template-columns:minmax(460px,1.35fr) minmax(360px,.85fr);gap:22px;align-items:start}",
    ".p060-left-column{display:flex;flex-direction:column;gap:14px}",
    ".p060-form-card,.p060-result-card{border:1px solid #64748b;background:rgba(255,255,255,.58)}",
    ".p060-form-card{padding:29px 35px}",
    ".p060-field-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:12px;align-items:center}",
    ".p060-field-row label{font-size:17px;font-weight:700;text-align:right}",
    ".p060-field-row input{width:100%;height:40px;padding:0 11px;color:#0f172a;border:1px solid #94a3b8;border-radius:5px;background:#fff;font-family:Arial,sans-serif;font-size:18px}",
    ".p060-field-row input:focus{border-color:var(--p060-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p060-result-card{min-height:160px;padding:26px 21px}",
    ".p060-result-content{display:flex;min-height:95px;align-items:center;gap:21px}",
    ".p060-result-label{color:#111827;font-family:Arial,sans-serif;font-size:33px;white-space:nowrap}",
    ".p060-result-value{color:#008b08;font-family:Arial,sans-serif;font-size:35px;line-height:1.15}",
    ".p060-result-value small{display:block;margin-top:4px;color:#008b08;font-size:32px}",
    ".p060-result-card.p060-error .p060-result-value,.p060-result-card.p060-error .p060-result-value small{color:var(--p060-danger)}",
    ".p060-remark{margin:2px 2px 0;color:#dc2626;font-size:11px;line-height:1.5}",
    ".p060-right-column{display:flex;flex-direction:column;gap:14px}",
    ".p060-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;color:#64748b;border-top:1px solid #94a3b8;background:rgba(255,255,255,.56);font-size:11px}",
    ".p060-footer strong{color:var(--p060-success)}",
    ".p060-toast{position:fixed;right:22px;bottom:22px;z-index:20;visibility:hidden;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p060-toast.p060-show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* modal บิลซ้ำ (C# frm_messageChangeStatusDuplicate) */
    ".p060-modal-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p060-modal-backdrop.p060-show{visibility:visible;opacity:1}",
    ".p060-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,420px);padding:22px 24px;color:var(--p060-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p060-modal.p060-show{visibility:visible}",
    ".p060-modal h3{margin-bottom:8px;color:#1e3a8a;font-size:15px}",
    ".p060-modal p{margin-bottom:10px;color:var(--p060-muted);font-size:12px}",
    ".p060-modal table{width:100%;border-collapse:collapse;font-size:12px}",
    ".p060-modal th{padding:7px 9px;color:#334155;border:1px solid var(--p060-border);background:#f1f5f9;font-size:11px;text-align:left}",
    ".p060-modal td{padding:7px 9px;border:1px solid #dbe3ef}",
    ".p060-modal-close{display:inline-flex;height:38px;align-items:center;justify-content:center;padding:0 18px;color:#334155;border:1px solid #94a3b8;border-radius:8px;background:linear-gradient(#fff,#e5e7eb);font-size:12px;font-weight:700}",
    "@media (max-width:850px){",
    "  .p060-app{padding:12px}",
    "  .p060-content-grid{grid-template-columns:1fr}",
    "  .p060-right-column{order:-1}",
    "}",
    "@media (max-width:550px){",
    "  .p060-workspace{padding:13px}",
    "  .p060-form-card{padding:20px 15px}",
    "  .p060-field-row{grid-template-columns:1fr;gap:6px}",
    "  .p060-field-row label{text-align:left}",
    "  .p060-result-content{align-items:flex-start;flex-direction:column;gap:8px}",
    "  .p060-result-label{font-size:25px}",
    "  .p060-result-value,.p060-result-value small{font-size:27px}",
    "  .p060-footer{align-items:flex-start;flex-direction:column}",
    "}",
    "/* ---------- modal รหัสผ่าน (เปิดอัตโนมัติเมื่อเปิดหน้า P060) ---------- */",
    ".p060-gate-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p060-gate-backdrop.p060-show{visibility:visible;opacity:1}",
    ".p060-gate-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,380px);padding:22px 24px;color:var(--p060-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p060-gate-modal.p060-show{visibility:visible}",
    ".p060-gate-modal h3{margin-bottom:10px;color:#1e3a8a;font-size:15px;font-weight:700}",
    ".p060-gate-modal input{width:100%;height:44px;padding:0 12px;background:#fff;border:1px solid #94a3b8;border-radius:8px;color:var(--p060-text);font-size:20px;letter-spacing:4px}",
    ".p060-gate-modal input:focus{border-color:var(--p060-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p060-gate-open{display:inline-flex;min-width:102px;height:44px;align-items:center;justify-content:center;margin-top:12px;color:#fff;border:0;border-radius:8px;background:var(--p060-primary);font-size:15px;font-weight:700}",
    ".p060-gate-open:hover{background:var(--p060-primary-dark)}",
    ".p060-gate-error{display:none;margin-top:10px;color:var(--p060-danger);font-size:12px}",
    ".p060-tab:disabled{cursor:not-allowed;opacity:.45}"
  ].join("\n");

  /* ---------- markup (โครงเดียวกับ demo) ---------- */
  var MARKUP = (
    '<section class="p060-window">' +
    '  <header class="p060-titlebar">' +
    '    <div class="p060-titlebar-title"><span class="p060-title-icon">✓</span>ส่งบิลให้สโตร์</div>' +
    '  </header>' +
    '  <nav class="p060-tabs" id="p060Tabs" style="display:none">' +
    '    <button class="p060-tab p060-active-tab" type="button" data-tab="store">ส่งบิลให้สโตร์</button>' +
    '    <button class="p060-tab" type="button" data-tab="factory">ส่งบิลโรงงาน</button>' +
    '    <button class="p060-tab" type="button" data-tab="marketplace">ส่งบิล MarketPlace</button>' +
    '    <button class="p060-tab" type="button" data-tab="hang">ส่งบิลห้าง</button>' +
    '  </nav>' +
    '  <div id="p060WindowContent" style="display:none">' +
    '    <section class="p060-workspace">' +
    '      <div class="p060-content-grid">' +
    '        <div class="p060-left-column">' +
    '          <form class="p060-form-card" id="p060BillForm">' +
    '            <div class="p060-field-row">' +
    '              <label for="p060BillNo">เลขที่ใบสำคัญ</label>' +
    '              <input id="p060BillNo" type="text" autocomplete="off" maxlength="30" placeholder="เลขที่ใบสำคัญ|ยอดเงิน">' +
    '            </div>' +
    '          </form>' +
    '          <section class="p060-result-card" id="p060ResultCard">' +
    '            <div class="p060-result-content">' +
    '              <div class="p060-result-label">Result :</div>' +
    '              <div class="p060-result-value">' +
    '                <span id="p060ResultDocument"></span>' +
    '                <small id="p060ResultStatus"></small>' +
    '              </div>' +
    '            </div>' +
    '          </section>' +
    '          <p class="p060-remark" id="p060RemarkText">' +
    '            ***หมายเหตุ  Status 70 =&gt; 75<br>' +
    '            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;หมายเหตุ  Status 23 =&gt; 75' +
    '          </p>' +
    '        </div>' +
    '        <aside class="p060-right-column"></aside>' +
    '      </div>' +
    '    </section>' +
    '    <footer class="p060-footer">' +
    '      <span id="p060FooterInfo">พร้อมส่งบิลให้สโตร์</span>' +
    '      <span>สถานะใหม่: <strong id="p060NewStatus">61</strong></span>' +
    '    </footer>' +
    '  </div>' +
    '  <div class="p060-modal-backdrop" id="p060DuplicateBackdrop"></div>' +
    '  <div class="p060-modal" id="p060DuplicateModal">' +
    '    <h3>บิลซ้ำ</h3>' +
    '    <p>พบการบันทึกการเปลี่ยน Status แล้ว</p>' +
    '    <table>' +
    '      <thead><tr><th>เลขที่ใบสำคัญ</th><th>วันที่บันทึก</th><th>เวลาบันทึก</th></tr></thead>' +
    '      <tbody id="p060DuplicateRows"></tbody>' +
    '    </table>' +
    '    <button class="p060-modal-close" id="p060DuplicateClose" type="button">ปิด</button>' +
    '  </div>' +
    '  <div class="p060-gate-backdrop" id="p060GateBackdrop"></div>' +
    '  <div class="p060-gate-modal" id="p060GateModal">' +
    '    <h3>กรุณาป้อนรหัสผ่าน</h3>' +
    '    <input id="p060GateCode" type="password" maxlength="4" autocomplete="off">' +
    '    <button class="p060-gate-open" id="p060GateOpen" type="button">เปิด</button>' +
    '    <p class="p060-gate-error" id="p060GateError">รหัสผ่านไม่ถูกต้อง</p>' +
    '  </div>' +
    '</section>'
  );

  var tabLabels = {
    store: "ส่งบิลให้สโตร์",
    factory: "ส่งบิลโรงงาน",
    marketplace: "ส่งบิล MarketPlace",
    hang: "ส่งบิลห้าง"
  };

  var tabRemarks = {
    store: "***หมายเหตุ  Status 60 =&gt; 61",
    factory: "***หมายเหตุ  Status 2 =&gt; 62",
    marketplace: "***หมายเหตุ  Status 27 =&gt; 61",
    hang: "***หมายเหตุ  Status 22 =&gt; 61"
  };

  var tabNewStatus = { store: "61", factory: "62", marketplace: "61", hang: "61" };

  var tabNewRecord = {
    store: { status: "60", change: "61" },
    factory: { status: "2", change: "62" },
    marketplace: { status: "27", change: "61" },
    hang: { status: "22", change: "61" }
  };

  var tabSourceStatuses = {
    store: ["60"],
    factory: ["2"],
    marketplace: ["27"],
    hang: ["22"]
  };

  // description = ชื่อ tab (บันทึกใน log row)
  var tabDesc = {
    store: "ธุรการ-ส่งบิลให้สโตร์",
    factory: "ธุรการ-ส่งบิลโรงงาน",
    marketplace: "ธุรการ-ส่งบิล MarketPlace",
    hang: "ธุรการ-ส่งบิลห้าง"
  };

  var toastTimer = null;

  function mount(root) {
    if (!document.getElementById("p060Styles")) {
      var style = document.createElement("style");
      style.id = "p060Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p060-app">' + MARKUP + '<div class="p060-toast" id="p060Toast"></div></div>';

    var activeTab = "store";

    function $(id) { return root.querySelector("#" + id); }

    function showToast(message) {
      var toast = $("p060Toast");
      toast.textContent = message;
      clearTimeout(toastTimer);
      toast.classList.add("p060-show");
      toastTimer = setTimeout(function () { toast.classList.remove("p060-show"); }, 1900);
    }

    function setSuccess(vnos, message) {
      $("p060ResultCard").classList.remove("p060-error");
      $("p060ResultDocument").textContent = vnos;
      $("p060ResultStatus").textContent = message || "Success";
      $("p060FooterInfo").textContent = "บันทึก " + vnos + " เรียบร้อยแล้ว";
    }

    function setError(vnos, message) {
      $("p060ResultCard").classList.add("p060-error");
      $("p060ResultDocument").textContent = vnos;
      $("p060ResultStatus").textContent = message;
      $("p060FooterInfo").textContent = "ไม่สามารถบันทึกเอกสารได้";
    }

    function changeTab(tab) {
      activeTab = tab;

      root.querySelectorAll(".p060-tab").forEach(function (btn) {
        btn.classList.toggle("p060-active-tab", btn.dataset.tab === tab);
      });

      $("p060BillNo").value = "";
      $("p060RemarkText").innerHTML = tabRemarks[tab];
      $("p060NewStatus").textContent = tabNewStatus[tab];
      $("p060FooterInfo").textContent = "กำลังทำงาน: " + tabLabels[tab];
    }

    // C# txt_vnos_KeyDown: กด Enter ในช่องเลขที่ใบสำคัญ = Chang_Status(เลขที่, netsum)
    // ตรวจ status ปัจจุบัน (api/p060_check.php):
    //   status = status ปติของ tab → บันทึกทันที (api/p060_save_batch.php): INSERT log + UPDATE MIH (ตรงตาม C# — ไม่มีปุ่มบันทึก/ตาราง)
    //   status = status เป้า → บิลซ้ำ: เปิด modal แสดง record log ที่บันทึกไว้
    //   ยกเลิก (status 1 + cancel -1) → "ยกเลิกแล้ว" · ยอดเงินไม่ตรงกัน → "ยอดเงินไม่ตรงกัน" · อื่น ๆ → "ยังไม่พร้อมส่งบิล"
    function showDuplicateModal(vnos, dup) {
      var rows = $("p060DuplicateRows");
      rows.innerHTML = "";
      var tr = document.createElement("tr");
      if (dup && dup.vnos) {
        tr.innerHTML = "<td>" + dup.vnos + "</td><td>" + (dup.create_date || "") + "</td><td>" + (dup.create_time || "") + "</td>";
      } else {
        tr.innerHTML = "<td>" + vnos + "</td><td>-</td><td>-</td>";
      }
      rows.appendChild(tr);
      $("p060DuplicateBackdrop").classList.add("p060-show");
      $("p060DuplicateModal").classList.add("p060-show");
    }

    function closeDuplicateModal() {
      $("p060DuplicateBackdrop").classList.remove("p060-show");
      $("p060DuplicateModal").classList.remove("p060-show");
    }

    // ---------- functions แห่ง tab ตาม C# source ----------
    // C# Chang_Status(vnos, netsum) — tab 1 ส่งบิลให้สโตร์ (60 → 61)
    function changStatus(vnos, netsum) { return runTabCheck("store", vnos, netsum); }
    // C# Chang_Status2(vnos, netsum) — tab 2 ส่งบิลโรงงาน (2 → 62)
    function changStatus2(vnos, netsum) { return runTabCheck("factory", vnos, netsum); }
    // C# Chang_Status3(vnos, netsum) — tab 3 ส่งบิล MarketPlace (27 → 61)
    function changStatus3(vnos, netsum) { return runTabCheck("marketplace", vnos, netsum); }
    // C# Chang_Status4(vnos, netsum) — tab 4 ส่งบิลห้าง (22 → 61)
    function changStatus4(vnos, netsum) { return runTabCheck("hang", vnos, netsum); }

    function runTabCheck(tab, vnos, netsum) {
      var nr = tabNewRecord[tab];
      var valid = tabSourceStatuses[tab];

      apiPost("p060_check.php", { vnos: vnos, netsum: netsum, change: nr.change }).then(function (res) {
        if (!res.ok) {
          setError(vnos, "เชื่อมต่อไม่สำเร็จ");
          showToast(res.error || "เกิดข้อผิดพลาด");
          return;
        }
        if (!res.found) {
          setError(vnos, "Not Found!");
          showToast("ไม่พบเลขที่ใบสำคัญนี้");
          return;
        }
        if (res.cancelled) {
          setError(vnos, "ยกเลิกแล้ว");
          showToast("เลขที่ใบสำคัญนี้ ยกเลิกแล้ว");
          return;
        }
        if (res.netsum_mismatch) {
          setError(vnos, "ยอดเงินไม่ตรงกัน");
          showToast("ยอดเงินไม่ตรงกัน");
          return;
        }
        if (valid.indexOf(res.status) !== -1) {
          // status ถูกต้อง → บันทึกทันที (C# ทำ UPDATE + INSERT log ในอ้อมเดียวกัน)
          apiPost("p060_save_batch.php", { vnosList: [vnos], change: nr.change, desc: tabDesc[tab] }).then(function (sres) {
            if (!sres.ok) {
              setError(vnos, sres.error || "เชื่อมต่อไม่สำเร็จ");
              showToast(sres.error || "เกิดข้อผิดพลาด");
              return;
            }
            var r = (sres.results || [])[0];
            if (r && r.ok) {
              setSuccess(vnos, "Success");
              showToast("บันทึก " + vnos + " เรียบร้อยแล้ว");
            } else {
              setError(vnos, (r && r.reason) || "บันทึกไม่สำเร็จ");
              showToast((r && r.reason) || "บันทึกไม่สำเร็จ");
            }
          }).catch(function () {
            setError(vnos, "เชื่อมต่อไม่สำเร็จ");
            showToast("เชื่อมต่อไม่สำเร็จ");
          });
          return;
        }
        if (res.status === nr.change) {
          // บิลซ้ำ → เปิด modal แสดง record log ที่บันทึกไว้
          setError(vnos, "บิลซ้ำ");
          showDuplicateModal(vnos, res.duplicate);
          return;
        }
        // status อื่น ๆ
        setError(vnos, "ยังไม่พร้อมส่งบิล");
        showToast("ยังไม่พร้อมส่งบิล");
      }).catch(function () {
        setError(vnos, "เชื่อมต่อไม่สำเร็จ");
        showToast("เชื่อมต่อไม่สำเร็จ");
      });
    }

    // C# txt_vnos_KeyDown: Split('|') แยก 2 ค่า (เลขที่ใบสำคัญ, ยอดเงิน) แล้วเรียก function ของ tab ที่เลือก
    function checkStatus() {
      var raw = $("p060BillNo").value.trim();

      // Validate: ข้อความต้องมี "|" เพื่อนำมา Split — ถ้าไม่พบ = แจ้งเตือนแล้วหยุดการทำงาน
      if (raw === "") {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }
      if (raw.indexOf("|") === -1) {
        setError("-", "รูปแบบไม่ถูกต้อง");
        showToast("รูปแบบไม่ถูกต้อง");
        return; // หยุดการทำงาน
      }

      var parts = raw.split("|");
      var vnos = (parts[0] || "").toUpperCase();
      var netsum = parts.length > 1 ? parts[1] : "";

      switch (activeTab) {
        case "store": changStatus(vnos, netsum); break;
        case "factory": changStatus2(vnos, netsum); break;
        case "marketplace": changStatus3(vnos, netsum); break;
        case "hang": changStatus4(vnos, netsum); break;
      }
    }

    // validate: ข้อความต้องมี "|" (รูปแบบ "เลขที่ใบสำคัญ|ยอดเงิน", เช่น IVVN6802-0891|100.00) — ไม่มี "|" = toast เตือนทันที
    var formatTimer = null;
    $("p060BillNo").addEventListener("input", function () {
      var v = $("p060BillNo").value;
      clearTimeout(formatTimer);
      formatTimer = setTimeout(function () {
        var trimmed = v.trim();
        if (trimmed === "") return;
        if (trimmed.indexOf("|") === -1) {
          showToast("รูปแบบไม่ถูกต้อง");
        }
      }, 400);
    });

    $("p060BillNo").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        checkStatus();
        // selectAll ทั้งข้อความ — พิมพ์เลขที่ใบสำคัญต่อได้ทันที ไม่ต้องลบทีละตัวอักษร
        $("p060BillNo").select();
      }
    });

    root.querySelectorAll(".p060-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { changeTab(btn.dataset.tab); });
    });

    $("p060DuplicateClose").addEventListener("click", closeDuplicateModal);
    $("p060DuplicateBackdrop").addEventListener("click", closeDuplicateModal);

    /* ---------- ป้ายรหัสผ่าน: เข้า P060 ได้แค่ผ่านหน้าหลัก + ป้อนรหัส; หลังเข้าไม่สลับ tab ---------- */
    var gateCodes = { "1379": "store", "3917": "factory", "2648": "marketplace", "1904": "hang" };

    function closeGateModal() {
      $("p060GateBackdrop").classList.remove("p060-show");
      $("p060GateModal").classList.remove("p060-show");
    }

    function openGate(tab) {
      closeGateModal();
      $("p060Tabs").style.display = "flex";
      $("p060WindowContent").style.display = "block";
      changeTab(tab);
      root.querySelectorAll(".p060-tab").forEach(function (btn) { btn.disabled = true; });
    }

    function tryOpenGate() {
      var code = $("p060GateCode").value.trim();
      var tab = gateCodes[code];
      if (!tab) {
        $("p060GateError").style.display = "block";
        return;
      }
      $("p060GateError").style.display = "none";
      openGate(tab);
    }

    $("p060GateOpen").addEventListener("click", tryOpenGate);
    $("p060GateCode").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); tryOpenGate(); }
    });

    // เปิดหน้า P060 → modal รหัสผ่านขึ้นมาให้ป้อน (แทนป้าย inline เดิม)
    $("p060GateBackdrop").classList.add("p060-show");
    $("p060GateModal").classList.add("p060-show");
    $("p060GateCode").focus();

    $("p060FooterInfo").textContent = "กำลังทำงาน: " + tabLabels[activeTab];
    $("p060NewStatus").textContent = tabNewStatus[activeTab];
  }

  window.P060BillSend = { mount: mount };
})();
