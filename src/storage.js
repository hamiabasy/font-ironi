// src/storage.js
// Unified settings store, per-site resolution, migration from v1.x, and IndexedDB custom font storage.

(function (global) {
  "use strict";

  const STORAGE_KEY = "parstype_settings_v2";

  const DEFAULT_SETTINGS = {
    version: 2,
    enabled: true,
    theme: "auto", // "auto" | "dark" | "light"
    // "only-included" (active only on popular/selected sites) or "all-except-excluded"
    scopeMode: "only-included",
    excludedDomains: [],
    includedDomains: [
      "chatgpt.com",
      "chat.openai.com",
      "claude.ai",
      "gemini.google.com",
      "aistudio.google.com",
      "notebooklm.google.com",
      "chat.deepseek.com",
      "perplexity.ai",
      "lmarena.ai",
      "copilot.microsoft.com",
      "openrouter.ai",
      "poe.com",
      "chat.qwen.ai",
      "grok.com",
      "youtube.com",
      "x.com",
      "twitter.com",
      "instagram.com",
      "facebook.com",
      "linkedin.com",
      "reddit.com",
      "web.telegram.org",
      "web.whatsapp.com",
      "app.slack.com",
      "discord.com",
      "github.com",
      "stackoverflow.com",
      "notion.so",
      "notion.site",
      "trello.com",
      "ticktick.com",
      "atlassian.net",
      "wikipedia.org",
      "google.com",
      "mail.google.com",
      "translate.google.com",
      "docs.google.com",
      "calendar.google.com",
      "duckduckgo.com",
      "medium.com",
      "virgool.io",
      "digikala.com",
      "aparat.com",
      "divar.ir",
      "torob.com",
      "varzesh3.com",
      "zoomit.ir",
      "digiato.com",
      "soft98.ir",
      "ninisite.com",
      "quera.org",
      "filimo.com",
      "namava.ir",
      "telewebion.com",
      "snapp.ir",
      "snappfood.ir",
      "namnak.com",
      "tarafdari.com",
      "maktabkhooneh.org",
      "jobinja.ir",
      "jobvision.ir",
      "bama.ir",
      "sheypoor.com",
      "twitch.tv",
      "tradingview.com",
      "bing.com",
      "yahoo.com",
      "open.spotify.com"
    ],

    // Global Typography defaults (Estedad is the signature default font of font ironi!)
    fontId: "estedad",
    latinFont: "",
    codeFont: "",
    unicodeMode: "persian-only",
    farsiDigits: false,
    fontScale: 100,
    lineHeight: 0,
    fontWeightOffset: 0,
    wordSpacing: 0,
    textStroke: 0,
    textAlign: "", // "" | "right" | "justify"
    selectionAccent: true, // Subtle emerald text selection highlight
    smoothRendering: true,

    // 8-Layer Protection Engine
    protectIcons: true,
    protectCode: true,
    protectMath: true,
    respectInlineFonts: true,
    protectMediaPlayers: true,
    protectUrlsAndNumbers: true,
    fixPersianLigatures: true,

    // Global RTL Engine
    rtlMode: "smart",
    rtlApplyInputs: true,
    rtlProtectSensitive: true,

    // Review prompt state
    reviewDismissed: false,
    syncEnabled: false,

    // Built-in Site Presets overrides
    presets: {},

    // Per-site custom profiles
    siteRules: {},

    // Global custom CSS applied on all active sites
    globalCss: "",

    // Pinned favorite font IDs for quick access in Popup
    favoriteFonts: ["estedad", "estedad-fd", "vazirmatn", "mikhak", "arad", "shabnam", "sahel", "ibm-plex-sans-arabic"],

    // Saved system font names (shown above separator in Popup)
    savedSystemFonts: [],

    // Custom uploaded font metadata (actual binary stored in IndexedDB inside extension origin)
    // Array<{ id: string, name: string, format: string, size: number, weight: string, createdAt: number }>
    customFonts: []
  };

  function normalizeDomain(input) {
    if (!input) return "";
    return String(input)
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split(/[\/:?#]/)[0];
  }

  function deepMergeSettings(raw) {
    const merged = Object.assign({}, DEFAULT_SETTINGS, raw || {});
    merged.excludedDomains = Array.isArray(merged.excludedDomains) ? merged.excludedDomains : [];
    merged.includedDomains = Array.isArray(merged.includedDomains) ? merged.includedDomains : [];
    merged.presets = merged.presets && typeof merged.presets === "object" ? merged.presets : {};
    merged.siteRules = merged.siteRules && typeof merged.siteRules === "object" ? merged.siteRules : {};
    merged.favoriteFonts = Array.isArray(merged.favoriteFonts) && merged.favoriteFonts.length
      ? merged.favoriteFonts
      : DEFAULT_SETTINGS.favoriteFonts.slice();
    merged.savedSystemFonts = Array.isArray(merged.savedSystemFonts) ? merged.savedSystemFonts : [];
    merged.customFonts = Array.isArray(merged.customFonts) ? merged.customFonts : [];
    return merged;
  }

  function getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        if (res && res[STORAGE_KEY]) {
          resolve(deepMergeSettings(res[STORAGE_KEY]));
          return;
        }
        // Seamless one-time migration from legacy v1.2 chrome.storage.sync if present
        chrome.storage.sync.get(["sites", "font", "cssRule"], (legacy) => {
          const initial = deepMergeSettings({});
          if (legacy && (legacy.sites || legacy.font)) {
            const lines = (legacy.sites || "")
              .split(/\r?\n/)
              .map(normalizeDomain)
              .filter(Boolean);
            if (lines.length && !lines.includes("*")) {
              initial.scopeMode = "only-included";
              initial.includedDomains = lines;
            }
            if (legacy.font && legacy.font !== "Vazirmatn") {
              initial.fontId = "system:" + legacy.font;
            }
          }
          chrome.storage.local.set({ [STORAGE_KEY]: initial }, () => resolve(initial));
        });
      });
    });
  }

  function saveSettings(settings) {
    const clean = deepMergeSettings(settings);
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: clean }, () => {
        if (clean.syncEnabled && chrome.storage.sync) {
          // Mirror lightweight settings to Google Account sync (exclude large custom font metadata)
          const syncPayload = Object.assign({}, clean, { customFonts: [] });
          chrome.storage.sync.set({ [STORAGE_KEY]: syncPayload }, () => resolve(clean));
        } else {
          resolve(clean);
        }
      });
    });
  }

  async function updateSettings(mutator) {
    const current = await getSettings();
    const next = mutator(current) || current;
    return saveSettings(next);
  }

  function domainMatchesList(hostname, list) {
    const host = normalizeDomain(hostname);
    if (!host || !Array.isArray(list)) return false;
    return list.some((entry) => {
      const p = normalizeDomain(entry);
      if (!p) return false;
      if (p === "*") return true;
      return host === p || host.endsWith("." + p);
    });
  }

  function findSiteRuleKey(hostname, siteRules) {
    const host = normalizeDomain(hostname);
    if (!host || !siteRules) return null;
    if (siteRules[host]) return host;
    // Check parent domains (longest match first)
    const keys = Object.keys(siteRules).sort((a, b) => b.length - a.length);
    for (const key of keys) {
      const norm = normalizeDomain(key);
      if (norm && (host === norm || host.endsWith("." + norm))) {
        return key;
      }
    }
    return null;
  }

  function resolveConfigForHost(settings, hostname) {
    const host = normalizeDomain(hostname);
    const ruleKey = findSiteRuleKey(host, settings.siteRules);
    const siteRule = ruleKey ? settings.siteRules[ruleKey] : null;
    const preset = global.ParsTypePresets ? global.ParsTypePresets.findPresetForHost(host) : null;
    const presetOverride = preset && settings.presets[preset.id] ? settings.presets[preset.id] : null;
    const presetEnabled = preset ? (presetOverride ? presetOverride.enabled !== false : true) : false;

    // Determine whether extension is active on this host
    let active = settings.enabled !== false;
    if (active) {
      if (siteRule && typeof siteRule.enabled === "boolean") {
        active = siteRule.enabled;
      } else if (settings.scopeMode === "only-included") {
        active = domainMatchesList(host, settings.includedDomains) || Boolean(siteRule);
      } else {
        active = !domainMatchesList(host, settings.excludedDomains);
      }
    }

    const effectiveFontId = (siteRule && siteRule.fontId) || settings.fontId || "estedad";
    const effectiveRtlMode =
      (siteRule && siteRule.rtlMode) ||
      (presetEnabled && preset && preset.recommendedRtl ? preset.recommendedRtl : settings.rtlMode) ||
      "off";
    const effectiveUnicodeMode = (siteRule && siteRule.unicodeMode) || settings.unicodeMode || "persian-only";
    const effectiveFarsiDigits =
      siteRule && typeof siteRule.farsiDigits === "boolean" ? siteRule.farsiDigits : Boolean(settings.farsiDigits);
    const effectiveFontScale =
      siteRule && typeof siteRule.fontScale === "number" ? siteRule.fontScale : settings.fontScale || 100;
    const effectiveLineHeight =
      siteRule && typeof siteRule.lineHeight === "number" ? siteRule.lineHeight : settings.lineHeight || 0;
    const effectivePresetCss = presetEnabled
      ? presetOverride && typeof presetOverride.customCss === "string"
        ? presetOverride.customCss
        : preset.css
      : "";

    return {
      host,
      active,
      ruleKey,
      siteRule: siteRule || {},
      preset,
      presetEnabled,
      presetCss: effectivePresetCss,
      fontId: effectiveFontId,
      latinFont: settings.latinFont || "",
      codeFont: settings.codeFont || "",
      unicodeMode: effectiveUnicodeMode,
      farsiDigits: effectiveFarsiDigits,
      fontScale: effectiveFontScale,
      lineHeight: effectiveLineHeight,
      fontWeightOffset: settings.fontWeightOffset || 0,
      wordSpacing: settings.wordSpacing || 0,
      textStroke:
        siteRule && typeof siteRule.textStroke === "number" ? siteRule.textStroke : settings.textStroke || 0,
      textAlign: (siteRule && siteRule.textAlign) || settings.textAlign || "",
      selectionAccent: settings.selectionAccent !== false,
      presetNativeLatin: (presetEnabled && preset && preset.nativeLatinFallback) || "",
      smoothRendering: settings.smoothRendering !== false,
      protectIcons: settings.protectIcons !== false,
      protectCode: settings.protectCode !== false,
      protectMath: settings.protectMath !== false,
      respectInlineFonts: settings.respectInlineFonts !== false,
      protectMediaPlayers: settings.protectMediaPlayers !== false,
      protectUrlsAndNumbers: settings.protectUrlsAndNumbers !== false,
      fixPersianLigatures: settings.fixPersianLigatures !== false,
      rtlMode: effectiveRtlMode,
      rtlApplyInputs: settings.rtlApplyInputs !== false,
      rtlProtectSensitive: settings.rtlProtectSensitive !== false,
      globalCss: settings.globalCss || "",
      siteCss: (siteRule && siteRule.customCss) || "",
      stylebotRules: (siteRule && Array.isArray(siteRule.stylebotRules) ? siteRule.stylebotRules : []),
      customFonts: settings.customFonts || []
    };
  }

  function compileStylebotRules(rules) {
    if (!Array.isArray(rules) || !rules.length) return "";
    return rules
      .filter((r) => r && r.selector && r.styles && Object.keys(r.styles).length)
      .map((r) => {
        const decls = Object.entries(r.styles)
          .filter(([, v]) => v !== "" && v !== null && v !== undefined)
          .map(([prop, val]) => `  ${prop}: ${val} !important;`)
          .join("\n");
        if (!decls) return "";
        return `${r.selector} {\n${decls}\n}`;
      })
      .filter(Boolean)
      .join("\n\n");
  }

  // IndexedDB wrapper for storing unlimited binary custom user fonts (.woff2/.woff/.ttf/.otf)
  // Used inside Extension pages (Options/Popup) and Background Service Worker.
  const DB_NAME = "ParsTypeFontDB";
  const DB_STORE = "custom_fonts";

  function openFontDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunkSize = 0x8000;
    let binary = "";
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  async function putCustomFontBinary(id, arrayBuffer, meta) {
    const b64 = arrayBufferToBase64(arrayBuffer);
    await new Promise((resolve) => chrome.storage.local.set({ ["parstype_custom_font_" + id]: b64 }, resolve));
    const db = await openFontDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).put({ id, buffer: arrayBuffer, meta });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getCustomFontBinary(id) {
    const db = await openFontDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readonly");
      const req = tx.objectStore(DB_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteCustomFontBinary(id) {
    await new Promise((resolve) => chrome.storage.local.remove(["parstype_custom_font_" + id], resolve));
    const db = await openFontDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  const TYPOGRAPHY_MOODS = [
    {
      id: "ai",
      label: "هوش مصنوعی",
      desc: "استعداد + RTL هوشمند + محافظت کد و ریاضی",
      patch: { fontId: "estedad", rtlMode: "smart", lineHeight: 1.85, fontScale: 100, unicodeMode: "persian-only", farsiDigits: false }
    },
    {
      id: "reading",
      label: "مطالعه‌گر",
      desc: "صمیم + سایز ۱۰۵٪ + فاصله خط ۱.۹۵",
      patch: { fontId: "samim", rtlMode: "smart", lineHeight: 1.95, fontScale: 105, unicodeMode: "persian-only", farsiDigits: true }
    },
    {
      id: "social",
      label: "شبکه اجتماعی",
      desc: "شبنم + اعداد فارسی + فاصله خط ۱.۷۵",
      patch: { fontId: "shabnam", rtlMode: "smart", lineHeight: 1.75, fontScale: 100, unicodeMode: "persian-digits", farsiDigits: true }
    },
    {
      id: "dev",
      label: "برنامه‌نویس",
      desc: "آی‌بی‌ام پلکس + حفظ ۱۰۰٪ انگلیسی و کد",
      patch: { fontId: "ibm-plex-sans-arabic", rtlMode: "smart", lineHeight: 1.7, fontScale: 100, unicodeMode: "persian-only", farsiDigits: false }
    }
  ];

  global.ParsTypeStorage = {
    STORAGE_KEY,
    DEFAULT_SETTINGS,
    TYPOGRAPHY_MOODS,
    normalizeDomain,
    deepMergeSettings,
    getSettings,
    saveSettings,
    updateSettings,
    domainMatchesList,
    findSiteRuleKey,
    resolveConfigForHost,
    compileStylebotRules,
    putCustomFontBinary,
    getCustomFontBinary,
    deleteCustomFontBinary
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
