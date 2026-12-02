/* P132 — ตรวจสอบแต้มลูกค้า (UI + MAC-5 API)
 * แปลงจาก demo/point_customer-demo.html ตามต้นฉบับ (class เติม prefix p132-)
 * แต้ม: api/p132_search.php (SQL สเปซผู้ใช้: CusID/CusName/Point_INV/Point_Redeem/Point_Total)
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

  /* ---------- แต้มลูกค้าจาก MAC-5 (api/p132_search.php) ---------- */

  /* ---------- CSS (คัดลอกค่าเดิมจาก demo, scope ใน .p132-app) ---------- */
  var CSS = [
    ".p132-app{--blue:#2563eb;--blue-dark:#1e40af;--cyan-bg:#dffbfc;--text:#172033;--muted:#64748b;--red:#f20b12;--yellow:#facc15;--purple:#a855f7;--pink:#ec4899;--green:#22c55e;",
    "  width:min(100%,1100px);margin:0 auto;padding:24px;color:var(--text);border-radius:14px;",
    "  background:radial-gradient(circle at top left,rgba(37,99,235,.12),transparent 32%),#edf4f8}",
    ".p132-app *{box-sizing:border-box;margin:0;padding:0}",
    ".p132-app button,.p132-app input{font:inherit}",
    ".p132-app button{cursor:pointer}",
    ".p132-app button:focus-visible,.p132-app input:focus-visible{outline:3px solid rgba(37,99,235,.22);outline-offset:2px}",
    /* window */
    ".p132-window{overflow:hidden;border:1px solid #64748b;border-radius:15px;background:var(--cyan-bg);box-shadow:0 20px 48px rgba(15,23,42,.18)}",
    ".p132-titlebar{display:flex;height:48px;align-items:center;justify-content:space-between;padding:0 10px 0 18px;color:#fff;background:linear-gradient(90deg,#1e3a8a,#2563eb)}",
    ".p132-titlebar-title{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:700}",
    ".p132-titlebar-icon{display:grid;width:26px;height:26px;place-items:center;border-radius:7px;background:rgba(255,255,255,.18)}",
    ".p132-main-content{padding:18px}",
    /* start-year combobox (เริ่มนับแต้ม) */
    ".p132-customer-form .p132-invstart-label{grid-row:1;grid-column:2;align-self:center;color:#172033;font-size:15px;font-weight:700;text-align:left;white-space:nowrap}",
    ".p132-invstart-select{grid-row:2;grid-column:2}",
    ".p132-customer-form .p132-redeemstart-label{grid-row:1;grid-column:3;align-self:center;color:#172033;font-size:15px;font-weight:700;text-align:left;white-space:nowrap}",
    ".p132-redeemstart-select{grid-row:2;grid-column:3}",
    ".p132-start-select{width:100%;height:42px;padding:0 12px;border:1px solid #94a3b8;border-radius:10px;background:#fff;color:#172033;font-size:16px;font-weight:700;transition:border-color .15s ease,box-shadow .15s ease}",
    ".p132-start-select:hover{border-color:#64748b}",
    ".p132-start-select:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.18);outline:none}",
    /* customer form (8 คอลั่น: label | textbox(2-4) | spacer | label | textbox | unit) */
    ".p132-customer-form{display:grid;grid-template-columns:1.25fr 1.9fr 1.9fr 1fr .55fr .8fr 1.05fr .6fr .55fr 12px;gap:10px 12px;align-items:start;padding:21px;border:1px solid #64748b;background:rgba(255,255,255,.36)}",
    ".p132-customer-form label{align-self:center;color:#172033;font-size:15px;font-weight:700;text-align:right}",
    ".p132-code-label{grid-row:3;grid-column:1;justify-self:end;white-space:nowrap}",
    ".p132-code-input{grid-row:3;grid-column:2 / 5;width:100%;height:42px;padding:0 14px;border:1px solid #94a3b8;border-radius:10px;background:#fff;color:#172033;font-size:18px;font-weight:700;transition:border-color .15s ease,box-shadow .15s ease}",
    ".p132-code-input:hover{border-color:#64748b}",
    ".p132-code-input:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.18);outline:none}",
    ".p132-code-input::placeholder{color:#94a3b8;font-weight:400}",
    ".p132-spacer-r1{grid-row:3;grid-column:5}",
    ".p132-spacer-r2{grid-row:4;grid-column:5}",
    ".p132-spacer-r3{display:none}",
    ".p132-inv-label{grid-row:3;grid-column:6}",
    ".p132-inv-value{grid-row:3;grid-column:7 / 9}",
    ".p132-inv-unit{grid-row:3;grid-column:9}",
    ".p132-name-label{grid-row:4 / 6;grid-column:1;justify-self:end;white-space:nowrap}",
    ".p132-customer-name{grid-row:4 / 6;grid-column:2 / 5;min-height:78px;padding:12px 14px;border:1px solid #94a3b8;border-radius:10px;background:#f8fafc;color:#172033;font-size:18px;line-height:1.65;resize:none;transition:border-color .15s ease,box-shadow .15s ease}",
    ".p132-customer-name:hover{border-color:#64748b}",
    ".p132-customer-name:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.18);outline:none}",
    ".p132-customer-name::placeholder{color:#94a3b8}",
    ".p132-redeem-label{grid-row:4;grid-column:6}",
    ".p132-redeem-value{grid-row:4;grid-column:7 / 9}",
    ".p132-redeem-unit{grid-row:4;grid-column:9}",
    ".p132-total-label{grid-row:5;grid-column:6}",
    ".p132-total-value{grid-row:5;grid-column:7 / 9}",
    ".p132-total-unit{grid-row:5;grid-column:9}",
    /* point section */
    ".p132-point-section{display:grid;grid-template-columns:1fr;min-height:290px;border:1px solid #64748b;border-top:0;background:var(--cyan-bg)}",
    ".p132-point-label{align-self:center;font-size:18px;font-weight:700;text-align:right}",
    ".p132-point-value{align-self:center;padding:4px 12px;color:var(--red);border:1px solid #94a3b8;border-radius:8px;background:#fff;box-shadow:inset 0 1px 2px rgba(15,23,42,.06);font-size:23px;font-weight:700;text-align:right}",
    ".p132-point-unit{align-self:center;color:#000;font-size:21px;font-weight:700}",
    /* status card */
    ".p132-status-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;padding:25px;border-top:1px solid #94a3b8;",
    "  background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.82),transparent 48%),rgba(255,255,255,.25)}",
    ".p132-ring-wrap{position:relative;display:grid;place-items:center}",
    ".p132-ring{position:relative;display:grid;width:185px;height:185px;place-items:center;border-radius:50%;",
    "  background:conic-gradient(var(--yellow) 0deg 100deg,var(--purple) 100deg 180deg,var(--pink) 180deg 235deg,var(--green) 235deg 300deg,#38bdf8 300deg 360deg);",
    "  box-shadow:0 0 0 10px rgba(255,255,255,.64);animation:p132spin 13s linear infinite}",
    ".p132-ring::before{position:absolute;width:145px;height:145px;border-radius:50%;background:var(--cyan-bg);content:''}",
    ".p132-ring-content{position:relative;z-index:1;text-align:center;animation:p132reverse-spin 13s linear infinite}",
    ".p132-ring-content span{display:block;color:var(--muted);font-size:12px;font-weight:700}",
    ".p132-ring-content strong{display:block;margin-top:4px;color:var(--blue-dark);font-size:29px}",
    ".p132-sparkles{position:absolute;width:270px;height:270px;pointer-events:none}",
    ".p132-sparkle{position:absolute;width:7px;height:7px;border:2px solid currentColor;border-radius:50%;animation:p132pulse 1.8s ease-in-out infinite}",
    ".p132-sparkle:nth-child(1){top:18px;left:25px;color:var(--yellow)}",
    ".p132-sparkle:nth-child(2){top:45px;right:18px;color:var(--purple);animation-delay:.3s}",
    ".p132-sparkle:nth-child(3){right:35px;bottom:32px;color:var(--pink);animation-delay:.6s}",
    ".p132-sparkle:nth-child(4){bottom:28px;left:28px;color:var(--green);animation-delay:.9s}",
    ".p132-sparkle:nth-child(5){top:110px;left:4px;color:#38bdf8;animation-delay:1.2s}",
    /* footer */
    ".p132-footer{display:flex;align-items:center;justify-content:space-between;gap:15px;padding:12px 18px;color:#475569;border-top:1px solid #94a3b8;background:rgba(255,255,255,.55);font-size:11px}",
    ".p132-refresh-button{display:inline-flex;height:34px;align-items:center;gap:7px;padding:0 13px;color:#047857;border:1px solid #6ee7b7;border-radius:8px;background:#ecfdf5;font-size:12px;font-weight:700}",
    ".p132-reset-button{display:inline-flex;height:34px;align-items:center;gap:7px;padding:0 13px;color:#b91c1c;border:1px solid #fca5a5;border-radius:8px;background:#fef2f2;font-size:12px;font-weight:700}",
    ".p132-reset-button:hover{background:#fee2e2}",
    /* autocomplete dropdown */
    ".p132-ac-list{position:fixed;z-index:1100;display:flex;flex-direction:column;min-width:280px;max-height:260px;overflow:auto;border:1px solid #94a3b8;border-radius:10px;background:#fff;box-shadow:0 14px 32px rgba(15,23,42,.22)}",
    ".p132-ac-item{display:flex;align-items:center;gap:10px;padding:9px 12px;cursor:pointer;font-size:13px}",
    ".p132-ac-item:hover,.p132-ac-active{background:#eff6ff}",
    ".p132-ac-code{min-width:84px;color:var(--blue-dark);font-weight:700}",
    ".p132-ac-name{flex:1;color:#172033}",
    ".p132-ac-contact{color:#64748b;font-size:12px}",
    /* toast */
    ".p132-toast{position:fixed;right:22px;bottom:22px;z-index:1200;display:flex;visibility:hidden;align-items:center;gap:8px;padding:11px 14px;color:#fff;border-radius:10px;opacity:0;background:#0f172a;box-shadow:0 15px 32px rgba(15,23,42,.28);font-size:12px;transform:translateY(12px);transition:.2s ease}",
    ".p132-toast.show{visibility:visible;opacity:1;transform:translateY(0)}",
    "@keyframes p132spin{to{transform:rotate(360deg)}}",
    "@keyframes p132reverse-spin{to{transform:rotate(-360deg)}}",
    "@keyframes p132pulse{0%,100%{opacity:.4;transform:scale(.7)}50%{opacity:1;transform:scale(1.45)}}",
    "@media (max-width:760px){",
    "  .p132-app{padding:12px}",
    "  .p132-customer-form{grid-template-columns:1.1fr 1.6fr 1.6fr 1fr .55fr .8fr 1fr .6fr .55fr 8px;gap:8px 8px;padding:14px}",
    "  .p132-customer-form label{text-align:left;font-size:13px}",
    "  .p132-point-label{font-size:13px}",
    "  .p132-point-unit{font-size:14px}",
    "  .p132-start-select{font-size:13px;padding:0 8px}",
    "  .p132-code-input,.p132-customer-name{font-size:15px}",
    "  .p132-invstart-label{grid-column:2}",
    "  .p132-invstart-select{grid-column:2}",
    "  .p132-redeemstart-label{grid-column:3}",
    "  .p132-redeemstart-select{grid-column:3}",
    "  .p132-code-input{grid-column:2 / 5}",
    "  .p132-spacer-r1{grid-column:5}",
    "  .p132-spacer-r2{grid-column:5}",
    "  .p132-inv-label{grid-column:6}",
    "  .p132-inv-value{grid-column:7 / 9}",
    "  .p132-inv-unit{grid-column:9}",
    "  .p132-name-label{grid-column:1}",
    "  .p132-customer-name{grid-column:2 / 5}",
    "  .p132-redeem-label{grid-column:6}",
    "  .p132-redeem-value{grid-column:7 / 9}",
    "  .p132-redeem-unit{grid-column:9}",
    "  .p132-total-label{grid-column:6}",
    "  .p132-total-value{grid-column:7 / 9}",
    "  .p132-total-unit{grid-column:9}",
    "  .p132-point-section{grid-template-columns:1fr}",
    "  .p132-status-card{min-height:290px;border-top:1px solid #94a3b8;border-left:0}",
    "  .p132-point-label{font-size:14px}",
    "  .p132-point-value{font-size:19px}",
    "  .p132-point-unit{font-size:17px}",
    "}"
  ].join("\n");

  /* ---------- markup (โครงเดียวกับ demo) ---------- */
  var START_YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
  var DATE_OPTIONS = START_YEARS.map(function (y) {
    var v = y + "-01-01";
    return '<option value="' + v + '"' + (y === 2022 ? ' selected' : '') + '>' + y + '</option>';
  }).join('');
  var MARKUP = (
    '<section class="p132-window">' +
    '  <header class="p132-titlebar">' +
    '    <div class="p132-titlebar-title"><span class="p132-titlebar-icon">★</span>ตรวจสอบแต้มลูกค้า</div>' +
    '  </header>' +
    '  <div id="p132WindowContent">' +
    '    <section class="p132-main-content">' +
    '      <form class="p132-customer-form" id="p132CustomerForm">' +
    '        <label class="p132-invstart-label" for="p132InvStart">เริ่มนับแต้ม INV</label>' +
    '        <select class="p132-start-select p132-invstart-select" id="p132InvStart">' + DATE_OPTIONS + '</select>' +
    '        <label class="p132-redeemstart-label" for="p132RedeemStart">เริ่มนับแต้ม Redeem</label>' +
    '        <select class="p132-start-select p132-redeemstart-select" id="p132RedeemStart">' + DATE_OPTIONS + '</select>' +
    '        <label class="p132-code-label" for="p132CustomerCode">รหัสลูกค้า</label>' +
    '        <input class="p132-code-input" id="p132CustomerCode" type="text" maxlength="20" autocomplete="off">' +
    '        <span class="p132-spacer-r1">&nbsp;</span>' +
    '        <div class="p132-point-label p132-inv-label">INV</div>' +
    '        <div class="p132-point-value p132-inv-value" id="p132InvPoint" readonly>0</div>' +
    '        <div class="p132-point-unit p132-inv-unit">Point</div>' +
    '        <label class="p132-name-label">ชื่อลูกค้า</label>' +
    '        <textarea class="p132-customer-name" id="p132CustomerName" rows="3" readonly></textarea>' +
    '        <span class="p132-spacer-r2">&nbsp;</span>' +
    '        <div class="p132-point-label p132-redeem-label">Redeem</div>' +
    '        <div class="p132-point-value p132-redeem-value" id="p132RedeemPoint" readonly>0</div>' +
    '        <div class="p132-point-unit p132-redeem-unit">Point</div>' +
    '        <div class="p132-point-label p132-total-label">รวม</div>' +
    '        <div class="p132-point-value p132-total-value" id="p132TotalPoint" readonly>0</div>' +
    '        <div class="p132-point-unit p132-total-unit">Point</div>' +
    '      </form>' +
    '      <section class="p132-point-section">' +
    '        <aside class="p132-status-card">' +
    '          <div class="p132-ring-wrap">' +
    '            <div class="p132-sparkles">' +
    '              <span class="p132-sparkle"></span><span class="p132-sparkle"></span><span class="p132-sparkle"></span>' +
    '              <span class="p132-sparkle"></span><span class="p132-sparkle"></span>' +
    '            </div>' +
    '            <div class="p132-ring">' +
    '              <div class="p132-ring-content">' +
    '                <span>รวม</span>' +
    '                <strong id="p132RingPoint">0</strong>' +
    '                <span>Point</span>' +
    '              </div>' +
    '            </div>' +
    '          </div>' +
    '        </aside>' +
    '      </section>' +
    '    </section>' +
    '    <footer class="p132-footer">' +
    '      <button class="p132-reset-button" id="p132ResetButton" type="button">↺ Reset</button>' +
    '      <button class="p132-refresh-button" id="p132RefreshButton" type="button">↻ Refresh คะแนน</button>' +
    '    </footer>' +
    '  </div>' +
    '</section>'
  );

  var formatter = new Intl.NumberFormat("en-US");
  var toastTimer = null;

  function showToast(root, message) {
    var toast = root.querySelector("#p132Toast");
    if (!toast) return;
    toast.textContent = message;
    clearTimeout(toastTimer);
    toast.classList.add("show");
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1900);
  }

  function setText(root, id, value) {
    root.querySelector("#" + id).textContent = formatter.format(value);
  }

  /* ---------- Autocomplete รหัสลูกค้า (TOP 10 จาก DEB) ---------- */
  var acTimer = null;
  var acRows = [];
  var acIndex = -1;
  var acEl = null;

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function closeAutocomplete() {
    acRows = [];
    acIndex = -1;
    if (acEl && acEl.parentNode) acEl.remove();
    acEl = null;
  }

  function renderAutocomplete(root, input) {
    if (!acRows.length) { closeAutocomplete(); return; }
    if (!acEl) {
      acEl = document.createElement("div");
      acEl.className = "p132-ac-list";
      document.body.appendChild(acEl);
    }
    var rect = input.getBoundingClientRect();
    acEl.style.left = rect.left + "px";
    acEl.style.top = (rect.bottom + 4) + "px";
    acEl.style.minWidth = Math.max(rect.width, 280) + "px";
    acEl.innerHTML = acRows.map(function (r, i) {
      return '<div class="p132-ac-item' + (i === acIndex ? " p132-ac-active" : "") + '" data-i="' + i + '">' +
        '<span class="p132-ac-code">' + escapeHtml(r.code) + '</span>' +
        '<span class="p132-ac-name">' + escapeHtml(r.name) + '</span>' +
        (r.contact ? '<span class="p132-ac-contact">' + escapeHtml(r.contact) + '</span>' : '') +
        '</div>';
    }).join("");
    Array.prototype.forEach.call(acEl.children, function (item) {
      item.addEventListener("mousedown", function (e) {
        e.preventDefault();
        selectAutocomplete(root, input, acRows[parseInt(item.getAttribute("data-i"), 10)]);
      });
    });
  }

  function selectAutocomplete(root, input, row) {
    input.value = row.code;
    root.querySelector("#p132CustomerName").value = row.name;
    closeAutocomplete();
    // ค้นหาแต้มเมื่อเลือก ลูกค้าได้แล้ว (SQL สเปซผู้ใช้)
    loadCustomer(root, row.code, true);
  }

  function loadCustomer(root, code, silentWhenEmpty) {
    code = String(code || "").trim();
    if (!code) {
      if (!silentWhenEmpty) showToast(root, "กรุณากรอกรหัสลูกค้า");
      return;
    }
    var invStart = root.querySelector("#p132InvStart").value || "2022-01-01";
    var redeemStart = root.querySelector("#p132RedeemStart").value || "2022-01-01";
    apiPost("p132_search.php", { code: code, invStart: invStart, redeemStart: redeemStart }).then(function (res) {
      if (!res || !res.ok) {
        showToast(root, (res && res.error) || "โหลดข้อมูลแต้มลูกค้าไม่สำเร็จ");
        return;
      }
      var row = (res.rows || [])[0];
      if (!row) {
        showToast(root, "ไม่พบข้อมูลลูกค้าตามรหัสที่ระบุ");
        return;
      }
      root.querySelector("#p132CustomerName").value = row.CusName;
      setText(root, "p132InvPoint", row.Point_INV);
      setText(root, "p132RedeemPoint", row.Point_Redeem);
      setText(root, "p132TotalPoint", row.Point_Total);
      setText(root, "p132RingPoint", row.Point_Total);
      showToast(root, "โหลดข้อมูล " + row.CusName + " เรียบร้อยแล้ว");
    }).catch(function () {
      showToast(root, "เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล");
    });
  }

  function mount(root) {
    if (!document.getElementById("p132Styles")) {
      var style = document.createElement("style");
      style.id = "p132Styles";
      style.textContent = CSS;
      document.head.appendChild(style);
    }

    root.innerHTML = '<div class="p132-app">' + MARKUP + '<div class="p132-toast" id="p132Toast"></div></div>';

    root.querySelector("#p132CustomerForm").addEventListener("submit", function (e) {
      e.preventDefault();
      loadCustomer(root, root.querySelector("#p132CustomerCode").value.trim(), false);
    });
    root.querySelector("#p132RefreshButton").addEventListener("click", function () {
      loadCustomer(root, root.querySelector("#p132CustomerCode").value.trim(), false);
    });
    root.querySelector("#p132ResetButton").addEventListener("click", function () {
      root.querySelector("#p132CustomerCode").value = "";
      root.querySelector("#p132CustomerName").value = "";
      root.querySelector("#p132InvStart").value = "2022-01-01";
      root.querySelector("#p132RedeemStart").value = "2022-01-01";
      setText(root, "p132InvPoint", 0);
      setText(root, "p132RedeemPoint", 0);
      setText(root, "p132TotalPoint", 0);
      setText(root, "p132RingPoint", 0);
      closeAutocomplete();
      showToast(root, "รีเซตรหัสลูกค้าแล้ว");
    });

    var codeInput = root.querySelector("#p132CustomerCode");
    codeInput.addEventListener("input", function () {
      var code = codeInput.value.trim();
      clearTimeout(acTimer);
      if (!code) { closeAutocomplete(); return; }
      acTimer = setTimeout(function () {
        apiPost("p132_autocomplete.php", { code: code }).then(function (res) {
          if (res && res.ok) {
            acRows = res.rows || [];
            acIndex = -1;
            renderAutocomplete(root, codeInput);
          } else {
            closeAutocomplete();
            showToast(root, (res && res.error) || "โหลดรายการลูกค้าไม่สำเร็จ");
          }
        }).catch(function () {
          closeAutocomplete();
          showToast(root, "เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล");
        });
      }, 250);
    });
    codeInput.addEventListener("keydown", function (e) {
      if (!acRows.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        acIndex = (acIndex + 1) % acRows.length;
        renderAutocomplete(root, codeInput);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        acIndex = (acIndex - 1 + acRows.length) % acRows.length;
        renderAutocomplete(root, codeInput);
      } else if (e.key === "Enter") {
        if (acIndex >= 0) {
          e.preventDefault();
          selectAutocomplete(root, codeInput, acRows[acIndex]);
        }
      } else if (e.key === "Escape") {
        closeAutocomplete();
      }
    });
    codeInput.addEventListener("blur", function () {
      setTimeout(closeAutocomplete, 150);
    });

    loadCustomer(root, root.querySelector("#p132CustomerCode").value.trim(), true);
  }

  window.P132CustomerPoint = { mount: mount };
})();
