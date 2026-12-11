/* P125 — Update การจัดส่ง (4 tabs: ขึ้นของแล้ว/ยังไม่ส่งของ/ส่งของไม่ได้/ส่งของแล้ว)
 * copy จาก P123 (โครงเดิม) + เพิ่ม 4 tabs ตาม C# frm_ChangeBill_PrepDelivery.cs
 *   tab1 ขึ้นของแล้ว: 65→68, 67→68 (รหัส 1597)
 *   tab2 ยังไม่ส่งของ: 65→67 (รหัส 6539)
 *   tab3 ส่งของไม่ได้: 68→67 (รหัส 7573)
 *   tab4 ส่งของแล้ว: 65→70, 68→70 (รหัส 5371)
 * API แห่ง P125: api/p125_check.php + api/p125_save_batch.php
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

  /* ---------- CSS (ค่าเดิมจาก P123, scope ใน .p125-app) ---------- */
  var CSS = [
    ".p125-app{--p125-primary:#2563eb;--p125-primary-dark:#1e40af;--p125-primary-soft:#eff6ff;--p125-success:#059669;--p125-success-soft:#ecfdf5;--p125-danger:#dc2626;--p125-danger-soft:#fef2f2;--p125-warning:#d97706;--p125-warning-soft:#fffbeb;--p125-text:#172033;--p125-muted:#64748b;--p125-border:#cbd5e1;--p125-bg:#f1f5f9;--p125-panel:#e0fbfc;--p125-white:#ffffff;--p125-radius:14px;--p125-shadow:0 14px 35px rgba(15,23,42,.12);",
    "width:min(100%,1300px);min-height:100vh;margin:0 auto;padding:22px;color:var(--p125-text);",
    "background:radial-gradient(circle at top left,rgba(37,99,235,.12),transparent 30%),var(--p125-bg);font-family:'Noto Sans Thai',sans-serif}",
    ".p125-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p125-app button,.p125-app input{font:inherit}",
    ".p125-app button{cursor:pointer}",
    ".p125-app button:focus-visible,.p125-app input:focus-visible{outline:3px solid rgba(37,99,235,.25);outline-offset:2px}",
    ".p125-app svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}",
    /* window */
    ".p125-window{overflow:hidden;border:1px solid #64748b;border-radius:var(--p125-radius);background:var(--p125-white);box-shadow:var(--p125-shadow)}",
    ".p125-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 9px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--p125-primary))}",
    ".p125-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p125-title-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    /* tabs */
    ".p125-tabs{display:flex;gap:3px;padding:14px 18px 0;border-bottom:1px solid var(--p125-border);background:var(--p125-panel);overflow-x:auto}",
    ".p125-tab{padding:8px 14px;color:#334155;border:1px solid transparent;border-bottom:0;border-radius:9px 9px 0 0;background:transparent;font-size:12px;font-weight:700;white-space:nowrap}",
    ".p125-tab:hover{background:rgba(255,255,255,.55)}",
    ".p125-tab.p125-active-tab{position:relative;color:var(--p125-primary-dark);border-color:var(--p125-border);background:#fff}",
    ".p125-tab.p125-active-tab::after{position:absolute;right:0;bottom:-1px;left:0;height:2px;background:#fff;content:''}",
    ".p125-tab:disabled{cursor:not-allowed;opacity:.45}",
    /* content */
    ".p125-workspace{min-height:590px;padding:24px;background:var(--p125-panel)}",
    ".p125-content-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;align-items:start}",
    ".p125-left-column{display:flex;flex-direction:column;gap:14px}",
    ".p125-form-card,.p125-result-card{border:1px solid #64748b;background:rgba(255,255,255,.58)}",
    ".p125-form-card{padding:29px 35px}",
    ".p125-field-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:12px;align-items:center}",
    ".p125-field-row label{font-size:17px;font-weight:700;text-align:right}",
    ".p125-field-row input{width:100%;height:40px;padding:0 11px;color:#0f172a;border:1px solid #94a3b8;border-radius:5px;background:#fff;font-family:Arial,sans-serif;font-size:18px}",
    ".p125-field-row input:focus{border-color:var(--p125-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p125-field-row select{width:100%;height:40px;padding:0 11px;color:#0f172a;border:1px solid #94a3b8;border-radius:5px;background:#fff;font-family:Arial,sans-serif;font-size:16px}",
    ".p125-field-row select:focus{border-color:var(--p125-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p125-result-card{min-height:160px;padding:26px 21px}",
    ".p125-result-content{display:flex;min-height:95px;align-items:center;gap:21px}",
    ".p125-result-label{color:#111827;font-family:Arial,sans-serif;font-size:33px;white-space:nowrap}",
    ".p125-result-value{color:#008b08;font-family:Arial,sans-serif;font-size:35px;line-height:1.15}",
    ".p125-result-value small{display:block;margin-top:4px;color:#008b08;font-size:32px}",
    ".p125-result-card.p125-error .p125-result-value,.p125-result-card.p125-error .p125-result-value small{color:var(--p125-danger)}",
    ".p125-remark{margin:2px 2px 0;color:#dc2626;font-size:11px;line-height:1.5}",
    ".p125-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;color:#64748b;border-top:1px solid #94a3b8;background:rgba(255,255,255,.56);font-size:11px}",
    ".p125-footer strong{color:var(--p125-success)}",
    ".p125-toast{position:fixed;right:22px;bottom:22px;z-index:20;visibility:hidden;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p125-toast.p125-show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* modal บิลซ้ำ */
    ".p125-modal-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p125-modal-backdrop.p125-show{visibility:visible;opacity:1}",
    ".p125-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,420px);padding:22px 24px;color:var(--p125-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p125-modal.p125-show{visibility:visible}",
    ".p125-modal h3{margin-bottom:8px;color:#1e3a8a;font-size:15px}",
    ".p125-modal p{margin-bottom:10px;color:var(--p125-muted);font-size:12px}",
    ".p125-modal table{width:100%;border-collapse:collapse;font-size:12px}",
    ".p125-modal th{padding:7px 9px;color:#334155;border:1px solid var(--p125-border);background:#f1f5f9;font-size:11px;text-align:left}",
    ".p125-modal td{padding:7px 9px;border:1px solid #dbe3ef}",
    ".p125-modal-close{display:inline-flex;height:38px;align-items:center;justify-content:center;padding:0 18px;color:#334155;border:1px solid #94a3b8;border-radius:8px;background:linear-gradient(#fff,#e5e7eb);font-size:12px;font-weight:700}",
    /* gate รหัสเข้าหน้า */
    ".p125-gate-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p125-gate-backdrop.p125-show{visibility:visible;opacity:1}",
    ".p125-gate-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,380px);padding:22px 24px;color:var(--p125-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p125-gate-modal.p125-show{visibility:visible}",
    ".p125-gate-modal h3{margin-bottom:10px;color:#1e3a8a;font-size:15px;font-weight:700}",
    ".p125-gate-modal input{width:100%;height:44px;padding:0 12px;background:#fff;border:1px solid #94a3b8;border-radius:8px;color:var(--p125-text);font-size:20px;letter-spacing:4px}",
    ".p125-gate-modal input:focus{border-color:var(--p125-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p125-gate-open{display:inline-flex;min-width:102px;height:44px;align-items:center;justify-content:center;margin-top:12px;color:#fff;border:0;border-radius:8px;background:var(--p125-primary);font-size:15px;font-weight:700}",
    ".p125-gate-open:hover{background:var(--p125-primary-dark)}",
    ".p125-gate-error{display:none;margin-top:10px;color:var(--p125-danger);font-size:12px}",
    "@media (max-width:850px){",
    "  .p125-app{padding:12px}",
    "  .p125-content-grid{grid-template-columns:1fr}",
    "}",
    "@media (max-width:550px){",
    "  .p125-workspace{padding:13px}",
    "  .p125-form-card{padding:20px 15px}",
    "  .p125-field-row{grid-template-columns:1fr;gap:6px}",
    "  .p125-field-row label{text-align:left}",
    "  .p125-result-content{align-items:flex-start;flex-direction:column;gap:8px}",
    "  .p125-result-label{font-size:25px}",
    "  .p125-result-value,.p125-result-value small{font-size:27px}",
    "  .p125-footer{align-items:flex-start;flex-direction:column}",
    "}"
  ].join("\n");

  /* ---------- markup ---------- */
  var MARKUP = (
    '<section class="p125-window">' +
    '  <header class="p125-titlebar">' +
    '    <div class="p125-titlebar-title"><span class="p125-title-icon">✓</span>Update การจัดส่ง</div>' +
    '  </header>' +
    '  <nav class="p125-tabs" id="p125Tabs" style="display:none">' +
    '    <button class="p125-tab p125-active-tab" type="button" data-tab="loaded" disabled>ขึ้นของแล้ว</button>' +
    '    <button class="p125-tab" type="button" data-tab="notsent" disabled>ยังไม่ส่งของ</button>' +
    '    <button class="p125-tab" type="button" data-tab="cannotsend" disabled>ส่งของไม่ได้</button>' +
    '    <button class="p125-tab" type="button" data-tab="sent" disabled>ส่งของแล้ว</button>' +
    '  </nav>' +
    '  <div id="p125WindowContent" style="display:none">' +
    '    <section class="p125-workspace">' +
    '      <div class="p125-content-grid">' +
    '        <div class="p125-left-column">' +
    '          <form class="p125-form-card" id="p125BillForm">' +
    '            <div class="p125-field-row p125-tab1-only" style="display:none">' +
    '              <label for="p125CarID">ทะเบียนรถ</label>' +
    '              <select id="p125CarID"><option value="">-- เลือก --</option></select>' +
    '            </div>' +
    '            <div class="p125-field-row p125-tab1-only" style="display:none">' +
    '              <label for="p125DriverID">พนักงานขับรถ</label>' +
    '              <select id="p125DriverID"><option value="">-- เลือก --</option></select>' +
    '            </div>' +
    '            <div class="p125-field-row p125-tab1-only" style="display:none">' +
    '              <label for="p125Round">รอบที่</label>' +
    '              <select id="p125Round"><option value="">-- เลือก --</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select>' +
    '            </div>' +
    '            <div class="p125-field-row">' +
    '              <label for="p125BillNo">เลขที่ใบสำคัญ</label>' +
    '              <input id="p125BillNo" type="text" autocomplete="off" maxlength="30">' +
    '            </div>' +
    '          </form>' +
    '          <section class="p125-result-card" id="p125ResultCard">' +
    '            <div class="p125-result-content">' +
    '              <div class="p125-result-label">Result :</div>' +
    '              <div class="p125-result-value">' +
    '                <span id="p125ResultDocument"></span>' +
    '                <small id="p125ResultStatus"></small>' +
    '              </div>' +
    '            </div>' +
    '          </section>' +
    '          <p class="p125-remark" id="p125RemarkText"></p>' +
    '        </div>' +
    '      </div>' +
    '    </section>' +
    '    <footer class="p125-footer">' +
    '      <span id="p125FooterInfo">กำลังทำงาน: ขึ้นของแล้ว</span>' +
    '      <span>สถานะใหม่: <strong id="p125NewStatus">68</strong></span>' +
    '    </footer>' +
    '  </div>' +
    '  <div class="p125-modal-backdrop" id="p125DuplicateBackdrop"></div>' +
    '  <div class="p125-modal" id="p125DuplicateModal">' +
    '    <h3>บิลซ้ำ</h3>' +
    '    <p>พบการบันทึกการเปลี่ยน Status แล้ว</p>' +
    '    <table>' +
    '      <thead><tr><th>เลขที่ใบสำคัญ</th><th>วันที่บันทึก</th><th>เวลาบันทึก</th></tr></thead>' +
    '      <tbody id="p125DuplicateRows"></tbody>' +
    '    </table>' +
    '    <button class="p125-modal-close" id="p125DuplicateClose" type="button">ปิด</button>' +
    '  </div>' +
    '  <div class="p125-gate-backdrop" id="p125GateBackdrop"></div>' +
    '  <div class="p125-gate-modal" id="p125GateModal">' +
    '    <h3>กรุณาป้อนรหัสผ่าน</h3>' +
    '    <input id="p125GateCode" type="password" maxlength="4" autocomplete="off">' +
    '    <button class="p125-gate-open" id="p125GateOpen" type="button">เปิด</button>' +
    '    <p class="p125-gate-error" id="p125GateError">รหัสผ่านไม่ถูกต้อง</p>' +
    '  </div>' +
    '</section>'
  );

  /* ---------- tab config ---------- */
  var tabConfig = {
    loaded: {
      label: "ขึ้นของแล้ว",
      newStatus: "68",
      sourceStatuses: ["65", "67"],
      desc: "จัดส่ง-ขึ้นของแล้ว",
      remark: "***หมายเหตุ  Status 65 => 68<br>Status 67 => 68"
    },
    notsent: {
      label: "ยังไม่ส่งของ",
      newStatus: "67",
      sourceStatuses: ["65"],
      desc: "จัดส่ง-ยังไม่ส่งของ",
      remark: "***หมายเหตุ  Status 65 => 67"
    },
    cannotsend: {
      label: "ส่งของไม่ได้",
      newStatus: "67",
      sourceStatuses: ["68"],
      desc: "จัดส่ง-ส่งของไม่ได้",
      remark: "***หมายเหตุ  Status 68 => 67"
    },
    sent: {
      label: "ส่งของแล้ว",
      newStatus: "70",
      sourceStatuses: ["65", "68"],
      desc: "จัดส่ง-ส่งของแล้ว",
      remark: "***หมายเหตุ  Status 65 => 70<br>Status 68 => 70"
    }
  };

  var gateCodes = {
    "1597": "loaded",
    "6539": "notsent",
    "7573": "cannotsend",
    "5371": "sent"
  };

  var toastTimer = null;

  function mount(root) {
    if (!document.getElementById("p125Styles")) {
      var style = document.createElement("style");
      style.id = "p125Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p125-app">' + MARKUP + '<div class="p125-toast" id="p125Toast"></div></div>';

    var activeTab = "loaded";

    function $(id) { return root.querySelector("#" + id); }

    function showToast(message) {
      var toast = $("p125Toast");
      toast.textContent = message;
      clearTimeout(toastTimer);
      toast.classList.add("p125-show");
      toastTimer = setTimeout(function () { toast.classList.remove("p125-show"); }, 1900);
    }

    function setSuccess(vnos, message) {
      $("p125ResultCard").classList.remove("p125-error");
      $("p125ResultDocument").textContent = vnos;
      $("p125ResultStatus").textContent = message || "Success";
      $("p125FooterInfo").textContent = "บันทึก " + vnos + " เรียบร้อยแล้ว";
    }

    function setError(vnos, message) {
      $("p125ResultCard").classList.add("p125-error");
      $("p125ResultDocument").textContent = vnos;
      $("p125ResultStatus").textContent = message;
      $("p125FooterInfo").textContent = "ไม่สามารถบันทึกเอกสารได้";
    }

    function showDuplicateModal(vnos, dup) {
      var rows = $("p125DuplicateRows");
      rows.innerHTML = "";
      var tr = document.createElement("tr");
      if (dup && dup.vnos) {
        tr.innerHTML = "<td>" + dup.vnos + "</td><td>" + (dup.create_date || "") + "</td><td>" + (dup.create_time || "") + "</td>";
      } else {
        tr.innerHTML = "<td>" + vnos + "</td><td>-</td><td>-</td>";
      }
      rows.appendChild(tr);
      $("p125DuplicateBackdrop").classList.add("p125-show");
      $("p125DuplicateModal").classList.add("p125-show");
    }

    function closeDuplicateModal() {
      $("p125DuplicateBackdrop").classList.remove("p125-show");
      $("p125DuplicateModal").classList.remove("p125-show");
    }

    function updateTabUI() {
      var cfg = tabConfig[activeTab];
      $("p125RemarkText").innerHTML = cfg.remark;
      $("p125FooterInfo").textContent = "กำลังทำงาน: " + cfg.label;
      $("p125NewStatus").textContent = cfg.newStatus;
      root.querySelectorAll(".p125-tab").forEach(function (btn) {
        btn.classList.toggle("p125-active-tab", btn.dataset.tab === activeTab);
      });
      // แสดง/ซ่อน dropdown เฉพาะ tab1 (ขึ้นของแล้ว)
      var showDropdowns = (activeTab === "loaded");
      root.querySelectorAll(".p125-tab1-only").forEach(function (el) {
        el.style.display = showDropdowns ? "" : "none";
      });
    }

    // โหลดข้อมูล dropdown (ทะเบียนรถ + พนักงานขับรถ)
    function loadDropdownData() {
      apiPost("p125_dropdown_data.php", {}).then(function (res) {
        if (!res.ok) return;
        // เทเบียนรถ
        var carSelect = $("p125CarID");
        carSelect.innerHTML = '<option value="">-- เลือก --</option>';
        (res.cars || []).forEach(function (car) {
          var opt = document.createElement("option");
          opt.value = car.id;
          opt.textContent = car.CarID;
          carSelect.appendChild(opt);
        });
        // พนักงานขับรถ
        var driverSelect = $("p125DriverID");
        driverSelect.innerHTML = '<option value="">-- เลือก --</option>';
        (res.drivers || []).forEach(function (driver) {
          var opt = document.createElement("option");
          opt.value = driver.id;
          opt.textContent = driver.empName;
          driverSelect.appendChild(opt);
        });
      }).catch(function () {
        // เงียบไว้ — dropdown จะว่างถ้าโหลดไม่ได้
      });
    }

    function checkStatus() {
      var vnos = $("p125BillNo").value.trim().toUpperCase();

      if (!vnos) {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }

      // tab1 ต้องเลือก dropdown ทั้ง 3 ตัวก่อน
      if (activeTab === "loaded") {
        if (!$("p125CarID").value) {
          setError("-", "กรุณาเลือกทะเบียนรถ");
          showToast("กรุณาเลือกทะเบียนรถ");
          return;
        }
        if (!$("p125DriverID").value) {
          setError("-", "กรุณาเลือกพนักงานขับรถ");
          showToast("กรุณาเลือกพนักงานขับรถ");
          return;
        }
        if (!$("p125Round").value) {
          setError("-", "กรุณาเลือรอบที่");
          showToast("กรุณาเลือรอบที่");
          return;
        }
      }

      var cfg = tabConfig[activeTab];

      apiPost("p125_check.php", { vnos: vnos, change: cfg.newStatus }).then(function (res) {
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
        if (cfg.sourceStatuses.indexOf(res.status) !== -1) {
          // status ถูกต้อง → บันทึกทันที
          var saveParams = { vnosList: [vnos], change: cfg.newStatus, desc: cfg.desc, tab: activeTab };
          // Tab 1: ส่งพารามิเตอร์เพิ่ม (carID, driverID, round)
          if (activeTab === "loaded") {
            saveParams.carID = $("p125CarID").value;
            saveParams.driverID = $("p125DriverID").value;
            saveParams.round = $("p125Round").value;
          }
          apiPost("p125_save_batch.php", saveParams).then(function (sres) {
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
        if (res.status === cfg.newStatus) {
          setError(vnos, "บิลซ้ำ");
          showDuplicateModal(vnos, res.duplicate);
          return;
        }
        setError(vnos, "ยังไม่พร้อมส่ง");
        showToast("ยังไม่พร้อมส่ง");
      }).catch(function () {
        setError(vnos, "เชื่อมต่อไม่สำเร็จ");
        showToast("เชื่อมต่อไม่สำเร็จ");
      });
    }

    $("p125BillNo").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        checkStatus();
        $("p125BillNo").select();
      }
    });

    $("p125DuplicateClose").addEventListener("click", closeDuplicateModal);
    $("p125DuplicateBackdrop").addEventListener("click", closeDuplicateModal);

    /* ---------- gate รหัสเข้าหน้า ---------- */
    function closeGateModal() {
      $("p125GateBackdrop").classList.remove("p125-show");
      $("p125GateModal").classList.remove("p125-show");
    }

    function openGate(tab) {
      closeGateModal();
      activeTab = tab;
      updateTabUI();
      $("p125Tabs").style.display = "flex";
      $("p125WindowContent").style.display = "block";
      root.querySelectorAll(".p125-tab").forEach(function (btn) { btn.disabled = true; });
    }

    function tryOpenGate() {
      var code = $("p125GateCode").value.trim();
      if (!gateCodes[code]) {
        $("p125GateError").style.display = "block";
        return;
      }
      $("p125GateError").style.display = "none";
      openGate(gateCodes[code]);
    }

    $("p125GateOpen").addEventListener("click", tryOpenGate);
    $("p125GateCode").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); tryOpenGate(); }
    });

    // เปิดหน้า P125 → modal รหัสผ่านขึ้นมาให้ป้อน
    $("p125GateBackdrop").classList.add("p125-show");
    $("p125GateModal").classList.add("p125-show");
    $("p125GateCode").focus();

    updateTabUI();
    loadDropdownData();
  }

  window.P125UpdateDelivery = { mount: mount };
})();
