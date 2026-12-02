/* P018 — รับบิลที่ส่งของแล้ว (4 tab, MAC-5 API)
 * UI จาก demo/P018-demo.html + สเปซ C# demo/file_ref/Tailor_Made/AppChangeStatuusBill/frm_ChangeBill_ACC.cs
 *   กด Enter ในช่องเลขที่ใบสำคัญ = Chang_Status: ตรวจสอบ status ปัจจุบัน (api/p018_check.php)
 *   70/23 (LOG) · 62 (ADS) · 75 (ส่งบิลให้สินเชื่อ) · 63/68 (ไม่ผ่านจัดส่ง) → เพิ่มใน dataTable
 *   status = เป้า (75/76) → บิลซ้ำ + modal record log · อื่น ๆ → "ยังไม่พร้อมรับบิล"
 *   ปุ่ม "บันทึก" = saveBill(): modal ยืนยัน "คุณต้องการบันทึก การเปลี่ยน Status นี้ใช่หรือไม่?" (ใช่/ยกเลิก) → api/p018_save_batch.php (loop ทั้งตาราง "รายการใบสำคัญ")
 *     ต่อแถว: INSERT [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] + UPDATE MIH SET MIHstatus (ตาม status เป้าของ tab)
 *     ผล = modal สรุป (บรรทัด "บันทึกสำเร็จ N ใบ" + ตารางบันทึกไม่สำเร็จ: เลขที่ | เหตุผล; modal ขนาดครอบคุมตาราง ไม่ล้น) → จากนั้น รีเซตตาราง "รายการใบสำคัญ"
 *   เข้า P018 ได้ผ่านหน้าหลักเท่านั้น: เปิดหน้าจะเปิด modal รหัสผ่านให้ป้อน (9513/4871/4275/1574)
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

  /* ---------- CSS (ค่าเดิมจาก demo, scope ใน .p018-app) ---------- */
  var CSS = [
    ".p018-app{--p018-primary:#2563eb;--p018-primary-dark:#1e40af;--p018-primary-soft:#eff6ff;--p018-success:#059669;--p018-success-soft:#ecfdf5;--p018-danger:#dc2626;--p018-danger-soft:#fef2f2;--p018-warning:#d97706;--p018-warning-soft:#fffbeb;--p018-text:#172033;--p018-muted:#64748b;--p018-border:#cbd5e1;--p018-bg:#f1f5f9;--p018-panel:#e0fbfc;--p018-white:#ffffff;--p018-radius:14px;--p018-shadow:0 14px 35px rgba(15,23,42,.12);",
    "width:min(100%,1300px);min-height:100vh;margin:0 auto;padding:22px;color:var(--p018-text);",
    "background:radial-gradient(circle at top left,rgba(37,99,235,.12),transparent 30%),var(--p018-bg);font-family:'Noto Sans Thai',sans-serif}",
    ".p018-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p018-app button,.p018-app input{font:inherit}",
    ".p018-app button{cursor:pointer}",
    ".p018-app button:focus-visible,.p018-app input:focus-visible{outline:3px solid rgba(37,99,235,.25);outline-offset:2px}",
    ".p018-app svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}",
    /* window */
    ".p018-window{overflow:hidden;border:1px solid #64748b;border-radius:var(--p018-radius);background:var(--p018-white);box-shadow:var(--p018-shadow)}",
    ".p018-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 9px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--p018-primary))}",
    ".p018-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p018-title-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    /* tabs */
    ".p018-tabs{display:flex;gap:3px;padding:14px 18px 0;border-bottom:1px solid var(--p018-border);background:var(--p018-panel);overflow-x:auto}",
    ".p018-tab{padding:8px 14px;color:#334155;border:1px solid transparent;border-bottom:0;border-radius:9px 9px 0 0;background:transparent;font-size:12px;font-weight:700;white-space:nowrap}",
    ".p018-tab:hover{background:rgba(255,255,255,.55)}",
    ".p018-tab.p018-active-tab{position:relative;color:var(--p018-primary-dark);border-color:var(--p018-border);background:#fff}",
    ".p018-tab.p018-active-tab::after{position:absolute;right:0;bottom:-1px;left:0;height:2px;background:#fff;content:''}",
    /* content */
    ".p018-workspace{min-height:590px;padding:24px;background:var(--p018-panel)}",
    ".p018-content-grid{display:grid;grid-template-columns:minmax(460px,1.35fr) minmax(360px,.85fr);gap:22px;align-items:start}",
    ".p018-left-column{display:flex;flex-direction:column;gap:14px}",
    ".p018-form-card,.p018-result-card,.p018-history-card{border:1px solid #64748b;background:rgba(255,255,255,.58)}",
    ".p018-form-card{padding:29px 35px}",
    ".p018-field-row{display:grid;grid-template-columns:125px minmax(0,1fr);gap:12px;align-items:center}",
    ".p018-field-row label{font-size:17px;font-weight:700;text-align:right}",
    ".p018-field-row input{width:100%;height:40px;padding:0 11px;color:#0f172a;border:1px solid #94a3b8;border-radius:5px;background:#fff;font-family:Arial,sans-serif;font-size:18px}",
    ".p018-field-row input:focus{border-color:var(--p018-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p018-result-card{min-height:160px;padding:26px 21px}",
    ".p018-result-content{display:flex;min-height:95px;align-items:center;gap:21px}",
    ".p018-result-label{color:#111827;font-family:Arial,sans-serif;font-size:33px;white-space:nowrap}",
    ".p018-result-value{color:#008b08;font-family:Arial,sans-serif;font-size:35px;line-height:1.15}",
    ".p018-result-value small{display:block;margin-top:4px;color:#008b08;font-size:32px}",
    ".p018-result-card.p018-error .p018-result-value,.p018-result-card.p018-error .p018-result-value small{color:var(--p018-danger)}",
    ".p018-remark{margin:2px 2px 0;color:#dc2626;font-size:11px;line-height:1.5}",
    ".p018-right-column{display:flex;flex-direction:column;gap:14px}",
    ".p018-action-bar{display:flex;gap:9px}",
    ".p018-action-button{display:inline-flex;min-width:102px;height:48px;align-items:center;justify-content:center;gap:8px;padding:0 17px;border-radius:8px;font-size:13px;font-weight:700;transition:.16s ease}",
    ".p018-action-button:hover{transform:translateY(-1px);filter:brightness(.98)}",
    ".p018-save-button{color:#fff;border:0;background:linear-gradient(135deg,#34d399,var(--p018-success));box-shadow:0 8px 18px rgba(5,150,105,.22)}",
    ".p018-reset-button{color:#334155;border:1px solid #94a3b8;background:linear-gradient(#fff,#e5e7eb)}",
    ".p018-history-card{overflow:hidden;background:#fff}",
    ".p018-history-header{display:flex;align-items:center;justify-content:space-between;padding:10px 13px;border-bottom:1px solid var(--p018-border);background:#f8fafc}",
    ".p018-history-header h2{color:#1e3a8a;font-size:13px}",
    ".p018-history-header span{padding:3px 8px;color:var(--p018-primary-dark);border-radius:999px;background:var(--p018-primary-soft);font-size:10px;font-weight:700}",
    ".p018-table-wrap{overflow:auto;max-height:360px}",
    ".p018-app table{width:100%;min-width:400px;border-collapse:collapse;font-size:12px}",
    ".p018-app th{position:sticky;top:0;z-index:1;padding:8px 9px;color:#334155;border:1px solid var(--p018-border);background:#f1f5f9;font-size:11px;text-align:left}",
    ".p018-app td{padding:8px 9px;border:1px solid #dbe3ef}",
    ".p018-app tbody tr{cursor:pointer;transition:.13s ease}",
    ".p018-app tbody tr:nth-child(even){background:#f8fafc}",
    ".p018-app tbody tr:hover{background:#eff6ff}",
    ".p018-app tbody tr.p018-active td{color:#fff;background:#0878d1}",
    ".p018-center{text-align:center}",
    ".p018-vnos-code{color:var(--p018-primary-dark);font-family:Arial,sans-serif;font-weight:700}",
    ".p018-app tbody tr.p018-active .p018-vnos-code{color:#fff}",
    ".p018-status-tag{display:inline-flex;min-width:34px;justify-content:center;padding:3px 7px;color:#92400e;border-radius:5px;background:var(--p018-warning-soft);font-family:Arial,sans-serif;font-weight:700}",
    ".p018-change-tag{display:inline-flex;min-width:34px;justify-content:center;padding:3px 7px;color:#047857;border-radius:5px;background:var(--p018-success-soft);font-family:Arial,sans-serif;font-weight:700}",
    ".p018-app tbody tr.p018-active .p018-status-tag,.p018-app tbody tr.p018-active .p018-change-tag{color:#fff;background:rgba(255,255,255,.22)}",
    ".p018-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;color:#64748b;border-top:1px solid #94a3b8;background:rgba(255,255,255,.56);font-size:11px}",
    ".p018-footer strong{color:var(--p018-success)}",
    ".p018-toast{position:fixed;right:22px;bottom:22px;z-index:20;visibility:hidden;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p018-toast.p018-show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* modal บิลซ้ำ (C# frm_messageChangeStatusDuplicate) */
    ".p018-modal-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p018-modal-backdrop.p018-show{visibility:visible;opacity:1}",
    ".p018-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,420px);padding:22px 24px;color:var(--p018-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p018-modal.p018-show{visibility:visible}",
    ".p018-modal h3{margin-bottom:8px;color:#1e3a8a;font-size:15px}",
    ".p018-modal p{margin-bottom:10px;color:var(--p018-muted);font-size:12px}",
    ".p018-modal table{width:100%;border-collapse:collapse;font-size:12px}",
    ".p018-modal th{padding:7px 9px;color:#334155;border:1px solid var(--p018-border);background:#f1f5f9;font-size:11px;text-align:left}",
    ".p018-modal td{padding:7px 9px;border:1px solid #dbe3ef}",
    ".p018-modal-close{display:inline-flex;height:38px;align-items:center;justify-content:center;padding:0 18px;color:#334155;border:1px solid #94a3b8;border-radius:8px;background:linear-gradient(#fff,#e5e7eb);font-size:12px;font-weight:700}",
    ".p018-confirm-actions{display:flex;gap:9px;justify-content:flex-end;margin-top:14px}",
    ".p018-confirm-yes{display:inline-flex;min-width:102px;height:38px;align-items:center;justify-content:center;border:0;border-radius:8px;color:#fff;background:linear-gradient(135deg,#34d399,var(--p018-success));font-size:12px;font-weight:700}",
    ".p018-confirm-no{display:inline-flex;min-width:102px;height:38px;align-items:center;justify-content:center;color:#334155;border:1px solid #94a3b8;border-radius:8px;background:linear-gradient(#fff,#e5e7eb);font-size:12px;font-weight:700}",
    "@media (max-width:850px){",
    "  .p018-app{padding:12px}",
    "  .p018-content-grid{grid-template-columns:1fr}",
    "  .p018-right-column{order:-1}",
    "}",
    "@media (max-width:550px){",
    "  .p018-workspace{padding:13px}",
    "  .p018-form-card{padding:20px 15px}",
    "  .p018-field-row{grid-template-columns:1fr;gap:6px}",
    "  .p018-field-row label{text-align:left}",
    "  .p018-result-content{align-items:flex-start;flex-direction:column;gap:8px}",
    "  .p018-result-label{font-size:25px}",
    "  .p018-result-value,.p018-result-value small{font-size:27px}",
    "  .p018-footer{align-items:flex-start;flex-direction:column}",
    "}",
    "/* ---------- modal รหัสผ่าน (เปิดอัตโนมัติเมื่อเปิดหน้า P018) ---------- */",
    ".p018-gate-backdrop{position:fixed;inset:0;z-index:10;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p018-gate-backdrop.p018-show{visibility:visible;opacity:1}",
    ".p018-gate-modal{position:fixed;top:50%;left:50%;z-index:11;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,380px);padding:22px 24px;color:var(--p018-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p018-gate-modal.p018-show{visibility:visible}",
    ".p018-gate-modal h3{margin-bottom:10px;color:#1e3a8a;font-size:15px;font-weight:700}",
    ".p018-gate-modal input{width:100%;height:44px;padding:0 12px;background:#fff;border:1px solid #94a3b8;border-radius:8px;color:var(--p018-text);font-size:20px;letter-spacing:4px}",
    ".p018-gate-modal input:focus{border-color:var(--p018-primary);box-shadow:0 0 0 4px rgba(37,99,235,.13)}",
    ".p018-gate-open{display:inline-flex;min-width:102px;height:44px;align-items:center;justify-content:center;margin-top:12px;color:#fff;border:0;border-radius:8px;background:var(--p018-primary);font-size:15px;font-weight:700}",
    ".p018-gate-open:hover{background:var(--p018-primary-dark)}",
    ".p018-gate-error{display:none;margin-top:10px;color:var(--p018-danger);font-size:12px}",
    ".p018-tab:disabled{cursor:not-allowed;opacity:.45}",
    ".p018-summary-section{margin-bottom:14px}",
    ".p018-summary-section h4{margin-bottom:6px;font-size:13px;font-weight:700}",
    ".p018-summary-ok h4{color:var(--p018-success)}",
    ".p018-summary-fail h4{color:var(--p018-danger)}",
    ".p018-summary-modal{width:auto;min-width:320px;max-width:92vw;max-height:70vh;overflow:auto}",
    ".p018-summary-okline{margin-bottom:12px;color:var(--p018-success);font-size:14px;font-weight:700}",
    ".p018-summary-tablewrap{max-height:40vh;overflow-x:auto;overflow-y:auto}"
  ].join("\n");

  /* ---------- markup (โครงเดียวกับ demo) ---------- */
  var MARKUP = (
    '<section class="p018-window">' +
    '  <header class="p018-titlebar">' +
    '    <div class="p018-titlebar-title"><span class="p018-title-icon">✓</span>รับบิลที่ส่งของแล้ว</div>' +
    '  </header>' +
    '  <nav class="p018-tabs" id="p018Tabs" style="display:none">' +
    '    <button class="p018-tab p018-active-tab" type="button" data-tab="log">รับบิลจาก LOG</button>' +
    '    <button class="p018-tab" type="button" data-tab="ads">รับบิลจาก ADS</button>' +
    '    <button class="p018-tab" type="button" data-tab="cash">ส่งบิลให้สินเชื่อ</button>' +
    '    <button class="p018-tab" type="button" data-tab="pending">รับบิลไม่ผ่านจัดส่ง</button>' +
    '  </nav>' +
    '  <div id="p018WindowContent" style="display:none">' +
    '    <section class="p018-workspace">' +
    '      <div class="p018-content-grid">' +
    '        <div class="p018-left-column">' +
    '          <form class="p018-form-card" id="p018BillForm">' +
    '            <div class="p018-field-row">' +
    '              <label for="p018BillNo">เลขที่ใบสำคัญ</label>' +
    '              <input id="p018BillNo" type="text" autocomplete="off" maxlength="30">' +
    '            </div>' +
    '          </form>' +
    '          <section class="p018-result-card" id="p018ResultCard">' +
    '            <div class="p018-result-content">' +
    '              <div class="p018-result-label">Result :</div>' +
    '              <div class="p018-result-value">' +
    '                <span id="p018ResultDocument"></span>' +
    '                <small id="p018ResultStatus"></small>' +
    '              </div>' +
    '            </div>' +
    '          </section>' +
    '          <p class="p018-remark" id="p018RemarkText">' +
    '            ***หมายเหตุ  Status 70 =&gt; 75<br>' +
    '            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;หมายเหตุ  Status 23 =&gt; 75' +
    '          </p>' +
    '        </div>' +
    '        <aside class="p018-right-column">' +
    '          <div class="p018-action-bar">' +
    '            <button class="p018-action-button p018-save-button" type="submit" form="p018BillForm">' +
    '              <svg viewBox="0 0 24 24">' +
    '                <path d="M6 9V2h12v7"></path>' +
    '                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16"></path>' +
    '                <rect x="6" y="14" width="12" height="8"></rect>' +
    '              </svg>' +
    '              บันทึก' +
    '            </button>' +
    '            <button class="p018-action-button p018-reset-button" id="p018ResetButton" type="button">' +
    '              <svg viewBox="0 0 24 24">' +
    '                <path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path>' +
    '                <path d="M3 3v5h5"></path>' +
    '              </svg>' +
    '              รีเซ็ต' +
    '            </button>' +
    '          </div>' +
    '          <section class="p018-history-card">' +
    '            <div class="p018-history-header">' +
    '              <h2>รายการใบสำคัญ</h2>' +
    '              <span id="p018HistoryCount">0 รายการ</span>' +
    '            </div>' +
    '            <div class="p018-table-wrap">' +
    '              <table>' +
    '                <thead>' +
    '                  <tr>' +
    '                    <th class="p018-center">ลำดับ</th>' +
    '                    <th>Vnos</th>' +
    '                    <th class="p018-center">Status</th>' +
    '                    <th class="p018-center">Change</th>' +
    '                  </tr>' +
    '                </thead>' +
    '                <tbody id="p018HistoryRows"></tbody>' +
    '              </table>' +
    '            </div>' +
    '          </section>' +
    '        </aside>' +
    '      </div>' +
    '    </section>' +
    '    <footer class="p018-footer">' +
    '      <span id="p018FooterInfo">พร้อมรับบิลที่ส่งของแล้ว</span>' +
    '      <span>สถานะใหม่: <strong id="p018NewStatus">75</strong></span>' +
    '    </footer>' +
    '  </div>' +
    '  <div class="p018-modal-backdrop" id="p018DuplicateBackdrop"></div>' +
    '  <div class="p018-modal" id="p018DuplicateModal">' +
    '    <h3>บิลซ้ำ</h3>' +
    '    <p>พบการบันทึกการเปลี่ยน Status แล้ว</p>' +
    '    <table>' +
    '      <thead><tr><th>เลขที่ใบสำคัญ</th><th>วันที่บันทึก</th><th>เวลาบันทึก</th></tr></thead>' +
    '      <tbody id="p018DuplicateRows"></tbody>' +
    '    </table>' +
    '    <button class="p018-modal-close" id="p018DuplicateClose" type="button">ปิด</button>' +
    '  </div>' +
    '  <div class="p018-modal-backdrop" id="p018ConfirmBackdrop"></div>' +
    '  <div class="p018-modal" id="p018ConfirmModal">' +
    '    <h3>คำเตือน</h3>' +
    '    <p>คุณต้องการบันทึก การเปลี่ยน Status นี้ใช่หรือไม่?</p>' +
    '    <div class="p018-confirm-actions">' +
    '      <button class="p018-confirm-no" id="p018ConfirmNo" type="button">ยกเลิก</button>' +
    '      <button class="p018-confirm-yes" id="p018ConfirmYes" type="button">ใช่</button>' +
    '    </div>' +
    '  </div>' +
    '  <div class="p018-gate-backdrop" id="p018GateBackdrop"></div>' +
    '  <div class="p018-gate-modal" id="p018GateModal">' +
    '    <h3>กรุณาป้อนรหัสผ่าน</h3>' +
    '    <input id="p018GateCode" type="password" maxlength="4" autocomplete="off">' +
    '    <button class="p018-gate-open" id="p018GateOpen" type="button">เปิด</button>' +
    '    <p class="p018-gate-error" id="p018GateError">รหัสผ่านไม่ถูกต้อง</p>' +
    '  </div>' +
    '  <div class="p018-modal-backdrop" id="p018SummaryBackdrop"></div>' +
    '  <div class="p018-modal p018-summary-modal" id="p018SummaryModal">' +
    '    <h3>สรุปการบันทึก</h3>' +
    '    <p class="p018-summary-okline" id="p018SummaryOkLine">บันทึกสำเร็จ 0 ใบ</p>' +
    '    <div class="p018-summary-section p018-summary-fail">' +
    '      <h4>บันทึกไม่สำเร็จ (<span id="p018SummaryFailCount">0</span> รายการ)</h4>' +
    '      <div class="p018-summary-tablewrap"><table><thead><tr><th>เลขที่ใบสำคัญ</th><th>เหตุผล</th></tr></thead><tbody id="p018SummaryFailRows"></tbody></table></div>' +
    '    </div>' +
    '    <button class="p018-modal-close" id="p018SummaryClose" type="button">ปิด</button>' +
    '  </div>' +
    '</section>'
  );

  /* ---------- records (เริ่มว่าง — เพิ่มเมื่อ Enter ตรวจ status ผ่าน API) ---------- */
  var records = [];

  var tabLabels = {
    log: "รับบิลจาก LOG",
    ads: "รับบิลจาก ADS",
    cash: "ส่งบิลให้สินเชื่อ",
    pending: "รับบิลไม่ผ่านจัดส่ง"
  };

  var tabRemarks = {
    log: "***หมายเหตุ  Status 70 =&gt; 75<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;หมายเหตุ  Status 23 =&gt; 75",
    ads: "***หมายเหตุ  Status 62 =&gt; 75",
    cash: "***หมายเหตุ  Status 75 =&gt; 76",
    pending: "***หมายเหตุ  Status 63 =&gt; 75<br>&nbsp;&nbsp;&nbsp;&nbsp;หมายเหตุ  Status 68 =&gt; 75"
  };

  var tabNewStatus = { log: "75", ads: "75", cash: "76", pending: "75" };

  var tabNewRecord = {
    log: { status: "70", change: "75" },
    ads: { status: "62", change: "75" },
    cash: { status: "75", change: "76" },
    pending: { status: "63", change: "75" }
  };

  var tabSourceStatuses = {
    log: ["70", "23"],
    ads: ["62"],
    cash: ["75"],
    pending: ["63", "68"]
  };

  // C# setData/setData2/3/4: description = ชื่อ tab
  var tabDesc = {
    log: "บัญชี-รับบิลจาก LOG",
    ads: "บัญชี-รับบิลจาก ADS",
    cash: "บัญชี-ส่งบิลให้สินเชื่อ",
    pending: "บัญชี-รับบิลไม่ผ่านจัดส่ง"
  };

  var toastTimer = null;

  function mount(root) {
    if (!document.getElementById("p018Styles")) {
      var style = document.createElement("style");
      style.id = "p018Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p018-app">' + MARKUP + '<div class="p018-toast" id="p018Toast"></div></div>';

    var activeTab = "log";
    var activeRowId = 3;

    function $(id) { return root.querySelector("#" + id); }

    function showToast(message) {
      var toast = $("p018Toast");
      toast.textContent = message;
      clearTimeout(toastTimer);
      toast.classList.add("p018-show");
      toastTimer = setTimeout(function () { toast.classList.remove("p018-show"); }, 1900);
    }

    function currentRecords() {
      return records.filter(function (r) { return r.tab === activeTab; });
    }

    function renderHistory() {
      var list = currentRecords();
      var tbody = $("p018HistoryRows");
      tbody.innerHTML = "";
      list.forEach(function (record, index) {
        var tr = document.createElement("tr");
        tr.dataset.id = record.id;
        if (record.id === activeRowId) tr.classList.add("p018-active");
        tr.innerHTML =
          '<td class="p018-center">' + (index + 1) + '</td>' +
          '<td class="p018-vnos-code">' + record.vnos + '</td>' +
          '<td class="p018-center"><span class="p018-status-tag">' + record.status + '</span></td>' +
          '<td class="p018-center"><span class="p018-change-tag">' + record.change + '</span></td>';
        tbody.appendChild(tr);
      });
      $("p018HistoryCount").textContent = list.length + " รายการ";
    }

    function setSuccess(vnos, message) {
      $("p018ResultCard").classList.remove("p018-error");
      $("p018ResultDocument").textContent = vnos;
      $("p018ResultStatus").textContent = message || "Success";
      $("p018FooterInfo").textContent = "บันทึก " + vnos + " เรียบร้อยแล้ว";
    }

    function setError(vnos, message) {
      $("p018ResultCard").classList.add("p018-error");
      $("p018ResultDocument").textContent = vnos;
      $("p018ResultStatus").textContent = message;
      $("p018FooterInfo").textContent = "ไม่สามารถบันทึกเอกสารได้";
    }

    function changeTab(tab) {
      activeTab = tab;
      var list = currentRecords();
      activeRowId = list.length ? list[0].id : null;

      root.querySelectorAll(".p018-tab").forEach(function (btn) {
        btn.classList.toggle("p018-active-tab", btn.dataset.tab === tab);
      });

      if (list.length) {
        $("p018BillNo").value = list[0].vnos;
        setSuccess(list[0].vnos);
      } else {
        $("p018BillNo").value = "";
        setError("-", "No Data");
      }

      renderHistory();
      $("p018RemarkText").innerHTML = tabRemarks[tab];
      $("p018NewStatus").textContent = tabNewStatus[tab];
      $("p018FooterInfo").textContent = "กำลังทำงาน: " + tabLabels[tab];
    }

    // C# txt_vnos_KeyDown: กด Enter ในช่องเลขที่ใบสำคัญ = Chang_Status(เลขที่ใบสำคัญ)
    // ตรวจสอบ status ปัจจุบันของบิล (api/p018_check.php):
    //   status ถูกต้องตาม tab → เพิ่มบิลใน dataTable (status = status ปัจจุบัน)
    //   status = สถานะเป้า (75/76) → บิลซ้ำ: เปิด modal แสดง record log ที่บันทึกไว้
    //   อื่น ๆ → "ยังไม่พร้อมรับบิล"
    function showDuplicateModal(vnos, dup) {
      var rows = $("p018DuplicateRows");
      rows.innerHTML = "";
      var tr = document.createElement("tr");
      if (dup && dup.vnos) {
        tr.innerHTML = "<td>" + dup.vnos + "</td><td>" + (dup.create_date || "") + "</td><td>" + (dup.create_time || "") + "</td>";
      } else {
        tr.innerHTML = "<td>" + vnos + "</td><td>-</td><td>-</td>";
      }
      rows.appendChild(tr);
      $("p018DuplicateBackdrop").classList.add("p018-show");
      $("p018DuplicateModal").classList.add("p018-show");
    }

    function closeDuplicateModal() {
      $("p018DuplicateBackdrop").classList.remove("p018-show");
      $("p018DuplicateModal").classList.remove("p018-show");
    }

    function checkStatus() {
      var vnos = $("p018BillNo").value.trim().toUpperCase();

      if (!vnos) {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }

      var nr = tabNewRecord[activeTab];
      var valid = tabSourceStatuses[activeTab];

      apiPost("p018_check.php", { vnos: vnos, change: nr.change }).then(function (res) {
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
          // status ถูกต้อง → เพิ่มบิลนี้ไปยัง dataTable ทางขวา (status = status ปัจจุบัน)
          var existing = records.find(function (r) { return r.vnos === vnos && r.tab === activeTab; });
          if (!existing) {
            var newRecord = { id: Date.now(), tab: activeTab, vnos: vnos, status: res.status, change: nr.change };
            records.push(newRecord);
            activeRowId = newRecord.id;
          } else {
            activeRowId = existing.id;
          }
          renderHistory();
          setSuccess(vnos, "Success");
          showToast("บันทึกสถานะ " + vnos + " เรียบร้อยแล้ว");
          return;
        }
        if (res.status === nr.change) {
          // บิลซ้ำ → เปิด modal แสดง record log ที่บันทึกไว้
          setError(vnos, "บิลซ้ำ");
          showDuplicateModal(vnos, res.duplicate);
          return;
        }
        // status อื่น ๆ
        setError(vnos, "ยังไม่พร้อมรับบิล");
        showToast("ยังไม่พร้อมรับบิล");
      }).catch(function () {
        setError(vnos, "เชื่อมต่อไม่สำเร็จ");
        showToast("เชื่อมต่อไม่สำเร็จ");
      });
    }

    // C# btn_save_Click: ยืนยัน (modal) → INSERT [BI_CUBE].[dbo].[tb_ChangeStatusBill_log] + UPDATE MIH SET MIHstatus
    function showConfirmModal() {
      $("p018ConfirmBackdrop").classList.add("p018-show");
      $("p018ConfirmModal").classList.add("p018-show");
    }

    function closeConfirmModal() {
      $("p018ConfirmBackdrop").classList.remove("p018-show");
      $("p018ConfirmModal").classList.remove("p018-show");
    }

    function saveBill() {
      var list = currentRecords();
      var fieldVnos = $("p018BillNo").value.trim().toUpperCase();

      // เป้าการบันทึก = รายงานในตาราง "รายการใบสำคัญ" ของ tab ปัจจุบัน; ถ้าตารางว่าง ใช้ค่าในช่อง
      if (!list.length && !fieldVnos) {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }

      // C# MessageBox "คุณต้องการบันทึก การเปลี่ยน Status นี้ใช่หรือไม่?" → modal ยืนยัน
      showConfirmModal();
    }

    // modal สรุปการบันทึก: บรรทัด "บันทึกสำเร็จ N ใบ" (ไม่มีตาราง) + ตารางบันทึกไม่สำเร็จ (เลขที่ | เหตุผล)
    function showSaveSummaryModal(okList, failList) {
      $("p018SummaryOkLine").textContent = "บันทึกสำเร็จ " + okList.length + " ใบ";
      var failRows = $("p018SummaryFailRows");
      failRows.innerHTML = "";
      failList.forEach(function (r) {
        var tr = document.createElement("tr");
        var reason = r.reason || "";
        if (r.duplicate) {
          reason += " (บันทึกแล้ว " + (r.duplicate.create_date || "-") + " " + (r.duplicate.create_time || "") + ")";
        }
        tr.innerHTML = "<td>" + r.vnos + "</td><td>" + reason + "</td>";
        failRows.appendChild(tr);
      });
      $("p018SummaryFailCount").textContent = String(failList.length);
      $("p018SummaryBackdrop").classList.add("p018-show");
      $("p018SummaryModal").classList.add("p018-show");
    }

    function closeSaveSummaryModal() {
      $("p018SummaryBackdrop").classList.remove("p018-show");
      $("p018SummaryModal").classList.remove("p018-show");
    }

    function doSave() {
      closeConfirmModal();
      // loop บันทึกตามรายงานในตาราง "รายการใบสำคัญ" ของ tab ปัจจุบัน; ถ้าตารางว่าง ใช้ค่าในช่อง
      var list = currentRecords();
      var vnosList = list.map(function (r) { return r.vnos; });
      var fieldVnos = $("p018BillNo").value.trim().toUpperCase();
      if (!vnosList.length && fieldVnos) vnosList = [fieldVnos];
      if (!vnosList.length) {
        setError("-", "กรุณาระบุเลขที่ใบสำคัญ");
        showToast("กรุณาระบุเลขที่ใบสำคัญ");
        return;
      }

      var change = tabNewStatus[activeTab];
      apiPost("p018_save_batch.php", { vnosList: vnosList, change: change, desc: tabDesc[activeTab] }).then(function (res) {
        if (!res.ok) {
          setError("-", "เชื่อมต่อไม่สำเร็จ");
          showToast(res.error || "เกิดข้อผิดพลาด");
          return;
        }
        var okList = [];
        var failList = [];
        (res.results || []).forEach(function (r) {
          if (r.ok) okList.push(r);
          else failList.push(r);
        });
        showSaveSummaryModal(okList, failList);

        // จากนั้น รีเซตตาราง "รายการใบสำคัญ" (เฉพาะ tab ปัจจุบัน)
        for (var i = records.length; i--;) {
          if (records[i].tab === activeTab) records.splice(i, 1);
        }
        activeRowId = null;
        $("p018BillNo").value = "";
        renderHistory();

        if (okList.length) {
          setSuccess("-", "บันทึก " + okList.length + " รายการ");
        } else {
          setError("-", "บันทึกไม่สำเร็จ");
        }
      }).catch(function () {
        setError("-", "เชื่อมต่อไม่สำเร็จ");
        showToast("เชื่อมต่อไม่สำเร็จ");
      });
    }

    $("p018BillNo").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        checkStatus();
        // selectAll ทั้งข้อความ — พิมพ์เลขที่ใบสำคัญต่อได้ทันที ไม่ต้องลบทีละตัวอักษร
        $("p018BillNo").select();
      }
    });

    $("p018BillForm").addEventListener("submit", function (event) {
      event.preventDefault();
      saveBill();
    });

    $("p018HistoryRows").addEventListener("click", function (event) {
      var row = event.target.closest("tr");
      if (!row) return;
      var id = Number(row.dataset.id);
      var record = records.find(function (r) { return r.id === id; });
      if (!record) return;
      activeRowId = id;
      $("p018BillNo").value = record.vnos;
      setSuccess(record.vnos);
      renderHistory();
    });

    $("p018ResetButton").addEventListener("click", function () {
      // C# btn_reset_Click: คลียร์ตารางทั้ง 4 tab + ล้างช่องข้อมูล + ล้างผล
      records.length = 0;
      activeRowId = null;
      $("p018BillNo").value = "";
      $("p018ResultCard").classList.remove("p018-error");
      $("p018ResultDocument").textContent = "";
      $("p018ResultStatus").textContent = "";
      $("p018FooterInfo").textContent = "พร้อมรับบิลที่ส่งของแล้ว";
      renderHistory();
      showToast("รีเซ็ตข้อมูลเรียบร้อยแล้ว");
    });

    root.querySelectorAll(".p018-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { changeTab(btn.dataset.tab); });
    });

    $("p018DuplicateClose").addEventListener("click", closeDuplicateModal);
    $("p018DuplicateBackdrop").addEventListener("click", closeDuplicateModal);
    $("p018ConfirmYes").addEventListener("click", doSave);
    $("p018ConfirmNo").addEventListener("click", closeConfirmModal);
    $("p018ConfirmBackdrop").addEventListener("click", closeConfirmModal);
    $("p018SummaryClose").addEventListener("click", closeSaveSummaryModal);
    $("p018SummaryBackdrop").addEventListener("click", closeSaveSummaryModal);

    /* ---------- ป้ายรหัสผ่าน: เข้า P018 ได้แค่ผ่านหน้าหลัก + ป้อนรหัส; หลังเข้าไม่สลับ tab ---------- */
    var gateCodes = { "9513": "log", "4871": "ads", "4275": "cash", "1574": "pending" };

    function closeGateModal() {
      $("p018GateBackdrop").classList.remove("p018-show");
      $("p018GateModal").classList.remove("p018-show");
    }

    function openGate(tab) {
      closeGateModal();
      $("p018Tabs").style.display = "flex";
      $("p018WindowContent").style.display = "block";
      changeTab(tab);
      root.querySelectorAll(".p018-tab").forEach(function (btn) { btn.disabled = true; });
    }

    function tryOpenGate() {
      var code = $("p018GateCode").value.trim();
      var tab = gateCodes[code];
      if (!tab) {
        $("p018GateError").style.display = "block";
        return;
      }
      $("p018GateError").style.display = "none";
      openGate(tab);
    }

    $("p018GateOpen").addEventListener("click", tryOpenGate);
    $("p018GateCode").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); tryOpenGate(); }
    });

    // เปิดหน้า P018 → modal รหัสผ่านขึ้นมาให้ป้อน (แทนป้าย inline เดิม)
    $("p018GateBackdrop").classList.add("p018-show");
    $("p018GateModal").classList.add("p018-show");
    $("p018GateCode").focus();

    $("p018FooterInfo").textContent = "กำลังทำงาน: " + tabLabels[activeTab];
    $("p018NewStatus").textContent = tabNewStatus[activeTab];
    renderHistory();
  }

  window.P018BillReceived = { mount: mount };
})();
