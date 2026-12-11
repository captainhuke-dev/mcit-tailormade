/* P091 — ตั้งราคาสินค้า (Product Price Setting)
 * copy จาก demo/P091-demo.html — UX/UI เท่านั้น (ยังไม่มี API)
 * 6 tabs: ราคาขาย / ราคาซื้อ / ตั้งราคาล่วงหน้า / ตั้งราคาล่วงหน้า Odoo / Check Price / Check Price Group
 */
(function () {
  "use strict";

  /* ---------- CSS (จาก demo, scope ใน .p091-app) ---------- */
  var CSS = [
    ".p091-app{--p091-blue:#2563eb;--p091-blue-dark:#1e40af;--p091-blue-soft:#eff6ff;--p091-green:#16a34a;--p091-green-soft:#dcfce7;--p091-red:#dc2626;--p091-amber:#d97706;--p091-text:#172033;--p091-muted:#64748b;--p091-border:#aab4c2;--p091-panel:#e3fbfd;--p091-gray-panel:#a3a3a3;--p091-old-bg:#fff7ed;--p091-new-bg:#effff0;--p091-input-bg:#86ed8d;",
    "width:min(100%,1500px);min-height:100vh;margin:0 auto;padding:20px;color:var(--p091-text);",
    "background:#f1f5f9;font-family:'Noto Sans Thai',sans-serif}",
    ".p091-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p091-app button,.p091-app input,.p091-app select{font:inherit}",
    ".p091-app button{cursor:pointer}",
    ".p091-app button:focus-visible,.p091-app input:focus-visible,.p091-app select:focus-visible{outline:3px solid rgba(37,99,235,.22);outline-offset:2px}",
    /* window */
    ".p091-window{overflow:hidden;border:1px solid #64748b;border-radius:13px;background:#fff;box-shadow:0 17px 40px rgba(15,23,42,.15)}",
    ".p091-titlebar{display:flex;height:47px;align-items:center;justify-content:space-between;padding:0 10px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--p091-blue))}",
    ".p091-titlebar h1{display:flex;align-items:center;gap:9px;font-size:16px}",
    ".p091-title-icon{display:grid;width:25px;height:25px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18);font-size:13px}",
    /* tabs */
    ".p091-tabs{display:flex;padding:10px 14px 0;border-bottom:1px solid var(--p091-border);background:var(--p091-panel);overflow-x:auto}",
    ".p091-tab{min-width:145px;padding:10px 15px;color:#334155;border:1px solid #cbd5e1;border-bottom:0;background:#edf1f4;font-size:12px;white-space:nowrap}",
    ".p091-tab:first-child{border-radius:8px 0 0 0}",
    ".p091-tab:last-child{border-radius:0 8px 0 0}",
    ".p091-tab:hover{background:#fff}",
    ".p091-tab.p091-active{position:relative;z-index:1;color:var(--p091-blue-dark);background:#fff;font-weight:700}",
    /* search panel */
    ".p091-search-panel{display:flex;min-height:130px;align-items:flex-start;gap:18px;padding:18px 25px;background:#f8fafc}",
    ".p091-search-fields{display:grid;grid-template-columns:85px 410px;gap:16px 10px;align-items:start}",
    ".p091-search-fields label{color:#334155;font-size:13px;font-weight:700;text-align:right;padding-top:8px}",
    ".p091-search-fields select,.p091-search-fields input{width:100%;height:35px;padding:0 9px;border:1px solid #94a3b8;border-radius:4px;background:#fff;font-size:13px}",
    ".p091-product-name{min-height:96px;padding:8px 10px;border:1px solid #94a3b8;border-radius:4px;background:#f1f5f9;font-size:12px;line-height:1.45}",
    ".p091-choose-button{height:35px;padding:0 20px;color:#172033;border:1px solid #94a3b8;border-radius:4px;background:linear-gradient(#fff,#e2e8f0);font-size:13px;font-weight:700}",
    ".p091-choose-button:hover,.p091-action-button:hover{filter:brightness(.97);transform:translateY(-1px)}",
    /* autocomplete */
    ".p091-autocomplete-wrapper{position:relative;width:100%}",
    ".p091-autocomplete-wrapper input{width:100%;height:35px;padding:0 35px 0 9px;border:1px solid #94a3b8;border-radius:4px;background:#fff;font-size:13px}",
    ".p091-clear-button{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:24px;height:24px;border:0;border-radius:50%;background:#e2e8f0;color:#64748b;font-size:18px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:1}",
    ".p091-clear-button:hover{background:#cbd5e1;color:#334155}",
    ".p091-autocomplete-dropdown{position:absolute;top:100%;left:0;right:0;z-index:100;max-height:300px;overflow-y:auto;background:#fff;border:1px solid #94a3b8;border-top:0;border-radius:0 0 4px 4px;box-shadow:0 4px 6px rgba(0,0,0,.1);display:none}",
    ".p091-autocomplete-item{padding:8px 12px;cursor:pointer;border-bottom:1px solid #e2e8f0;font-size:13px}",
    ".p091-autocomplete-item:hover{background:#eff6ff}",
    ".p091-autocomplete-item:last-child{border-bottom:0}",
    ".p091-autocomplete-code{font-weight:700;color:#1e40af}",
    ".p091-autocomplete-desc{color:#64748b;font-size:12px;margin-top:2px}",
    /* tables */
    ".p091-price-workspace{padding:0 16px 16px;background:#f8fafc}",
    ".p091-price-section{overflow:hidden;margin-bottom:10px;border:1px solid #64748b}",
    ".p091-price-section.old{background:var(--p091-old-bg)}",
    ".p091-price-section.new{background:var(--p091-new-bg)}",
    ".p091-section-title{padding:9px 13px;font-size:14px;font-weight:700}",
    ".p091-section-title.old-title{color:#9a3412;background:#fff2e6}",
    ".p091-section-title.new-title{color:#166534;background:#efffef}",
    ".p091-table-zone{min-height:170px;overflow:auto;padding:0;background:var(--p091-gray-panel)}",
    ".p091-price-section.new .p091-table-zone{min-height:350px}",
    ".p091-table{width:min(100%,1000px);min-width:940px;border-collapse:collapse;background:#fff;font-family:Arial,'Noto Sans Thai',sans-serif;font-size:12px}",
    ".p091-table th{padding:6px 8px;color:#1e293b;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:700;text-align:center}",
    ".p091-table td{height:29px;padding:4px 8px;border:1px solid #cbd5e1;white-space:nowrap}",
    ".p091-table td.p091-center{text-align:center}",
    ".p091-table td.p091-number{text-align:right}",
    ".p091-table tbody tr{cursor:pointer;transition:.13s ease}",
    ".p091-table tbody tr:hover td{background:#eff6ff}",
    ".p091-table tbody tr.p091-active td{color:#fff;background:#0878d1}",
    ".p091-product-code{color:var(--p091-blue-dark);font-weight:700}",
    ".p091-table tbody tr.p091-active .p091-product-code{color:#fff}",
    ".p091-editable-cell input,.p091-editable-cell select{width:100%;height:27px;padding:0 5px;border:0;background:var(--p091-input-bg);font-family:Arial,'Noto Sans Thai',sans-serif;font-size:12px}",
    ".p091-editable-cell input{text-align:right}",
    ".p091-editable-cell.p091-description input{text-align:left}",
    ".p091-editable-cell select{background:#e5e7eb}",
    ".p091-readonly-cell input{width:100%;height:27px;padding:0 5px;border:0;background:#ffffff;font-family:Arial,'Noto Sans Thai',sans-serif;font-size:12px;text-align:left}",
    ".p091-price-section.new tbody tr.p091-active .p091-editable-cell input,.p091-price-section.new tbody tr.p091-active .p091-editable-cell select{color:#172033;background:#bbf7c1}",
    ".p091-price-section.new tbody tr.p091-active .p091-readonly-cell input{color:#172033;background:#ffffff}",
    /* actions */
    ".p091-actions{display:flex;justify-content:flex-end;gap:10px;padding:10px 18px 18px;background:var(--p091-new-bg)}",
    ".p091-action-button{display:inline-flex;min-width:95px;height:38px;align-items:center;justify-content:center;gap:7px;border-radius:5px;font-size:13px;font-weight:700;transition:.16s ease}",
    ".p091-save-button{color:#fff;border:0;background:linear-gradient(135deg,#34d399,var(--p091-green));box-shadow:0 7px 14px rgba(22,163,74,.2)}",
    ".p091-reset-button{color:#334155;border:1px solid #94a3b8;background:linear-gradient(#fff,#e2e8f0)}",
    /* footer */
    ".p091-footer{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 18px;color:#64748b;border-top:1px solid #94a3b8;background:#fff;font-size:11px}",
    /* toast */
    ".p091-toast{position:fixed;right:20px;bottom:20px;z-index:20;visibility:hidden;padding:11px 15px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 16px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(10px);transition:.2s ease}",
    ".p091-toast.p091-show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* confirm modal */
    ".p091-modal-backdrop{position:fixed;inset:0;z-index:30;visibility:hidden;opacity:0;background:rgba(15,23,42,.45);transition:.2s ease}",
    ".p091-modal-backdrop.p091-show{visibility:visible;opacity:1}",
    ".p091-modal{position:fixed;top:50%;left:50%;z-index:31;visibility:hidden;transform:translate(-50%,-50%);width:min(92vw,420px);padding:24px;color:var(--p091-text);border:1px solid #64748b;border-radius:12px;background:#fff;box-shadow:0 18px 40px rgba(15,23,42,.3)}",
    ".p091-modal.p091-show{visibility:visible}",
    ".p091-modal h3{margin-bottom:12px;color:#1e3a8a;font-size:16px;font-weight:700}",
    ".p091-modal p{margin-bottom:16px;color:#64748b;font-size:13px;line-height:1.5}",
    ".p091-modal-actions{display:flex;justify-content:flex-end;gap:10px}",
    ".p091-modal-btn{display:inline-flex;min-width:90px;height:38px;align-items:center;justify-content:center;border-radius:6px;font-size:13px;font-weight:700;cursor:pointer;transition:.15s ease}",
    ".p091-modal-btn-confirm{color:#fff;border:0;background:linear-gradient(135deg,#34d399,#059669);box-shadow:0 4px 12px rgba(5,150,105,.25)}",
    ".p091-modal-btn-confirm:hover{filter:brightness(.95);transform:translateY(-1px)}",
    ".p091-modal-btn-cancel{color:#334155;border:1px solid #94a3b8;background:linear-gradient(#fff,#e2e8f0)}",
    ".p091-modal-btn-cancel:hover{filter:brightness(.97);transform:translateY(-1px)}",
    /* placeholder (รอดำเนินงาน) */
    ".p091-placeholder{display:flex;min-height:400px;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#f8fafc}",
    ".p091-placeholder-icon{font-size:64px;opacity:.5}",
    ".p091-placeholder-text{color:#64748b;font-size:18px;font-weight:700}",
    /* purchase price (ราคาซื้อ) */
    ".p091-purchase-workspace{padding:18px;background:#f8fafc}",
    ".p091-purchase-search{display:grid;grid-template-columns:minmax(440px,1fr) auto;gap:24px;min-height:138px;align-items:start;padding:15px 20px}",
    ".p091-purchase-fields{display:grid;grid-template-columns:85px 410px;gap:16px 10px;align-items:start}",
    ".p091-purchase-fields label{color:#334155;font-size:13px;font-weight:700;text-align:right;padding-top:8px}",
    ".p091-purchase-fields input,.p091-purchase-fields select{width:100%;height:35px;padding:0 9px;border:1px solid #94a3b8;border-radius:4px;background:#fff;font-size:13px}",
    ".p091-supplier-toolbar{display:flex;gap:8px;padding:0 18px 8px;background:#f8fafc}",
    ".p091-tool-button{display:inline-flex;height:34px;align-items:center;gap:6px;padding:0 12px;border:1px solid #cbd5e1;border-radius:5px;background:#fff;font-size:12px;font-weight:700}",
    ".p091-tool-button.p091-add{color:#166534;border-color:#86efac;background:#dcfce7}",
    ".p091-tool-button.p091-delete{color:#b91c1c;border-color:#fecaca;background:#fef2f2}",
    ".p091-round-icon{display:grid;width:19px;height:19px;place-items:center;color:#fff;border-radius:50%;font-size:15px;font-weight:700;line-height:1}",
    ".p091-add .p091-round-icon{background:#16a34a}",
    ".p091-delete .p091-round-icon{background:#dc2626}",
    ".p091-purchase-table-zone{min-height:620px;overflow:auto;padding:0;border:1px solid #64748b;background:#a3a3a3}",
    ".p091-purchase-table{width:min(100%,1260px);min-width:1120px;border-collapse:collapse;background:#fff;font-family:Arial,'Noto Sans Thai',sans-serif;font-size:12px}",
    ".p091-purchase-table th{position:sticky;top:0;z-index:1;padding:7px 8px;color:#1e293b;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:700;text-align:center}",
    ".p091-purchase-table td{height:30px;padding:4px 8px;border:1px solid #cbd5e1;white-space:nowrap}",
    ".p091-purchase-table td.p091-center{text-align:center}",
    ".p091-purchase-table td.p091-number{text-align:right}",
    ".p091-purchase-table tbody tr{cursor:pointer;transition:.12s ease}",
    ".p091-purchase-table tbody tr:hover td{background:#eff6ff}",
    ".p091-purchase-table tbody tr.p091-active td{color:#fff;background:#0878d1}",
    ".p091-purchase-table .p091-product-code{color:var(--p091-blue-dark);font-weight:700}",
    ".p091-purchase-table tbody tr.p091-active .p091-product-code{color:#fff}",
    ".p091-editable input,.p091-editable select{width:100%;height:27px;padding:0 5px;color:#172033;border:0;border-radius:0;background:#e8f0ff;font-family:Arial,'Noto Sans Thai',sans-serif;font-size:12px}",
    ".p091-editable input{text-align:right}",
    ".p091-editable.p091-description input{text-align:left}",
    ".p091-editable select{background:#e5e7eb}",
    ".p091-purchase-table tbody tr.p091-active .p091-editable input,.p091-purchase-table tbody tr.p091-active .p091-editable select{background:#dbeafe}",
    ".p091-footer-actions{display:flex;justify-content:flex-end;gap:10px;padding:12px 18px;background:#f8fafc}",
    "@media (max-width:800px){",
    "  .p091-purchase-search{grid-template-columns:1fr}",
    "  .p091-purchase-fields{grid-template-columns:1fr}",
    "  .p091-purchase-fields label{text-align:left}",
    "  .p091-vat-button{width:100%}",
    "}",
    "@media (max-width:780px){",
    "  .p091-app{padding:10px}",
    "  .p091-search-panel{padding:16px}",
    "  .p091-search-fields{grid-template-columns:1fr;width:100%}",
    "  .p091-search-fields label{text-align:left}",
    "  .p091-product-name{grid-column:auto}",
    "  .p091-choose-button{width:100%}",
    "  .p091-price-workspace{padding:0 8px 8px}",
    "  .p091-actions{padding-right:12px}",
    "  .p091-footer{align-items:flex-start;flex-direction:column}",
    "}"
  ].join("\n");

  /* ---------- markup ---------- */
  var MARKUP = (
    '<section class="p091-window">' +
    '  <header class="p091-titlebar">' +
    '    <h1><span class="p091-title-icon">¥</span>ตั้งราคาสินค้า</h1>' +
    '  </header>' +
    '  <nav class="p091-tabs" id="p091Tabs">' +
    '    <button class="p091-tab p091-active" type="button" data-tab="sale">ราคาขาย</button>' +
    '    <button class="p091-tab" type="button" data-tab="purchase">ราคาซื้อ</button>' +
    '    <button class="p091-tab" type="button" data-tab="advance">ตั้งราคาสินค้าล่วงหน้า</button>' +
    '    <button class="p091-tab" type="button" data-tab="advance-odoo">ตั้งราคาสินค้าล่วงหน้า Odoo</button>' +
    '    <button class="p091-tab" type="button" data-tab="check">Check Price</button>' +
    '    <button class="p091-tab" type="button" data-tab="check-group">Check Price Group</button>' +
    '  </nav>' +
    '  <div id="p091WindowContent">' +
    '    <div id="p091SaleContent">' +
    '      <section class="p091-search-panel">' +
    '        <div class="p091-search-fields">' +
    '          <label for="p091ProductCode">รหัสสินค้า</label>' +
    '          <div class="p091-autocomplete-wrapper">' +
    '            <input id="p091ProductCode" type="text" value="" autocomplete="off" placeholder="พิมพ์รหัสสินค้า...">' +
    '            <button class="p091-clear-button" id="p091ClearButton" type="button" style="display:none">×</button>' +
    '            <div class="p091-autocomplete-dropdown" id="p091AutocompleteDropdown"></div>' +
    '          </div>' +
    '          <label for="p091ProductName">ชื่อสินค้า</label>' +
    '          <div class="p091-product-name" id="p091ProductName"></div>' +
    '        </div>' +
    '      </section>' +
    '      <section class="p091-price-workspace">' +
    '        <section class="p091-price-section old">' +
    '          <div class="p091-section-title old-title">เก่า</div>' +
    '          <div class="p091-table-zone">' +
    '            <table class="p091-table">' +
    '              <thead><tr><th>รหัสสินค้า</th><th>รายละเอียดสินค้า</th><th>STPsp</th><th>No</th><th>คำอธิบายราคา</th><th>ราคา</th><th>หน่วยนับ</th></tr></thead>' +
    '              <tbody id="p091OldRows"></tbody>' +
    '            </table>' +
    '          </div>' +
    '        </section>' +
    '        <section class="p091-price-section new">' +
    '          <div class="p091-section-title new-title">ใหม่</div>' +
    '          <div class="p091-table-zone">' +
    '            <table class="p091-table">' +
    '              <thead><tr><th>รหัสสินค้า</th><th>รายละเอียดสินค้า</th><th>STPsp</th><th>No</th><th>คำอธิบายราคา</th><th>ราคา</th><th>หน่วยนับ</th></tr></thead>' +
    '              <tbody id="p091NewRows"></tbody>' +
    '            </table>' +
    '          </div>' +
    '        </section>' +
    '      </section>' +
    '      <div class="p091-actions">' +
    '        <button class="p091-action-button p091-save-button" id="p091SaveButton" type="button">บันทึก</button>' +
    '        <button class="p091-action-button p091-reset-button" id="p091ResetButton" type="button">Reset</button>' +
    '      </div>' +
    '      <footer class="p091-footer">' +
    '        <span id="p091FooterText">แก้ไขข้อมูลราคาแล้วกด บันทึก เพื่อยืนยัน</span>' +
    '        <span>สินค้า: <strong id="p091FooterProduct"></strong></span>' +
    '      </footer>' +
    '    </div>' +
    '    <div id="p091PurchaseContent" style="display:none">' +
    '      <section class="p091-purchase-workspace">' +
    '        <section class="p091-purchase-search">' +
    '          <div class="p091-purchase-fields">' +
    '            <label for="p091PurchaseProductCode">รหัสสินค้า</label>' +
    '            <div class="p091-autocomplete-wrapper">' +
    '              <input id="p091PurchaseProductCode" type="text" value="" autocomplete="off" placeholder="พิมพ์รหัสสินค้า...">' +
    '              <button class="p091-clear-button" id="p091PurchaseClearButton" type="button" style="display:none">×</button>' +
    '              <div class="p091-autocomplete-dropdown" id="p091PurchaseAutocompleteDropdown"></div>' +
    '            </div>' +
    '            <label for="p091PurchaseProductName">ชื่อสินค้า</label>' +
    '            <div class="p091-product-name" id="p091PurchaseProductName"></div>' +
    '          </div>' +
    '        </section>' +
    '        <div class="p091-supplier-toolbar">' +
    '          <button class="p091-tool-button p091-add" id="p091AddButton" type="button">' +
    '            <span class="p091-round-icon">+</span>' +
    '            Add Supplier' +
    '          </button>' +
    '          <button class="p091-tool-button p091-delete" id="p091DeleteButton" type="button">' +
    '            <span class="p091-round-icon">×</span>' +
    '            Delete Supplier' +
    '          </button>' +
    '        </div>' +
    '        <section class="p091-purchase-table-zone">' +
    '          <table class="p091-purchase-table">' +
    '            <thead><tr><th>รหัสสินค้า</th><th>รายละเอียดสินค้า</th><th>STPsp</th><th>No.</th><th>คำอธิบายซื้อ</th><th>ต้นทุน</th><th>ส่วนลด% รายการ 1</th><th>ส่วนลด% รายการ 2</th><th>ราคาหลังหักส่วนลด</th><th>หน่วยนับ</th></tr></thead>' +
    '            <tbody id="p091SupplierRows"></tbody>' +
    '          </table>' +
    '        </section>' +
    '      </section>' +
    '      <div class="p091-footer-actions">' +
    '        <button class="p091-action-button p091-save-button" id="p091PurchaseSaveButton" type="button">บันทึก</button>' +
    '        <button class="p091-action-button p091-reset-button" id="p091PurchaseResetButton" type="button">Reset</button>' +
    '      </div>' +
    '      <footer class="p091-footer">' +
    '        <span id="p091PurchaseFooterText">เลือก Supplier หรือแก้ไขราคาซื้อ แล้วกด SAVE เพื่อบันทึก</span>' +
    '        <span>สินค้า: <strong id="p091PurchaseFooterProduct"></strong></span>' +
    '      </footer>' +
    '    </div>' +
    '    <div id="p091PlaceholderContent" style="display:none">' +
    '      <section class="p091-placeholder">' +
    '        <div class="p091-placeholder-icon">🚧</div>' +
    '        <div class="p091-placeholder-text">รอดำเนินงาน</div>' +
    '      </section>' +
    '    </div>' +
    '  </div>' +
    '  <div class="p091-modal-backdrop" id="p091ModalBackdrop"></div>' +
    '  <div class="p091-modal" id="p091Modal">' +
    '    <h3 id="p091ModalTitle">ยืนยันการบันทึก</h3>' +
    '    <p id="p091ModalMessage">คุณต้องการ บันทึกใช่หรือไม่?</p>' +
    '    <div class="p091-modal-actions">' +
    '      <button class="p091-modal-btn p091-modal-btn-cancel" id="p091ModalCancel" type="button">ยกเลิก</button>' +
    '      <button class="p091-modal-btn p091-modal-btn-confirm" id="p091ModalConfirm" type="button">บันทึก</button>' +
    '    </div>' +
    '  </div>' +
    '</section>'
  );

  /* ---------- mock data (จาก demo) ---------- */
  var products = {
    "10300019": {
      name: "ถังพ่นยา-2L (เหล็กๆ) ยาว [20Ea/CT]",
      old: [
        { no: "A", desc: "1", price: 55, unit: "Ea" },
        { no: "I", desc: "Retail/UnPack", price: 65, unit: "Ea" },
        { no: "R", desc: "Redeem (1Ea/หน่วยแลกใช้แต้ม)", price: 600, unit: "Ea" }
      ],
      new: [
        { no: "A", desc: "1", price: 55, unit: "Ea" },
        { no: "B", desc: "", price: 0, unit: "Ea" },
        { no: "C", desc: "", price: 0, unit: "Ea" },
        { no: "D", desc: "", price: 0, unit: "Ea" },
        { no: "E", desc: "", price: 0, unit: "Ea" },
        { no: "F", desc: "CL", price: 0, unit: "Ea" },
        { no: "G", desc: "ShockPrice", price: 0, unit: "Ea" },
        { no: "H", desc: "Combo", price: 0, unit: "Ea" },
        { no: "I", desc: "Retail/UnPack", price: 65, unit: "Ea" },
        { no: "J", desc: "BKK-1", price: 0, unit: "Ea" },
        { no: "K", desc: "BKK-2", price: 0, unit: "Ea" },
        { no: "L", desc: "BKK-3", price: 0, unit: "Ea" },
        { no: "R", desc: "Redeem (1Ea/หน่วยแลกใช้แต้ม)", price: 600, unit: "Ea" },
        { no: "Z", desc: "Remark", price: 0, unit: "Ea" }
      ]
    },
    "10010246": {
      name: "กรองแสง-3เข็ม (ไก่ชน-MCT) 80% ดำ 2×90m [Ea]",
      old: [
        { no: "A", desc: "ราคาขายปลีก", price: 1450, unit: "Ea" },
        { no: "I", desc: "Retail/UnPack", price: 1500, unit: "Ea" },
        { no: "R", desc: "Redeem", price: 12000, unit: "Ea" }
      ],
      new: [
        { no: "A", desc: "ราคาขายปลีก", price: 1450, unit: "Ea" },
        { no: "B", desc: "", price: 0, unit: "Ea" },
        { no: "C", desc: "", price: 0, unit: "Ea" },
        { no: "D", desc: "", price: 0, unit: "Ea" },
        { no: "E", desc: "", price: 0, unit: "Ea" },
        { no: "F", desc: "CL", price: 0, unit: "Ea" },
        { no: "G", desc: "ShockPrice", price: 0, unit: "Ea" },
        { no: "H", desc: "Combo", price: 0, unit: "Ea" },
        { no: "I", desc: "Retail/UnPack", price: 1500, unit: "Ea" },
        { no: "J", desc: "BKK-1", price: 0, unit: "Ea" },
        { no: "K", desc: "BKK-2", price: 0, unit: "Ea" },
        { no: "L", desc: "BKK-3", price: 0, unit: "Ea" },
        { no: "R", desc: "Redeem", price: 12000, unit: "Ea" },
        { no: "Z", desc: "Remark", price: 0, unit: "Ea" }
      ]
    }
  };

  /* ---------- mock data สำหรับราคาซื้อ (จาก demo) ---------- */
  var purchaseProducts = {
    "11100079": {
      name: "ผ้าฟาง-ม้วน-72 นิ้ว-ลาย 40y(T)",
      rows: [
        { no: "A", supplier: "บริษัทตัวอย่าง Supplier A", cost: 372, discount1: 0, discount2: 0, unit: "Ea" },
        { no: "B", supplier: "บริษัทตัวอย่าง Supplier B", cost: 328, discount1: 0, discount2: 0, unit: "Ea" }
      ]
    },
    "10300019": {
      name: "ถังพ่นยา-2L (เหล็กๆ) ยาว [20Ea/CT]",
      rows: [
        { no: "A", supplier: "โรงงานพลาสติกไทย", cost: 48, discount1: 0, discount2: 0, unit: "Ea" },
        { no: "B", supplier: "ผู้จัดจำหน่ายกลาง", cost: 50, discount1: 5, discount2: 0, unit: "Ea" }
      ]
    }
  };

  var currentProductCode = "";
  var selectedOldRow = 0;
  var selectedNewRow = 0;
  var workingData = null;
  var toastTimer = null;
  var activeTab = "sale";

  /* ---------- purchase price state ---------- */
  var currentPurchaseProductCode = "";
  var currentPurchaseProductName = "";
  var purchaseWorkingRows = [];
  var purchaseSelectedIndex = 0;
  
  /* ---------- unit state (Tab1) ---------- */
  var productUnits = []; // {ID: "1", Uname: "Ea"}, ...

  function mount(root) {
    if (!document.getElementById("p091Styles")) {
      var style = document.createElement("style");
      style.id = "p091Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p091-app">' + MARKUP + '<div class="p091-toast" id="p091Toast"></div></div>';

    function $(id) { return root.querySelector("#" + id); }

    function escapeHTML(value) {
      return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function clone(value) {
      return JSON.parse(JSON.stringify(value));
    }

    function showToast(message) {
      var toast = $("p091Toast");
      toast.textContent = message;
      clearTimeout(toastTimer);
      toast.classList.add("p091-show");
      toastTimer = setTimeout(function () { toast.classList.remove("p091-show"); }, 1900);
    }

    /* ---------- confirm modal ---------- */
    var modalCallback = null;
    
    function showModal(title, message, callback) {
      $("p091ModalTitle").textContent = title;
      $("p091ModalMessage").textContent = message;
      modalCallback = callback;
      $("p091ModalBackdrop").classList.add("p091-show");
      $("p091Modal").classList.add("p091-show");
    }
    
    function hideModal() {
      $("p091ModalBackdrop").classList.remove("p091-show");
      $("p091Modal").classList.remove("p091-show");
      modalCallback = null;
    }
    
    $("p091ModalConfirm").addEventListener("click", function () {
      if (modalCallback) modalCallback();
      hideModal();
    });
    
    $("p091ModalCancel").addEventListener("click", function () {
      hideModal();
    });
    
    $("p091ModalBackdrop").addEventListener("click", function () {
      hideModal();
    });

    function renderOldRows() {
      var product = workingData;
      var tbody = $("p091OldRows");
      tbody.innerHTML = product.old.map(function (row, index) {
        return '<tr data-index="' + index + '" class="' + (index === selectedOldRow ? "p091-active" : "") + '">' +
          '<td class="p091-product-code">' + currentProductCode + '</td>' +
          '<td>' + escapeHTML(product.name) + '</td>' +
          '<td class="p091-center">1</td>' +
          '<td class="p091-center">' + escapeHTML(row.no) + '</td>' +
          '<td>' + escapeHTML(row.desc) + '</td>' +
          '<td class="p091-number">' + Number(row.price).toLocaleString("en-US") + '</td>' +
          '<td>' + escapeHTML(row.unit) + '</td>' +
          '</tr>';
      }).join("");
    }

    function renderNewRows() {
      var product = workingData;
      var tbody = $("p091NewRows");
      tbody.innerHTML = product.new.map(function (row, index) {
        // C# logic: rows 5-7 (F, G, H) can only edit price, not description
        var isReadonly = (index >= 5 && index <= 7);
        var descCellClass = isReadonly ? "p091-readonly-cell" : "p091-editable-cell p091-description";
        
        // Build unit options from fetched units
        var unitOptions = "";
        if (productUnits.length > 0) {
          unitOptions = productUnits.map(function(u) {
            return '<option value="' + u.ID + '"' + (row.unit === u.ID ? " selected" : "") + '>' + escapeHTML(u.Uname) + '</option>';
          }).join("");
        } else {
          // Fallback to default units if not loaded
          unitOptions = '<option value="1"' + (row.unit === "1" ? " selected" : "") + '>Ea</option>' +
            '<option value="2"' + (row.unit === "2" ? " selected" : "") + '>Bag</option>' +
            '<option value="3"' + (row.unit === "3" ? " selected" : "") + '>CT</option>' +
            '<option value="4"' + (row.unit === "4" ? " selected" : "") + '>Pack</option>';
        }
        
        return '<tr data-index="' + index + '" class="' + (index === selectedNewRow ? "p091-active" : "") + '">' +
          '<td class="p091-product-code">' + currentProductCode + '</td>' +
          '<td>' + escapeHTML(product.name) + '</td>' +
          '<td class="p091-center">1</td>' +
          '<td class="p091-center">' + escapeHTML(row.no) + '</td>' +
          '<td class="' + descCellClass + '"><input type="text" data-field="desc" data-index="' + index + '" value="' + escapeHTML(row.desc) + '" aria-label="คำอธิบายราคา"' + (isReadonly ? " readonly" : "") + '></td>' +
          '<td class="p091-editable-cell"><input type="number" min="0" step="0.01" data-field="price" data-index="' + index + '" value="' + row.price + '" aria-label="ราคา"></td>' +
          '<td class="p091-editable-cell"><select data-field="unit" data-index="' + index + '" aria-label="หน่วยนับ">' +
          unitOptions +
          '</select></td>' +
          '</tr>';
      }).join("");
    }

    function renderAll() {
      $("p091ProductName").textContent = workingData.name;
      $("p091FooterProduct").textContent = currentProductCode;
      $("p091ProductCode").value = currentProductCode;
      renderOldRows();
      renderNewRows();
    }

    function loadProduct(code) {
      var inputCode = code.trim();
      if (!inputCode) {
        showToast("กรุณาระบุรหัสสินค้า");
        return;
      }
      
      // Call API to load product data
      fetch("api/p091_sale_load.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId: "c1788406814359", vnos: inputCode })
      })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.ok) {
          showToast(data.error || "ไม่พบข้อมูลสินค้า");
          return;
        }
        
        currentProductCode = inputCode;
        
        // Build old rows from API data
        var oldRows = data.rows.map(function(row) {
          return {
            no: row.STPchar,
            desc: row.STPdesc,
            price: Number(row.STPprice || 0),
            unit: row.STPunit || "1" // Use unit ID, not name
          };
        });
        
        // Build new rows (14 standard characters)
        var newRows = [];
        var stpchars = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "R", "Z"];
        var defaultDescs = {
          "F": "CL", "G": "ShockPrice", "H": "Combo", "I": "Retail/UnPack",
          "J": "BKK-1", "K": "BKK-2", "L": "BKK-3", "R": "Redeem", "Z": "Remark"
        };
        
        stpchars.forEach(function(char) {
          var existing = data.rows.find(function(r) { return r.STPchar === char; });
          if (existing) {
            newRows.push({
              no: char,
              desc: existing.STPdesc,
              price: Number(existing.STPprice || 0),
              unit: existing.STPunit || "1" // Use unit ID, not name
            });
          } else {
            newRows.push({
              no: char,
              desc: defaultDescs[char] || "",
              price: 0,
              unit: "1" // Default to unit ID 1
            });
          }
        });
        
        workingData = {
          name: data.rows.length > 0 ? data.rows[0].STKdescT1 : "",
          old: oldRows,
          new: newRows
        };
        
        // Fetch units from STK table
        fetch("api/p091_get_units.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ connectionId: "c1788406814359", vnos: inputCode })
        })
        .then(function(r) { return r.json(); })
        .then(function(unitData) {
          if (unitData.ok) {
            productUnits = unitData.units;
          } else {
            productUnits = [];
          }
          renderAll();
          $("p091FooterText").textContent = "กำลังแก้ไขราคาสินค้า " + currentProductCode;
          showToast("โหลดข้อมูลสินค้า " + currentProductCode + " เรียบร้อยแล้ว");
        })
        .catch(function(err) {
          productUnits = [];
          renderAll();
          $("p091FooterText").textContent = "กำลังแก้ไขราคาสินค้า " + currentProductCode;
          showToast("โหลดข้อมูลสินค้า " + currentProductCode + " เรียบร้อยแล้ว");
        });
      })
      .catch(function(err) {
        showToast("เกิดข้อผิดพลาด: " + err.message);
      });
    }

    // Events
    // Autocomplete for Tab1 (Sale)
    var autocompleteTimer = null;
    
    $("p091ProductCode").addEventListener("input", function () {
      var keyword = this.value.trim();
      var clearButton = $("p091ClearButton");
      var dropdown = $("p091AutocompleteDropdown");
      
      // Show/hide clear button
      clearButton.style.display = keyword ? "flex" : "none";
      
      // Clear previous timer
      clearTimeout(autocompleteTimer);
      
      if (keyword.length < 1) {
        dropdown.style.display = "none";
        return;
      }
      
      // Debounce autocomplete search
      autocompleteTimer = setTimeout(function () {
        fetch("api/p091_autocomplete.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ connectionId: "c1788406814359", keyword: keyword })
        })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (!data.ok || !data.rows.length) {
            dropdown.style.display = "none";
            return;
          }
          
          dropdown.innerHTML = data.rows.map(function(row) {
            return '<div class="p091-autocomplete-item" data-code="' + escapeHTML(row.STKcode) + '">' +
              '<div class="p091-autocomplete-code">' + escapeHTML(row.STKcode) + '</div>' +
              '<div class="p091-autocomplete-desc">' + escapeHTML(row.STKdescT1 || "") + '</div>' +
              '</div>';
          }).join("");
          
          dropdown.style.display = "block";
          
          // Add click listeners to items
          dropdown.querySelectorAll(".p091-autocomplete-item").forEach(function(item) {
            item.addEventListener("click", function() {
              var code = this.dataset.code;
              $("p091ProductCode").value = code;
              dropdown.style.display = "none";
              loadProduct(code);
            });
          });
        })
        .catch(function(err) {
          console.error("Autocomplete error:", err);
          dropdown.style.display = "none";
        });
      }, 300);
    });
    
    $("p091ProductCode").addEventListener("blur", function () {
      setTimeout(function() {
        $("p091AutocompleteDropdown").style.display = "none";
      }, 200);
    });
    
    $("p091ClearButton").addEventListener("click", function () {
      $("p091ProductCode").value = "";
      $("p091AutocompleteDropdown").style.display = "none";
      this.style.display = "none";
      $("p091ProductCode").focus();
    });

    $("p091OldRows").addEventListener("click", function (event) {
      var row = event.target.closest("tr");
      if (!row) return;
      selectedOldRow = Number(row.dataset.index);
      renderOldRows();
    });

    $("p091NewRows").addEventListener("click", function (event) {
      // Don't re-render if clicking on input or select (to avoid losing focus)
      var target = event.target;
      if (target.tagName === "INPUT" || target.tagName === "SELECT") {
        return;
      }
      
      var row = event.target.closest("tr");
      if (!row) return;
      selectedNewRow = Number(row.dataset.index);
      renderNewRows();
    });

    $("p091NewRows").addEventListener("input", function (event) {
      var input = event.target;
      if (!input.dataset.field) return;
      var index = Number(input.dataset.index);
      var field = input.dataset.field;
      workingData.new[index][field] = field === "price" ? Number(input.value || 0) : input.value;
      selectedNewRow = index;
    });

    $("p091NewRows").addEventListener("change", function (event) {
      var input = event.target;
      if (!input.dataset.field) return;
      var index = Number(input.dataset.index);
      var field = input.dataset.field;
      workingData.new[index][field] = field === "price" ? Number(input.value || 0) : input.value;
      selectedNewRow = index;
    });

    $("p091SaveButton").addEventListener("click", function () {
      if (!workingData) {
        showToast("ยังไม่ได้โหลดข้อมูลสินค้า");
        return;
      }
      
      // Validate rows before showing modal
      var validRows = workingData.new.filter(function(row) {
        return Number(row.price) > 0;
      });
      
      if (validRows.length === 0) {
        showToast("ไม่มีแถวที่มีราคา > 0 — กรุณากรอกราคาก่อนบันทึก");
        return;
      }
      
      // Check for invalid data (negative prices)
      var hasNegativePrice = workingData.new.some(function(row) {
        return Number(row.price) < 0;
      });
      
      if (hasNegativePrice) {
        showToast("พบราคาติดลบ — กรุณาแก้ไขราคาให้ถูกต้อง");
        return;
      }
      
      // Show confirm modal
      showModal("ยืนยันการบันทึก", "คุณต้องการ บันทึกใช่หรือไม่?", function () {
        // Build rows array for API
        var rows = workingData.new.map(function(row) {
          return {
            STPchar: row.no,
            STPdesc: row.desc,
            STPprice: String(row.price),
            STPunit: String(row.unit) // unit is already ID (1, 2, 3, 4, etc.)
          };
        });
        
        // Call API to save
        fetch("api/p091_sale_save.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            connectionId: "c1788406814359", 
            vnos: currentProductCode,
            rows: rows 
          })
        })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (!data.ok) {
            showToast(data.error || "บันทึกไม่สำเร็จ");
            return;
          }
          
          var updatedRows = workingData.new.filter(function (row) { return Number(row.price) > 0; }).length;
          $("p091FooterText").textContent = "บันทึกราคาสินค้า " + currentProductCode + " เรียบร้อยแล้ว · พบราคาใช้งาน " + updatedRows + " รายการ";
          showToast(data.message || "บันทึกข้อมูลราคาเรียบร้อยแล้ว");
          loadProduct(currentProductCode); // Reload data
        })
        .catch(function(err) {
          showToast("เกิดข้อผิดพลาด: " + err.message);
        });
      });
    });

    $("p091ResetButton").addEventListener("click", function () {
      // Clear everything — return to initial state (same as page load)
      currentProductCode = "";
      workingData = { name: "", old: [], new: [] };
      selectedOldRow = 0;
      selectedNewRow = 0;
      renderAll();
      $("p091ProductCode").value = "";
      $("p091ClearButton").style.display = "none";
      $("p091FooterText").textContent = "แก้ไขข้อมูลราคาแล้วกด บันทึก เพื่อยืนยัน";
      showToast("Reset ข้อมูลเรียบร้อยแล้ว");
    });

    /* ---------- purchase price functions ---------- */
    function formatPrice(value) {
      return Number(value || 0).toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      });
    }

    function calculateNetPrice(row) {
      var afterDiscount1 = Number(row.cost || 0) * (1 - Number(row.discount1 || 0) / 100);
      return afterDiscount1 * (1 - Number(row.discount2 || 0) / 100);
    }

    function renderPurchaseRows() {
      var tbody = $("p091SupplierRows");
      tbody.innerHTML = purchaseWorkingRows.map(function (row, index) {
        var netPrice = calculateNetPrice(row);
        
        // Build unit options from fetched units
        var unitOptions = "";
        if (productUnits.length > 0) {
          unitOptions = productUnits.map(function(u) {
            return '<option value="' + u.ID + '"' + (row.unit === u.ID ? " selected" : "") + '>' + escapeHTML(u.Uname) + '</option>';
          }).join("");
        } else {
          // Fallback to default units if not loaded
          unitOptions = '<option value="1"' + (row.unit === "1" ? " selected" : "") + '>Ea</option>' +
            '<option value="2"' + (row.unit === "2" ? " selected" : "") + '>Bag</option>' +
            '<option value="3"' + (row.unit === "3" ? " selected" : "") + '>CT</option>' +
            '<option value="4"' + (row.unit === "4" ? " selected" : "") + '>Pack</option>';
        }
        
        return '<tr data-index="' + index + '" class="' + (index === purchaseSelectedIndex ? "p091-active" : "") + '">' +
          '<td class="p091-product-code">' + currentPurchaseProductCode + '</td>' +
          '<td>' + escapeHTML(currentPurchaseProductName) + '</td>' +
          '<td class="p091-center">2</td>' +
          '<td class="p091-center">' + escapeHTML(row.no) + '</td>' +
          '<td class="p091-editable p091-description"><input type="text" data-field="supplier" data-index="' + index + '" value="' + escapeHTML(row.supplier) + '" aria-label="คำอธิบายซื้อ"></td>' +
          '<td class="p091-editable"><input type="number" min="0" step="0.01" data-field="cost" data-index="' + index + '" value="' + row.cost + '" aria-label="ต้นทุน"></td>' +
          '<td class="p091-editable"><input type="number" min="0" max="100" step="0.01" data-field="discount1" data-index="' + index + '" value="' + row.discount1 + '" aria-label="ส่วนลดรายการ 1"></td>' +
          '<td class="p091-editable"><input type="number" min="0" max="100" step="0.01" data-field="discount2" data-index="' + index + '" value="' + row.discount2 + '" aria-label="ส่วนลดรายการ 2"></td>' +
          '<td class="p091-number">' + formatPrice(netPrice) + '</td>' +
          '<td class="p091-editable"><select data-field="unit" data-index="' + index + '" aria-label="หน่วยนับ">' +
          unitOptions +
          '</select></td>' +
          '</tr>';
      }).join("");
      $("p091PurchaseProductName").textContent = currentPurchaseProductName;
      $("p091PurchaseFooterProduct").textContent = currentPurchaseProductCode;
      $("p091PurchaseProductCode").value = currentPurchaseProductCode;
    }

    function loadPurchaseProduct(code) {
      var productCode = code.trim();
      if (!productCode) {
        showToast("กรุณาระบุรหัสสินค้า");
        return;
      }
      
      // Call API to load product data
      fetch("api/p091_buy_load.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectionId: "c1788406814359", vnos: productCode })
      })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        if (!data.ok) {
          showToast(data.error || "ไม่พบข้อมูลสินค้า");
          return;
        }
        
        currentPurchaseProductCode = productCode;
        currentPurchaseProductName = data.rows.length > 0 ? data.rows[0].STKdescT1 : "";
        
        // Build rows from API data
        purchaseWorkingRows = data.rows.map(function(row) {
          return {
            no: row.STPchar,
            supplier: row.STPdesc || "",
            cost: Number(row.STPcost || 0),
            discount1: Number(row.STPdis1 || 0),
            discount2: Number(row.STPdis2 || 0),
            price: Number(row.STPprice || 0),
            unit: row.STPunit || "1" // Use unit ID, not name
          };
        });
        
        // Fetch units from STK table
        fetch("api/p091_get_units.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ connectionId: "c1788406814359", vnos: productCode })
        })
        .then(function(r) { return r.json(); })
        .then(function(unitData) {
          if (unitData.ok) {
            productUnits = unitData.units;
          } else {
            productUnits = [];
          }
          purchaseSelectedIndex = 0;
          renderPurchaseRows();
          $("p091PurchaseFooterText").textContent = "กำลังแก้ไขราคาซื้อของสินค้า " + currentPurchaseProductCode;
          showToast("โหลดข้อมูลสินค้า " + currentPurchaseProductCode + " เรียบร้อยแล้ว");
        })
        .catch(function(err) {
          productUnits = [];
          purchaseSelectedIndex = 0;
          renderPurchaseRows();
          $("p091PurchaseFooterText").textContent = "กำลังแก้ไขราคาซื้อของสินค้า " + currentPurchaseProductCode;
          showToast("โหลดข้อมูลสินค้า " + currentPurchaseProductCode + " เรียบร้อยแล้ว");
        });
      })
      .catch(function(err) {
        showToast("เกิดข้อผิดพลาด: " + err.message);
      });
    }

    function updatePurchaseRowFromInput(element) {
      var field = element.dataset.field;
      var index = Number(element.dataset.index);
      if (!field || isNaN(index)) return;
      purchaseWorkingRows[index][field] = ["cost", "discount1", "discount2"].indexOf(field) !== -1
        ? Number(element.value || 0)
        : element.value;
      purchaseSelectedIndex = index;
    }

    // Autocomplete for Tab2 (Purchase)
    var purchaseAutocompleteTimer = null;
    
    $("p091PurchaseProductCode").addEventListener("input", function () {
      var keyword = this.value.trim();
      var clearButton = $("p091PurchaseClearButton");
      var dropdown = $("p091PurchaseAutocompleteDropdown");
      
      // Show/hide clear button
      clearButton.style.display = keyword ? "flex" : "none";
      
      // Clear previous timer
      clearTimeout(purchaseAutocompleteTimer);
      
      if (keyword.length < 1) {
        dropdown.style.display = "none";
        return;
      }
      
      // Debounce autocomplete search
      purchaseAutocompleteTimer = setTimeout(function () {
        fetch("api/p091_autocomplete_buy.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ connectionId: "c1788406814359", keyword: keyword })
        })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (!data.ok || !data.rows.length) {
            dropdown.style.display = "none";
            return;
          }
          
          dropdown.innerHTML = data.rows.map(function(row) {
            return '<div class="p091-autocomplete-item" data-code="' + escapeHTML(row.STKcode) + '">' +
              '<div class="p091-autocomplete-code">' + escapeHTML(row.STKcode) + '</div>' +
              '<div class="p091-autocomplete-desc">' + escapeHTML(row.STKdescT1 || "") + '</div>' +
              '</div>';
          }).join("");
          
          dropdown.style.display = "block";
          
          // Add click listeners to items
          dropdown.querySelectorAll(".p091-autocomplete-item").forEach(function(item) {
            item.addEventListener("click", function() {
              var code = this.dataset.code;
              $("p091PurchaseProductCode").value = code;
              dropdown.style.display = "none";
              loadPurchaseProduct(code);
            });
          });
        })
        .catch(function(err) {
          console.error("Autocomplete error:", err);
          dropdown.style.display = "none";
        });
      }, 300);
    });
    
    $("p091PurchaseProductCode").addEventListener("blur", function () {
      setTimeout(function() {
        $("p091PurchaseAutocompleteDropdown").style.display = "none";
      }, 200);
    });
    
    $("p091PurchaseClearButton").addEventListener("click", function () {
      $("p091PurchaseProductCode").value = "";
      $("p091PurchaseAutocompleteDropdown").style.display = "none";
      this.style.display = "none";
      $("p091PurchaseProductCode").focus();
    });

    $("p091SupplierRows").addEventListener("click", function (event) {
      // Don't re-render if clicking on input or select (to avoid losing focus)
      var target = event.target;
      if (target.tagName === "INPUT" || target.tagName === "SELECT") {
        return;
      }
      
      var row = event.target.closest("tr");
      if (!row) return;
      purchaseSelectedIndex = Number(row.dataset.index);
      renderPurchaseRows();
    });

    $("p091SupplierRows").addEventListener("input", function (event) {
      if (!event.target.dataset.field) return;
      var field = event.target.dataset.field;
      var index = Number(event.target.dataset.index);
      
      // C# logic: dis2 can only be edited if dis1 > 0
      if (field === "discount2") {
        var dis1 = Number(purchaseWorkingRows[index].discount1 || 0);
        if (dis1 <= 0) {
          showToast("โปรดระบุส่วนลดรายการที่ 1");
          event.target.value = purchaseWorkingRows[index].discount2;
          return;
        }
      }
      
      updatePurchaseRowFromInput(event.target);
      
      // Calculate price when cost or discount2 changes
      if (field === "cost" || field === "discount2" || field === "discount1") {
        var row = purchaseWorkingRows[index];
        var cost = Number(row.cost || 0);
        var dis1 = Number(row.discount1 || 0);
        var dis2 = Number(row.discount2 || 0);
        
        if (cost > 0) {
          var result = cost;
          if (dis1 > 0) {
            result = cost * (1 - dis1 / 100);
            if (dis2 > 0) {
              result = result * (1 - dis2 / 100);
            }
          }
          row.price = result;
        } else {
          row.price = 0;
        }
        
        // Update price cell directly without re-rendering entire table
        var priceCell = event.target.closest("tr").querySelector(".p091-number");
        if (priceCell) {
          priceCell.textContent = formatPrice(row.price);
        }
      }
    });

    $("p091SupplierRows").addEventListener("change", function (event) {
      if (!event.target.dataset.field) return;
      updatePurchaseRowFromInput(event.target);
      renderPurchaseRows();
    });

    $("p091AddButton").addEventListener("click", function () {
      // Check if product is loaded first
      if (!currentPurchaseProductCode) {
        showToast("กรุณาค้นหาสินค้าก่อนเพิ่ม Supplier");
        return;
      }
      
      // Check if already at Z (26 rows)
      if (purchaseWorkingRows.length >= 26) {
        showToast("เพิ่มได้สูงสุด 26 รายการ (A-Z)");
        return;
      }
      
      var nextCode = String.fromCharCode(65 + purchaseWorkingRows.length);
      purchaseWorkingRows.push({
        no: nextCode,
        supplier: "Supplier ใหม่",
        cost: 0,
        discount1: 0,
        discount2: 0,
        unit: "Ea"
      });
      purchaseSelectedIndex = purchaseWorkingRows.length - 1;
      renderPurchaseRows();
      showToast("เพิ่ม Supplier ใหม่เรียบร้อยแล้ว");
    });

    $("p091DeleteButton").addEventListener("click", function () {
      if (!purchaseWorkingRows.length) {
        showToast("ไม่มี Supplier ให้ลบ");
        return;
      }
      var deleted = purchaseWorkingRows[purchaseSelectedIndex];
      purchaseWorkingRows.splice(purchaseSelectedIndex, 1);
      if (purchaseSelectedIndex >= purchaseWorkingRows.length) {
        purchaseSelectedIndex = Math.max(0, purchaseWorkingRows.length - 1);
      }
      renderPurchaseRows();
      showToast("ลบ " + deleted.supplier + " เรียบร้อยแล้ว");
    });

    $("p091PurchaseSaveButton").addEventListener("click", function () {
      if (!purchaseWorkingRows.length) {
        showToast("ไม่มีข้อมูลที่ต้องบันทึก");
        return;
      }
      
      // Show confirm modal
      showModal("ยืนยันการบันทึก", "คุณต้องการ บันทึกใช่หรือไม่?", function () {
        // Build rows array for API
        var rows = purchaseWorkingRows.map(function(row) {
          return {
            STPchar: row.no,
            STPdesc: row.supplier,
            STPcost: String(row.cost),
            STPdis1: String(row.discount1),
            STPdis2: String(row.discount2),
            STPprice: String(row.price),
            STPunit: String(row.unit) // unit is already ID (1, 2, 3, 4, etc.)
          };
        });
        
        // Call API to save
        fetch("api/p091_buy_save.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            connectionId: "c1788406814359", 
            vnos: currentPurchaseProductCode,
            rows: rows 
          })
        })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (!data.ok) {
            showToast(data.error || "บันทึกไม่สำเร็จ");
            return;
          }
          
          var netTotal = purchaseWorkingRows.reduce(function (sum, row) {
            return sum + calculateNetPrice(row);
          }, 0);
          
          $("p091PurchaseFooterText").textContent =
            "บันทึก Supplier " + purchaseWorkingRows.length + " รายการแล้ว · มูลค่าราคาซื้อรวม ฿" + formatPrice(netTotal);
          showToast(data.message || "บันทึกข้อมูลราคาซื้อเรียบร้อยแล้ว");
          loadPurchaseProduct(currentPurchaseProductCode); // Reload data
        })
        .catch(function(err) {
          showToast("เกิดข้อผิดพลาด: " + err.message);
        });
      });
    });

    $("p091PurchaseResetButton").addEventListener("click", function () {
      // Clear everything — return to initial state (same as page load)
      currentPurchaseProductCode = "";
      currentPurchaseProductName = "";
      purchaseWorkingRows = [];
      purchaseSelectedIndex = 0;
      renderPurchaseRows();
      $("p091PurchaseProductCode").value = "";
      $("p091PurchaseClearButton").style.display = "none";
      $("p091PurchaseFooterText").textContent = "เลือก Supplier หรือแก้ไขราคาซื้อ แล้วกด SAVE เพื่อบันทึก";
      showToast("Reset ข้อมูลเรียบร้อยแล้ว");
    });

    // Tabs
    function updateTabContent() {
      var saleContent = $("p091SaleContent");
      var purchaseContent = $("p091PurchaseContent");
      var placeholderContent = $("p091PlaceholderContent");
      
      saleContent.style.display = "none";
      purchaseContent.style.display = "none";
      placeholderContent.style.display = "none";
      
      if (activeTab === "sale") {
        saleContent.style.display = "block";
      } else if (activeTab === "purchase") {
        purchaseContent.style.display = "block";
      } else {
        placeholderContent.style.display = "block";
      }
    }

    root.querySelectorAll(".p091-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        root.querySelectorAll(".p091-tab").forEach(function (item) { item.classList.remove("p091-active"); });
        tab.classList.add("p091-active");
        activeTab = tab.dataset.tab;
        updateTabContent();
        showToast("เลือกเมนู: " + tab.textContent.trim());
      });
    });

    // Initialize — empty tables, user will search/load products manually
    workingData = { name: "", old: [], new: [] };
    renderAll();
    purchaseWorkingRows = [];
    renderPurchaseRows();
  }

  window.P091ProductPrice = { mount: mount };
})();
