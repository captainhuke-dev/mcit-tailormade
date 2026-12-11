/* P036 — รับบิลจากบัญชี (copy จาก P018, C# frm_ChangeBill_Finance.cs)
 * UI เดียวกับ P018 แต่ต่างกัน:
 *   - tab เดียว "รับบิลจากบัญชี" (ไม่มี gate — เปิดหน้าใช้งานได้ทันที)
 *   - status 76 → 77
 * API แห่ง P036: api/p036_check.php (change=77) + api/p036_save_batch.php (change=77, desc="สินเชื่อ-รับบิลจากบัญชี")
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

  /* ---------- CSS (ค่าเดิมจาก P018, scope ใน .p036-app) ---------- */
  var CSS = [
    ".p036-app{--p036-primary:#2563eb;--p036-primary-dark:#1e40af;--p036-primary-soft:#eff6ff;--p036-success:#059669;--p036-success-soft:#ecfdf5;--p036-danger:#dc2626;--p036-danger-soft:#fef2f2;--p036-warning:#d97706;--p036-warning-soft:#fffbeb;--p036-text:#172033;--p036-muted:#64748b;--p036-border:#cbd5e1;--p036-bg:#f1f5f9;--p036-panel:#e0fbfc;--p036-white:#ffffff;--p036-radius:14px;--p036-shadow:0 14px 35px rgba(15,23,42,.12);",
    "width:min(100%,1300px);min-height:100vh;margin:0 auto;padding:22px;color:var(--p036-text);",
    "background:radial-gradient(circle at top left,rgba(37,99,235,.12),transparent 30%),var(--p036-bg);font-family:'Noto Sans Thai',sans-serif}",
    ".p036-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p036-app button,.p036-app input{font:inherit}",
    ".p036-app button{cursor:pointer}",
    ".p036-app button:focus-visible,.p036-app input:focus-visible{outline:3px solid rgba(37,99,235,.25);outline-offset:2px}",
    ".p036-app svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}",
    /* window */
    ".p036-window{overflow:hidden;border:1px solid #64748b;border-radius:var(--p036-radius);background:var(--p036-white);box-shadow:var(--p036-shadow)}",
    ".p036-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 9px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--p036-primary))}",
    ".p036-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p036-title-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    /* tabs (tab เดียว) */
    ".p036-tabs{display:flex;gap:3px;padding:14px 18px 0;border-bottom:1px solid var(--p036-border);background:var(--p036-panel);overflow-x:auto}",
    ".p036-tab{padding:8px 14px;color:#334155;border:1px solid transparent;border-bottom:0;border-radius:9px 9px 0 0;background:transparent;font-size:12px;font-weight:700;white-space:nowrap}",
    ".p036-tab:hover{background:rgba(255,255,255,.55)}",
    ".p036-tab.p036-active-tab{position:relative;color:var(--p036-primary-dark);border-color:var(--p036-border);background:#fff}",
    ".p036-tab.p036-active-tab::after{position:absolute;right:0;bottom:-1px;left:0;height:2px;background:#fff;content:''}",
    ".p036-tab:disabled{cursor:not-allowed;opacity:.45}",
    /* content */
    ".p036-workspace{min-height:590px;padding:24px;background:var(--p036-panel)}",
    ".p036-content-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;align-items:start}",
    ".p036-left-column{display:flex;flex-direction:column;gap:14px}",
    ".p036-form-card,.p036-result-card{border:1px solid #64748b;background:rgba(255,255,255,.58)}",
    ".p036-form-card{padding:29px 35px}",
    ".p036-field-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:12px;align-items:center}",
    ".p036-field-row label{font-size:17px;font-weight:700;text-align:right}",
    ".p036-field-row input{width:100%;height:40px;padding:0 11px;color:#0f172a;border:1px solid #94a3b8;border-radius:5px;background:#fff;font-family:Arial,sans-serif;font-size:18px}",
    ".p036-field-row input:focus{border-color:var(--p036-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p036-result-card{min-height:160px;padding:26px 21px}",
    ".p036-result-content{display:flex;min-height:95px;align-items:center;gap:21px}",
    ".p036-result-label{color:#111827;font-family:Arial,sans-serif;font-size:33px;white-space:nowrap}",
    ".p036-result-value{color:#008b08;font-family:Arial,sans-serif;font-size:35px;line-height:1.15}",
    ".p036-result-value small{display:block;margin-top:4px;color:#008b08;font-size:32px}",
    ".p036-result-card.p036-error .p036-result-value,.p036-result-card.p036-error .p036-result-value small{color:var(--p036-danger)}",
    ".p036-remark{margin:2px 2px 0;color:#dc2626;font-size:11px;line-height:1.5}",
    ".p036-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;color:#64748b;border-top:1px solid #94a3b8;background:rgba(255,255,255,.56);font-size:11px}",
    ".p036-footer strong{color:var(--p036-success)}",
    ".p036-toast{position:fixed;right:22px;bottom:22px;z-index:20;visibility:hidden;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p036-toast.p036-show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* modal บิลซ้ำ (C# frm_messageChangeStatusDuplicate) */
    ".p036-modal-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p036-modal-backdrop.p036-show{visibility:visible;opacity:1}",
    ".p036-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,420px);padding:22px 24px;color:var(--p036-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p036-modal.p036-show{visibility:visible}",
    ".p036-modal h3{margin-bottom:8px;color:#1e3a8a;font-size:15px}",
    ".p036-modal p{margin-bottom:10px;color:var(--p036-muted);font-size:12px}",
    ".p036-modal table{width:100%;border-collapse:collapse;font-size:12px}",
    ".p036-modal th{padding:7px 9px;color:#334155;border:1px solid var(--p036-border);background:#f1f5f9;font-size:11px;text-align:left}",
    ".p036-modal td{padding:7px 9px;border:1px solid #dbe3ef}",
    ".p036-modal-close{display:inline-flex;height:38px;align-items:center;justify-content:center;padding:0 18px;color:#334155;border:1px solid #94a3b8;border-radius:8px;background:linear-gradient(#fff,#e5e7eb);font-size:12px;font-weight:700}",
    /* gate รหัสเข้าหน้า */
    ".p036-gate-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p036-gate-backdrop.p036-show{visibility:visible;opacity:1}",
    ".p036-gate-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,380px);padding:22px 24px;color:var(--p036-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p036-gate-modal.p036-show{visibility:visible}",
    ".p036-gate-modal h3{margin-bottom:10px;color:#1e3a8a;font-size:15px;font-weight:700}",
    ".p036-gate-modal input{width:100%;height:44px;padding:0 12px;background:#fff;border:1px solid #94a3b8;border-radius:8px;color:var(--p036-text);font-size:20px;letter-spacing:4px}",
    ".p036-gate-modal input:focus{border-color:var(--p036-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p036-gate-open{display:inline-flex;min-width:102px;height:44px;align-items:center;justify-content:center;margin-top:12px;color:#fff;border:0;border-radius:8px;background:var(--p036-primary);font-size:15px;font-weight:700}",
    ".p036-gate-open:hover{background:var(--p036-primary-dark)}",
    ".p036-gate-error{display:none;margin-top:10px;color:var(--p036-danger);font-size:12px}",
    "@media (max-width:850px){",
    "  .p036-app{padding:12px}",
    "  .p036-content-grid{grid-template-columns:1fr}",
    "  .p036-right-column{order:-1}",
    "}",
    "@media (max-width:550px){",
    "  .p036-workspace{padding:13px}",
    "  .p036-form-card{padding:20px 15px}",
    "  .p036-field-row{grid-template-columns:1fr;gap:6px}",
    "  .p036-field-row label{text-align:left}",
    "  .p036-result-content{align-items:flex-start;flex-direction:column;gap:8px}",
    "  .p036-result-label{font-size:25px}",
    "  .p036-result-value,.p036-result-value small{font-size:27px}",
    "  .p036-footer{align-items:flex-start;flex-direction:column}",
    "}"
  ].join("\n");

  /* ---------- markup (โครงเดียวกับ P018 — tab เดียว, ไม่มี gate) ---------- */
  var MARKUP = (
    '<section class="p036-window">' +
    '  <header class="p036-titlebar">' +
    '    <div class="p036-titlebar-title"><span class="p036-title-icon">✓</span>รับบิลจากบัญชี</div>' +
    '  </header>' +
    '  <nav class="p036-tabs" id="p036Tabs" style="display:none">' +
    '    <button class="p036-tab p036-active-tab" type="button" data-tab="account" disabled>รับบิลจากบัญชี</button>' +
    '  </nav>' +
    '  <div id="p036WindowContent" style="display:none">' +
    '    <section class="p036-workspace">' +
    '      <div class="p036-content-grid">' +
    '        <div class="p036-left-column">' +
    '          <form class="p036-form-card" id="p036BillForm">' +
    '            <div class="p036-field-row">' +
    '              <label for="p036BillNo">เลขที่ใบสำคัญ</label>' +
    '              <input id="p036BillNo" type="text" autocomplete="off" maxlength="30">' +
    '            </div>' +
    '          </form>' +
    '          <section class="p036-result-card" id="p036ResultCard">' +
    '            <div class="p036-result-content">' +
    '              <div class="p036-result-label">Result :</div>' +
    '              <div class="p036-result-value">' +
    '                <span id="p036ResultDocument"></span>' +
    '                <small id="p036ResultStatus"></small>' +
    '              </div>' +
    '            </div>' +
    '          </section>' +
    '          <p class="p036-remark" id="p036RemarkText">' +
    '            ***หมายเหตุ  Status 76 =&gt; 77' +
    '          </p>' +
    '        </div>' +
    '      </div>' +
    '    </section>' +
    '    <footer class="p036-footer">' +
    '      <span id="p036FooterInfo">พร้อมรับบิลจากบัญชี</span>' +
    '      <span>สถานะใหม่: <strong id="p036NewStatus">77</strong></span>' +
    '    </footer>' +
    '  </div>' +
    '  <div class="p036-modal-backdrop" id="p036DuplicateBackdrop"></div>' +
    '  <div class="p036-modal" id="p036DuplicateModal">' +
    '    <h3>บิลซ้ำ</h3>' +
    '    <p>พบการบันทึกการเปลี่ยน Status แล้ว</p>' +
    '    <table>' +
    '      <thead><tr><th>เลขที่ใบสำคัญ</th><th>วันที่บันทึก</th><th>เวลาบันทึก</th></tr></thead>' +
    '      <tbody id="p036DuplicateRows"></tbody>' +
    '    </table>' +
    '    <button class="p036-modal-close" id="p036DuplicateClose" type="button">ปิด</button>' +
    '  </div>' +
    '  <div class="p036-gate-backdrop" id="p036GateBackdrop"></div>' +
    '  <div class="p036-gate-modal" id="p036GateModal">' +
    '    <h3>กรุณาป้อนรหัสผ่าน</h3>' +
    '    <input id="p036GateCode" type="password" maxlength="4" autocomplete="off">' +
    '    <button class="p036-gate-open" id="p036GateOpen" type="button">เปิด</button>' +
    '    <p class="p036-gate-error" id="p036GateError">รหัสผ่านไม่ถูกต้อง</p>' +
    '  </div>' +
    '</section>'
  );

  var tabNewStatus = { account: "77" };
  var tabNewRecord = { account: { status: "76", change: "77" } };
  var tabSourceStatuses = { account: ["76"] };
  var tabDesc = { account: "สินเชื่อ-รับบิลจากบัญชี" };

  var toastTimer = null;

  function mount(root) {
    if (!document.getElementById("p036Styles")) {
      var style = document.createElement("style");
      style.id = "p036Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p036-app">' + MARKUP + '<div class="p036-toast" id="p036Toast"></div></div>';

    var activeTab = "account";

    function $(id) { return root.querySelector("#" + id); }

    function showToast(message) {
      var toast = $("p036Toast");
      toast.textContent = message;
      clearTimeout(toastTimer);
      toast.classList.add("p036-show");
      toastTimer = setTimeout(function () { toast.classList.remove("p036-show"); }, 1900);
    }

    function setSuccess(vnos, message) {
      $("p036ResultCard").classList.remove("p036-error");
      $("p036ResultDocument").textContent = vnos;
      $("p036ResultStatus").textContent = message || "Success";
      $("p036FooterInfo").textContent = "บันทึก " + vnos + " เรียบร้อยแล้ว";
    }

    function setError(vnos, message) {
      $("p036ResultCard").classList.add("p036-error");
      $("p036ResultDocument").textContent = vnos;
      $("p036ResultStatus").textContent = message;
      $("p036FooterInfo").textContent = "ไม่สามารถบันทึกเอกสารได้";
    }

    // C# txt_vnos_KeyDown: กด Enter = Chang_Status(เลขที่ใบสำคัญ)
    // status 76 → บันทึกทันที (api/p036_save_batch.php): INSERT log + UPDATE MIH — ไม่มีปุ่มบันทึก/ตาราง (ตรงตาม C#)
    // status 77 → บิลซ้ำ + modal record log · อื่น ๆ → "ยังไม่พร้อมรับบิล"
    function showDuplicateModal(vnos, dup) {
      var rows = $("p036DuplicateRows");
      rows.innerHTML = "";
      var tr = document.createElement("tr");
      if (dup && dup.vnos) {
        tr.innerHTML = "<td>" + dup.vnos + "</td><td>" + (dup.create_date || "") + "</td><td>" + (dup.create_time || "") + "</td>";
      } else {
        tr.innerHTML = "<td>" + vnos + "</td><td>-</td><td>-</td>";
      }
      rows.appendChild(tr);
      $("p036DuplicateBackdrop").classList.add("p036-show");
      $("p036DuplicateModal").classList.add("p036-show");
    }

    function closeDuplicateModal() {
      $("p036DuplicateBackdrop").classList.remove("p036-show");
      $("p036DuplicateModal").classList.remove("p036-show");
    }

    function checkStatus() {
      var vnos = $("p036BillNo").value.trim().toUpperCase();

      if (!vnos) {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }

      var nr = tabNewRecord[activeTab];
      var valid = tabSourceStatuses[activeTab];

      apiPost("p036_check.php", { vnos: vnos, change: nr.change }).then(function (res) {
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
          // status ถูกต้อง → บันทึกทันที (C# ทำ UPDATE + INSERT log ในอ้อมเดียวกัน — ไม่มีปุ่มบันทึก/ตาราง)
          apiPost("p036_save_batch.php", { vnosList: [vnos], change: nr.change, desc: tabDesc[activeTab] }).then(function (sres) {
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
        setError(vnos, "ยังไม่พร้อมรับบิล");
        showToast("ยังไม่พร้อมรับบิล");
      }).catch(function () {
        setError(vnos, "เชื่อมต่อไม่สำเร็จ");
        showToast("เชื่อมต่อไม่สำเร็จ");
      });
    }

    $("p036BillNo").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        checkStatus();
        // selectAll ทั้งข้อความ — พิมพ์เลขที่ใบสำคัญต่อได้ทันที ไม่ต้องลบทีละตัวอักษร
        $("p036BillNo").select();
      }
    });

    // tab เดียว — ห้ามสลับ (ไม่มีอะไรให้สลับ)
    root.querySelectorAll(".p036-tab").forEach(function (btn) { btn.disabled = true; });

    $("p036DuplicateClose").addEventListener("click", closeDuplicateModal);
    $("p036DuplicateBackdrop").addEventListener("click", closeDuplicateModal);

    /* ---------- รหัสเข้าหน้า: P036 เข้าได้แค่ผ่านหน้าหลัก + ป้อนรหัส 8293; หลังเข้าไม่สลับ tab ---------- */
    var gateCodes = { "8293": "account" };

    function closeGateModal() {
      $("p036GateBackdrop").classList.remove("p036-show");
      $("p036GateModal").classList.remove("p036-show");
    }

    function openGate() {
      closeGateModal();
      $("p036Tabs").style.display = "flex";
      $("p036WindowContent").style.display = "block";
      root.querySelectorAll(".p036-tab").forEach(function (btn) { btn.disabled = true; });
    }

    function tryOpenGate() {
      var code = $("p036GateCode").value.trim();
      if (!gateCodes[code]) {
        $("p036GateError").style.display = "block";
        return;
      }
      $("p036GateError").style.display = "none";
      openGate();
    }

    $("p036GateOpen").addEventListener("click", tryOpenGate);
    $("p036GateCode").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); tryOpenGate(); }
    });

    // เปิดหน้า P036 → modal รหัสผ่านขึ้นมาให้ป้อน (tabs + workspace ซ่อนจนผ่านรหัส)
    $("p036GateBackdrop").classList.add("p036-show");
    $("p036GateModal").classList.add("p036-show");
    $("p036GateCode").focus();

    $("p036FooterInfo").textContent = "กำลังทำงาน: รับบิลจากบัญชี";
    $("p036NewStatus").textContent = tabNewStatus[activeTab];
  }

  window.P036BillFromAccount = { mount: mount };
})();
