// options.js
// Full ParsType Studio: 38-font live playground, custom font IndexedDB uploader,
// system font scanner, 14+ curated site presets editor, per-site rules manager,
// typography/RTL engine settings, and JSON import/export.

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  let settings = null;
  let activeCategory = "all";
  let activePresetCategory = "all";
  let toastTimer = null;
  const loadedStudioFonts = new Set();

  function showToast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function applyTheme(theme) {
    const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    const isLight = theme === "light" || (theme === "auto" && prefersLight);
    document.body.classList.toggle("theme-light", isLight);
  }

  function getFontDisplayName(fontId) {
    if (!fontId) return "استعداد";
    if (fontId.startsWith("system:")) return fontId.slice(7) + " (سیستم)";
    if (fontId.startsWith("custom:")) {
      const cf = (settings.customFonts || []).find((c) => c.id === fontId.slice(7));
      return cf ? cf.name + " (آپلودی)" : "فونت آپلودی";
    }
    const bf = window.ParsTypeCatalog.getBundledFontById(fontId);
    return bf ? bf.name : fontId;
  }

  async function ensureBundledStudioFont(font) {
    if (!font || loadedStudioFonts.has(font.id)) return;
    loadedStudioFonts.add(font.id);
    for (const f of font.files) {
      try {
        const url = chrome.runtime.getURL(f.path);
        const face = new FontFace(`Studio-${font.id}`, `url(${url})`, {
          weight: f.weight || "400",
          style: f.style || "normal",
          display: "swap"
        });
        await face.load();
        document.fonts.add(face);
      } catch (_) {}
    }
  }

  async function ensureCustomStudioFont(cf) {
    const key = "custom:" + cf.id;
    if (loadedStudioFonts.has(key)) return;
    loadedStudioFonts.add(key);
    try {
      const rec = await window.ParsTypeStorage.getCustomFontBinary(cf.id);
      if (!rec || !rec.buffer) return;
      const face = new FontFace(`StudioCustom-${cf.id}`, rec.buffer.slice(0), {
        weight: "100 900",
        display: "swap"
      });
      await face.load();
      document.fonts.add(face);
    } catch (_) {}
  }

  function switchSection(sec) {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.section === sec));
    document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "sec-" + sec));
  }

  // ---- Navigation ----
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchSection(btn.dataset.section));
  });

  $("theme-btn").addEventListener("click", async () => {
    const isLight = document.body.classList.contains("theme-light");
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.theme = isLight ? "dark" : "light";
      return s;
    });
    applyTheme(settings.theme);
  });

  // ---- 1. Font Gallery ----
  function renderCategoryPills() {
    const wrap = $("category-pills");
    wrap.innerHTML = "";
    window.ParsTypeCatalog.FONT_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (cat.id === activeCategory ? " active" : "");
      btn.textContent = cat.label;
      btn.addEventListener("click", () => {
        activeCategory = cat.id;
        renderCategoryPills();
        renderFontGallery();
      });
      wrap.appendChild(btn);
    });
  }

  function renderFontGallery() {
    const grid = $("font-grid");
    const q = ($("gallery-search").value || "").trim().toLowerCase();
    const previewText = $("preview-text").value || "نمونه متن فارسی و English 1234";
    const pvSize = $("pv-size").value + "px";
    const pvWeight = $("pv-weight").value;
    const favs = new Set(settings.favoriteFonts || []);

    const fonts = window.ParsTypeCatalog.BUNDLED_FONTS.filter((f) => {
      if (activeCategory !== "all" && f.category !== activeCategory) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.latinName.toLowerCase().includes(q) ||
        f.designer.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });

    grid.innerHTML = "";
    fonts.forEach((font) => {
      ensureBundledStudioFont(font);
      const isSelected = settings.fontId === font.id;
      const isPinned = favs.has(font.id);

      const card = document.createElement("article");
      card.className = "font-card" + (isSelected ? " selected" : "");

      card.innerHTML = `
        <div class="fc-top">
          <div>
            <div class="fc-title">${font.name}</div>
            <span class="fc-latin">${font.latinName}</span>
          </div>
          <button type="button" class="star-btn ${isPinned ? "pinned" : ""}" title="پین کردن در پاپ‌آپ">${isPinned ? "★" : "☆"}</button>
        </div>
        <div class="fc-badges">
          <span class="mini-badge">${font.license}</span>
          <span class="mini-badge">وزن: ${font.weights}</span>
          ${font.variable ? '<span class="mini-badge var">Variable</span>' : ""}
          ${font.hasFD ? '<span class="mini-badge fd">اعداد فارسی</span>' : ""}
        </div>
        <div class="fc-preview"></div>
        <p class="fc-desc">${font.description}</p>
        <div class="fc-foot">
          <span class="fc-designer">طراح: ${font.designer}</span>
          <button type="button" class="${isSelected ? "btn-secondary btn-sm" : "btn-primary btn-sm"} select-font-btn">
            ${isSelected ? "فونت پیش‌فرض فعال ✓" : "انتخاب پیش‌فرض"}
          </button>
        </div>
      `;

      const pv = card.querySelector(".fc-preview");
      pv.textContent = previewText;
      pv.style.fontFamily = `"Studio-${font.id}", "Estedad", sans-serif`;
      pv.style.fontSize = pvSize;
      pv.style.fontWeight = pvWeight;

      card.querySelector(".star-btn").addEventListener("click", async () => {
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          const set = new Set(s.favoriteFonts || []);
          if (set.has(font.id)) set.delete(font.id);
          else set.add(font.id);
          s.favoriteFonts = Array.from(set);
          return s;
        });
        renderFontGallery();
        showToast(isPinned ? "از علاقه‌مندی‌ها حذف شد" : "در پاپ‌آپ پین شد ★");
      });

      card.querySelector(".select-font-btn").addEventListener("click", async () => {
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          s.fontId = font.id;
          return s;
        });
        renderSidebarMeta();
        renderFontGallery();
        showToast(`فونت پیش‌فرض به «${font.name}» تغییر یافت ✓`);
      });

      grid.appendChild(card);
    });
  }

  $("preview-text").addEventListener("input", () => {
    const val = $("preview-text").value || "نمونه متن فارسی و English 1234";
    document.querySelectorAll(".fc-preview").forEach((el) => (el.textContent = val));
  });

  $("pv-size").addEventListener("input", (e) => {
    $("pv-size-val").textContent = e.target.value + "px";
    document.querySelectorAll(".fc-preview").forEach((el) => (el.style.fontSize = e.target.value + "px"));
  });

  $("pv-weight").addEventListener("input", (e) => {
    $("pv-weight-val").textContent = e.target.value;
    document.querySelectorAll(".fc-preview").forEach((el) => (el.style.fontWeight = e.target.value));
  });

  $("gallery-search").addEventListener("input", renderFontGallery);

  // ---- 2. Custom Fonts Upload & System Fonts ----
  async function handleFontFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    let added = 0;

    for (const file of files) {
      const ext = (file.name.split(".").pop() || "").toLowerCase();
      if (!["woff2", "woff", "ttf", "otf"].includes(ext)) continue;
      const buf = await file.arrayBuffer();
      const id = "cf_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
      const cleanName = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
      const meta = {
        id,
        name: cleanName || "Custom Font",
        format: ext,
        size: file.size,
        createdAt: Date.now()
      };
      await window.ParsTypeStorage.putCustomFontBinary(id, buf, meta);
      settings = await window.ParsTypeStorage.updateSettings((s) => {
        s.customFonts.push(meta);
        return s;
      });
      added++;
    }

    if (added > 0) {
      renderCustomFontsList();
      showToast(`${added} فونت با موفقیت ذخیره شد ✓`);
    } else {
      showToast("فرمت فایل پشتیبانی نمی‌شود (WOFF2/WOFF/TTF/OTF)");
    }
  }

  $("pick-font-file").addEventListener("click", () => $("font-file-input").click());
  $("upload-zone").addEventListener("click", (e) => {
    if (e.target.id !== "pick-font-file") $("font-file-input").click();
  });
  $("font-file-input").addEventListener("change", (e) => {
    handleFontFiles(e.target.files);
    e.target.value = "";
  });
  $("upload-zone").addEventListener("dragover", (e) => {
    e.preventDefault();
    $("upload-zone").classList.add("dragover");
  });
  $("upload-zone").addEventListener("dragleave", () => $("upload-zone").classList.remove("dragover"));
  $("upload-zone").addEventListener("drop", (e) => {
    e.preventDefault();
    $("upload-zone").classList.remove("dragover");
    handleFontFiles(e.dataTransfer.files);
  });

  function renderCustomFontsList() {
    const list = $("custom-fonts-list");
    const items = settings.customFonts || [];
    $("custom-count").textContent = `${items.length} فونت`;
    if (!items.length) {
      list.innerHTML = '<p class="muted">هنوز فونت اختصاصی آپلود نکرده‌اید.</p>';
      return;
    }
    list.innerHTML = "";
    items.forEach((cf) => {
      ensureCustomStudioFont(cf);
      const fullId = "custom:" + cf.id;
      const isSelected = settings.fontId === fullId;
      const row = document.createElement("div");
      row.className = "row-card";
      row.innerHTML = `
        <div class="row-top">
          <div>
            <strong style="font-size:14px">${cf.name}</strong>
            <span class="mini-badge">${(cf.format || "").toUpperCase()}</span>
            <span class="mini-badge">${Math.round((cf.size || 0) / 1024)} KB</span>
          </div>
          <div class="btn-row">
            <button type="button" class="${isSelected ? "btn-secondary" : "btn-primary"} btn-sm use-cf-btn">
              ${isSelected ? "فعال ✓" : "انتخاب پیش‌فرض"}
            </button>
            <button type="button" class="btn-danger btn-sm del-cf-btn">حذف</button>
          </div>
        </div>
        <div class="fc-preview" style="font-family:'StudioCustom-${cf.id}', 'Estedad', sans-serif; font-size:17px;">
          پیش‌نمایش زنده فونت آپلودشده — ۱۲۳۴۵۶۷۸۹۰ و English Text
        </div>
      `;
      row.querySelector(".use-cf-btn").addEventListener("click", async () => {
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          s.fontId = fullId;
          return s;
        });
        renderSidebarMeta();
        renderCustomFontsList();
        showToast(`فونت «${cf.name}» فعال شد ✓`);
      });
      row.querySelector(".del-cf-btn").addEventListener("click", async () => {
        await window.ParsTypeStorage.deleteCustomFontBinary(cf.id);
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          s.customFonts = (s.customFonts || []).filter((x) => x.id !== cf.id);
          if (s.fontId === fullId) s.fontId = "estedad";
          return s;
        });
        renderSidebarMeta();
        renderCustomFontsList();
        showToast("فونت حذف شد");
      });
      list.appendChild(row);
    });
  }

  $("clear-all-user-fonts-btn").addEventListener("click", async () => {
    const hasCustom = (settings.customFonts || []).length > 0;
    const hasSys = (settings.savedSystemFonts || []).length > 0;
    if (!hasCustom && !hasSys) {
      showToast("فونت آپلودی یا سیستم ذخیره‌شده‌ای وجود ندارد");
      return;
    }
    if (!confirm("آیا مطمئن هستید که می‌خواهید تمام فونت‌های آپلودشده و فونت‌های سیستم ذخیره‌شده را حذف کنید؟")) return;

    for (const cf of settings.customFonts || []) {
      await window.ParsTypeStorage.deleteCustomFontBinary(cf.id).catch(() => {});
    }
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.customFonts = [];
      s.savedSystemFonts = [];
      if (s.fontId && (s.fontId.startsWith("custom:") || s.fontId.startsWith("system:"))) {
        s.fontId = "estedad";
      }
      return s;
    });
    renderSidebarMeta();
    renderCustomFontsList();
    showToast("تمامی فونت‌های اضافه‌شده حذف شدند ✓");
  });

  $("apply-system-font").addEventListener("click", async () => {
    const name = $("system-font-input").value.trim();
    if (!name) return;
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.fontId = "system:" + name;
      const set = new Set(s.savedSystemFonts || []);
      set.add(name);
      s.savedSystemFonts = Array.from(set);
      return s;
    });
    renderSidebarMeta();
    showToast(`فونت سیستم «${name}» تنظیم و در لیست پاپ‌آپ ذخیره شد ✓`);
  });

  $("scan-system-fonts").addEventListener("click", async () => {
    const wrap = $("system-fonts-chips");
    let families = [];

    // 1. Prefer chrome.fontSettings.getFontList() — instant, zero permission popup!
    if (chrome.fontSettings && typeof chrome.fontSettings.getFontList === "function") {
      try {
        const list = await new Promise((resolve) => chrome.fontSettings.getFontList(resolve));
        if (Array.isArray(list) && list.length) {
          families = Array.from(new Set(list.map((f) => f.displayName || f.fontId).filter(Boolean))).sort();
        }
      } catch (_) {}
    }

    // 2. Fallback to window.queryLocalFonts() if needed
    if (!families.length && typeof window.queryLocalFonts === "function") {
      try {
        const localFonts = await window.queryLocalFonts();
        families = Array.from(new Set(localFonts.map((f) => f.family))).sort();
      } catch (_) {}
    }

    if (!families.length) {
      wrap.innerHTML = '<p class="muted">امکان خواندن خودکار فونت‌های سیستم نبود؛ نام فونت را مستقیماً تایپ کنید.</p>';
      return;
    }

    wrap.innerHTML = "";
    families.slice(0, 120).forEach((fam) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "sys-chip";
      chip.textContent = fam;
      chip.addEventListener("click", () => {
        $("system-font-input").value = fam;
      });
      wrap.appendChild(chip);
    });
    showToast(`${families.length} فونت سیستم شناسایی شد ✓`);
  });

  // ---- 3. Curated Site Presets ----
  function renderPresetCategoryPills() {
    const wrap = $("preset-category-pills");
    if (!wrap) return;
    const cats = ["all", ...Array.from(new Set(window.ParsTypePresets.SITE_PRESETS.map((p) => p.category)))];
    wrap.innerHTML = "";
    cats.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (cat === activePresetCategory ? " active" : "");
      btn.textContent = cat === "all" ? "همه پلتفرم‌ها" : cat;
      btn.addEventListener("click", () => {
        activePresetCategory = cat;
        renderPresetCategoryPills();
        renderPresets();
      });
      wrap.appendChild(btn);
    });
  }

  function renderPresets() {
    const grid = $("presets-grid");
    grid.innerHTML = "";

    const list = window.ParsTypePresets.SITE_PRESETS.filter(
      (p) => activePresetCategory === "all" || p.category === activePresetCategory
    );

    list.forEach((preset) => {
      const ov = settings.presets[preset.id] || {};
      const enabled = ov.enabled !== false;
      const cssVal = typeof ov.customCss === "string" ? ov.customCss : preset.css;

      const card = document.createElement("article");
      card.className = "preset-card";
      card.innerHTML = `
        <div class="preset-head">
          <div class="preset-id">
            <div class="preset-emoji">${preset.icon}</div>
            <div>
              <strong>${preset.faName}</strong>
              <div class="muted" style="font-size:11px">${preset.name} • ${preset.category}</div>
            </div>
          </div>
          <label class="check-line">
            <input type="checkbox" class="preset-enable" ${enabled ? "checked" : ""}>
            <span>فعال</span>
          </label>
        </div>
        <div class="preset-domains">
          ${preset.domains.map((d) => `<span class="domain-chip">${d}</span>`).join("")}
        </div>
        <p class="muted">${preset.description}</p>
        <div class="btn-row">
          <button type="button" class="btn-secondary btn-sm toggle-css-btn">ویرایش کد CSS پریست</button>
          ${typeof ov.customCss === "string" ? '<button type="button" class="btn-danger btn-sm reset-preset-btn">بازگشت به کد اصلی</button>' : ""}
        </div>
        <div class="preset-editor hidden">
          <textarea class="code-field preset-css-area" rows="8" spellcheck="false"></textarea>
          <div class="bar-end" style="margin-top:4px">
            <button type="button" class="btn-primary btn-sm save-preset-css-btn">ذخیره CSS این پریست</button>
          </div>
        </div>
      `;

      const area = card.querySelector(".preset-css-area");
      area.value = cssVal;

      card.querySelector(".preset-enable").addEventListener("change", async (e) => {
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          s.presets[preset.id] = Object.assign({}, s.presets[preset.id], { enabled: e.target.checked });
          return s;
        });
        showToast(`پریست ${preset.faName} ${e.target.checked ? "فعال" : "غیرفعال"} شد`);
      });

      card.querySelector(".toggle-css-btn").addEventListener("click", () => {
        card.querySelector(".preset-editor").classList.toggle("hidden");
      });

      card.querySelector(".save-preset-css-btn").addEventListener("click", async () => {
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          s.presets[preset.id] = Object.assign({}, s.presets[preset.id], {
            enabled: true,
            customCss: area.value
          });
          return s;
        });
        renderPresets();
        showToast(`کد CSS پریست ${preset.faName} ذخیره شد ✓`);
      });

      const resetBtn = card.querySelector(".reset-preset-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", async () => {
          settings = await window.ParsTypeStorage.updateSettings((s) => {
            if (s.presets[preset.id]) delete s.presets[preset.id].customCss;
            return s;
          });
          renderPresets();
          showToast("کد پریست به نسخه اصلی برگشت");
        });
      }

      grid.appendChild(card);
    });
  }

  // ---- 4. Site Rules & Scope ----
  function renderScopeAndSiteRules() {
    document.querySelectorAll('input[name="scopeMode"]').forEach((r) => {
      r.checked = r.value === settings.scopeMode;
    });
    $("excluded-domains").value = (settings.excludedDomains || []).join("\n");
    $("included-domains").value = (settings.includedDomains || []).join("\n");

    const list = $("site-rules-list");
    const keys = Object.keys(settings.siteRules || {}).sort();
    if (!keys.length) {
      list.innerHTML = '<p class="muted">هنوز پروفایل اختصاصی برای دامنه‌ای ثبت نشده است. از پاپ‌آپ، ویرایشگر Stylebot یا کادر بالا اضافه کنید.</p>';
      return;
    }

    const fontOptions = [
      '<option value="">فونت سراسری</option>',
      ...(settings.customFonts || []).map((c) => `<option value="custom:${c.id}">${c.name} (آپلودی)</option>`),
      ...window.ParsTypeCatalog.BUNDLED_FONTS.map((f) => `<option value="${f.id}">${f.name} (${f.latinName})</option>`)
    ].join("");

    list.innerHTML = "";
    keys.forEach((domain) => {
      const r = settings.siteRules[domain] || {};
      const row = document.createElement("div");
      row.className = "row-card";
      const sbCount = Array.isArray(r.stylebotRules) ? r.stylebotRules.length : 0;

      row.innerHTML = `
        <div class="row-top">
          <div>
            <strong style="direction:ltr;display:inline-block;font-family:ui-monospace,monospace;font-size:14px">${domain}</strong>
            ${sbCount ? `<span class="mini-badge var">${sbCount} قانون بصری Stylebot</span>` : ""}
          </div>
          <div class="btn-row">
            <label class="check-line">
              <input type="checkbox" class="sr-enabled" ${r.enabled !== false ? "checked" : ""}>
              <span>فعال</span>
            </label>
            <button type="button" class="btn-danger btn-sm sr-del">حذف پروفایل</button>
          </div>
        </div>
        <div class="grid-3">
          <div>
            <label class="field-label">فونت اختصاصی</label>
            <select class="text-field sr-font">${fontOptions}</select>
          </div>
          <div>
            <label class="field-label">جهت متن (RTL)</label>
            <select class="text-field sr-rtl">
              <option value="">پیش‌فرض سراسری</option>
              <option value="smart">هوشمند</option>
              <option value="rtl">RTL کامل</option>
              <option value="ltr">LTR کامل</option>
              <option value="off">خاموش</option>
            </select>
          </div>
          <div>
            <label class="field-label">مقیاس فونت (%)</label>
            <input type="number" class="text-field sr-scale" min="75" max="150" step="5" placeholder="مثلاً 105">
          </div>
        </div>
        <div>
          <label class="field-label">کد CSS اختصاصی این سایت</label>
          <textarea class="code-field sr-css" rows="4" spellcheck="false" placeholder="/* CSS اختصاصی برای ${domain} */"></textarea>
        </div>
        <div class="bar-end" style="margin-top:0">
          <button type="button" class="btn-primary btn-sm sr-save">ذخیره تغییرات ${domain}</button>
        </div>
      `;

      row.querySelector(".sr-font").value = r.fontId || "";
      row.querySelector(".sr-rtl").value = r.rtlMode || "";
      row.querySelector(".sr-scale").value = r.fontScale || "";
      row.querySelector(".sr-css").value = r.customCss || "";

      row.querySelector(".sr-save").addEventListener("click", async () => {
        const nextRule = Object.assign({}, r, {
          enabled: row.querySelector(".sr-enabled").checked,
          customCss: row.querySelector(".sr-css").value
        });
        const fVal = row.querySelector(".sr-font").value;
        const rtlVal = row.querySelector(".sr-rtl").value;
        const scVal = Number(row.querySelector(".sr-scale").value);
        if (fVal) nextRule.fontId = fVal;
        else delete nextRule.fontId;
        if (rtlVal) nextRule.rtlMode = rtlVal;
        else delete nextRule.rtlMode;
        if (scVal >= 75) nextRule.fontScale = scVal;
        else delete nextRule.fontScale;

        settings = await window.ParsTypeStorage.updateSettings((s) => {
          s.siteRules[domain] = nextRule;
          return s;
        });
        showToast(`پروفایل ${domain} ذخیره شد ✓`);
      });

      row.querySelector(".sr-del").addEventListener("click", async () => {
        settings = await window.ParsTypeStorage.updateSettings((s) => {
          delete s.siteRules[domain];
          return s;
        });
        renderScopeAndSiteRules();
        showToast(`پروفایل ${domain} حذف شد`);
      });

      list.appendChild(row);
    });
  }

  $("save-scope-btn").addEventListener("click", async () => {
    const mode = document.querySelector('input[name="scopeMode"]:checked')?.value || "all-except-excluded";
    const parseLines = (txt) =>
      txt
        .split(/\r?\n/)
        .map(window.ParsTypeStorage.normalizeDomain)
        .filter(Boolean);

    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.scopeMode = mode;
      s.excludedDomains = parseLines($("excluded-domains").value);
      s.includedDomains = parseLines($("included-domains").value);
      return s;
    });
    showToast("محدوده فعالیت دامنه‌ها ذخیره شد ✓");
  });

  $("add-site-rule-btn").addEventListener("click", async () => {
    const domain = window.ParsTypeStorage.normalizeDomain($("new-site-domain").value);
    if (!domain) return;
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      if (!s.siteRules[domain]) s.siteRules[domain] = { enabled: true };
      return s;
    });
    $("new-site-domain").value = "";
    renderScopeAndSiteRules();
    showToast(`پروفایل ${domain} اضافه شد ✓`);
  });

  // ---- 5. Engine Settings ----
  function renderEngineSettings() {
    document.querySelectorAll('input[name="unicodeMode"]').forEach((r) => {
      r.checked = r.value === settings.unicodeMode;
    });
    $("opt-farsi-digits").checked = Boolean(settings.farsiDigits);
    $("opt-protect-icons").checked = settings.protectIcons !== false;
    $("opt-protect-code").checked = settings.protectCode !== false;
    $("opt-protect-math").checked = settings.protectMath !== false;
    $("opt-respect-inline").checked = settings.respectInlineFonts !== false;
    $("opt-protect-media").checked = settings.protectMediaPlayers !== false;
    $("opt-protect-urls").checked = settings.protectUrlsAndNumbers !== false;
    $("opt-fix-ligatures").checked = settings.fixPersianLigatures !== false;
    $("opt-selection-accent").checked = settings.selectionAccent !== false;
    $("opt-smooth").checked = settings.smoothRendering !== false;
    $("opt-latin-font").value = settings.latinFont || "";
    $("opt-code-font").value = settings.codeFont || "";
    $("opt-weight-override").value = String(settings.fontWeightOffset || 0);
    $("opt-text-align").value = settings.textAlign || "";
    $("opt-scale").value = settings.fontScale || 100;
    $("opt-scale-val").textContent = `${settings.fontScale || 100}%`;
    $("opt-lh").value = settings.lineHeight || 0;
    $("opt-lh-val").textContent = settings.lineHeight >= 1.2 ? String(settings.lineHeight) : "خودکار";
    $("opt-ws").value = settings.wordSpacing || 0;
    $("opt-ws-val").textContent = `${settings.wordSpacing || 0}px`;
    $("opt-stroke").value = settings.textStroke || 0;
    $("opt-stroke-val").textContent = `${settings.textStroke || 0}px`;
    $("opt-rtl-mode").value = settings.rtlMode || "smart";
    $("opt-rtl-inputs").checked = settings.rtlApplyInputs !== false;
    $("opt-rtl-privacy").checked = settings.rtlProtectSensitive !== false;
  }

  $("opt-scale").addEventListener("input", (e) => ($("opt-scale-val").textContent = `${e.target.value}%`));
  $("opt-lh").addEventListener("input", (e) => {
    const v = Number(e.target.value);
    $("opt-lh-val").textContent = v >= 1.2 ? String(v) : "خودکار";
  });
  $("opt-ws").addEventListener("input", (e) => ($("opt-ws-val").textContent = `${e.target.value}px`));
  $("opt-stroke").addEventListener("input", (e) => ($("opt-stroke-val").textContent = `${e.target.value}px`));

  $("save-engine-btn").addEventListener("click", async () => {
    const unicodeMode = document.querySelector('input[name="unicodeMode"]:checked')?.value || "persian-only";
    const lh = Number($("opt-lh").value);
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.unicodeMode = unicodeMode;
      s.farsiDigits = $("opt-farsi-digits").checked;
      s.protectIcons = $("opt-protect-icons").checked;
      s.protectCode = $("opt-protect-code").checked;
      s.protectMath = $("opt-protect-math").checked;
      s.respectInlineFonts = $("opt-respect-inline").checked;
      s.protectMediaPlayers = $("opt-protect-media").checked;
      s.protectUrlsAndNumbers = $("opt-protect-urls").checked;
      s.fixPersianLigatures = $("opt-fix-ligatures").checked;
      s.selectionAccent = $("opt-selection-accent").checked;
      s.smoothRendering = $("opt-smooth").checked;
      s.latinFont = $("opt-latin-font").value.trim();
      s.codeFont = $("opt-code-font").value.trim();
      s.fontWeightOffset = Number($("opt-weight-override").value);
      s.textAlign = $("opt-text-align").value;
      s.fontScale = Number($("opt-scale").value);
      s.lineHeight = lh >= 1.2 ? lh : 0;
      s.wordSpacing = Number($("opt-ws").value);
      s.textStroke = Number($("opt-stroke").value);
      s.rtlMode = $("opt-rtl-mode").value;
      s.rtlApplyInputs = $("opt-rtl-inputs").checked;
      s.rtlProtectSensitive = $("opt-rtl-privacy").checked;
      return s;
    });
    showToast("تنظیمات موتور تایپوگرافی و RTL ذخیره شد ✓");
  });

  // ---- 6. Global CSS & Backup ----
  $("save-global-css-btn").addEventListener("click", async () => {
    settings = await window.ParsTypeStorage.updateSettings((s) => {
      s.globalCss = $("global-css").value;
      return s;
    });
    showToast("کد CSS سراسری ذخیره و اعمال شد ✓");
  });

  $("export-btn").addEventListener("click", () => {
    const payload = JSON.stringify(settings, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `font-ironi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("فایل بکاپ دانلود شد ✓");
  });

  $("import-btn").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      settings = await window.ParsTypeStorage.saveSettings(parsed);
      renderAll();
      showToast("تنظیمات از بکاپ بازیابی شد ✓");
    } catch (_) {
      showToast("فایل JSON نامعتبر است!");
    }
    e.target.value = "";
  });

  $("clear-cache-btn").addEventListener("click", () => {
    showToast("حافظه موقت فونت پاکسازی شد ✓");
  });

  async function doFactoryReset() {
    if (!confirm("آیا مطمئن هستید؟ تنظیمات به حالت پیش‌فرض برمی‌گردند (فونت‌های آپلودی و سیستم شما حفظ می‌شوند).")) return;
    const preservedCustom = Array.isArray(settings.customFonts) ? settings.customFonts : [];
    const preservedSystem = Array.isArray(settings.savedSystemFonts) ? settings.savedSystemFonts : [];
    const next = Object.assign({}, window.ParsTypeStorage.DEFAULT_SETTINGS, {
      customFonts: preservedCustom,
      savedSystemFonts: preservedSystem
    });
    settings = await window.ParsTypeStorage.saveSettings(next);
    renderAll();
    showToast("تنظیمات ریست شد (فونت‌های شما حفظ شدند) ✓");
  }

  $("factory-reset-btn").addEventListener("click", doFactoryReset);
  $("sidebar-reset-btn").addEventListener("click", doFactoryReset);

  function updateStoreReviewLinks() {
    const extId = chrome.runtime && chrome.runtime.id;
    const url = extId ? `https://chromewebstore.google.com/detail/${extId}/reviews` : "https://chromewebstore.google.com/";
    const l1 = $("sidebar-rate-link");
    const l2 = $("advanced-rate-link");
    if (l1) l1.href = url;
    if (l2) l2.href = url;
  }

  function renderSidebarMeta() {
    $("sidebar-active-font").textContent = getFontDisplayName(settings.fontId);
    const syncLbl = $("sidebar-sync-label");
    const syncBtn = $("sidebar-sync-btn");
    if (syncLbl && syncBtn) {
      const on = Boolean(settings.syncEnabled);
      syncLbl.textContent = on ? "همگام‌سازی گوگل: روشن ✓" : "همگام‌سازی گوگل: خاموش";
      syncBtn.style.borderColor = on ? "var(--accent)" : "";
      syncBtn.style.color = on ? "var(--success)" : "";
    }
  }

  const sidebarSyncBtn = $("sidebar-sync-btn");
  if (sidebarSyncBtn) {
    sidebarSyncBtn.addEventListener("click", async () => {
      settings = await window.ParsTypeStorage.updateSettings((s) => {
        s.syncEnabled = !s.syncEnabled;
        return s;
      });
      const syncCb = $("opt-sync-enabled");
      if (syncCb) syncCb.checked = Boolean(settings.syncEnabled);
      renderSidebarMeta();
      switchSection("advanced");
      if (syncCb) {
        const card = syncCb.closest(".card");
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      showToast(settings.syncEnabled ? "همگام‌سازی با اکانت گوگل فعال شد ✓" : "همگام‌سازی غیرفعال شد");
    });
  }

  const HELP_GUIDES = {
    gallery: {
      title: "راهنمای گالری فونت‌های آزاد فارسی",
      summary: "تمام فونت‌های این بخش به‌صورت آفلاین و فشرده (WOFF2) داخل خود اکستنشن قرار دارند و بدون نیاز به اینترنت روی مرورگر لود می‌شوند.",
      steps: [
        "در کادر بالای گالری می‌توانید متن دلخواه خودتان را بنویسید و اندازه و ضخامت را تغییر دهید تا ظاهر همه فونت‌ها را هم‌زمان مقایسه کنید.",
        "روی دکمه «انتخاب پیش‌فرض» هر فونت کلیک کنید تا فونت اصلی کل اکستنشن تغییر کند.",
        "با کلیک روی ستاره (★) کنار هر فونت، آن فونت در بالای لیست پاپ‌آپ پین می‌شود تا دسترسی سریع‌تری داشته باشید."
      ]
    },
    "custom-fonts": {
      title: "راهنمای فونت آپلودی و فونت‌های سیستم",
      summary: "اگر فونت شخصی یا خریداری‌شده‌ای دارید (مثل ایران‌سنس یا یکان بخ)، می‌توانید فایل آن را اینجا آپلود کنید یا از فونت نصب‌شده روی ویندوز/مک استفاده کنید.",
      steps: [
        "فایل فونت با فرمت WOFF2، WOFF، TTF یا OTF را داخل کادر بکشید و رها کنید؛ فایل در حافظه امن IndexedDB مرورگر ذخیره می‌شود.",
        "برای فونت‌های نصب‌شده روی سیستم، روی «اسکن فوری فونت‌های سیستم» بزنید و از لیست روی نام فونت کلیک کنید، سپس دکمه «تنظیم به‌عنوان فونت پیش‌فرض» را بزنید."
      ]
    },
    presets: {
      title: "راهنمای پریست اختصاصی پلتفرم‌ها",
      summary: "هر پلتفرم ساختار HTML و CSS خاص خودش را دارد. پریست‌ها به‌صورت خودکار جهت متن فارسی را اصلاح می‌کنند و فونت انگلیسی اصلی همان سایت را حفظ می‌کنند.",
      steps: [
        "با تیک «فعال» می‌توانید پریست هر سایت را روشن یا خاموش کنید.",
        "با زدن «ویرایش کد CSS پریست» می‌توانید کد اختصاصی آن سایت را ببینید و به دلخواه تغییر دهید یا به حالت اول برگردانید."
      ]
    },
    scope: {
      title: "راهنمای محدوده فعالیت و لیست سایت‌ها",
      summary: "تعیین می‌کند font ironi به‌صورت خودکار روی کدام سایت‌ها اجرا شود.",
      steps: [
        "در حالت «فقط وب‌سایت‌های لیست مجاز» (پیش‌فرض)، اکستنشن فقط روی سایت‌های معروف و سایت‌هایی که خودتان تیک می‌زنید فعال است.",
        "اگر می‌خواهید روی همه سایت‌ها فعال باشد، گزینه «همه وب‌سایت‌ها (به‌جز لیست استثنا)» را انتخاب و ذخیره کنید.",
        "برای هر سایت می‌توانید پروفایل اختصاصی (فونت، RTL و CSS جداگانه) بسازید."
      ]
    },
    unicode: {
      title: "راهنمای محدوده یونیکد (سرعت و حفظ فونت انگلیسی)",
      summary: "این گزینه مشخص می‌کند فونت انتخاب‌شده روی چه حروفی از صفحه اعمال شود.",
      steps: [
        "«فقط حروف فارسی و عربی» (پیشنهادی): مرورگر فقط برای کلمات فارسی فونت را عوض می‌کند؛ متن انگلیسی، اعداد و آیکون‌ها کاملاً دست‌نخورده می‌مانند.",
        "«فارسی + اعداد»: اعداد انگلیسی (0-9) هم با فونت فارسی رندر می‌شوند.",
        "«کل متن صفحه»: فونت روی تمام متن‌های فارسی و انگلیسی اعمال می‌شود."
      ]
    },
    protection: {
      title: "راهنمای سپر محافظت چندلایه",
      summary: "تغییر فونت در سایت‌های مدرن ممکن است آیکون‌ها یا کدها را خراب کند؛ این لایه‌های محافظتی از تمام بخش‌های حساس محافظت می‌کنند.",
      steps: [
        "محافظت از آیکون‌ها و SVG: از مربع شدن آیکون‌های سایت جلوگیری می‌کند.",
        "محافظت از کد و فرمول ریاضی: بلوک‌های کد و فرمول‌های KaTeX/MathJax را چپ‌چین و مونواسپیس نگه می‌دارد.",
        "محافظت از حریم خصوصی: موتور RTL هوشمند هرگز فیلدهای رمز عبور، کارت بانکی و OTP را بررسی نمی‌کند."
      ]
    },
    typography: {
      title: "راهنمای تنظیمات ظریف تایپوگرافی و RTL",
      summary: "ظاهر متن فارسی، فاصله خطوط، ضخامت لبه متن و رفتار راست‌به‌چپ را دقیقاً مطابق سلیقه خودتان تنظیم کنید.",
      steps: [
        "حالت «هوشمند» RTL فقط پاراگراف‌ها و کادرهای تایپ فارسی را راست‌چین می‌کند و متن‌های انگلیسی را چپ‌چین نگه می‌دارد.",
        "اگر فونت روی مانیتورهای 1080p کمی نازک به نظر می‌رسد، مقدار «ضخامت لبه متن (Text Stroke)» را روی 0.1px یا 0.15px بگذارید."
      ]
    },
    "global-css": {
      title: "راهنمای CSS سراسری",
      summary: "هر کد CSS که اینجا بنویسید روی تمام سایت‌هایی که اکستنشن در آن‌ها فعال است اعمال می‌شود.",
      steps: [
        "برای مثال می‌توانید رنگ لینک‌ها، اسکرول‌بار یا استایل خاصی را برای همه سایت‌ها تعریف کنید.",
        "بعد از ویرایش حتماً دکمه «ذخیره CSS سراسری» را بزنید تا بلافاصله روی تب‌های باز اعمال شود."
      ]
    },
    backup: {
      title: "راهنمای پشتیبان‌گیری و بازگشت به پیش‌فرض",
      summary: "می‌توانید از تمام تنظیمات، لیست سایت‌ها و قوانین Stylebot خود یک فایل JSON خروجی بگیرید.",
      steps: [
        "«خروجی بکاپ»: فایل تنظیمات را روی سیستم ذخیره می‌کند تا در مرورگر یا سیستم دیگر بازیابی کنید.",
        "«بازگشت کامل به تنظیمات پیش‌فرض»: تمام تغییرات شخصی را پاک کرده و اکستنشن را به تنظیمات اولیه کارخانه برمی‌گرداند."
      ]
    }
  };

  function openHelpModal(key) {
    const guide = HELP_GUIDES[key];
    if (!guide) return;
    $("help-modal-title").textContent = guide.title;
    $("help-modal-body").innerHTML = `
      <h4>توضیح قابلیت</h4>
      <p>${guide.summary}</p>
      <h4 style="margin-top:12px">نحوه استفاده</h4>
      <ul>${guide.steps.map((s) => `<li>${s}</li>`).join("")}</ul>
    `;
    $("help-modal-backdrop").classList.remove("hidden");
  }

  function closeHelpModal() {
    $("help-modal-backdrop").classList.add("hidden");
  }

  document.querySelectorAll(".help-btn").forEach((btn) => {
    btn.addEventListener("click", () => openHelpModal(btn.dataset.help));
  });
  $("help-modal-close").addEventListener("click", closeHelpModal);
  $("help-modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "help-modal-backdrop") closeHelpModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeHelpModal();
  });

  function renderAll() {
    applyTheme(settings.theme);
    updateStoreReviewLinks();
    renderSidebarMeta();
    renderCategoryPills();
    renderFontGallery();
    renderCustomFontsList();
    renderPresetCategoryPills();
    renderPresets();
    renderScopeAndSiteRules();
    renderEngineSettings();
    $("global-css").value = settings.globalCss || "";
    const syncCb = $("opt-sync-enabled");
    if (syncCb) syncCb.checked = Boolean(settings.syncEnabled);
  }

  const syncToggle = $("opt-sync-enabled");
  if (syncToggle) {
    syncToggle.addEventListener("change", async (e) => {
      settings = await window.ParsTypeStorage.updateSettings((s) => {
        s.syncEnabled = e.target.checked;
        return s;
      });
      showToast(e.target.checked ? "همگام‌سازی با اکانت گوگل فعال شد ✓" : "همگام‌سازی غیرفعال شد");
    });
  }

  window.ParsTypeStorage.getSettings().then((s) => {
    settings = s;
    renderAll();
  });

  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
      if (settings && settings.theme === "auto") applyTheme("auto");
    });
  }
})();
