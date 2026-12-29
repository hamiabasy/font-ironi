// popup.js
// Fast, reactive Popup Command Center for ParsType

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  let settings = null;
  let activeTab = null;
  let activeHost = "";
  let editScope = "site"; // "site" | "global"
  const loadedPreviewFonts = new Set();

  function applyTheme(theme) {
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    const isLight = theme === "light" || (theme === "auto" && prefersLight);
    document.body.classList.toggle("theme-light", isLight);
  }

  async function ensurePreviewFont(font) {
    if (!font || !font.files || loadedPreviewFonts.has(font.id)) return;
    loadedPreviewFonts.add(font.id);
    try {
      const f = font.files[0];
      const url = chrome.runtime.getURL(f.path);
      const face = new FontFace(`Preview-${font.id}`, `url(${url})`, {
        weight: f.weight || "400",
        display: "swap"
      });
      await face.load();
      document.fonts.add(face);
    } catch (_) {}
  }

  function getActiveEditingValues() {
    if (editScope === "site" && activeHost) {
      return window.ParsTypeStorage.resolveConfigForHost(settings, activeHost);
    }
    return {
      active: settings.enabled,
      fontId: settings.fontId,
      rtlMode: settings.rtlMode,
      fontScale: settings.fontScale,
      lineHeight: settings.lineHeight,
      farsiDigits: settings.farsiDigits,
      unicodeMode: settings.unicodeMode
    };
  }

  function getFontDisplayName(fontId) {
    if (!fontId) return "استعداد";
    if (fontId.startsWith("system:")) return fontId.slice(7) + " (سیستم)";
    if (fontId.startsWith("custom:")) {
      const cid = fontId.slice(7);
      const cf = (settings.customFonts || []).find((c) => c.id === cid);
      return cf ? cf.name + " (آپلودی)" : "فونت آپلودی";
    }
    const bf = window.ParsTypeCatalog.getBundledFontById(fontId);
    return bf ? bf.name : fontId;
  }

  function buildFontGroups(query) {
    const q = (query || "").trim().toLowerCase();
    const userFonts = [];

    // 1. Uploaded custom fonts
    (settings.customFonts || []).forEach((cf) => {
      userFonts.push({
        id: "custom:" + cf.id,
        name: cf.name,
        latinName: cf.format ? cf.format.toUpperCase() : "CUSTOM",
        tag: "آپلودی",
        pinned: true,
        bundled: null
      });
    });

    // 2. Saved / active system fonts
    const sysSet = new Set(settings.savedSystemFonts || []);
    const activeVal = getActiveEditingValues().fontId || "";
    if (activeVal.startsWith("system:")) sysSet.add(activeVal.slice(7));
    if ((settings.fontId || "").startsWith("system:")) sysSet.add(settings.fontId.slice(7));
    sysSet.forEach((sysName) => {
      userFonts.push({
        id: "system:" + sysName,
        name: sysName,
        latinName: sysName,
        tag: "سیستم",
        pinned: true,
        bundled: null
      });
    });

    // 3. Bundled 41 open-source fonts (favorites first)
    const favs = new Set(settings.favoriteFonts || []);
    const bundledList = window.ParsTypeCatalog.BUNDLED_FONTS.slice()
      .sort((a, b) => (favs.has(a.id) ? 0 : 1) - (favs.has(b.id) ? 0 : 1))
      .map((bf) => ({
        id: bf.id,
        name: bf.name,
        latinName: bf.latinName,
        tag: bf.variable ? "متغیر" : bf.hasFD ? "FD" : "آفلاین",
        pinned: favs.has(bf.id),
        bundled: bf
      }));

    const filterFn = (item) =>
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.latinName.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q);

    return {
      userFonts: userFonts.filter(filterFn),
      bundledFonts: bundledList.filter(filterFn)
    };
  }

  function createFontButton(item, activeFontId) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "font-item" + (activeFontId === item.id ? " active" : "");

    const nameEl = document.createElement("span");
    nameEl.className = "font-item-name";
    nameEl.textContent = item.name;
    if (item.bundled) {
      ensurePreviewFont(item.bundled);
      nameEl.style.fontFamily = `"Preview-${item.bundled.id}", "Estedad", sans-serif`;
    } else if (item.id.startsWith("system:")) {
      nameEl.style.fontFamily = `"${item.name}", "Estedad", sans-serif`;
    }

    const metaEl = document.createElement("span");
    metaEl.className = "font-item-meta";
    if (item.pinned) {
      const star = document.createElement("span");
      star.textContent = "★";
      star.style.color = "#f59e0b";
      metaEl.appendChild(star);
    }
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = item.tag;
    metaEl.appendChild(tag);

    btn.appendChild(nameEl);
    btn.appendChild(metaEl);
    btn.addEventListener("click", () => applyFieldChange({ fontId: item.id }));
    return btn;
  }

  function renderFontList() {
    const container = $("font-list");
    const values = getActiveEditingValues();
    const { userFonts, bundledFonts } = buildFontGroups($("font-search").value);
    container.innerHTML = "";

    if (userFonts.length) {
      const topSep = document.createElement("div");
      topSep.className = "font-sep";
      topSep.textContent = "فونت‌های سیستم و آپلودی شما";
      container.appendChild(topSep);
      userFonts.forEach((item) => container.appendChild(createFontButton(item, values.fontId)));

      if (bundledFonts.length) {
        const botSep = document.createElement("div");
        botSep.className = "font-sep";
        botSep.textContent = "فونت‌های آزاد داخلی";
        container.appendChild(botSep);
      }
    }

    bundledFonts.forEach((item) => container.appendChild(createFontButton(item, values.fontId)));
  }

  function renderAll() {
    if (!settings) return;
    applyTheme(settings.theme);

    $("master-toggle").checked = settings.enabled !== false;

    const hasHttpSite = Boolean(activeHost);
    $("scope-site-btn").disabled = !hasHttpSite;
    if (!hasHttpSite) editScope = "global";

    document.querySelectorAll(".scope-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.scope === editScope);
    });

    if (hasHttpSite) {
      const resolved = window.ParsTypeStorage.resolveConfigForHost(settings, activeHost);
      $("site-host").textContent = activeHost;
      $("site-dot").classList.toggle("off", !resolved.active);
      $("site-sub").textContent = resolved.active
        ? resolved.ruleKey
          ? "دارای پروفایل اختصاصی"
          : "تحت پوشش تنظیمات سراسری"
        : "در این سایت متوقف است";
      $("site-toggle-btn").classList.toggle("active", resolved.active);
      $("site-toggle-btn").textContent = resolved.active ? "✓ فعال در این سایت" : "+ فعال‌سازی این سایت";
      $("site-toggle-btn").disabled = false;

      if (resolved.preset) {
        $("preset-banner").classList.remove("hidden");
        $("preset-icon").textContent = resolved.preset.icon;
        $("preset-title").textContent = `پریست اختصاصی ${resolved.preset.faName}`;
        $("preset-toggle").checked = resolved.presetEnabled;
      } else {
        $("preset-banner").classList.add("hidden");
      }
    } else {
      $("site-host").textContent = "صفحه داخلی مرورگر";
      $("site-dot").classList.add("off");
      $("site-sub").textContent = "تنظیمات سراسری را ویرایش کنید";
      $("site-toggle-btn").classList.remove("active");
      $("site-toggle-btn").textContent = "غیرقابل تزریق";
      $("site-toggle-btn").disabled = true;
      $("preset-banner").classList.add("hidden");
      $("open-stylebot").disabled = true;
      $("open-stylebot").style.opacity = "0.5";
    }

    const values = getActiveEditingValues();
    $("main-controls").classList.toggle("disabled", settings.enabled === false);
    $("active-font-badge").textContent = getFontDisplayName(values.fontId);

    document.querySelectorAll("#rtl-segmented button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.rtl === values.rtlMode);
    });

    $("font-scale").value = values.fontScale || 100;
    $("scale-val").textContent = `${values.fontScale || 100}%`;

    $("line-height").value = values.lineHeight || 0;
    $("lh-val").textContent = values.lineHeight && values.lineHeight >= 1.2 ? String(values.lineHeight) : "خودکار";

    $("farsi-digits").checked = Boolean(values.farsiDigits);
    $("persian-only").checked = values.unicodeMode !== "all";

    $("review-strip").classList.toggle("hidden", Boolean(settings.reviewDismissed));
    const extId = chrome.runtime && chrome.runtime.id;
    if (extId) {
      $("rate-link").href = `https://chromewebstore.google.com/detail/${extId}/reviews`;
    }

    renderFontList();
  }

  async function applyFieldChange(patch) {
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      if (editScope === "site" && activeHost) {
        s.siteRules[activeHost] = Object.assign({}, s.siteRules[activeHost], patch);
      } else {
        Object.assign(s, patch);
      }
      return s;
    });
    renderAll();
  }

  // Event Listeners
  $("master-toggle").addEventListener("change", async (e) => {
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.enabled = e.target.checked;
      return s;
    });
    renderAll();
  });

  $("theme-toggle").addEventListener("click", async () => {
    const isCurrentlyLight = document.body.classList.contains("theme-light");
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.theme = isCurrentlyLight ? "dark" : "light";
      return s;
    });
    renderAll();
  });

  $("site-toggle-btn").addEventListener("click", async () => {
    if (!activeHost) return;
    const resolved = window.ParsTypeStorage.resolveConfigForHost(settings, activeHost);
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.siteRules[activeHost] = Object.assign({}, s.siteRules[activeHost], { enabled: !resolved.active });
      return s;
    });
    renderAll();
  });

  $("preset-toggle").addEventListener("change", async (e) => {
    if (!activeHost) return;
    const preset = window.ParsTypePresets.findPresetForHost(activeHost);
    if (!preset) return;
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.presets[preset.id] = Object.assign({}, s.presets[preset.id], { enabled: e.target.checked });
      return s;
    });
    renderAll();
  });

  document.querySelectorAll(".scope-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.disabled) return;
      editScope = tab.dataset.scope;
      renderAll();
    });
  });

  $("font-search").addEventListener("input", renderFontList);

  document.querySelectorAll("#rtl-segmented button").forEach((btn) => {
    btn.addEventListener("click", () => applyFieldChange({ rtlMode: btn.dataset.rtl }));
  });

  $("font-scale").addEventListener("input", (e) => {
    $("scale-val").textContent = `${e.target.value}%`;
  });
  $("font-scale").addEventListener("change", (e) => applyFieldChange({ fontScale: Number(e.target.value) }));

  $("line-height").addEventListener("input", (e) => {
    const v = Number(e.target.value);
    $("lh-val").textContent = v >= 1.2 ? String(v) : "خودکار";
  });
  $("line-height").addEventListener("change", (e) => {
    const v = Number(e.target.value);
    applyFieldChange({ lineHeight: v >= 1.2 ? v : 0 });
  });

  $("farsi-digits").addEventListener("change", (e) => applyFieldChange({ farsiDigits: e.target.checked }));

  $("persian-only").addEventListener("change", (e) => {
    applyFieldChange({ unicodeMode: e.target.checked ? "persian-only" : "all" });
  });

  $("reset-site").addEventListener("click", async () => {
    if (!activeHost) return;
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      delete s.siteRules[activeHost];
      return s;
    });
    renderAll();
  });

  $("open-stylebot").addEventListener("click", async () => {
    if (!activeTab || !activeTab.id) return;
    try {
      const resp = await chrome.tabs.sendMessage(activeTab.id, { type: "PARSTYPE_TOGGLE_STYLEBOT" }).catch(() => null);
      if (!resp || !resp.handled) {
        await chrome.scripting.executeScript({
          target: { tabId: activeTab.id },
          files: ["src/stylebot-overlay.js"]
        });
      }
    } catch (_) {}
    window.close();
  });

  $("open-options").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  $("header-options-btn").addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
      if (settings && settings.theme === "auto") applyTheme("auto");
    });
  }

  // Hold-to-Compare Eye Button
  const compareBtn = $("compare-btn");
  const setTempPaused = (paused) => {
    if (!activeTab || !activeTab.id) return;
    compareBtn.classList.toggle("active", paused);
    chrome.tabs.sendMessage(activeTab.id, { type: "FONTIRONI_TEMP_PREVIEW", paused }).catch(() => {});
  };
  compareBtn.addEventListener("mousedown", () => setTempPaused(true));
  compareBtn.addEventListener("mouseup", () => setTempPaused(false));
  compareBtn.addEventListener("mouseleave", () => setTempPaused(false));

  // Dismiss Chrome Web Store review banner
  $("dismiss-review").addEventListener("click", async () => {
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.reviewDismissed = true;
      return s;
    });
    renderAll();
  });

  // Init
  (async function init() {
    settings = await window.ParsTypeStorage.getSettings();
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTab = tabs && tabs[0] ? tabs[0] : null;
    if (activeTab && activeTab.url && /^https?:\/\//i.test(activeTab.url)) {
      activeHost = window.ParsTypeStorage.normalizeDomain(new URL(activeTab.url).hostname);
    }
    renderAll();
  })();
})();
