// background.js
// MV3 Service Worker: CSP-proof font binary bridge, IndexedDB custom font server,
// on-demand Stylebot overlay injector, right-click context menus, dynamic per-tab badge,
// and keyboard shortcut handler.

importScripts("src/font-catalog.js", "src/site-presets.js", "src/storage.js");

const fontMemoryCache = new Map();

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function getBundledFontBase64(relPath) {
  if (!relPath || !relPath.startsWith("fonts/") || relPath.includes("..")) {
    throw new Error("Invalid font path");
  }
  if (fontMemoryCache.has(relPath)) {
    return fontMemoryCache.get(relPath);
  }
  const url = chrome.runtime.getURL(relPath);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  const b64 = arrayBufferToBase64(buf);
  if (fontMemoryCache.size > 16) {
    const firstKey = fontMemoryCache.keys().next().value;
    fontMemoryCache.delete(firstKey);
  }
  fontMemoryCache.set(relPath, b64);
  return b64;
}

async function getCustomFontBase64(customFontId) {
  const cacheKey = `custom:${customFontId}`;
  if (fontMemoryCache.has(cacheKey)) {
    return fontMemoryCache.get(cacheKey);
  }
  const record = await self.ParsTypeStorage.getCustomFontBinary(customFontId);
  if (!record || !record.buffer) return null;
  const b64 = arrayBufferToBase64(record.buffer);
  if (fontMemoryCache.size > 16) {
    const firstKey = fontMemoryCache.keys().next().value;
    fontMemoryCache.delete(firstKey);
  }
  fontMemoryCache.set(cacheKey, b64);
  return b64;
}

async function injectStylebotIntoTab(tabId) {
  try {
    const resp = await chrome.tabs.sendMessage(tabId, { type: "PARSTYPE_TOGGLE_STYLEBOT" }).catch(() => null);
    if (resp && resp.handled) return { ok: true };

    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["src/stylebot-overlay.js"]
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : "Cannot inject on this page" };
  }
}

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs && tabs[0] ? tabs[0] : null;
}

// Dynamic per-tab action badge so user instantly sees active/inactive status
async function updateBadgeForTab(tab) {
  if (!tab || !tab.id) return;
  try {
    if (!tab.url || !/^https?:\/\//i.test(tab.url)) {
      await chrome.action.setBadgeText({ tabId: tab.id, text: "" });
      return;
    }
    const settings = await self.ParsTypeStorage.getSettings();
    const host = self.ParsTypeStorage.normalizeDomain(new URL(tab.url).hostname);
    const resolved = self.ParsTypeStorage.resolveConfigForHost(settings, host);
    if (!settings.enabled) {
      await chrome.action.setBadgeText({ tabId: tab.id, text: "OFF" });
      await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#64748b" });
    } else if (resolved.active) {
      await chrome.action.setBadgeText({ tabId: tab.id, text: "ON" });
      await chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#059669" });
    } else {
      await chrome.action.setBadgeText({ tabId: tab.id, text: "" });
    }
  } catch (_) {}
}

async function refreshActiveTabBadge() {
  const tab = await getActiveTab();
  if (tab) await updateBadgeForTab(tab);
}

// Setup localized Right-Click Context Menus
function setupContextMenus() {
  if (!chrome.contextMenus) return;
  chrome.contextMenus.removeAll(() => {
    const t = (key, fallback) => {
      try {
        return chrome.i18n.getMessage(key) || fallback;
      } catch (_) {
        return fallback;
      }
    };
    chrome.contextMenus.create({
      id: "parstype-root",
      title: t("contextMenuTitle", "font ironi (فونت ایرونی)"),
      contexts: ["page", "selection", "editable"]
    });
    chrome.contextMenus.create({
      id: "parstype-toggle-site",
      parentId: "parstype-root",
      title: t("contextMenuToggleSite", "فعال/غیرفعال روی این سایت"),
      contexts: ["page", "selection", "editable"]
    });
    chrome.contextMenus.create({
      id: "parstype-stylebot",
      parentId: "parstype-root",
      title: t("contextMenuStylebot", "باز کردن ویرایشگر بصری CSS (Stylebot)"),
      contexts: ["page", "selection", "editable"]
    });
    chrome.contextMenus.create({
      id: "parstype-cycle-rtl",
      parentId: "parstype-root",
      title: t("contextMenuCycleRtl", "تغییر حالت جهت متن (RTL)"),
      contexts: ["page", "selection", "editable"]
    });
    chrome.contextMenus.create({
      id: "parstype-sep",
      parentId: "parstype-root",
      type: "separator",
      contexts: ["page", "selection", "editable"]
    });
    chrome.contextMenus.create({
      id: "parstype-open-studio",
      parentId: "parstype-root",
      title: t("contextMenuOpenStudio", "باز کردن استودیو تنظیمات"),
      contexts: ["page", "selection", "editable"]
    });
  });
}

async function toggleSiteForUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return;
  const host = self.ParsTypeStorage.normalizeDomain(new URL(url).hostname);
  if (!host) return;
  await self.ParsTypeStorage.updateSettings((s) => {
    const resolved = self.ParsTypeStorage.resolveConfigForHost(s, host);
    s.siteRules[host] = Object.assign({}, s.siteRules[host], { enabled: !resolved.active });
    return s;
  });
}

async function cycleRtlForUrl(url) {
  if (!url || !/^https?:\/\//i.test(url)) return;
  const host = self.ParsTypeStorage.normalizeDomain(new URL(url).hostname);
  if (!host) return;
  const order = ["smart", "rtl", "ltr", "off"];
  await self.ParsTypeStorage.updateSettings((s) => {
    const resolved = self.ParsTypeStorage.resolveConfigForHost(s, host);
    const next = order[(order.indexOf(resolved.rtlMode) + 1) % order.length];
    s.siteRules[host] = Object.assign({}, s.siteRules[host], { rtlMode: next });
    return s;
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  await self.ParsTypeStorage.getSettings();
  setupContextMenus();
  await refreshActiveTabBadge();
});

chrome.runtime.onStartup.addListener(() => {
  setupContextMenus();
  refreshActiveTabBadge();
});

if (chrome.contextMenus && chrome.contextMenus.onClicked) {
  chrome.contextMenus.onClicked.addListener(async (info, tab) => {
    if (!tab) return;
    if (info.menuItemId === "parstype-toggle-site") {
      await toggleSiteForUrl(tab.url);
    } else if (info.menuItemId === "parstype-stylebot") {
      if (tab.id) await injectStylebotIntoTab(tab.id);
    } else if (info.menuItemId === "parstype-cycle-rtl") {
      await cycleRtlForUrl(tab.url);
    } else if (info.menuItemId === "parstype-open-studio") {
      chrome.runtime.openOptionsPage();
    }
  });
}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    await updateBadgeForTab(tab);
  } catch (_) {}
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "loading" || changeInfo.url) {
    updateBadgeForTab(tab);
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[self.ParsTypeStorage.STORAGE_KEY]) {
    refreshActiveTabBadge();
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return false;

  if (msg.type === "GET_BUNDLED_FONT_B64") {
    getBundledFontBase64(msg.path)
      .then((b64) => sendResponse({ ok: true, b64 }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }

  if (msg.type === "GET_CUSTOM_FONT_B64") {
    getCustomFontBase64(msg.id)
      .then((b64) => sendResponse({ ok: Boolean(b64), b64 }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }

  if (msg.type === "CLEAR_FONT_CACHE") {
    fontMemoryCache.clear();
    sendResponse({ ok: true });
    return false;
  }

  if (msg.type === "OPEN_STYLEBOT") {
    const targetTabId = msg.tabId || (sender.tab && sender.tab.id);
    if (!targetTabId) {
      sendResponse({ ok: false, error: "No active tab" });
      return false;
    }
    injectStylebotIntoTab(targetTabId).then(sendResponse);
    return true;
  }

  if (msg.type === "PING") {
    sendResponse({ ok: true, version: "1.0.0", name: "font ironi" });
    return false;
  }

  return false;
});

// Keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  const tab = await getActiveTab();
  if (!tab || !tab.id || !tab.url || !/^https?:\/\//i.test(tab.url)) return;

  if (command === "toggle-stylebot") {
    await injectStylebotIntoTab(tab.id);
  } else if (command === "toggle-site") {
    await toggleSiteForUrl(tab.url);
  } else if (command === "cycle-rtl") {
    await cycleRtlForUrl(tab.url);
  }
});
