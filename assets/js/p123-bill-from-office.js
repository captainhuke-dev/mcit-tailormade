/* P123 — รับบิลจากธุรการ (copy จาก P036, C# frm_ChangeBill_Store.cs)
 * UI เดียวกับ P036 แต่ต่างกัน:
 *   - tab เดียว "รับบิลจากธุรการ"
 *   - status 61 → 65 และ 63 → 65 (สองสถานะต้นทาง → เป้าเดียว)
 * API แห่ง P123: api/p123_check.php (change=65) + api/p123_save_batch.php (change=65, desc="คลังสินค้า-รับบิลจากธุรการ")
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

  /* ---------- CSS (ค่าเดิมจาก P036, scope ใน .p123-app) ---------- */
  var CSS = [
    ".p123-app{--p123-primary:#2563eb;--p123-primary-dark:#1e40af;--p123-primary-soft:#eff6ff;--p123-success:#059669;--p123-success-soft:#ecfdf5;--p123-danger:#dc2626;--p123-danger-soft:#fef2f2;--p123-warning:#d97706;--p123-warning-soft:#fffbeb;--p123-text:#172033;--p123-muted:#64748b;--p123-border:#cbd5e1;--p123-bg:#f1f5f9;--p123-panel:#e0fbfc;--p123-white:#ffffff;--p123-radius:14px;--p123-shadow:0 14px 35px rgba(15,23,42,.12);",
    "width:min(100%,1300px);min-height:100vh;margin:0 auto;padding:22px;color:var(--p123-text);",
    "background:radial-gradient(circle at top left,rgba(37,99,235,.12),transparent 30%),var(--p123-bg);font-family:'Noto Sans Thai',sans-serif}",
    ".p123-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p123-app button,.p123-app input{font:inherit}",
    ".p123-app button{cursor:pointer}",
    ".p123-app button:focus-visible,.p123-app input:focus-visible{outline:3px solid rgba(37,99,235,.25);outline-offset:2px}",
    ".p123-app svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}",
    /* window */
    ".p123-window{overflow:hidden;border:1px solid #64748b;border-radius:var(--p123-radius);background:var(--p123-white);box-shadow:var(--p123-shadow)}",
    ".p123-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 9px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--p123-primary))}",
    ".p123-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p123-title-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    /* tabs (tab เดียว) */
    ".p123-tabs{display:flex;gap:3px;padding:14px 18px 0;border-bottom:1px solid var(--p123-border);background:var(--p123-panel);overflow-x:auto}",
    ".p123-tab{padding:8px 14px;color:#334155;border:1px solid transparent;border-bottom:0;border-radius:9px 9px 0 0;background:transparent;font-size:12px;font-weight:700;white-space:nowrap}",
    ".p123-tab:hover{background:rgba(255,255,255,.55)}",
    ".p123-tab.p123-active-tab{position:relative;color:var(--p123-primary-dark);border-color:var(--p123-border);background:#fff}",
    ".p123-tab.p123-active-tab::after{position:absolute;right:0;bottom:-1px;left:0;height:2px;background:#fff;content:''}",
    ".p123-tab:disabled{cursor:not-allowed;opacity:.45}",
    /* content */
    ".p123-workspace{min-height:590px;padding:24px;background:var(--p123-panel)}",
    ".p123-content-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;align-items:start}",
    ".p123-left-column{display:flex;flex-direction:column;gap:14px}",
    ".p123-form-card,.p123-result-card{border:1px solid #64748b;background:rgba(255,255,255,.58)}",
    ".p123-form-card{padding:29px 35px}",
    ".p123-field-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:12px;align-items:center}",
    ".p123-field-row label{font-size:17px;font-weight:700;text-align:right}",
    ".p123-field-row input{width:100%;height:40px;padding:0 11px;color:#0f172a;border:1px solid #94a3b8;border-radius:5px;background:#fff;font-family:Arial,sans-serif;font-size:18px}",
    ".p123-field-row input:focus{border-color:var(--p123-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p123-result-card{min-height:160px;padding:26px 21px}",
    ".p123-result-content{display:flex;min-height:95px;align-items:center;gap:21px}",
    ".p123-result-label{color:#111827;font-family:Arial,sans-serif;font-size:33px;white-space:nowrap}",
    ".p123-result-value{color:#008b08;font-family:Arial,sans-serif;font-size:35px;line-height:1.15}",
    ".p123-result-value small{display:block;margin-top:4px;color:#008b08;font-size:32px}",
    ".p123-result-card.p123-error .p123-result-value,.p123-result-card.p123-error .p123-result-value small{color:var(--p123-danger)}",
    ".p123-remark{margin:2px 2px 0;color:#dc2626;font-size:11px;line-height:1.5}",
    ".p123-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;color:#64748b;border-top:1px solid #94a3b8;background:rgba(255,255,255,.56);font-size:11px}",
    ".p123-footer strong{color:var(--p123-success)}",
    ".p123-toast{position:fixed;right:22px;bottom:22px;z-index:20;visibility:hidden;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p123-toast.p123-show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* modal บิลซ้ำ (C# frm_messageChangeStatusDuplicate) */
    ".p123-modal-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p123-modal-backdrop.p123-show{visibility:visible;opacity:1}",
    ".p123-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,420px);padding:22px 24px;color:var(--p123-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p123-modal.p123-show{visibility:visible}",
    ".p123-modal h3{margin-bottom:8px;color:#1e3a8a;font-size:15px}",
    ".p123-modal p{margin-bottom:10px;color:var(--p123-muted);font-size:12px}",
    ".p123-modal table{width:100%;border-collapse:collapse;font-size:12px}",
    ".p123-modal th{padding:7px 9px;color:#334155;border:1px solid var(--p123-border);background:#f1f5f9;font-size:11px;text-align:left}",
    ".p123-modal td{padding:7px 9px;border:1px solid #dbe3ef}",
    ".p123-modal-close{display:inline-flex;height:38px;align-items:center;justify-content:center;padding:0 18px;color:#334155;border:1px solid #94a3b8;border-radius:8px;background:linear-gradient(#fff,#e5e7eb);font-size:12px;font-weight:700}",
    /* gate รหัสเข้าหน้า */
    ".p123-gate-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p123-gate-backdrop.p123-show{visibility:visible;opacity:1}",
    ".p123-gate-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,380px);padding:22px 24px;color:var(--p123-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p123-gate-modal.p123-show{visibility:visible}",
    ".p123-gate-modal h3{margin-bottom:10px;color:#1e3a8a;font-size:15px;font-weight:700}",
    ".p123-gate-modal input{width:100%;height:44px;padding:0 12px;background:#fff;border:1px solid #94a3b8;border-radius:8px;color:var(--p123-text);font-size:20px;letter-spacing:4px}",
    ".p123-gate-modal input:focus{border-color:var(--p123-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p123-gate-open{display:inline-flex;min-width:102px;height:44px;align-items:center;justify-content:center;margin-top:12px;color:#fff;border:0;border-radius:8px;background:var(--p123-primary);font-size:15px;font-weight:700}",
    ".p123-gate-open:hover{background:var(--p123-primary-dark)}",
    ".p123-gate-error{display:none;margin-top:10px;color:var(--p123-danger);font-size:12px}",
    "@media (max-width:850px){",
    "  .p123-app{padding:12px}",
    "  .p123-content-grid{grid-template-columns:1fr}",
    "}",
    "@media (max-width:550px){",
    "  .p123-workspace{padding:13px}",
    "  .p123-form-card{padding:20px 15px}",
    "  .p123-field-row{grid-template-columns:1fr;gap:6px}",
    "  .p123-field-row label{text-align:left}",
    "  .p123-result-content{align-items:flex-start;flex-direction:column;gap:8px}",
    "  .p123-result-label{font-size:25px}",
    "  .p123-result-value,.p123-result-value small{font-size:27px}",
    "  .p123-footer{align-items:flex-start;flex-direction:column}",
    "}"
  ].join("\n");

  /* ---------- markup (โครงเดียวกับ P036 — tab เดียว, ไม่มี gate) ---------- */
  var MARKUP = (
    '<section class="p123-window">' +
    '  <header class="p123-titlebar">' +
    '    <div class="p123-titlebar-title"><span class="p123-title-icon">✓</span>รับบิลจากธุรการ</div>' +
    '  </header>' +
    '  <nav class="p123-tabs" id="p123Tabs" style="display:none">' +
    '    <button class="p123-tab p123-active-tab" type="button" data-tab="office" disabled>รับบิลจากธุรการ</button>' +
    '  </nav>' +
    '  <div id="p123WindowContent" style="display:none">' +
    '    <section class="p123-workspace">' +
    '      <div class="p123-content-grid">' +
    '        <div class="p123-left-column">' +
    '          <form class="p123-form-card" id="p123BillForm">' +
    '            <div class="p123-field-row">' +
    '              <label for="p123BillNo">เลขที่ใบสำคัญ</label>' +
    '              <input id="p123BillNo" type="text" autocomplete="off" maxlength="30">' +
    '            </div>' +
    '          </form>' +
    '          <section class="p123-result-card" id="p123ResultCard">' +
    '            <div class="p123-result-content">' +
    '              <div class="p123-result-label">Result :</div>' +
    '              <div class="p123-result-value">' +
    '                <span id="p123ResultDocument"></span>' +
    '                <small id="p123ResultStatus"></small>' +
    '              </div>' +
    '            </div>' +
    '          </section>' +
    '          <p class="p123-remark" id="p123RemarkText">' +
    '            ***หมายเหตุ  Status 61 =&gt; 65<br>Status 63 =&gt; 65' +
    '          </p>' +
    '        </div>' +
    '      </div>' +
    '    </section>' +
    '    <footer class="p123-footer">' +
    '      <span id="p123FooterInfo">พร้อมรับบิลจากธุรการ</span>' +
    '      <span>สถานะใหม่: <strong id="p123NewStatus">65</strong></span>' +
    '    </footer>' +
    '  </div>' +
    '  <div class="p123-modal-backdrop" id="p123DuplicateBackdrop"></div>' +
    '  <div class="p123-modal" id="p123DuplicateModal">' +
    '    <h3>บิลซ้ำ</h3>' +
    '    <p>พบการบันทึกการเปลี่ยน Status แล้ว</p>' +
    '    <table>' +
    '      <thead><tr><th>เลขที่ใบสำคัญ</th><th>วันที่บันทึก</th><th>เวลาบันทึก</th></tr></thead>' +
    '      <tbody id="p123DuplicateRows"></tbody>' +
    '    </table>' +
    '    <button class="p123-modal-close" id="p123DuplicateClose" type="button">ปิด</button>' +
    '  </div>' +
    '  <div class="p123-gate-backdrop" id="p123GateBackdrop"></div>' +
    '  <div class="p123-gate-modal" id="p123GateModal">' +
    '    <h3>กรุณาป้อนรหัสผ่าน</h3>' +
    '    <input id="p123GateCode" type="password" maxlength="4" autocomplete="off">' +
    '    <button class="p123-gate-open" id="p123GateOpen" type="button">เปิด</button>' +
    '    <p class="p123-gate-error" id="p123GateError">รหัสผ่านไม่ถูกต้อง</p>' +
    '  </div>' +
    '</section>'
  );

  var tabNewStatus = { office: "65" };
  var tabNewRecord = { office: { status: "61", change: "65" } };
  var tabSourceStatuses = { office: ["61", "63"] };
  var tabDesc = { office: "คลังสินค้า-รับบิลจากธุรการ" };

  var toastTimer = null;

  function mount(root) {
    if (!document.getElementById("p123Styles")) {
      var style = document.createElement("style");
      style.id = "p123Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p123-app">' + MARKUP + '<div class="p123-toast" id="p123Toast"></div></div>';

    var activeTab = "office";

    function $(id) { return root.querySelector("#" + id); }

    function showToast(message) {
      var toast = $("p123Toast");
      toast.textContent = message;
      clearTimeout(toastTimer);
      toast.classList.add("p123-show");
      toastTimer = setTimeout(function () { toast.classList.remove("p123-show"); }, 1900);
    }

    function setSuccess(vnos, message) {
      $("p123ResultCard").classList.remove("p123-error");
      $("p123ResultDocument").textContent = vnos;
      $("p123ResultStatus").textContent = message || "Success";
      $("p123FooterInfo").textContent = "บันทึก " + vnos + " เรียบร้อยแล้ว";
    }

    function setError(vnos, message) {
      $("p123ResultCard").classList.add("p123-error");
      $("p123ResultDocument").textContent = vnos;
      $("p123ResultStatus").textContent = message;
      $("p123FooterInfo").textContent = "ไม่สามารถบันทึกเอกสารได้";
    }

    // C# txt_vnos_KeyDown: กด Enter = Chang_Status(เลขที่ใบสำคัญ)
    // status 61 หรือ 63 → บันทึกทันที (api/p123_save_batch.php): INSERT log + UPDATE MIH → 65
    // status 65 → บิลซ้ำ + modal record log · อื่น ๆ → "ยังไม่ส่งบิล"
    function showDuplicateModal(vnos, dup) {
      var rows = $("p123DuplicateRows");
      rows.innerHTML = "";
      var tr = document.createElement("tr");
      if (dup && dup.vnos) {
        tr.innerHTML = "<td>" + dup.vnos + "</td><td>" + (dup.create_date || "") + "</td><td>" + (dup.create_time || "") + "</td>";
      } else {
        tr.innerHTML = "<td>" + vnos + "</td><td>-</td><td>-</td>";
      }
      rows.appendChild(tr);
      $("p123DuplicateBackdrop").classList.add("p123-show");
      $("p123DuplicateModal").classList.add("p123-show");
    }

    function closeDuplicateModal() {
      $("p123DuplicateBackdrop").classList.remove("p123-show");
      $("p123DuplicateModal").classList.remove("p123-show");
    }

    function checkStatus() {
      var vnos = $("p123BillNo").value.trim().toUpperCase();

      if (!vnos) {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }

      var nr = tabNewRecord[activeTab];
      var valid = tabSourceStatuses[activeTab];

      apiPost("p123_check.php", { vnos: vnos, change: nr.change }).then(function (res) {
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
        if (valid.indexOf(res.status) !== -1) {
          // status 61 หรือ 63 → บันทึกทันที (C# ทำ UPDATE + INSERT log ในอ้อมเดียวกัน)
          apiPost("p123_save_batch.php", { vnosList: [vnos], change: nr.change, desc: tabDesc[activeTab] }).then(function (sres) {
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
          setError(vnos, "บิลซ้ำ");
          showDuplicateModal(vnos, res.duplicate);
          return;
        }
        setError(vnos, "ยังไม่ส่งบิล");
        showToast("ยังไม่ส่งบิล");
      }).catch(function () {
        setError(vnos, "เชื่อมต่อไม่สำเร็จ");
        showToast("เชื่อมต่อไม่สำเร็จ");
      });
    }

    $("p123BillNo").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        checkStatus();
        // selectAll ทั้งข้อความ — พิมพ์เลขที่ใบสำคัญต่อได้ทันที ไม่ต้องลบทีละตัวอักษร
        $("p123BillNo").select();
      }
    });

    // tab เดียว — ห้ามสลับ (ไม่มีอะไรให้สลับ)
    root.querySelectorAll(".p123-tab").forEach(function (btn) { btn.disabled = true; });

    $("p123DuplicateClose").addEventListener("click", closeDuplicateModal);
    $("p123DuplicateBackdrop").addEventListener("click", closeDuplicateModal);

    /* ---------- รหัสเข้าหน้า: P123 เข้าได้แค่ผ่านหน้าหลัก + ป้อนรหัส 2846; หลังเข้าไม่สลับ tab ---------- */
    var gateCodes = { "2846": "office" };

    function closeGateModal() {
      $("p123GateBackdrop").classList.remove("p123-show");
      $("p123GateModal").classList.remove("p123-show");
    }

    function openGate() {
      closeGateModal();
      $("p123Tabs").style.display = "flex";
      $("p123WindowContent").style.display = "block";
      root.querySelectorAll(".p123-tab").forEach(function (btn) { btn.disabled = true; });
    }

    function tryOpenGate() {
      var code = $("p123GateCode").value.trim();
      if (!gateCodes[code]) {
        $("p123GateError").style.display = "block";
        return;
      }
      $("p123GateError").style.display = "none";
      openGate();
    }

    $("p123GateOpen").addEventListener("click", tryOpenGate);
    $("p123GateCode").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); tryOpenGate(); }
    });

    // เปิดหน้า P123 → modal รหัสผ่านขึ้นมาให้ป้อน (tabs + workspace ซ่อนจนผ่านรหัส)
    $("p123GateBackdrop").classList.add("p123-show");
    $("p123GateModal").classList.add("p123-show");
    $("p123GateCode").focus();

    $("p123FooterInfo").textContent = "กำลังทำงาน: รับบิลจากธุรการ";
    $("p123NewStatus").textContent = tabNewStatus[activeTab];
  }

  window.P123BillFromOffice = { mount: mount };
})();
