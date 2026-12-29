// src/stylebot-overlay.js
// On-demand injected Shadow DOM Visual CSS Editor & Element Inspector (Stylebot-style)
// Zero overhead when closed — only injected via chrome.scripting when the user activates it!

(function () {
  "use strict";

  const HOST_ID = "parstype-stylebot-host";
  const HIGHLIGHT_ID = "parstype-stylebot-highlight";

  // Toggle if already mounted
  const existing = document.getElementById(HOST_ID);
  if (existing) {
    existing.style.display = existing.style.display === "none" ? "block" : "none";
    return;
  }

  const hostDomain = window.ParsTypeStorage.normalizeDomain(window.location.hostname);
  if (!hostDomain) return;

  // Ensure Estedad is available for our panel UI
  if (window.__PARSTYPE_BRIDGE__) {
    window.__PARSTYPE_BRIDGE__.registerNamedBundledFont("estedad");
  }

  let pickerActive = false;
  let activeSelector = "";
  let activeTab = "visual"; // "visual" | "code"
  let siteStylebotRules = [];
  let siteCustomCss = "";
  let saveTimer = null;

  // Floating highlight box (lives outside Shadow DOM so coordinates match viewport cleanly)
  const highlightBox = document.createElement("div");
  highlightBox.id = HIGHLIGHT_ID;
  Object.assign(highlightBox.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: "2147483645",
    border: "2px solid #10b981",
    background: "rgba(16, 185, 129, 0.14)",
    borderRadius: "6px",
    boxShadow: "0 0 0 1px rgba(255,255,255,0.6), 0 8px 24px rgba(16,185,129,0.28)",
    display: "none",
    transition: "all 60ms ease-out"
  });

  const highlightLabel = document.createElement("div");
  Object.assign(highlightLabel.style, {
    position: "absolute",
    top: "-26px",
    left: "0",
    background: "#064e3b",
    color: "#fff",
    fontSize: "11px",
    fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
    padding: "2px 8px",
    borderRadius: "5px",
    whiteSpace: "nowrap",
    maxWidth: "320px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    direction: "ltr"
  });
  highlightBox.appendChild(highlightLabel);
  document.documentElement.appendChild(highlightBox);

  // Create Shadow DOM host
  const hostEl = document.createElement("div");
  hostEl.id = HOST_ID;
  Object.assign(hostEl.style, {
    position: "fixed",
    top: "16px",
    left: "16px",
    zIndex: "2147483647",
    width: "356px",
    maxHeight: "calc(100vh - 32px)",
    display: "block"
  });
  document.documentElement.appendChild(hostEl);

  const shadow = hostEl.attachShadow({ mode: "open" });

  // Build Font options HTML
  const bundledFonts = (window.ParsTypeCatalog && window.ParsTypeCatalog.BUNDLED_FONTS) || [];
  const fontOptionsHtml = [
    '<option value="">— بدون تغییر —</option>',
    ...bundledFonts.map(
      (f) => `<option value="${f.latinName}" data-font-id="${f.id}">${f.name} (${f.latinName})</option>`
    ),
    '<option value="inherit">ارث‌بری (inherit)</option>',
    '<option value="ui-monospace, Consolas, monospace">مونواسپیس (کد)</option>'
  ].join("");

  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        --sb-bg: #08130e;
        --sb-surface: #0d1d16;
        --sb-surface-2: #10221a;
        --sb-header: linear-gradient(135deg, #0d261c 0%, #0a1a13 100%);
        --sb-bar: #0c1c15;
        --sb-text: #ecfdf5;
        --sb-muted: #86b3a0;
        --sb-border: rgba(52,211,153,0.2);
        --sb-border-strong: rgba(52,211,153,0.34);
        --sb-accent: #10b981;
        --sb-accent-2: #059669;
        --sb-chip: #12281e;
        --sb-chip-text: #a7f3d0;
        --sb-sel: #6ee7b7;
      }
      :host(.theme-light) {
        --sb-bg: #f4faf7;
        --sb-surface: #ffffff;
        --sb-surface-2: #e9f5ef;
        --sb-header: linear-gradient(135deg, #ffffff 0%, #e7f4ee 100%);
        --sb-bar: #edf7f2;
        --sb-text: #06281e;
        --sb-muted: #4b7365;
        --sb-border: rgba(5,150,105,0.18);
        --sb-border-strong: rgba(5,150,105,0.38);
        --sb-accent: #059669;
        --sb-accent-2: #047857;
        --sb-chip: #e2f2ea;
        --sb-chip-text: #065f46;
        --sb-sel: #047857;
      }
      * { box-sizing: border-box; font-family: "Estedad", Tahoma, system-ui, sans-serif; }
      .panel {
        direction: rtl;
        width: 356px;
        max-height: calc(100vh - 32px);
        display: flex;
        flex-direction: column;
        background: var(--sb-bg);
        color: var(--sb-text);
        border: 1px solid var(--sb-border-strong);
        border-radius: 16px;
        box-shadow: 0 24px 64px rgba(0,0,0,0.45), 0 0 0 1px rgba(16,185,129,0.2);
        overflow: hidden;
        font-size: 12px;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        background: var(--sb-header);
        border-bottom: 1px solid var(--sb-border);
        cursor: move;
        user-select: none;
      }
      .brand { display: flex; align-items: center; gap: 9px; }
      .logo {
        width: 28px; height: 28px; border-radius: 8px;
        background: linear-gradient(135deg, #10b981, #047857);
        border: 1px solid rgba(167,243,208,0.4);
        display: grid; place-items: center; font-weight: 800; color: #fff; font-size: 12px;
      }
      .title-wrap h3 { margin: 0; font-size: 13px; font-weight: 700; color: var(--sb-text); }
      .domain { font-size: 10px; color: var(--sb-muted); direction: ltr; text-align: right; font-family: ui-monospace, monospace; }
      .head-actions { display: flex; align-items: center; gap: 6px; }
      .icon-btn {
        border: 1px solid var(--sb-border);
        background: rgba(16,185,129,0.1);
        color: var(--sb-chip-text);
        width: 28px; height: 28px; border-radius: 8px;
        cursor: pointer; display: grid; place-items: center; font-size: 13px;
        transition: all .15s;
      }
      .icon-btn:hover { background: rgba(16,185,129,0.24); color: var(--sb-text); }
      .icon-btn.active { background: var(--sb-accent); border-color: transparent; color: #fff; }
      .toolbar {
        display: flex; align-items: center; gap: 6px; padding: 10px 12px;
        background: var(--sb-bar); border-bottom: 1px solid var(--sb-border);
      }
      .pick-btn {
        flex: 1; height: 34px; border-radius: 9px; border: 1px solid var(--sb-border-strong);
        background: rgba(16,185,129,0.16); color: var(--sb-chip-text); font-weight: 700; font-size: 12px;
        cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;
        transition: all .15s;
      }
      .pick-btn:hover { background: rgba(16,185,129,0.28); }
      .pick-btn.picking { background: linear-gradient(135deg, #10b981, #059669); color: #fff; box-shadow: 0 0 0 3px rgba(16,185,129,0.35); }
      .tabs {
        display: grid; grid-template-columns: 1fr 1fr; gap: 4px;
        padding: 8px 12px 0; background: var(--sb-bg);
      }
      .tab {
        height: 32px; border: 0; border-radius: 9px; background: transparent; color: var(--sb-muted);
        cursor: pointer; font-weight: 600; font-size: 12px; transition: all .15s;
      }
      .tab.active { background: var(--sb-chip); color: var(--sb-text); }
      .body {
        padding: 12px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 12px;
      }
      .body::-webkit-scrollbar { width: 5px; }
      .body::-webkit-scrollbar-thumb { background: var(--sb-border-strong); border-radius: 99px; }
      .field-group { display: flex; flex-direction: column; gap: 6px; }
      .label-row { display: flex; justify-content: space-between; align-items: center; color: var(--sb-muted); font-size: 11px; font-weight: 600; }
      .selector-input, .text-input, select, textarea {
        width: 100%; border: 1px solid var(--sb-border); background: var(--sb-surface-2);
        color: var(--sb-text); border-radius: 8px; padding: 7px 10px; font-size: 12px; outline: none;
      }
      .selector-input { direction: ltr; text-align: left; font-family: ui-monospace, Consolas, monospace; color: var(--sb-sel); }
      .selector-input:focus, .text-input:focus, select:focus, textarea:focus { border-color: var(--sb-accent); }
      .chips { display: flex; flex-wrap: wrap; gap: 5px; }
      .chip {
        padding: 3px 8px; border-radius: 6px; background: var(--sb-chip); border: 1px solid var(--sb-border);
        color: var(--sb-chip-text); font-size: 10px; cursor: pointer; direction: ltr; font-family: ui-monospace, monospace;
        max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .chip:hover { border-color: var(--sb-accent); }
      .section-card {
        background: var(--sb-surface); border: 1px solid var(--sb-border);
        border-radius: 12px; padding: 10px 11px; display: flex; flex-direction: column; gap: 9px;
      }
      .section-title { font-size: 11px; font-weight: 700; color: var(--sb-accent); margin: 0; }
      .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .seg { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
      .seg-3 { grid-template-columns: repeat(3, 1fr); }
      .seg button {
        height: 28px; border-radius: 7px; border: 1px solid var(--sb-border);
        background: var(--sb-surface-2); color: var(--sb-muted); font-size: 11px; cursor: pointer;
      }
      .seg button.active { background: linear-gradient(135deg, var(--sb-accent), var(--sb-accent-2)); border-color: transparent; color: #fff; font-weight: 700; }
      .color-row { display: flex; align-items: center; gap: 6px; }
      .color-row input[type="color"] {
        width: 34px; height: 30px; border: 0; border-radius: 7px; background: transparent; padding: 0; cursor: pointer;
      }
      .mini-btn {
        padding: 5px 8px; border-radius: 7px; border: 1px solid var(--sb-border);
        background: var(--sb-chip); color: var(--sb-chip-text); font-size: 11px; cursor: pointer; white-space: nowrap;
      }
      .mini-btn:hover { border-color: var(--sb-accent); }
      .danger-btn {
        width: 100%; height: 34px; border-radius: 9px; border: 1px solid rgba(244,63,94,0.4);
        background: rgba(244,63,94,0.12); color: #f43f5e; font-weight: 600; font-size: 12px; cursor: pointer;
      }
      .danger-btn.active { background: #e11d48; color: #fff; }
      .rules-list { display: flex; flex-direction: column; gap: 5px; max-height: 120px; overflow-y: auto; }
      .rule-item {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
        padding: 6px 8px; border-radius: 8px; background: var(--sb-surface-2); border: 1px solid var(--sb-border);
        cursor: pointer;
      }
      .rule-item.selected { border-color: var(--sb-accent); background: rgba(16,185,129,0.18); }
      .rule-sel { direction: ltr; font-family: ui-monospace, monospace; font-size: 11px; color: var(--sb-sel); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
      .rule-del { border: 0; background: transparent; color: #f43f5e; cursor: pointer; font-size: 13px; padding: 0 4px; }
      .code-area {
        min-height: 260px; direction: ltr; text-align: left;
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-size: 12px; line-height: 1.65; resize: vertical;
      }
      .footer {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 12px; background: var(--sb-bar); border-top: 1px solid var(--sb-border);
      }
      .status { font-size: 11px; color: var(--sb-accent); font-weight: 700; }
      .hidden { display: none !important; }
    </style>

    <div class="panel" id="panel">
      <div class="header" id="drag-handle">
        <div class="brand">
          <div class="logo">Fi</div>
          <div class="title-wrap">
            <h3>ویرایشگر بصری font ironi</h3>
            <div class="domain" id="domain-label"></div>
          </div>
        </div>
        <div class="head-actions">
          <button class="icon-btn" id="dock-btn" title="جابه‌جایی چپ/راست">⇄</button>
          <button class="icon-btn" id="close-btn" title="بستن (Esc)">✕</button>
        </div>
      </div>

      <div class="toolbar">
        <button class="pick-btn" id="pick-btn">🎯 انتخاب المان از صفحه</button>
        <button class="mini-btn" id="reset-site-btn" title="پاک کردن تمام قوانین این سایت">بازنشانی</button>
      </div>

      <div class="tabs">
        <button class="tab active" data-tab="visual">🎨 ویرایش بصری</button>
        <button class="tab" data-tab="code">💻 کد CSS</button>
      </div>

      <div class="body" id="visual-view">
        <div class="field-group">
          <div class="label-row">
            <span>سلکتور CSS انتخاب‌شده</span>
            <span id="match-count" style="color:#818cf8"></span>
          </div>
          <input class="selector-input" id="selector-input" placeholder="روی یک المان کلیک کنید یا سلکتور بنویسید (مثلاً p, .article)">
          <div class="chips" id="selector-chips"></div>
        </div>

        <div class="section-card">
          <p class="section-title">تایپوگرافی و جهت متن</p>
          <div class="field-group">
            <div class="label-row"><span>فونت</span></div>
            <select id="st-font">${fontOptionsHtml}</select>
          </div>
          <div class="grid-2">
            <div class="field-group">
              <div class="label-row"><span>سایز فونت</span></div>
              <input class="text-input" id="st-size" placeholder="مثلاً 16px" dir="ltr">
            </div>
            <div class="field-group">
              <div class="label-row"><span>ضخامت (Weight)</span></div>
              <select id="st-weight">
                <option value="">پیش‌فرض</option>
                <option value="300">نازک (300)</option>
                <option value="400">عادی (400)</option>
                <option value="500">متوسط (500)</option>
                <option value="600">نیمه‌ضخیم (600)</option>
                <option value="700">ضخیم (700)</option>
                <option value="900">فوق‌ضخیم (900)</option>
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div class="field-group">
              <div class="label-row"><span>فاصله خط (Line Height)</span></div>
              <input class="text-input" id="st-lh" placeholder="مثلاً 1.85" dir="ltr">
            </div>
            <div class="field-group">
              <div class="label-row"><span>جهت متن</span></div>
              <div class="seg seg-3" id="st-dir-seg">
                <button type="button" data-val="rtl">RTL</button>
                <button type="button" data-val="ltr">LTR</button>
                <button type="button" data-val="">عادی</button>
              </div>
            </div>
          </div>
          <div class="field-group">
            <div class="label-row"><span>تراز متن</span></div>
            <div class="seg" id="st-align-seg">
              <button type="button" data-val="right">راست</button>
              <button type="button" data-val="center">وسط</button>
              <button type="button" data-val="left">چپ</button>
              <button type="button" data-val="justify">تراز</button>
            </div>
          </div>
        </div>

        <div class="section-card">
          <p class="section-title">رنگ و پس‌زمینه</p>
          <div class="grid-2">
            <div class="field-group">
              <div class="label-row"><span>رنگ متن</span></div>
              <div class="color-row">
                <input type="color" id="st-color-pick" value="#1e293b">
                <input class="text-input" id="st-color" placeholder="#hex" dir="ltr">
                <button class="mini-btn" id="clear-color" title="پاک کردن">✕</button>
              </div>
            </div>
            <div class="field-group">
              <div class="label-row"><span>پس‌زمینه</span></div>
              <div class="color-row">
                <input type="color" id="st-bg-pick" value="#ffffff">
                <input class="text-input" id="st-bg" placeholder="#hex" dir="ltr">
                <button class="mini-btn" id="clear-bg" title="پاک کردن">✕</button>
              </div>
            </div>
          </div>
        </div>

        <div class="section-card">
          <p class="section-title">فاصله‌گذاری و نمایش</p>
          <div class="grid-2">
            <div class="field-group">
              <div class="label-row"><span>حاشیه داخلی (Padding)</span></div>
              <input class="text-input" id="st-padding" placeholder="مثلاً 12px 16px" dir="ltr">
            </div>
            <div class="field-group">
              <div class="label-row"><span>حداکثر عرض (Max-Width)</span></div>
              <input class="text-input" id="st-maxw" placeholder="مثلاً 800px" dir="ltr">
            </div>
          </div>
          <div class="grid-2">
            <div class="field-group">
              <div class="label-row"><span>گردی گوشه (Radius)</span></div>
              <input class="text-input" id="st-radius" placeholder="مثلاً 12px" dir="ltr">
            </div>
            <div class="field-group">
              <div class="label-row"><span>شفافیت (Opacity)</span><span id="op-val">1</span></div>
              <input type="range" id="st-opacity" min="0.1" max="1" step="0.05" value="1">
            </div>
          </div>
          <button type="button" class="danger-btn" id="hide-el-btn">🙈 مخفی کردن این المان (display: none)</button>
        </div>

        <div class="section-card">
          <div class="label-row">
            <span class="section-title">قوانین بصری ثبت‌شده برای این سایت</span>
            <span id="rules-count">0</span>
          </div>
          <div class="rules-list" id="rules-list"></div>
        </div>
      </div>

      <div class="body hidden" id="code-view">
        <div class="field-group">
          <div class="label-row">
            <span>کد CSS اختصاصی برای ${hostDomain}</span>
            <button class="mini-btn" id="copy-css-btn">کپی کل CSS</button>
          </div>
          <textarea class="code-area" id="custom-css-area" spellcheck="false" placeholder="/* مثال:\narticle p {\n  font-size: 17px !important;\n  line-height: 2 !important;\n}\n*/"></textarea>
        </div>
        <div class="field-group">
          <div class="label-row"><span>خروجی تولیدشده از تب بصری (فقط خواندنی)</span></div>
          <textarea class="code-area" id="compiled-visual-area" style="min-height:110px;opacity:0.75" readonly></textarea>
        </div>
      </div>

      <div class="footer">
        <span class="status" id="save-status">ذخیره خودکار فعال است</span>
        <button class="mini-btn" id="open-studio-btn">⚙️ استودیو کامل</button>
      </div>
    </div>
  `;

  // Refs
  const $ = (sel) => shadow.querySelector(sel);
  const domainLabel = $("#domain-label");
  const pickBtn = $("#pick-btn");
  const dockBtn = $("#dock-btn");
  const closeBtn = $("#close-btn");
  const resetSiteBtn = $("#reset-site-btn");
  const selectorInput = $("#selector-input");
  const selectorChips = $("#selector-chips");
  const matchCount = $("#match-count");
  const visualView = $("#visual-view");
  const codeView = $("#code-view");
  const customCssArea = $("#custom-css-area");
  const compiledVisualArea = $("#compiled-visual-area");
  const rulesList = $("#rules-list");
  const rulesCount = $("#rules-count");
  const saveStatus = $("#save-status");
  const hideElBtn = $("#hide-el-btn");

  const stFont = $("#st-font");
  const stSize = $("#st-size");
  const stWeight = $("#st-weight");
  const stLh = $("#st-lh");
  const stColor = $("#st-color");
  const stColorPick = $("#st-color-pick");
  const stBg = $("#st-bg");
  const stBgPick = $("#st-bg-pick");
  const stPadding = $("#st-padding");
  const stMaxw = $("#st-maxw");
  const stRadius = $("#st-radius");
  const stOpacity = $("#st-opacity");
  const opVal = $("#op-val");

  domainLabel.textContent = hostDomain;

  // Smart CSS selector generator
  function generateSelectorCandidates(el) {
    if (!el || el.nodeType !== 1) return [];
    const tag = el.tagName.toLowerCase();
    const candidates = [];

    if (el.id && /^[A-Za-z_][A-Za-z0-9_-]*$/.test(el.id)) {
      candidates.push(`#${CSS.escape(el.id)}`);
    }

    const classes = Array.from(el.classList || [])
      .filter((c) => c && !c.startsWith("parstype-") && c.length < 40 && !/[:\[\]\/]/.test(c))
      .slice(0, 3);

    if (classes.length) {
      candidates.push(`${tag}.${classes.map((c) => CSS.escape(c)).join(".")}`);
      candidates.push(`.${CSS.escape(classes[0])}`);
    }

    const dataTestId = el.getAttribute("data-testid");
    if (dataTestId) {
      candidates.push(`[data-testid="${dataTestId.replace(/"/g, '\\"')}"]`);
    }

    if (el.parentElement && el.parentElement.tagName) {
      const pTag = el.parentElement.tagName.toLowerCase();
      if (classes.length) {
        candidates.push(`${pTag} > ${tag}.${CSS.escape(classes[0])}`);
      } else {
        candidates.push(`${pTag} > ${tag}`);
      }
    }

    candidates.push(tag);
    return Array.from(new Set(candidates)).slice(0, 5);
  }

  function updateMatchCount(sel) {
    if (!sel) {
      matchCount.textContent = "";
      return;
    }
    try {
      const n = document.querySelectorAll(sel).length;
      matchCount.textContent = `${n} المان مطابق`;
    } catch (_) {
      matchCount.textContent = "سلکتور نامعتبر";
    }
  }

  function findRule(sel) {
    return siteStylebotRules.find((r) => r.selector === sel) || null;
  }

  function setRuleStyle(prop, val) {
    const sel = selectorInput.value.trim();
    if (!sel) {
      saveStatus.textContent = "ابتدا یک المان انتخاب کنید";
      return;
    }
    let rule = findRule(sel);
    if (!rule) {
      rule = { selector: sel, styles: {} };
      siteStylebotRules.push(rule);
    }
    if (val === "" || val === null || val === undefined) {
      delete rule.styles[prop];
    } else {
      rule.styles[prop] = val;
    }
    // Remove empty rules
    siteStylebotRules = siteStylebotRules.filter((r) => Object.keys(r.styles).length > 0);
    renderRulesList();
    compiledVisualArea.value = window.ParsTypeStorage.compileStylebotRules(siteStylebotRules);
    scheduleSave();
  }

  function loadRuleIntoControls(sel) {
    activeSelector = sel;
    selectorInput.value = sel;
    updateMatchCount(sel);
    const rule = findRule(sel);
    const styles = (rule && rule.styles) || {};

    stFont.value = (styles["font-family"] || "").replace(/["']/g, "").split(",")[0].trim();
    stSize.value = styles["font-size"] || "";
    stWeight.value = styles["font-weight"] || "";
    stLh.value = styles["line-height"] || "";
    stColor.value = styles["color"] || "";
    stBg.value = styles["background-color"] || "";
    stPadding.value = styles["padding"] || "";
    stMaxw.value = styles["max-width"] || "";
    stRadius.value = styles["border-radius"] || "";
    stOpacity.value = styles["opacity"] || "1";
    opVal.textContent = stOpacity.value;

    hideElBtn.classList.toggle("active", styles["display"] === "none");
    hideElBtn.textContent =
      styles["display"] === "none"
        ? "👁️ نمایش دوباره این المان"
        : "🙈 مخفی کردن این المان (display: none)";

    shadow.querySelectorAll("#st-dir-seg button").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === (styles["direction"] || ""));
    });
    shadow.querySelectorAll("#st-align-seg button").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === (styles["text-align"] || ""));
    });
    renderRulesList();
  }

  function renderRulesList() {
    rulesCount.textContent = String(siteStylebotRules.length);
    if (!siteStylebotRules.length) {
      rulesList.innerHTML = '<div style="color:#64748b;font-size:11px;text-align:center;padding:8px">هنوز قانونی ثبت نشده است.</div>';
      return;
    }
    rulesList.innerHTML = "";
    siteStylebotRules.forEach((r) => {
      const item = document.createElement("div");
      item.className = "rule-item" + (r.selector === activeSelector ? " selected" : "");
      const selSpan = document.createElement("span");
      selSpan.className = "rule-sel";
      selSpan.textContent = r.selector;
      const delBtn = document.createElement("button");
      delBtn.className = "rule-del";
      delBtn.textContent = "✕";
      delBtn.title = "حذف قانون";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        siteStylebotRules = siteStylebotRules.filter((x) => x.selector !== r.selector);
        compiledVisualArea.value = window.ParsTypeStorage.compileStylebotRules(siteStylebotRules);
        renderRulesList();
        scheduleSave();
      });
      item.appendChild(selSpan);
      item.appendChild(delBtn);
      item.addEventListener("click", () => loadRuleIntoControls(r.selector));
      rulesList.appendChild(item);
    });
  }

  function scheduleSave() {
    saveStatus.textContent = "در حال ذخیره...";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      await window.ParsTypeStorage.updateSettings((s) => {
        const prev = s.siteRules[hostDomain] || {};
        s.siteRules[hostDomain] = Object.assign({}, prev, {
          stylebotRules: siteStylebotRules,
          customCss: siteCustomCss
        });
        return s;
      });
      saveStatus.textContent = "ذخیره و اعمال شد ✓";
    }, 150);
  }

  // Element Picker Logic
  function setPickerActive(flag) {
    pickerActive = flag;
    pickBtn.classList.toggle("picking", flag);
    pickBtn.textContent = flag ? "⏹ توقف انتخابگر (روی المان کلیک کنید)" : "🎯 انتخاب المان از صفحه";
    if (!flag) {
      highlightBox.style.display = "none";
    }
  }

  function onMouseMove(e) {
    if (!pickerActive) return;
    const target = e.target;
    if (!target || target === hostEl || hostEl.contains(target) || target === highlightBox) return;
    const rect = target.getBoundingClientRect();
    highlightBox.style.display = "block";
    highlightBox.style.top = `${rect.top}px`;
    highlightBox.style.left = `${rect.left}px`;
    highlightBox.style.width = `${rect.width}px`;
    highlightBox.style.height = `${rect.height}px`;
    const candidates = generateSelectorCandidates(target);
    const cs = window.getComputedStyle(target);
    highlightLabel.textContent = `${candidates[0] || target.tagName.toLowerCase()} • ${cs.fontSize}`;
  }

  function onMouseClick(e) {
    if (!pickerActive) return;
    const target = e.target;
    if (!target || target === hostEl || hostEl.contains(target)) return;
    e.preventDefault();
    e.stopPropagation();

    const candidates = generateSelectorCandidates(target);
    selectorChips.innerHTML = "";
    candidates.forEach((cand) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = cand;
      chip.addEventListener("click", () => loadRuleIntoControls(cand));
      selectorChips.appendChild(chip);
    });

    setPickerActive(false);
    loadRuleIntoControls(candidates[0] || target.tagName.toLowerCase());
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      if (pickerActive) {
        setPickerActive(false);
      } else {
        hostEl.style.display = "none";
      }
    }
  }

  document.addEventListener("mousemove", onMouseMove, true);
  document.addEventListener("click", onMouseClick, true);
  document.addEventListener("keydown", onKeyDown, true);

  // Draggable header
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startLeft = 16;
  let startTop = 16;

  $("#drag-handle").addEventListener("mousedown", (e) => {
    if (e.target.closest("button")) return;
    dragging = true;
    const rect = hostEl.getBoundingClientRect();
    startLeft = rect.left;
    startTop = rect.top;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    hostEl.style.right = "auto";
  });

  window.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const nextLeft = Math.max(8, Math.min(window.innerWidth - 364, startLeft + (e.clientX - dragStartX)));
    const nextTop = Math.max(8, Math.min(window.innerHeight - 80, startTop + (e.clientY - dragStartY)));
    hostEl.style.left = `${nextLeft}px`;
    hostEl.style.top = `${nextTop}px`;
  });

  window.addEventListener("mouseup", () => {
    dragging = false;
  });

  // UI Event Wiring
  pickBtn.addEventListener("click", () => setPickerActive(!pickerActive));

  let dockedRight = false;
  dockBtn.addEventListener("click", () => {
    dockedRight = !dockedRight;
    if (dockedRight) {
      hostEl.style.left = "auto";
      hostEl.style.right = "16px";
    } else {
      hostEl.style.right = "auto";
      hostEl.style.left = "16px";
    }
  });

  closeBtn.addEventListener("click", () => {
    setPickerActive(false);
    hostEl.style.display = "none";
  });

  resetSiteBtn.addEventListener("click", () => {
    siteStylebotRules = [];
    siteCustomCss = "";
    customCssArea.value = "";
    compiledVisualArea.value = "";
    loadRuleIntoControls("");
    scheduleSave();
  });

  shadow.querySelectorAll(".tab").forEach((t) => {
    t.addEventListener("click", () => {
      activeTab = t.dataset.tab;
      shadow.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x.dataset.tab === activeTab));
      visualView.classList.toggle("hidden", activeTab !== "visual");
      codeView.classList.toggle("hidden", activeTab !== "code");
    });
  });

  selectorInput.addEventListener("input", () => {
    activeSelector = selectorInput.value.trim();
    updateMatchCount(activeSelector);
  });

  stFont.addEventListener("change", async () => {
    const opt = stFont.selectedOptions[0];
    const fontId = opt && opt.dataset.fontId;
    if (fontId && window.__PARSTYPE_BRIDGE__) {
      await window.__PARSTYPE_BRIDGE__.registerNamedBundledFont(fontId);
    }
    const val = stFont.value;
    setRuleStyle("font-family", val ? (val.includes(",") || val === "inherit" ? val : `"${val}", sans-serif`) : "");
  });

  stSize.addEventListener("input", () => setRuleStyle("font-size", stSize.value.trim()));
  stWeight.addEventListener("change", () => setRuleStyle("font-weight", stWeight.value));
  stLh.addEventListener("input", () => setRuleStyle("line-height", stLh.value.trim()));

  stColorPick.addEventListener("input", () => {
    stColor.value = stColorPick.value;
    setRuleStyle("color", stColorPick.value);
  });
  stColor.addEventListener("input", () => setRuleStyle("color", stColor.value.trim()));
  $("#clear-color").addEventListener("click", () => {
    stColor.value = "";
    setRuleStyle("color", "");
  });

  stBgPick.addEventListener("input", () => {
    stBg.value = stBgPick.value;
    setRuleStyle("background-color", stBgPick.value);
  });
  stBg.addEventListener("input", () => setRuleStyle("background-color", stBg.value.trim()));
  $("#clear-bg").addEventListener("click", () => {
    stBg.value = "";
    setRuleStyle("background-color", "");
  });

  stPadding.addEventListener("input", () => setRuleStyle("padding", stPadding.value.trim()));
  stMaxw.addEventListener("input", () => setRuleStyle("max-width", stMaxw.value.trim()));
  stRadius.addEventListener("input", () => setRuleStyle("border-radius", stRadius.value.trim()));
  stOpacity.addEventListener("input", () => {
    opVal.textContent = stOpacity.value;
    setRuleStyle("opacity", stOpacity.value === "1" ? "" : stOpacity.value);
  });

  shadow.querySelectorAll("#st-dir-seg button").forEach((b) => {
    b.addEventListener("click", () => {
      shadow.querySelectorAll("#st-dir-seg button").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      setRuleStyle("direction", b.dataset.val);
      if (b.dataset.val === "rtl") setRuleStyle("unicode-bidi", "plaintext");
    });
  });

  shadow.querySelectorAll("#st-align-seg button").forEach((b) => {
    b.addEventListener("click", () => {
      const wasActive = b.classList.contains("active");
      shadow.querySelectorAll("#st-align-seg button").forEach((x) => x.classList.remove("active"));
      if (wasActive) {
        setRuleStyle("text-align", "");
      } else {
        b.classList.add("active");
        setRuleStyle("text-align", b.dataset.val);
      }
    });
  });

  hideElBtn.addEventListener("click", () => {
    const sel = selectorInput.value.trim();
    if (!sel) return;
    const rule = findRule(sel);
    const isHidden = rule && rule.styles && rule.styles.display === "none";
    setRuleStyle("display", isHidden ? "" : "none");
    loadRuleIntoControls(sel);
  });

  customCssArea.addEventListener("input", () => {
    siteCustomCss = customCssArea.value;
    scheduleSave();
  });

  $("#copy-css-btn").addEventListener("click", async () => {
    const full = [compiledVisualArea.value, siteCustomCss].filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(full);
      saveStatus.textContent = "کد CSS کپی شد ✓";
    } catch (_) {}
  });

  $("#open-studio-btn").addEventListener("click", () => {
    window.open(chrome.runtime.getURL("options.html"), "_blank");
  });

  // Listen for toggle command from background worker
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "PARSTYPE_TOGGLE_STYLEBOT") {
      const visible = hostEl.style.display !== "none";
      if (visible) setPickerActive(false);
      hostEl.style.display = visible ? "none" : "block";
      sendResponse({ handled: true });
      return false;
    }
    return false;
  });

  function applyOverlayTheme(theme) {
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    const isLight = theme === "light" || (theme === "auto" && prefersLight);
    hostEl.classList.toggle("theme-light", isLight);
  }

  // Load initial rules & theme for current domain
  let activeThemePref = "auto";
  window.ParsTypeStorage.getSettings().then((s) => {
    activeThemePref = s.theme || "auto";
    applyOverlayTheme(activeThemePref);
    const rule = s.siteRules[hostDomain] || {};
    siteStylebotRules = Array.isArray(rule.stylebotRules) ? JSON.parse(JSON.stringify(rule.stylebotRules)) : [];
    siteCustomCss = rule.customCss || "";
    customCssArea.value = siteCustomCss;
    compiledVisualArea.value = window.ParsTypeStorage.compileStylebotRules(siteStylebotRules);
    renderRulesList();
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
      if (activeThemePref === "auto") applyOverlayTheme("auto");
    });
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[window.ParsTypeStorage.STORAGE_KEY]) {
      const next = changes[window.ParsTypeStorage.STORAGE_KEY].newValue || {};
      activeThemePref = next.theme || "auto";
      applyOverlayTheme(activeThemePref);
    }
  });
})();
