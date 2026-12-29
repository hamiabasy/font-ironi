// src/content.js
// Ultra-fast document_start engine:
// - CSP-proof ArrayBuffer FontFace loading (zero network latency, lazy single-font load)
// - Smart Unicode-Range script separation (Persian-only / Persian+Digits / All)
// - Icon & Code protection
// - Zero-lag, privacy-safe Smart Auto-RTL engine
// - Curated site presets + Stylebot custom rules + Readability mode

(function () {
  "use strict";

  // Avoid running in non-HTML documents (e.g. XML/SVG standalone files)
  if (document.documentElement && document.documentElement.namespaceURI === "http://www.w3.org/2000/svg") {
    return;
  }

  const STYLE_ID = "parstype-engine-style";
  const ACTIVE_FAMILY = "ParsTypeActive";
  const PERSIAN_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const LATIN_REGEX = /[A-Za-z]/;

  const RTL_TEXT_SELECTOR =
    "p, h1, h2, h3, h4, h5, h6, li, blockquote, figcaption, summary, dt, dd, caption";
  const RTL_INPUT_SELECTOR =
    'textarea, input[type="text"], input[type="search"], input:not([type]), [contenteditable="true"], [role="textbox"]';

  const loadedActiveFaces = [];
  const namedFontCache = new Set();
  const bufferCache = new Map();

  let currentSettings = null;
  let currentConfig = null;
  let rtlObserver = null;
  let pendingRtlNodes = new Set();
  let rtlFlushTimer = null;
  let activeFontSignature = "";

  function base64ToArrayBuffer(b64) {
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  async function fetchBundledBuffer(relPath) {
    if (bufferCache.has(relPath)) return bufferCache.get(relPath);
    try {
      const url = chrome.runtime.getURL(relPath);
      const res = await fetch(url);
      if (res.ok) {
        const buf = await res.arrayBuffer();
        bufferCache.set(relPath, buf);
        return buf;
      }
    } catch (_) {
      // Fall back to Service Worker bridge (100% immune to page connect-src CSP)
    }

    const resp = await chrome.runtime.sendMessage({ type: "GET_BUNDLED_FONT_B64", path: relPath });
    if (!resp || !resp.ok || !resp.b64) {
      throw new Error("Could not load bundled font: " + relPath);
    }
    const buf = base64ToArrayBuffer(resp.b64);
    bufferCache.set(relPath, buf);
    return buf;
  }

  async function fetchCustomFontBuffer(customId) {
    const key = "custom:" + customId;
    if (bufferCache.has(key)) return bufferCache.get(key);
    const resp = await chrome.runtime.sendMessage({ type: "GET_CUSTOM_FONT_B64", id: customId });
    if (!resp || !resp.ok || !resp.b64) {
      throw new Error("Could not load custom font: " + customId);
    }
    const buf = base64ToArrayBuffer(resp.b64);
    bufferCache.set(key, buf);
    return buf;
  }

  function clearActiveFaces() {
    while (loadedActiveFaces.length) {
      const face = loadedActiveFaces.pop();
      try {
        document.fonts.delete(face);
      } catch (_) {}
    }
  }

  function getUnicodeRange(config) {
    if (config.unicodeMode === "all") return undefined;
    if (config.farsiDigits || config.unicodeMode === "persian-digits") {
      return window.ParsTypeCatalog.UNICODE_RANGES["persian-digits"];
    }
    return window.ParsTypeCatalog.UNICODE_RANGES["persian-only"];
  }

  async function registerNamedBundledFont(fontId) {
    if (namedFontCache.has(fontId)) return true;
    const font = window.ParsTypeCatalog.getBundledFontById(fontId);
    if (!font) return false;
    try {
      for (const file of font.files) {
        const buf = await fetchBundledBuffer(file.path);
        const face = new FontFace(font.latinName, buf.slice(0), {
          weight: file.weight || "400",
          style: file.style || "normal",
          display: "swap"
        });
        await face.load();
        document.fonts.add(face);
      }
      namedFontCache.add(fontId);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function ensureActiveFontLoaded(config) {
    const fontId = config.fontId || "vazirmatn";
    const unicodeRange = getUnicodeRange(config) || "ALL";
    const sig = `${fontId}|${config.farsiDigits ? "FD" : "NOFD"}|${unicodeRange}`;
    if (sig === activeFontSignature) return;

    // System font doesn't need FontFace binary registration
    if (fontId.startsWith("system:")) {
      clearActiveFaces();
      activeFontSignature = sig;
      return;
    }

    // Custom uploaded font (from IndexedDB via Service Worker)
    if (fontId.startsWith("custom:")) {
      const customId = fontId.slice("custom:".length);
      try {
        const buf = await fetchCustomFontBuffer(customId);
        clearActiveFaces();
        const desc = { weight: "100 900", style: "normal", display: "swap" };
        if (unicodeRange !== "ALL") desc.unicodeRange = unicodeRange;
        const face = new FontFace(ACTIVE_FAMILY, buf.slice(0), desc);
        await face.load();
        document.fonts.add(face);
        loadedActiveFaces.push(face);
        activeFontSignature = sig;
      } catch (_) {}
      return;
    }

    // Bundled open-source Persian font
    let font = window.ParsTypeCatalog.getBundledFontById(fontId);
    if (!font) font = window.ParsTypeCatalog.getBundledFontById("estedad");
    if (config.farsiDigits && font.fdVariantId) {
      const fdFont = window.ParsTypeCatalog.getBundledFontById(font.fdVariantId);
      if (fdFont) font = fdFont;
    }

    try {
      const newFaces = [];
      for (const file of font.files) {
        const buf = await fetchBundledBuffer(file.path);
        const desc = {
          weight: file.weight || "400",
          style: file.style || "normal",
          display: "swap"
        };
        if (unicodeRange !== "ALL") desc.unicodeRange = unicodeRange;
        const face = new FontFace(ACTIVE_FAMILY, buf.slice(0), desc);
        await face.load();
        newFaces.push(face);
      }
      clearActiveFaces();
      for (const f of newFaces) {
        document.fonts.add(f);
        loadedActiveFaces.push(f);
      }
      activeFontSignature = sig;
    } catch (_) {}
  }

  function sanitizeFontName(name) {
    return String(name || "").replace(/[\\"\n\r;{}]/g, "").trim();
  }

  function buildFontStack(config) {
    const parts = [];
    if (config.fontId && config.fontId.startsWith("system:")) {
      const sys = sanitizeFontName(config.fontId.slice("system:".length));
      if (sys) parts.push(`"${sys}"`);
    } else {
      parts.push(`"${ACTIVE_FAMILY}"`);
    }

    const latin = sanitizeFontName(config.latinFont);
    if (latin) {
      parts.push(`"${latin}"`);
    } else if (config.presetNativeLatin) {
      // Preserve each major platform's exact native Latin font (OpenAI Sans, Anthropic Sans, Google Sans, etc.)
      parts.push(config.presetNativeLatin);
    }

    parts.push(
      'system-ui',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Noto Color Emoji"',
      'sans-serif'
    );
    return parts.join(", ");
  }

  function buildIconAndCodeNotClause(config) {
    const exclusions = [];
    if (config.protectIcons) {
      exclusions.push(
        "i",
        "svg",
        "svg *",
        "math",
        "math *",
        "mat-icon",
        "mat-icon *",
        "mjx-container",
        "mjx-container *",
        '[role="math"]',
        '[role="math"] *',
        '[aria-hidden="true"]',
        '[class*="icon" i]',
        '[class*="ico-"]',
        '[class*="symbol" i]',
        '[class*="fa-"]',
        '[class*="vjs-"]',
        '[class*="material-symbol"]',
        '[class*="material-icon"]',
        ".fa",
        ".fas",
        ".far",
        ".fab",
        ".fal",
        ".fad",
        ".icofont",
        ".icomoon",
        ".typcn",
        ".material-icons",
        ".material-symbols-outlined",
        ".material-symbols-rounded",
        ".material-symbols-sharp",
        ".glyphicon",
        ".bi",
        '[class^="bi-"]',
        ".ti",
        ".ri",
        '[class^="ri-"]',
        ".codicon",
        ".octicon",
        "[data-icon]"
      );
    }
    if (config.protectCode) {
      exclusions.push(
        "code",
        "pre",
        "kbd",
        "samp",
        "var",
        "tt",
        ".hljs",
        ".hljs *",
        ".CodeMirror",
        ".CodeMirror *",
        ".monaco-editor",
        ".monaco-editor *",
        ".cm-editor",
        ".cm-editor *",
        ".ace_editor",
        ".ace_editor *",
        ".katex",
        ".katex *",
        ".MathJax",
        ".MathJax *",
        ".blob-code",
        ".blob-code *",
        ".react-code-text",
        '[class*="language-"]',
        '[class*="language-"] *'
      );
    }
    if (config.protectMath) {
      exclusions.push(
        "math",
        "math *",
        ".katex",
        ".katex *",
        ".MathJax",
        ".MathJax *",
        "mjx-container",
        "mjx-container *",
        '[role="math"]',
        '[role="math"] *'
      );
    }
    if (config.respectInlineFonts) {
      exclusions.push('[style*="font-family"]', '[style*="font-family"] *');
    }
    if (config.protectMediaPlayers) {
      exclusions.push(
        "video",
        "audio",
        ".html5-video-player",
        ".html5-video-player *",
        ".vjs-control-bar",
        ".vjs-control-bar *",
        ".plyr__controls",
        ".plyr__controls *"
      );
    }
    return exclusions;
  }

  function buildReadabilityCss() {
    return `
/* ParsType Readability Mode */
body {
  max-width: 820px !important;
  margin-left: auto !important;
  margin-right: auto !important;
  padding: 28px 24px !important;
  line-height: 1.95 !important;
  font-size: 18px !important;
}
aside, [role="complementary"], [class*="sidebar"], [id*="sidebar"],
[class*="banner"], [class*="advert"], [class*="promo"], [class*="cookie"] {
  display: none !important;
}
img, video, figure {
  max-width: 100% !important;
  height: auto !important;
}`;
  }

  function buildMasterCss(config) {
    const fontStack = buildFontStack(config);
    const exclusions = buildIconAndCodeNotClause(config);
    const notSelector = exclusions.length ? `:not(${exclusions.join(", ")})` : "";

    const blocks = [];

    // 1. Core Font Application
    const baseDecls = [`font-family: ${fontStack} !important;`];
    if (config.farsiDigits) {
      baseDecls.push('font-feature-settings: "ss01" 1, "locl" 1;');
    }
    if (config.wordSpacing && Number(config.wordSpacing) !== 0) {
      baseDecls.push(`word-spacing: ${Number(config.wordSpacing)}px !important;`);
    }
    if (config.fontWeightOffset && Number(config.fontWeightOffset) >= 100) {
      baseDecls.push(`font-weight: ${Number(config.fontWeightOffset)} !important;`);
    }
    if (config.textStroke && Number(config.textStroke) > 0) {
      const stroke = Math.min(0.6, Math.max(0, Number(config.textStroke)));
      baseDecls.push(`-webkit-text-stroke: ${stroke}px currentColor;`);
    }
    if (config.smoothRendering) {
      baseDecls.push("-webkit-font-smoothing: antialiased;", "text-rendering: optimizeLegibility;");
    }

    // Target readable elements broadly while excluding icons & code cleanly
    const targets = [
      "body",
      "p",
      "span",
      "a",
      "li",
      "ul",
      "ol",
      "div",
      "article",
      "section",
      "main",
      "header",
      "footer",
      "nav",
      "aside",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "blockquote",
      "td",
      "th",
      "label",
      "button",
      "input",
      "textarea",
      "select",
      "option",
      "figcaption",
      "summary",
      "dt",
      "dd"
    ];

    // Wrap core override inside @layer parstype so !important cleanly outranks unlayered site !important rules
    blocks.push(
      `/* ParsType Core Typography */\n@layer parstype {\n  :where(${targets.join(", ")})${notSelector} {\n    ${baseDecls.join("\n    ")}\n  }\n}`
    );

    // Protect Persian cursive joining: never let negative/positive letter-spacing break ligatures on Persian text
    if (config.fixPersianLigatures) {
      blocks.push(
        `:lang(fa), :lang(ar), [dir="rtl"], [data-parstype-dir="rtl"] {\n  letter-spacing: 0 !important;\n}`
      );
    }

    // Optional paragraph text-align
    if (config.textAlign === "right" || config.textAlign === "justify") {
      blocks.push(
        `:where(p, article p, .markdown p, .prose p)[data-parstype-dir="rtl"], :where(p, article p):lang(fa) {\n  text-align: ${config.textAlign} !important;\n}`
      );
    }

    // Optional subtle emerald selection accent
    if (config.selectionAccent) {
      blocks.push(`::selection {\n  background: rgba(16, 185, 129, 0.28);\n}`);
    }

    // Protect URLs, emails, and technical codes inside RTL paragraphs
    if (config.protectUrlsAndNumbers) {
      blocks.push(
        `a[href^="http"] code, a[href^="mailto:"], .url, [data-parstype-dir="rtl"] code {\n  direction: ltr !important;\n  unicode-bidi: isolate !important;\n}`
      );
    }

    // Protect media players strictly LTR
    if (config.protectMediaPlayers) {
      blocks.push(
        `.html5-video-player, .ytp-chrome-bottom, .vjs-control-bar, .plyr__controls {\n  direction: ltr !important;\n}`
      );
    }

    // Protect math blocks strictly LTR
    if (config.protectMath) {
      blocks.push(
        `.katex, .katex-display, .MathJax, mjx-container, math, [role="math"] {\n  direction: ltr !important;\n  unicode-bidi: isolate !important;\n  text-align: left !important;\n}`
      );
    }

    // Font scale & line-height
    if (config.fontScale && config.fontScale !== 100) {
      const pct = Math.max(75, Math.min(160, Number(config.fontScale)));
      blocks.push(`html { font-size: ${pct}% !important; }`);
    }
    if (config.lineHeight && Number(config.lineHeight) >= 1.2) {
      const lh = Math.max(1.2, Math.min(2.6, Number(config.lineHeight)));
      blocks.push(`:where(p, li, blockquote, article, .markdown, .prose) { line-height: ${lh} !important; }`);
    }

    // Optional Code Font & strict code/math LTR protection
    if (config.protectCode) {
      const codeFont = sanitizeFontName(config.codeFont);
      const codeDecls = [
        "direction: ltr !important;",
        "unicode-bidi: isolate !important;"
      ];
      if (codeFont) {
        codeDecls.push(`font-family: "${codeFont}", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important;`);
      }
      blocks.push(
        `/* ParsType Code & Math Protection */\npre, code, kbd, samp, .hljs, .katex, .MathJax {\n  ${codeDecls.join("\n  ")}\n}`
      );
    }

    // 2. RTL Mode CSS
    if (config.rtlMode === "rtl") {
      blocks.push(
        `/* ParsType Forced RTL */\nbody, main, article, p, h1, h2, h3, h4, h5, h6, li, blockquote, textarea, input[type="text"], input[type="search"] {\n  direction: rtl !important;\n  text-align: right !important;\n}`
      );
    } else if (config.rtlMode === "ltr") {
      blocks.push(
        `/* ParsType Forced LTR */\nbody, main, article, p, h1, h2, h3, h4, h5, h6, li, blockquote {\n  direction: ltr !important;\n  text-align: left !important;\n}`
      );
    } else if (config.rtlMode === "smart") {
      blocks.push(
        `/* ParsType Smart Auto-RTL */\n[data-parstype-dir="rtl"] {\n  direction: rtl !important;\n  text-align: start !important;\n  unicode-bidi: plaintext !important;\n}\n[data-parstype-dir="auto"] {\n  unicode-bidi: plaintext !important;\n}`
      );
    }

    // 3. Curated Site Preset CSS
    if (config.presetCss && config.presetCss.trim()) {
      blocks.push(`/* ParsType Site Preset: ${config.preset ? config.preset.name : ""} */\n${config.presetCss}`);
    }

    // 4. Global Custom CSS
    if (config.globalCss && config.globalCss.trim()) {
      blocks.push(`/* ParsType Global Custom CSS */\n${config.globalCss}`);
    }

    // 5. Per-Site Stylebot Visual Rules & Custom CSS
    const compiledStylebot = window.ParsTypeStorage.compileStylebotRules(config.stylebotRules);
    if (compiledStylebot) {
      blocks.push(`/* ParsType Stylebot Visual Rules */\n${compiledStylebot}`);
    }
    if (config.siteCss && config.siteCss.trim()) {
      blocks.push(`/* ParsType Site Custom CSS */\n${config.siteCss}`);
    }

    // 6. Optional Readability Mode
    if (config.readability) {
      blocks.push(buildReadabilityCss());
    }

    return blocks.join("\n\n");
  }

  function injectStyleText(cssText) {
    let el = document.getElementById(STYLE_ID);
    if (!cssText) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      el.setAttribute("data-parstype", "true");
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.textContent !== cssText) {
      el.textContent = cssText;
    }
  }

  // ---- Privacy-Safe, Zero-Lag Smart Auto-RTL Engine ----

  function isSensitiveField(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName;
    if (tag === "INPUT") {
      const type = (el.getAttribute("type") || "text").toLowerCase();
      if (["password", "email", "url", "tel", "number", "hidden", "date", "time", "color", "file"].includes(type)) {
        return true;
      }
      const ac = (el.getAttribute("autocomplete") || "").toLowerCase();
      if (ac.includes("cc-") || ac.includes("password") || ac === "one-time-code") {
        return true;
      }
      const hint = `${el.name || ""} ${el.id || ""}`.toLowerCase();
      if (/(pass|pwd|otp|cvv|cvc|card|iban|pin|token|secret)/.test(hint)) {
        return true;
      }
    }
    return false;
  }

  function isInsideProtectedCode(el) {
    return Boolean(el.closest && el.closest("pre, code, kbd, samp, .katex, .MathJax, .monaco-editor, .CodeMirror, .cm-editor"));
  }

  function detectFirstStrongDir(text) {
    if (!text) return null;
    // Scan only first 160 chars for O(1) speed
    const sample = text.slice(0, 160);
    for (let i = 0; i < sample.length; i++) {
      const ch = sample[i];
      if (PERSIAN_REGEX.test(ch)) return "rtl";
      if (LATIN_REGEX.test(ch)) return "ltr";
    }
    return null;
  }

  function processRtlElement(el, config) {
    if (!el || el.nodeType !== 1) return;
    if (el.id === "parstype-stylebot-host") return;
    if (isInsideProtectedCode(el)) return;

    // Editable fields: native browser dir="auto" handles live typing at C++ speed!
    if (config.rtlApplyInputs && el.matches && el.matches(RTL_INPUT_SELECTOR)) {
      if (config.rtlProtectSensitive && isSensitiveField(el)) return;
      if (!el.hasAttribute("dir")) {
        el.setAttribute("dir", "auto");
        el.setAttribute("data-parstype-dir", "auto");
      }
      return;
    }

    // Readable text blocks
    if (el.matches && el.matches(RTL_TEXT_SELECTOR)) {
      const text = (el.textContent || "").trim();
      if (!text) return;
      const detected = detectFirstStrongDir(text);
      if (detected === "rtl") {
        if (el.getAttribute("dir") !== "rtl") {
          el.setAttribute("dir", "auto");
          el.setAttribute("data-parstype-dir", "rtl");
        }
      } else if (el.getAttribute("data-parstype-dir") === "rtl") {
        el.removeAttribute("data-parstype-dir");
        el.removeAttribute("dir");
      }
    }
  }

  function scanSubtreeForRtl(root, config) {
    if (!root || root.nodeType !== 1) return;
    if (root.id === "parstype-stylebot-host") return;
    processRtlElement(root, config);
    const selector = config.rtlApplyInputs ? `${RTL_TEXT_SELECTOR}, ${RTL_INPUT_SELECTOR}` : RTL_TEXT_SELECTOR;
    const nodes = root.querySelectorAll(selector);
    // Cap batch work to keep main thread buttery smooth on huge DOMs
    const limit = Math.min(nodes.length, 1500);
    for (let i = 0; i < limit; i++) {
      processRtlElement(nodes[i], config);
    }
  }

  function stopRtlEngine(revertAttributes) {
    if (rtlObserver) {
      rtlObserver.disconnect();
      rtlObserver = null;
    }
    if (rtlFlushTimer) {
      clearTimeout(rtlFlushTimer);
      rtlFlushTimer = null;
    }
    pendingRtlNodes.clear();
    if (revertAttributes) {
      document.querySelectorAll("[data-parstype-dir]").forEach((el) => {
        el.removeAttribute("data-parstype-dir");
        el.removeAttribute("dir");
      });
    }
  }

  function startRtlEngine(config) {
    stopRtlEngine(false);
    if (!config.active || config.rtlMode !== "smart") return;

    const runInitial = () => {
      if (!document.body || !currentConfig || !currentConfig.active || currentConfig.rtlMode !== "smart") return;
      scanSubtreeForRtl(document.body, currentConfig);

      rtlObserver = new MutationObserver((mutations) => {
        for (const m of mutations) {
          if (m.type === "childList") {
            for (const node of m.addedNodes) {
              if (node.nodeType === 1) {
                pendingRtlNodes.add(node);
              } else if (node.nodeType === 3 && node.parentElement) {
                pendingRtlNodes.add(node.parentElement);
              }
            }
          } else if (m.type === "characterData" && m.target && m.target.parentElement) {
            pendingRtlNodes.add(m.target.parentElement);
          }
        }
        if (pendingRtlNodes.size && !rtlFlushTimer) {
          rtlFlushTimer = setTimeout(() => {
            rtlFlushTimer = null;
            if (!currentConfig || !currentConfig.active || currentConfig.rtlMode !== "smart") {
              pendingRtlNodes.clear();
              return;
            }
            const batch = Array.from(pendingRtlNodes);
            pendingRtlNodes.clear();
            for (const node of batch) {
              if (node.isConnected) {
                scanSubtreeForRtl(node, currentConfig);
              }
            }
          }, 120);
        }
      });

      rtlObserver.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    };

    if (document.body) {
      runInitial();
    } else {
      document.addEventListener("DOMContentLoaded", runInitial, { once: true });
    }
  }

  async function applyAll(settings) {
    currentSettings = settings;
    const config = window.ParsTypeStorage.resolveConfigForHost(settings, window.location.hostname);
    currentConfig = config;

    if (!config.active) {
      injectStyleText("");
      stopRtlEngine(true);
      return;
    }

    // Inject CSS immediately at document_start so layout/presets apply before first paint
    injectStyleText(buildMasterCss(config));

    // Load active font binary CSP-free via ArrayBuffer FontFace
    await ensureActiveFontLoaded(config);

    // Start or stop Smart Auto-RTL engine
    if (config.rtlMode === "smart") {
      startRtlEngine(config);
    } else {
      stopRtlEngine(true);
    }
  }

  // Expose lightweight bridge for Stylebot overlay (when injected on demand)
  window.__PARSTYPE_BRIDGE__ = {
    getCurrentConfig: () => currentConfig,
    getCurrentSettings: () => currentSettings,
    registerNamedBundledFont,
    reapply: async () => {
      const s = await window.ParsTypeStorage.getSettings();
      await applyAll(s);
    }
  };

  // Boot immediately at document_start
  window.ParsTypeStorage.getSettings().then(applyAll);

  // Instant Hold-to-Compare preview message from Popup (zero storage write!)
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "FONTIRONI_TEMP_PREVIEW") {
      const el = document.getElementById(STYLE_ID);
      if (el) el.disabled = Boolean(msg.paused);
      sendResponse({ ok: true });
      return false;
    }
    return false;
  });

  // Live reactive sync across all tabs (zero page refresh needed!)
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[window.ParsTypeStorage.STORAGE_KEY]) return;
    const next = window.ParsTypeStorage.deepMergeSettings(changes[window.ParsTypeStorage.STORAGE_KEY].newValue);
    applyAll(next);
  });
})();
