<?php
/**
 * ERP Portal — หน้าหลัก
 * ข้อมูล modules อ่านจาก data/modules.php
 * (อนาคต: เปลี่ยนเป็นอ่านจาก MySQL ได้โดยแก้เพียงไฟล์เดียว)
 */
// SPA shell — module data (status ready) อยู่ในหน้านี้ → ห้าม cache
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Pragma: no-cache');
header('Expires: 0');

$modules = require __DIR__ . '/data/modules.php';

// ผู้ใช้ปัจจุบัน — ต่อจาก session/auth ในอนาคต
$user = ['name' => 'สมชาย', 'initial' => 'ส'];
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TailorMade</title>
  <script>
    // apply ธีม + UI scale ก่อน render (กันธีมกระพริบ / FOUC)
    (function () {
      var theme = localStorage.getItem("erpTheme") || "light";
      var scale = parseFloat(localStorage.getItem("erpUiScale") || "1");
      if (!(scale >= 0.75 && scale <= 1.5)) scale = 1;
      var effective = theme;
      if (theme === "system") {
        effective = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
      document.documentElement.setAttribute("data-theme", effective === "dark" ? "dark" : "light");
      document.documentElement.style.fontSize = Math.round(16 * scale) + "px";
    })();
  </script>
  <link rel="stylesheet" href="assets/css/portal.css?v=20260929a">
  <link rel="stylesheet" href="assets/css/fonts.css?v=20261001a">
</head>

<body>
  <div id="p008PrintModal" style="display:none">
    <div class="p008p-backdrop"></div>
    <div class="p008p-dialog">
      <div class="p008p-head">
        <strong>ตัวอย่างรายงานก่อนพิมพ์</strong>
        <div class="p008p-actions">
          <div class="p008p-zoom">
            <button id="p008ZoomOut" type="button" class="p008p-zoom-btn" title="ย่อ">−</button>
            <span id="p008ZoomPct">100%</span>
            <button id="p008ZoomIn" type="button" class="p008p-zoom-btn" title="ขยาย">+</button>
          </div>
          <button id="p008PrintGoBtn" type="button" class="p008p-btn go">พิมพ์</button>
          <button id="p008PrintCloseBtn" type="button" class="p008p-btn close">ปิด</button>
        </div>
      </div>
      <div class="p008p-body"><div id="p008Report"></div></div>
    </div>
  </div>
  <div class="app">
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <span class="brand-icon">◈</span>
        <span>TailorMade</span>
        <button class="sidebar-toggle" id="sidebarToggle" aria-label="ซ่อน/ขยายเมนู" title="ซ่อน/ขยายเมนู">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 L5 8 L10 13"/></svg>
        </button>
      </div>

      <nav class="sidebar-nav">
        <button class="nav-link active" data-action="show-dashboard" data-tip="หน้าหลัก">
          <span class="nav-icon">⌂</span>
          <span class="nav-label">หน้าหลัก</span>
        </button>

        <p class="nav-title">โมดูลระบบ</p>
        <div id="moduleNav"></div>

        <p class="nav-title">ส่วนบุคคล</p>
        <button class="nav-link" data-action="show-favorites" data-tip="รายการโปรด">
          <span class="nav-icon">★</span>
          <span class="nav-label">รายการโปรด</span>
        </button>
        <button class="nav-link" data-action="show-recent" data-tip="ใช้งานล่าสุด">
          <span class="nav-icon">◷</span>
          <span class="nav-label">ใช้งานล่าสุด</span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <button class="nav-link" data-action="show-settings" data-tip="ตั้งค่า">
          <span class="nav-icon">⚙</span>
          <span class="nav-label">ตั้งค่า</span>
        </button>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebarBackdrop"></div>

    <div class="main-wrap">
      <header class="header">
        <button class="icon-button mobile-menu" id="mobileMenu" aria-label="เปิดเมนู">
          ☰
        </button>

        <button class="search-trigger" data-action="open-search">
          <span>⌕</span>
          <span>ค้นหาโปรแกรม, รหัส Pxxx หรือชื่อเมนู...</span>
          <kbd>Ctrl K</kbd>
        </button>

        <div class="header-actions">
          <button class="icon-button" aria-label="การแจ้งเตือน">🔔</button>
          <button class="icon-button" aria-label="ช่วยเหลือ">?</button>
        </div>
      </header>

      <main class="content" id="appContent"></main>
    </div>
  </div>

  <div class="modal-backdrop" id="commandModal">
    <section class="command-modal" role="dialog" aria-modal="true" aria-label="ค้นหาโปรแกรม">
      <div class="command-input-wrap">
        <span>⌕</span>
        <input
          id="commandInput"
          class="command-input"
          type="text"
          placeholder="ค้นหาโปรแกรม, รหัส Pxxx หรือชื่อเมนู..."
        />
        <kbd>Esc</kbd>
      </div>
      <div class="command-results" id="commandResults"></div>
      <div class="modal-footer">พิมพ์เพื่อค้นหา · กด Esc เพื่อปิดหน้าต่าง</div>
    </section>
  </div>

  <?php
  // API auth — shared secret for write endpoints (data/api_secret.php, gitignored).
  // LAN-internal tool: the secret is visible in client-side code (casual abuse prevention).
  $apiSecretFile = __DIR__ . "/data/api_secret.php";
  $apiSecret = is_file($apiSecretFile) ? require $apiSecretFile : "";
  ?>
  <script>
    window.API_SECRET = <?= json_encode($apiSecret) ?>;
    try { localStorage.setItem("erpApiSecret", window.API_SECRET || ""); } catch (e) {}
    // Attach X-API-Key to every fetch that targets api/ (write endpoints validate server-side).
    (function () {
      var origFetch = window.fetch;
      if (typeof origFetch !== "function") return;
      window.fetch = function (input, init) {
        try {
          var url = typeof input === "string" ? input : (input && input.url) ? String(input.url) : "";
          var isApi = url.indexOf("api/") !== -1 && !/^[a-z][a-z0-9+.-]*:\/\//i.test(url);
          if (isApi) {
            init = init || {};
            if (init.headers && typeof init.headers.set === "function") {
              init.headers.set("X-API-Key", window.API_SECRET || "");
            } else {
              init.headers = init.headers || {};
              init.headers["X-API-Key"] = window.API_SECRET || "";
            }
          }
        } catch (e) {}
        return origFetch.call(window, input, init);
      };
    })();
  </script>
  <script>
    // ข้อมูลจาก PHP (แก้ที่ data/modules.php ได้)
    window.ERP_MODULES = <?= json_encode($modules, JSON_UNESCAPED_UNICODE) ?>;
    window.ERP_USER = <?= json_encode($user, JSON_UNESCAPED_UNICODE) ?>;
    <?php if (isset($_GET['page'])): ?>
    window.ERP_START_PAGE = <?= json_encode($_GET['page'], JSON_UNESCAPED_UNICODE) ?>;
    <?php endif; ?>

    // ปุ่ม ซ่อน/ขยายเมนูฝ่ายซ้าย — ซึมสถานะใน localStorage
    (function () {
      var app = document.querySelector('.app');
      var btn = document.getElementById('sidebarToggle');
      if (!app || !btn) return;
      if (localStorage.getItem('erp_sidebar_collapsed') === '1') {
        app.classList.add('sidebar-collapsed');
      }
      btn.addEventListener('click', function () {
        var collapsed = app.classList.toggle('sidebar-collapsed');
        try { localStorage.setItem('erp_sidebar_collapsed', collapsed ? '1' : '0'); } catch (e) {}
      });
    })();

    // เมนู mobile — ปุ่ม ☰ + ปั้นฉากกัน (backdrop)
    (function () {
      var sidebar = document.getElementById('sidebar');
      var menuBtn = document.getElementById('mobileMenu');
      var backdrop = document.getElementById('sidebarBackdrop');
      if (!sidebar || !menuBtn || !backdrop) return;
      function closeMobile() {
        sidebar.classList.remove('mobile-open');
        backdrop.classList.remove('visible');
      }
      menuBtn.addEventListener('click', function () {
        var open = sidebar.classList.toggle('mobile-open');
        backdrop.classList.toggle('visible', open);
      });
      backdrop.addEventListener('click', closeMobile);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMobile();
      });
    })();
  </script>
  <script src="assets/js/p063-invoice-ktv.js"></script>
  <script src="assets/js/p064-invoice-mcit.js"></script>
  <script src="assets/js/p129-invoice-ktv-bkk.js?v=20261007c"></script>
  <script src="assets/js/p130-invoice-mcit-bkk.js?v=20261008a"></script>
  <script src="assets/js/p115-view-picture.js"></script>
  <script src="assets/js/p128-view-picture.js"></script>
  <script src="assets/js/p022-billing-doc.js?v=20261021a"></script>
  <script src="assets/js/p111-SO_PendingTransfer.js"></script>
  <script src="assets/js/p031-transfer-report.js"></script>
  <script src="assets/js/p106-print-barcode.js"></script>
  <script src="assets/js/p103-check-cost.js?v=20261012d"></script>
  <script src="assets/js/p039-cut-so.js?v=20261012b"></script>
  <script src="assets/js/p045-same-bill.js?v=20261014e"></script>
  <script src="assets/js/p081-picklist-route.js?v=20261014ff"></script>
  <script src="assets/js/p080-picklist-qc.js?v=20261017e"></script>
  <script src="assets/js/p083-picklist-load.js?v=20261020r"></script>
  <script src="assets/js/p079-marketplace.js?v=20261023c"></script>
  <script src="assets/js/p082-picklist-pack.js?v=20261022m"></script>
  <script src="assets/js/p084-picklist-irw.js?v=20261024j"></script>
  <script src="assets/js/p098-stock-watch.js?v=20261103h"></script>
  <script charset="utf-8" src="assets/js/p017-cash-bill-unreceived.js?v=20261104d"></script>
  <script charset="utf-8" src="assets/js/p069-dropsip-invoice.js?v=20261109a"></script>
  <script charset="utf-8" src="assets/js/p071-dropsip-invoice.js?v=20261109e"></script>
  <script charset="utf-8" src="assets/js/p072-invoice-preview.js?v=20261110w"></script>
  <script src="assets/js/p050-billing.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
  <script src="assets/js/qrcode.min.js"></script>
  <script src="assets/js/p013-approval.js?v=20260918eb"></script>
  <script src="assets/js/p033-credit-report.js?v=20260921u"></script>
  <script src="assets/js/p035-approval-check.js?v=20260921i"></script>
  <script src="assets/js/p052-sticker.js?v=20261001f"></script>
  <script src="assets/js/p053-sticker.js?v=20261001i"></script>
  <script src="assets/js/p054-packing.js?v=20260925w"></script>
  <script src="assets/js/p092-barcode.js?v=20260926k"></script>
  <script src="assets/js/p037-inv-booking.js?v=20260928i"></script>
  <script src="assets/js/p038-push-pending.js?v=20261027a25"></script>
  <script src="assets/js/p047-invoice-status.js?v=20260929d"></script>
  <script src="assets/js/p015-bill-status.js?v=20260929g"></script>
  <script src="assets/js/p019-invoice-status.js?v=20261008a"></script>
  <script src="assets/js/p059-so-image.js?v=20261010k"></script>
  <script src="assets/js/p051-cash-collection.js?v=20261003c"></script>
  <script src="assets/js/p008-collection-v2.js?v=20261006g"></script>
  <script src="assets/js/p006-print-invoice.js?v=20261009f"></script>
  <script src="assets/js/p026-payable-history.js?v=20261001e"></script>
  <script src="assets/js/p034-debtor-history.js"></script>
  <script src="assets/js/p032-deposit-report.js"></script>
  <script src="assets/js/p024-credit-check.js?v=20261111r"></script>
  <script src="assets/js/p025-due-bill-check.js?v=20261111r"></script>
  <script src="assets/js/p127-barcode-store.js?v=20261113p"></script>
  <script src="assets/js/p116-repeat-order.js?v=20261114k"></script>
  <script src="assets/js/p041-reserved-so-check.js?v=20261114w"></script>
  <script src="assets/js/p093-po-approval.js?v=20261118s"></script>
  <script src="assets/js/p040-lot-pending.js?v=20261120n"></script>
  <script src="assets/js/p132-customer-point.js?v=20261126p"></script>
  <script src="assets/js/p113-barcode-mrdiy.js?v=20261124h"></script>
  <script src="assets/js/p018-bill-received.js?v=20261127g"></script>
  <script src="assets/js/p036-bill-from-account.js?v=20261203a"></script>
  <script src="assets/js/p123-bill-from-office.js?v=20261204b"></script>
  <script src="assets/js/p125-update-delivery.js?v=20261204c"></script>
  <script src="assets/js/p091-product-price.js?v=20261209j"></script>
  <script src="assets/js/p060-bill-send.js?v=20261203i"></script>
  <script src="assets/js/p094-dropship.js?v=20261119g"></script>
  <script src="assets/js/font-settings.js"></script>
  <script src="assets/js/portal.js?v=20261208a"></script>
</body>
</html>
