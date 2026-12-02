/* P113 — Barcode Mr.DIY (UI เท่านั้น, ยังไม่มี API)
 * UI จาก demo/P113-demo.html + สเปซรายงานจาก C# demo/file_ref/Tailor_Made/AppStickerMrDIY/frm_StickerMrDIY.cs
 *   สติกเกอร์ 282×210pt (10×7 ซม.), ตาราง 3 คอลัมน์ 70/20/180 = 270pt, 3 แถว FixedHeight 60pt
 *   ฟอนต์ Helvetica 20pt (label) / 30pt (ค่า), ไม่มีบาร์โค้ด, 1 ดวงต่อหน้า จำนวนหน้าตาม Ctn
 */
(function () {
  "use strict";

  /* ---------- CSS (คัดลอกค่าเดิมจาก demo, scope ใน .p113-app) ---------- */
  var CSS = [
    ".p113-app{--primary:#2563eb;--primary-dark:#1e40af;--primary-soft:#eff6ff;--success:#059669;--danger:#dc2626;--text:#172033;--muted:#64748b;--border:#b6c5d8;--surface:#ffffff;--panel-bg:#e1fbfc;--preview-bg:#94a3b8;--radius:16px;--shadow:0 16px 34px rgba(15,23,42,.12);",
    "  width:min(100%,1200px);margin:0 auto;padding:22px;color:var(--text);border-radius:14px;",
    "  background:radial-gradient(circle at top left,rgba(37,99,235,.1),transparent 30%),#f1f5f9}",
    ".p113-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p113-app button,.p113-app input{font:inherit}",
    ".p113-app button{cursor:pointer}",
    ".p113-app button:focus-visible,.p113-app input:focus-visible{outline:3px solid rgba(37,99,235,.25);outline-offset:2px}",
    ".p113-app svg{display:block;width:20px;height:20px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2}",
    /* window */
    ".p113-window{overflow:hidden;border:1px solid #64748b;border-radius:var(--radius);background:var(--surface);box-shadow:var(--shadow)}",
    ".p113-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 9px 0 17px;color:#fff;background:linear-gradient(90deg,#1e3a8a,var(--primary))}",
    ".p113-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p113-titlebar-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    /* form */
    ".p113-form-area{display:flex;align-items:center;gap:24px;padding:23px;background:var(--panel-bg)}",
    ".p113-form-card{width:min(100%,410px);padding:22px 28px;border:1px solid #94a3b8;background:#fff}",
    ".p113-form-row{display:grid;grid-template-columns:95px minmax(0,1fr);gap:14px;align-items:center;margin-bottom:12px}",
    ".p113-form-row:last-child{margin-bottom:0}",
    ".p113-form-row label{font-size:18px;font-weight:600;text-align:right}",
    ".p113-form-row input{width:100%;height:38px;padding:0 9px;border:1px solid #94a3b8;border-radius:5px;outline:none;background:#fff;color:#0f172a;font-size:18px}",
    ".p113-form-row input:focus{border-color:var(--primary);box-shadow:0 0 0 4px rgba(37,99,235,.12)}",
    ".p113-packing-inputs{display:grid;grid-template-columns:1fr auto 1fr;gap:9px;align-items:center}",
    ".p113-packing-inputs span{font-size:23px;font-weight:700}",
    ".p113-generate-button{display:inline-flex;width:150px;height:50px;align-items:center;justify-content:center;gap:9px;color:#fff;border:0;border-radius:10px;background:linear-gradient(135deg,#38bdf8,var(--primary-dark));box-shadow:0 9px 20px rgba(37,99,235,.25);font-size:14px;font-weight:700;transition:.16s ease}",
    ".p113-generate-button:hover{transform:translateY(-2px);filter:brightness(1.06)}",
    /* summary */
    ".p113-summary-bar{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:9px 22px;color:#475569;border-top:1px solid var(--border);border-bottom:1px solid var(--border);background:#fff;font-size:12px}",
    ".p113-summary-chip{padding:4px 10px;color:#1d4ed8;border:1px solid #bfdbfe;border-radius:999px;background:var(--primary-soft);font-weight:700}",
    /* preview */
    ".p113-preview-area{position:relative;display:grid;min-height:610px;place-items:center;padding:50px 20px 84px;background:radial-gradient(circle at center,rgba(255,255,255,.08),transparent 38%),var(--preview-bg)}",
    /* label = สติกเกอร์จริง 282×210pt (10×7 ซม.) ตาม C# iTextSharp Rectangle(282f,210f) */
    ".p113-label-sheet{display:block;width:282pt;height:210pt;padding:1pt 0;overflow:hidden;background:#fff;box-shadow:0 18px 36px rgba(15,23,42,.25)}",
    ".p113-barcode-label{width:270pt;margin:0 auto;font-family:Helvetica,Arial,sans-serif}",
    ".p113-barcode-row{display:grid;height:60pt;align-items:end;margin:0}",
    ".p113-barcode-row.p113-row-code{grid-template-columns:70pt 200pt}",
    ".p113-barcode-row.p113-row-packing{grid-template-columns:90pt 180pt}",
    ".p113-barcode-row.p113-row-ctn{grid-template-columns:70pt 200pt}",
    ".p113-barcode-label-name{padding-bottom:5pt;font-size:20pt;font-weight:400;text-align:left}",
    ".p113-barcode-label-value{padding:0 0 5pt;color:#000;border-bottom:1pt solid #000;font-size:30pt;font-weight:400;line-height:1.1;text-align:center;white-space:nowrap}",
    /* toolbar */
    ".p113-toolbar{position:absolute;bottom:16px;display:flex;align-items:center;gap:8px;padding:8px 12px;color:#fff;border-radius:8px;background:rgba(15,23,42,.93);box-shadow:0 10px 26px rgba(15,23,42,.28)}",
    ".p113-tool-button{display:grid;width:31px;height:31px;place-items:center;color:#fff;border:0;border-radius:5px;background:transparent}",
    ".p113-tool-button:hover:not(:disabled){background:rgba(255,255,255,.17)}",
    ".p113-tool-button:disabled{opacity:.35;cursor:not-allowed}",
    ".p113-tool-divider{width:1px;height:25px;margin:0 2px;background:rgba(255,255,255,.3)}",
    ".p113-page-count{min-width:67px;color:#fff;font-size:13px;text-align:center}",
    ".p113-page-count strong{color:#93c5fd}",
    /* toast */
    ".p113-toast{position:fixed;right:22px;bottom:22px;z-index:20;visibility:hidden;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p113-toast.show{visibility:visible;opacity:1;transform:translateY(0)}",
    /* print — สติกเกอร์ 282×210pt หนึ่งดวงต่อหน้า (holder แปะที่ body เพื่อไม่ให้ติด transform ของ ancestor) */
    "@media print{",
    "  @page{size:282pt 210pt;margin:0}",
    "  body>*{display:none !important}",
    "  body>#p113PrintHolder{display:block !important;position:static;width:282pt;padding:0}",
    "  #p113PrintHolder .p113-label-sheet{box-sizing:border-box;width:282pt;height:210pt;margin:0;padding:0;box-shadow:none;break-after:page;page-break-after:always}",
    "  #p113PrintHolder .p113-label-sheet:last-child{break-after:auto;page-break-after:auto}",
    "}",
    "@media (max-width:700px){",
    "  .p113-app{padding:12px}",
    "  .p113-form-area{align-items:stretch;flex-direction:column}",
    "  .p113-form-card{width:100%}",
    "  .p113-generate-button{width:100%}",
    "  .p113-preview-area{min-height:470px;padding:35px 13px 76px;overflow:auto}",
    "  .p113-summary-bar{align-items:flex-start;flex-direction:column}",
    "}"
  ].join("\n");

  /* ---------- markup (โครงเดียวกับ demo) ---------- */
  var MARKUP = (
    '<section class="p113-window">' +
    '  <header class="p113-titlebar">' +
    '    <div class="p113-titlebar-title"><span class="p113-titlebar-icon">▥</span>Barcode Mr.DIY</div>' +
    '  </header>' +
    '  <div id="p113AppContent">' +
    '    <form class="p113-form-area" id="p113BarcodeForm">' +
    '      <section class="p113-form-card">' +
    '        <div class="p113-form-row">' +
    '          <label for="p113Code">Code :</label>' +
    '          <input id="p113Code" type="text" maxlength="11" autocomplete="off">' +
    '        </div>' +
    '        <div class="p113-form-row">' +
    '          <label for="p113PackingCurrent">Packing :</label>' +
    '          <div class="p113-packing-inputs">' +
    '            <input id="p113PackingCurrent" type="number" min="1" max="99999" step="1">' +
    '            <span>/</span>' +
    '            <input id="p113PackingTotal" type="number" min="1" max="99999" step="1">' +
    '          </div>' +
    '        </div>' +
    '        <div class="p113-form-row">' +
    '          <label for="p113CartonTotal">Ctn :</label>' +
    '          <input id="p113CartonTotal" type="number" min="1" max="99999" step="1" value="1">' +
    '        </div>' +
    '      </section>' +
    '      <button class="p113-generate-button" type="submit">' +
    '        <svg viewBox="0 0 24 24">' +
    '          <path d="M12 3v12"></path>' +
    '          <path d="m7 10 5 5 5-5"></path>' +
    '          <path d="M5 21h14"></path>' +
    '        </svg>' +
    '        Generate' +
    '      </button>' +
    '    </form>' +
    '    <div class="p113-summary-bar">' +
    '      <span id="p113SummaryText">พร้อมสร้าง Barcode Label สำหรับ 1 ดวง</span>' +
    '      <span class="p113-summary-chip" id="p113SummaryCode">-</span>' +
    '    </div>' +
    '    <section class="p113-preview-area">' +
    '      <article class="p113-label-sheet" id="p113PrintLabel">' +
    '        <div class="p113-barcode-label">' +
    '          <div class="p113-barcode-row p113-row-code">' +
    '            <div class="p113-barcode-label-name">Code :</div>' +
    '            <div class="p113-barcode-label-value" id="p113PreviewCode"></div>' +
    '          </div>' +
    '          <div class="p113-barcode-row p113-row-packing">' +
    '            <div class="p113-barcode-label-name">Packing :</div>' +
    '            <div class="p113-barcode-label-value" id="p113PreviewPacking"></div>' +
    '          </div>' +
    '          <div class="p113-barcode-row p113-row-ctn">' +
    '            <div class="p113-barcode-label-name">Ctn :</div>' +
    '            <div class="p113-barcode-label-value" id="p113PreviewCarton"></div>' +
    '          </div>' +
    '        </div>' +
    '      </article>' +
    '      <nav class="p113-toolbar">' +
    '        <button class="p113-tool-button" id="p113PrintButton" type="button" title="พิมพ์">' +
    '          <svg viewBox="0 0 24 24">' +
    '            <path d="M6 9V2h12v7"></path>' +
    '            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>' +
    '            <rect x="6" y="14" width="12" height="8"></rect>' +
    '          </svg>' +
    '        </button>' +
    '        <span class="p113-tool-divider"></span>' +
    '        <button class="p113-tool-button" id="p113PrevButton" type="button" title="ก่อนหน้า">' +
    '          <svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"></path></svg>' +
    '        </button>' +
    '        <div class="p113-page-count"><strong id="p113PageCurrent">1</strong> / <span id="p113PageTotal">3</span></div>' +
    '        <button class="p113-tool-button" id="p113NextButton" type="button" title="ถัดไป">' +
    '          <svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"></path></svg>' +
    '        </button>' +
    '        <span class="p113-tool-divider"></span>' +
    '        <button class="p113-tool-button" id="p113ZoomOutButton" type="button" title="ลดขนาดตัวอย่าง">' +
    '          <svg viewBox="0 0 24 24">' +
    '            <circle cx="11" cy="11" r="8"></circle>' +
    '            <path d="M8 11h6"></path>' +
    '            <path d="m21 21-4.35-4.35"></path>' +
    '          </svg>' +
    '        </button>' +
    '        <button class="p113-tool-button" id="p113ZoomInButton" type="button" title="ขยายตัวอย่าง">' +
    '          <svg viewBox="0 0 24 24">' +
    '            <circle cx="11" cy="11" r="8"></circle>' +
    '            <path d="M8 11h6M11 8v6"></path>' +
    '            <path d="m21 21-4.35-4.35"></path>' +
    '          </svg>' +
    '        </button>' +
    '      </nav>' +
    '    </section>' +
    '  </div>' +
    '</section>'
  );

  var toastTimer = null;

  function showToast(root, message) {
    var toast = root.querySelector("#p113Toast");
    if (!toast) return;
    toast.textContent = message;
    clearTimeout(toastTimer);
    toast.classList.add("show");
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
  }

  function $(root, id) { return root.querySelector("#" + id); }

  function mount(root) {
    if (!document.getElementById("p113Styles")) {
      var style = document.createElement("style");
      style.id = "p113Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p113-app">' + MARKUP + '<div class="p113-toast" id="p113Toast"></div></div>';

    var state = { currentPage: 1, totalCartons: 1, zoom: 1 };

    function toInt(v) {
      var n = parseInt(v, 10);
      return isNaN(n) ? 0 : n;
    }

    function getRaw() {
      return {
        code: $(root, "p113Code").value.trim(),
        packingCurrent: $(root, "p113PackingCurrent").value.trim(),
        packingTotal: $(root, "p113PackingTotal").value.trim(),
        cnt: $(root, "p113CartonTotal").value.trim()
      };
    }

    function packingText(raw) {
      if (raw.packingCurrent === "" && raw.packingTotal === "") return "";
      return toInt(raw.packingCurrent) + "/" + toInt(raw.packingTotal);
    }

    function applyZoom() {
      var sheet = $(root, "p113PrintLabel");
      sheet.style.transform = "scale(" + state.zoom + ")";
      sheet.style.transformOrigin = "center";
    }

    function updatePreview() {
      var raw = getRaw();
      var cnt = toInt(raw.cnt);
      if (cnt < 1) cnt = 1;
      state.totalCartons = cnt;
      if (state.currentPage > cnt) state.currentPage = cnt;
      if (state.currentPage < 1) state.currentPage = 1;

      $(root, "p113PreviewCode").textContent = raw.code;
      $(root, "p113PreviewPacking").textContent = packingText(raw);
      $(root, "p113PreviewCarton").textContent = state.currentPage + " / " + cnt;
      $(root, "p113PageCurrent").textContent = state.currentPage;
      $(root, "p113PageTotal").textContent = cnt;
      var ptext = packingText(raw);
      $(root, "p113SummaryText").textContent =
        "สร้าง Barcode Label สำหรับ " + cnt + " ดวง" + (ptext ? " · Packing " + ptext : "");
      $(root, "p113SummaryCode").textContent = raw.code || "-";

      $(root, "p113PrevButton").disabled = state.currentPage <= 1;
      $(root, "p113NextButton").disabled = state.currentPage >= cnt;
    }

    // clone label 1 ดวง (ตัด id ออกกันซ้ำ) แล้วเติมค่าตามหน้าที่ i / cnt
    function buildSheet(raw, pageNo, total) {
      var clone = $(root, "p113PrintLabel").cloneNode(true);
      clone.removeAttribute("id");
      clone.style.transform = "none";
      Array.prototype.forEach.call(clone.querySelectorAll("[id]"), function (el) { el.removeAttribute("id"); });
      var vals = clone.querySelectorAll(".p113-barcode-label-value");
      if (vals[0]) vals[0].textContent = raw.code;
      if (vals[1]) vals[1].textContent = packingText(raw);
      if (vals[2]) vals[2].textContent = pageNo + " / " + total;
      return clone;
    }

    function printLabel() {
      var raw = getRaw();
      var cnt = toInt(raw.cnt);
      if (cnt < 1) cnt = 1;

      var holder = document.createElement("div");
      holder.id = "p113PrintHolder";
      for (var i = 1; i <= cnt; i++) holder.appendChild(buildSheet(raw, i, cnt));
      document.body.appendChild(holder);

      var cleanup = function () {
        if (holder.parentNode) holder.parentNode.removeChild(holder);
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      window.print();
      setTimeout(cleanup, 3000);
    }

    $(root, "p113BarcodeForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var raw = getRaw();

      // require Code / Packing / Ctn (ต้องมากกว่า 0)
      if (raw.code === "") {
        showToast(root, "โปรดระบุ Code");
        $(root, "p113Code").focus();
        return;
      }
      if (raw.packingCurrent === "" || raw.packingTotal === "") {
        showToast(root, "โปรดระบุ Packing");
        $(root, raw.packingCurrent === "" ? "p113PackingCurrent" : "p113PackingTotal").focus();
        return;
      }
      if (toInt(raw.packingCurrent) <= 0 || toInt(raw.packingTotal) <= 0) {
        showToast(root, "Packing ต้องมากกว่า 0");
        return;
      }
      if (raw.cnt === "") {
        showToast(root, "โปรดระบุจำนวน");
        $(root, "p113CartonTotal").focus();
        return;
      }
      if (toInt(raw.cnt) <= 0) {
        showToast(root, "โปรดระบุจำนวน มากกว่า 0");
        $(root, "p113CartonTotal").focus();
        return;
      }
      var pc = toInt(raw.packingCurrent);
      var pt = toInt(raw.packingTotal);
      if (pc > pt) {
        showToast(root, "Packing ลำดับปัจจุบันต้องไม่มากกว่าจำนวน Packing ทั้งหมด");
        return;
      }

      state.currentPage = 1;
      updatePreview();
      showToast(root, "สร้าง Barcode Label เรียบร้อยแล้ว");
    });

    // พิมพ์/แก้ค่าแล้วอัปเดตรายงานทันที (ไม่ต้องกด Generate)
    ["p113Code", "p113PackingCurrent", "p113PackingTotal", "p113CartonTotal"].forEach(function (id) {
      $(root, id).addEventListener("input", updatePreview);
    });

    $(root, "p113PrevButton").addEventListener("click", function () {
      if (state.currentPage > 1) {
        state.currentPage -= 1;
        updatePreview();
      }
    });

    $(root, "p113NextButton").addEventListener("click", function () {
      if (state.currentPage < state.totalCartons) {
        state.currentPage += 1;
        updatePreview();
      }
    });

    $(root, "p113PrintButton").addEventListener("click", printLabel);

    $(root, "p113ZoomInButton").addEventListener("click", function () {
      state.zoom = Math.min(1.25, Math.round((state.zoom + 0.05) * 100) / 100);
      applyZoom();
    });

    $(root, "p113ZoomOutButton").addEventListener("click", function () {
      state.zoom = Math.max(0.75, Math.round((state.zoom - 0.05) * 100) / 100);
      applyZoom();
    });

    updatePreview();
  }

  window.P113BarcodeMrdiy = { mount: mount };
})();
