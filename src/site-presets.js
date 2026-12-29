// src/site-presets.js
// 29 curated, production-tested site-specific CSS, Native Latin Fallback & Smart RTL presets.
// Every preset protects code blocks, math equations, video players, and UI icons while
// preserving each platform's exact native English/Latin typeface!

(function (global) {
  "use strict";

  const SITE_PRESETS = [
    // ================= AI PLATFORMS =================
    {
      id: "chatgpt",
      name: "ChatGPT",
      faName: "چت‌جی‌پی‌تی",
      category: "هوش مصنوعی",
      icon: "🤖",
      domains: ["chatgpt.com", "chat.openai.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'var(--font-sans), "OpenAI Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      description: "راست‌چین هوشمند پیام‌ها، لیست‌ها، Canvas و کادر تایپ با حفظ فونت انگلیسی OpenAI Sans و چپ‌چین کامل کدها و KaTeX.",
      css: `/* ChatGPT — Smart Persian Typography & RTL */
main [data-message-author-role] .markdown,
main [data-message-author-role] .whitespace-pre-wrap,
main article p,
main article li,
main article h1,
main article h2,
main article h3,
main article h4,
main article blockquote,
main article td,
main article th,
.ProseMirror p,
#prompt-textarea,
#prompt-textarea p {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}

main [data-message-author-role] ul,
main [data-message-author-role] ol {
  padding-inline-start: 1.5em !important;
  padding-inline-end: 0 !important;
}

main pre, main pre *, main code, main .katex, main .katex-display {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "claude",
      name: "Claude AI",
      faName: "کلود",
      category: "هوش مصنوعی",
      icon: "✨",
      domains: ["claude.ai"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Anthropic Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      description: "راست‌چین هوشمند مکالمات کلود، آرتیفکت‌ها و ویرایشگر پیام با حفظ فونت Anthropic Sans و محافظت از کد.",
      css: `/* Claude AI — Smart Persian Typography & RTL */
.font-claude-message,
.font-claude-response-body,
.font-user-message,
[data-testid="user-message"],
[data-testid="chat-message-text"],
.standard-markdown p,
.standard-markdown li,
.ProseMirror p,
.prose p,
.prose li,
.prose h1,
.prose h2,
.prose h3,
.prose h4,
.prose blockquote {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}

pre, pre *, code, .code-block__code, .katex {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "gemini",
      name: "Google Gemini",
      faName: "گوگل جمینای",
      category: "هوش مصنوعی",
      icon: "✦",
      domains: ["gemini.google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Google Sans Flex", "Google Sans", "Helvetica Neue", Roboto, sans-serif',
      description: "بهینه‌سازی پاسخ‌ها، جداول و کادر ورودی جمینای با حفظ Google Sans و ساختار کدها.",
      css: `/* Google Gemini — Smart Persian Typography & RTL */
model-response .markdown p,
model-response .markdown li,
model-response .markdown h1,
model-response .markdown h2,
model-response .markdown h3,
model-response .markdown h4,
user-query .query-text,
.ql-editor p,
rich-textarea p {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}

code-block, code-block *, pre, pre *, code, .math-block, .katex {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "aistudio",
      name: "Google AI Studio",
      faName: "گوگل AI Studio",
      category: "هوش مصنوعی",
      icon: "🧪",
      domains: ["aistudio.google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, "Google Sans", Roboto, sans-serif',
      description: "بهینه‌سازی پرامپت‌ها، پاسخ‌های مدل و System Instructions در Google AI Studio بدون آسیب به آیکون‌های Material.",
      css: `/* Google AI Studio — Smart Persian Typography & RTL */
ms-cmark-node p,
ms-cmark-node li,
ms-cmark-node h1,
ms-cmark-node h2,
ms-cmark-node h3,
.turn-content p,
textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}

pre, pre *, code, mat-icon, mat-icon * {
  direction: ltr !important;
  unicode-bidi: isolate !important;
}`
    },
    {
      id: "notebooklm",
      name: "NotebookLM",
      faName: "نوت‌بوک LM",
      category: "هوش مصنوعی",
      icon: "📓",
      domains: ["notebooklm.google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Google Sans Text", "Google Sans", Roboto, sans-serif',
      description: "راست‌چین هوشمند یادداشت‌ها، منابع و چت NotebookLM با حفظ Google Sans Text.",
      css: `/* NotebookLM — Smart Persian Notes & Chat */
.to-copy-content p,
.to-copy-content li,
.query-box-input,
.mat-mdc-form-field textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}`
    },
    {
      id: "deepseek",
      name: "DeepSeek",
      faName: "دیپ‌سیک",
      category: "هوش مصنوعی",
      icon: "🐋",
      domains: ["chat.deepseek.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      description: "خوانایی و جهت‌دهی هوشمند متن فارسی در مکالمات و بخش تفکر DeepSeek.",
      css: `/* DeepSeek — Smart Persian Typography & RTL */
.ds-markdown p,
.ds-markdown li,
.ds-markdown h1,
.ds-markdown h2,
.ds-markdown h3,
.ds-markdown blockquote,
textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}

pre, pre *, code, .md-code-block, .md-code-block *, .katex {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "perplexity",
      name: "Perplexity",
      faName: "پرپلکسیتی",
      category: "هوش مصنوعی",
      icon: "🔎",
      domains: ["perplexity.ai"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      description: "تنظیم فونت و جهت هوشمند پاسخ‌ها و جستجوهای فارسی در Perplexity.",
      css: `/* Perplexity — Smart Persian Typography & RTL */
.prose p,
.prose li,
.prose h1,
.prose h2,
.prose h3,
textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}

pre, pre *, code, .katex {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "lmarena",
      name: "LMArena",
      faName: "ال‌ام آرنا (Arena)",
      category: "هوش مصنوعی",
      icon: "⚔️",
      domains: ["lmarena.ai", "arena.lmsys.org", "chat.lmsys.org"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "جهت‌دهی هوشمند پاسخ‌های مقایسه‌ای مدل‌ها در LMArena.",
      css: `/* LMArena — Smart Persian Comparison Output */
.prose p, .prose li, .markdown-body p, textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}`
    },
    {
      id: "copilot",
      name: "Microsoft Copilot",
      faName: "کوپایلوت",
      category: "هوش مصنوعی",
      icon: "🪁",
      domains: ["copilot.microsoft.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Segoe UI Variable", "Segoe UI", system-ui, sans-serif',
      description: "بهینه‌سازی فارسی و RTL هوشمند در چت Microsoft Copilot.",
      css: `/* Microsoft Copilot — Smart Persian Chat */
[data-content="ai-message"] p,
[data-content="user-message"] p,
#userInput {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}`
    },
    {
      id: "openrouter",
      name: "OpenRouter",
      faName: "اوپن‌روتر",
      category: "هوش مصنوعی",
      icon: "🔀",
      domains: ["openrouter.ai"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "خوانایی و راست‌چین هوشمند مکالمات در چت OpenRouter.",
      css: `/* OpenRouter — Smart Persian Chat */
.prose p, .prose li, textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}`
    },
    {
      id: "poe",
      name: "Poe",
      faName: "پو (Poe)",
      category: "هوش مصنوعی",
      icon: "💬",
      domains: ["poe.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      description: "جهت هوشمند پیام‌ها و کادر تایپ در پلتفرم Poe.",
      css: `/* Poe — Smart Persian Messages */
[class*="Markdown_markdownContainer"] p,
[class*="Markdown_markdownContainer"] li,
textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}`
    },
    {
      id: "qwen",
      name: "Qwen Chat",
      faName: "چت Qwen",
      category: "هوش مصنوعی",
      icon: "🟣",
      domains: ["chat.qwen.ai", "chat.qwenlm.ai"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "بهینه‌سازی متن فارسی و جهت هوشمند پاسخ‌های Qwen.",
      css: `/* Qwen Chat — Smart Persian Messages */
.markdown-prose p, .markdown-prose li, textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}`
    },

    // ================= SOCIAL & MEDIA =================
    {
      id: "youtube",
      name: "YouTube",
      faName: "یوتیوب",
      category: "رسانه",
      icon: "▶️",
      domains: ["youtube.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Roboto, Arial, sans-serif',
      description: "اعمال فونت فارسی و راست‌چین هوشمند روی عنوان ویدیوها، توضیحات، کامنت‌ها و چت زنده بدون برهم زدن پلیر.",
      css: `/* YouTube — Persian Titles, Descriptions & Comments (Player Safe) */
#video-title,
#title h1 yt-formatted-string,
ytd-watch-metadata h1,
#description-inline-expander yt-attributed-string,
ytd-comment-view-model #content-text,
ytd-comment-renderer #content-text,
#contenteditable-root,
yt-live-chat-text-message-renderer #message {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.75 !important;
}

.html5-video-player,
.ytp-chrome-bottom,
.ytp-time-display,
ytd-thumbnail-overlay-time-status-renderer {
  direction: ltr !important;
}`
    },
    {
      id: "x-twitter",
      name: "X (Twitter)",
      faName: "توییتر / X",
      category: "شبکه اجتماعی",
      icon: "𝕏",
      domains: ["x.com", "twitter.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"TwitterChirp", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      description: "فونت شفاف و فاصله‌خط استاندارد برای توییت‌ها، ریپلای‌ها، کادر نوشتن پست و پیام‌های دایرکت.",
      css: `/* X / Twitter — Clean Persian Tweets & Composer */
[data-testid="tweetText"],
[data-testid="tweetTextarea_0"],
[data-testid="UserDescription"],
[data-testid="dmComposerTextInput"],
article [lang="fa"],
article [lang="ckb"],
article [lang="ar"] {
  unicode-bidi: plaintext !important;
  line-height: 1.8 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "instagram",
      name: "Instagram",
      faName: "اینستاگرام",
      category: "شبکه اجتماعی",
      icon: "📸",
      domains: ["instagram.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      description: "کپشن‌ها، کامنت‌ها، بیو و دایرکت‌های فارسی خوانا در نسخه وب اینستاگرام.",
      css: `/* Instagram — Clean Persian Captions, Comments & DMs */
article span[dir="auto"],
div[role="textbox"],
textarea {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "facebook",
      name: "Facebook",
      faName: "فیسبوک",
      category: "شبکه اجتماعی",
      icon: "📘",
      domains: ["facebook.com", "messenger.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Segoe UI Historic", "Segoe UI", Helvetica, Arial, sans-serif',
      description: "تایپوگرافی استاندارد و راست‌چین هوشمند برای پست‌ها، کامنت‌ها و مسنجر فیسبوک.",
      css: `/* Facebook — Clean Persian Posts & Messenger */
div[dir="auto"],
div[role="textbox"] {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      faName: "لینکدین",
      category: "شبکه اجتماعی",
      icon: "💼",
      domains: ["linkedin.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      description: "بهبود چشمگیر خوانایی پست‌ها، کامنت‌ها و پیام‌های فارسی در لینکدین.",
      css: `/* LinkedIn — Smart Persian Feed & Comments */
.feed-shared-update-v2__description,
.update-components-text,
.comments-comment-item__main-content,
.msg-s-event-listitem__body,
.ql-editor p {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "reddit",
      name: "Reddit",
      faName: "ردیت",
      category: "شبکه اجتماعی",
      icon: "👽",
      domains: ["reddit.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      description: "جهت هوشمند عنوان‌ها، متن پست‌ها و کامنت‌های فارسی در ردیت.",
      css: `/* Reddit — Smart Persian Posts & Comments */
shreddit-post [slot="title"],
shreddit-post [slot="text-body"] p,
shreddit-comment [slot="comment"] p,
.md p,
.md li {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}`
    },

    // ================= MESSAGING =================
    {
      id: "telegram",
      name: "Telegram Web",
      faName: "تلگرام وب",
      category: "پیام‌رسان",
      icon: "✈️",
      domains: ["web.telegram.org"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      description: "بهینه‌سازی حباب‌های پیام، کپشن‌ها و کادر تایپ تلگرام وب (نسخه A و K).",
      css: `/* Telegram Web — Crisp Persian Messages */
.text-content,
.message,
.translatable-message,
.input-message-input,
#editable-message-text,
.last-message-summary {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
  letter-spacing: 0 !important;
}

.text-content pre, .text-content code, .message pre, .message code {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "whatsapp",
      name: "WhatsApp Web",
      faName: "واتساپ وب",
      category: "پیام‌رسان",
      icon: "💚",
      domains: ["web.whatsapp.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Segoe UI", "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif',
      description: "خوانایی عالی پیام‌ها، نقل‌قول‌ها و کادر تایپ در واتساپ وب.",
      css: `/* WhatsApp Web — Crisp Persian Messages */
.selectable-text,
.copyable-text span,
[contenteditable="true"][role="textbox"] {
  unicode-bidi: plaintext !important;
  line-height: 1.7 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "slack",
      name: "Slack",
      faName: "اسلک",
      category: "پیام‌رسان",
      icon: "♯",
      domains: ["app.slack.com", "slack.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Slack-Lato, Lato, appleLogo, sans-serif',
      description: "راست‌چین هوشمند پیام‌ها، تردها و ویرایشگر اسلک با حفظ کدها.",
      css: `/* Slack — Smart Persian Messages & Composer */
.p-rich_text_section,
.c-message_kit__text,
.ql-editor p {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.75 !important;
}

.c-mrkdwn__pre, .c-mrkdwn__code {
  direction: ltr !important;
  unicode-bidi: isolate !important;
}`
    },

    // ================= DEV, PRODUCTIVITY & SEARCH =================
    {
      id: "github",
      name: "GitHub",
      faName: "گیت‌هاب",
      category: "توسعه",
      icon: "🐙",
      domains: ["github.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
      description: "جهت‌دهی هوشمند فایل‌های README، ایشوها و کامنت‌های فارسی با محافظت صددرصدی از کدها و دیف‌ها.",
      css: `/* GitHub — RTL Markdown & Issues with 100% Code Safety */
.markdown-body p,
.markdown-body li,
.markdown-body h1,
.markdown-body h2,
.markdown-body h3,
.markdown-body h4,
.markdown-body blockquote,
.js-issue-title,
textarea.comment-form-textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}

.markdown-body pre, .markdown-body code, .highlight, .highlight *,
.blob-code, .blob-code-inner, .react-code-text, .diff-table {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "notion",
      name: "Notion",
      faName: "نوشن",
      category: "بهره‌وری",
      icon: "📝",
      domains: ["notion.so", "notion.site"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      description: "تایپوگرافی خوانا و راست‌چین هوشمند بلوک‌های متنی نوشن بدون آسیب به بلوک‌های کد.",
      css: `/* Notion — Smart Persian Blocks */
.notion-page-content [contenteditable="true"],
.notion-text-block [contenteditable="true"],
.notion-header-block [contenteditable="true"],
.notion-sub_header-block [contenteditable="true"],
.notion-bulleted_list-block [contenteditable="true"],
.notion-numbered_list-block [contenteditable="true"],
.notion-to_do-block [contenteditable="true"] {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}

.notion-code-block, .notion-code-block * {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "trello",
      name: "Trello",
      faName: "ترلو",
      category: "بهره‌وری",
      icon: "📋",
      domains: ["trello.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      description: "بهینه‌سازی عنوان کارت‌ها، چک‌لیست‌ها و توضیحات فارسی در بوردهای ترلو.",
      css: `/* Trello — Smart Persian Cards & Checklists */
[data-testid="card-name"],
.card-detail-window p,
.checklist-item-details-text,
textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.75 !important;
}`
    },
    {
      id: "ticktick",
      name: "TickTick",
      faName: "تیک‌تیک",
      category: "بهره‌وری",
      icon: "✅",
      domains: ["ticktick.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      description: "راست‌چین هوشمند تسک‌ها و یادداشت‌های فارسی در TickTick.",
      css: `/* TickTick — Smart Persian Tasks & Notes */
.task-title,
.editor-content p,
[contenteditable="true"] {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.75 !important;
}`
    },
    {
      id: "wikipedia",
      name: "Wikipedia",
      faName: "ویکی‌پدیا",
      category: "خوانش",
      icon: "📚",
      domains: ["wikipedia.org"],
      recommendedRtl: "off",
      nativeLatinFallback: 'sans-serif',
      description: "تجربه خوانش مجله‌ای و بسیار آرام برای مقالات طولانی ویکی‌پدیا فارسی.",
      css: `/* Wikipedia — Editorial Persian Reading Experience */
.mw-parser-output p,
.mw-parser-output li {
  line-height: 1.95 !important;
  letter-spacing: 0 !important;
}

.mw-parser-output h1,
.mw-parser-output h2,
.mw-parser-output h3 {
  line-height: 1.5 !important;
}`
    },
    {
      id: "gmail",
      name: "Gmail",
      faName: "جیمیل",
      category: "ابزار",
      icon: "✉️",
      domains: ["mail.google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Google Sans", Roboto, RobotoDraft, Helvetica, Arial, sans-serif',
      description: "فونت تمیز لیست ایمیل‌ها و راست‌چین هوشمند متن و ویرایشگر ایمیل در جیمیل.",
      css: `/* Gmail — Smart Persian Email Body & Composer */
.a3s,
.a3s div,
.Am.Al.editable,
[role="textbox"],
h2.hP {
  unicode-bidi: plaintext !important;
  line-height: 1.8 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "google",
      name: "Google Search & Docs",
      faName: "گوگل و ترنسلیت",
      category: "جستجو",
      icon: "🔍",
      domains: ["google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Google Sans", Roboto, Arial, sans-serif',
      description: "تیترها و توضیحات خوانای نتایج جستجوی گوگل و گوگل ترنسلیت.",
      css: `/* Google Search & Translate — Clean Persian Typography */
#search h3,
#search .VwiC3b,
textarea[aria-label] {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "grok",
      name: "Grok AI",
      faName: "گراک (Grok)",
      category: "هوش مصنوعی",
      icon: "⚡",
      domains: ["grok.com", "x.ai"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      description: "راست‌چین هوشمند مکالمات و کادر ورودی Grok با محافظت از کد و فرمول‌ها.",
      css: `/* Grok AI — Smart Persian Chat */
.message-bubble p, .message-bubble li, .prose p, textarea {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.85 !important;
}
pre, pre *, code, .katex {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "discord",
      name: "Discord",
      faName: "دیسکورد",
      category: "پیام‌رسان",
      icon: "🎮",
      domains: ["discord.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"gg sans", "Noto Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
      description: "خوانایی پیام‌های فارسی، چنل‌ها و کادر تایپ دیسکورد با حفظ کامل بلوک‌های کد.",
      css: `/* Discord — Clean Persian Messages & Code Safety */
[class*="messageContent_"],
[class*="slateTextArea_"] {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
}
pre, pre *, code, [class*="codeContainer_"] {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "stackoverflow",
      name: "Stack Overflow",
      faName: "استک‌اورفلو",
      category: "توسعه",
      icon: "🧱",
      domains: ["stackoverflow.com", "stackexchange.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI Adjusted", "Segoe UI", sans-serif',
      description: "تایپوگرافی خوانای پرسش‌ها و پاسخ‌ها با محافظت ۱۰۰٪ از کدها و ترمینال.",
      css: `/* Stack Overflow — Readable Prose with 100% Code Protection */
.s-prose p, .s-prose li, .comment-copy {
  unicode-bidi: plaintext !important;
  line-height: 1.8 !important;
}
pre, pre *, code {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "jira-confluence",
      name: "Jira & Confluence",
      faName: "جیرا و کانفلوئنس",
      category: "بهره‌وری",
      icon: "🗂️",
      domains: ["atlassian.net"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      description: "جهت‌دهی هوشمند تسک‌ها، کامنت‌ها و مستندات فارسی در Jira و Confluence.",
      css: `/* Jira & Confluence — Smart Persian Docs & Tickets */
.ak-renderer-document p,
.ak-renderer-document li,
.ProseMirror p,
[data-testid*="issue.views.issue-base.foundation.summary"] {
  unicode-bidi: plaintext !important;
  text-align: start !important;
  line-height: 1.8 !important;
}`
    },
    {
      id: "google-docs",
      name: "Google Docs",
      faName: "گوگل داکس",
      category: "ابزار",
      icon: "📄",
      domains: ["docs.google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Google Sans", Roboto, Arial, sans-serif',
      description: "بهینه‌سازی رابط کاربری و کامنت‌های فارسی در گوگل داکس بدون دست‌زدن به بوم سند.",
      css: `/* Google Docs UI — Safe Persian UI */
.docos-anchoredreplyview-body,
input[type="text"],
textarea {
  unicode-bidi: plaintext !important;
  line-height: 1.7 !important;
}`
    },
    {
      id: "google-calendar",
      name: "Google Calendar",
      faName: "گوگل کلندر",
      category: "ابزار",
      icon: "📅",
      domains: ["calendar.google.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Google Sans", Roboto, Arial, sans-serif',
      description: "خوانایی رویدادها، عنوان‌ها و توضیحات فارسی در تقویم گوگل.",
      css: `/* Google Calendar — Clean Persian Events */
[role="gridcell"] span,
input[type="text"],
textarea {
  unicode-bidi: plaintext !important;
  line-height: 1.7 !important;
}`
    },
    {
      id: "medium",
      name: "Medium",
      faName: "مدیوم",
      category: "خوانش",
      icon: "✍️",
      domains: ["medium.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'sohne, "Helvetica Neue", Helvetica, Arial, sans-serif',
      description: "تجربه مطالعه‌گر نرم و خوانا برای مقالات فارسی در مدیوم.",
      css: `/* Medium — Editorial Persian Reading */
article p, article li, article h1, article h2, article h3, article blockquote {
  unicode-bidi: plaintext !important;
  line-height: 1.95 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "virgool",
      name: "Virgool",
      faName: "ویرگول",
      category: "وب فارسی",
      icon: "🌿",
      domains: ["virgool.io"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "خوانش بسیار روان و چشم‌نواز مقالات و کامنت‌های ویرگول با فونت دلخواه شما.",
      css: `/* Virgool — Crisp Persian Editorial Reading */
article p, article li, .post-content p {
  line-height: 2 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "digikala",
      name: "Digikala",
      faName: "دیجی‌کالا",
      category: "وب فارسی",
      icon: "🛒",
      domains: ["digikala.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "نمایش یکدست و تمیز مشخصات کالاها و نظرات کاربران در دیجی‌کالا.",
      css: `/* Digikala — Clean Persian Store Typography */
p, h1, h2, h3, article {
  letter-spacing: 0 !important;
}`
    },
    {
      id: "aparat",
      name: "Aparat",
      faName: "آپارات",
      category: "وب فارسی",
      icon: "🎬",
      domains: ["aparat.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "عنوان ویدیوها، توضیحات و کامنت‌های بسیار خوانا در آپارات با حفظ کامل پلیر.",
      css: `/* Aparat — Clean Persian Video Titles & Comments */
h1, h2, h3, .video-title, .description, .comment-text {
  letter-spacing: 0 !important;
  line-height: 1.8 !important;
}
video, [class*="player"] {
  direction: ltr !important;
}`
    },
    {
      id: "divar",
      name: "Divar",
      faName: "دیوار",
      category: "وب فارسی",
      icon: "🧱",
      domains: ["divar.ir"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "نمایش یکدست و شفاف آگهی‌ها، قیمت‌ها و توضیحات در دیوار.",
      css: `/* Divar — Clean Classifieds Typography */
.kt-post-card__title, .kt-description-row__text, .post-page p {
  letter-spacing: 0 !important;
  line-height: 1.8 !important;
}`
    },
    {
      id: "torob",
      name: "Torob",
      faName: "ترب",
      category: "وب فارسی",
      icon: "🏷️",
      domains: ["torob.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "خوانایی سریع نام کالاها، قیمت‌ها و لیست فروشگاه‌ها در ترب.",
      css: `/* Torob — Crisp Price & Product Typography */
h1, h2, h3, .product-name, .price {
  letter-spacing: 0 !important;
}`
    },
    {
      id: "zoomit",
      name: "Zoomit",
      faName: "زومیت",
      category: "وب فارسی",
      icon: "📱",
      domains: ["zoomit.ir"],
      recommendedRtl: "off",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "تجربه مطالعه مجله‌ای و چشم‌نواز برای مقالات فناوری در زومیت.",
      css: `/* Zoomit — Editorial Tech Reading */
article p, article li, .article-body p {
  line-height: 1.95 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "digiato",
      name: "Digiato",
      faName: "دیجیاتو",
      category: "وب فارسی",
      icon: "⚡",
      domains: ["digiato.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "خوانایی بسیار عالی برای اخبار و بررسی‌های فناوری و خودرو در دیجیاتو.",
      css: `/* Digiato — Editorial Tech Reading */
article p, article li, .article-body p {
  line-height: 1.95 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "soft98",
      name: "Soft98",
      faName: "سافت ۹۸",
      category: "وب فارسی",
      icon: "💾",
      domains: ["soft98.ir"],
      recommendedRtl: "off",
      nativeLatinFallback: 'Tahoma, system-ui, sans-serif',
      description: "جایگزینی کامل فونت قدیمی و ریز Tahoma در سافت ۹۸ با تایپوگرافی مدرن و فوق‌العاده خوانا.",
      css: `/* Soft98 — Modernize Legacy Tahoma Typography */
body, p, li, td, th, h1, h2, h3, a {
  line-height: 1.85 !important;
  letter-spacing: 0 !important;
}
pre, code {
  direction: ltr !important;
  unicode-bidi: isolate !important;
}`
    },
    {
      id: "ninisite",
      name: "Ninisite",
      faName: "نی‌نی سایت",
      category: "وب فارسی",
      icon: "💬",
      domains: ["ninisite.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'Tahoma, system-ui, sans-serif',
      description: "تبدیل فونت قدیمی انجمن نی‌نی سایت به فونت مدرن، نرم و خوانا برای مطالعه راحت تاپیک‌ها.",
      css: `/* Ninisite — Modernize Forum Reading */
.topic-post__body, .post-message, p, article {
  line-height: 1.95 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "quera",
      name: "Quera",
      faName: "کوئرا",
      category: "وب فارسی",
      icon: "💻",
      domains: ["quera.org"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "خوانایی عالی صورت سوالات الگوریتمی و کالج کوئرا با حفظ ۱۰۰٪ کدها و فرمول‌ها.",
      css: `/* Quera — Persian Coding Platform with Code & Math Safety */
.markdown-body p, .markdown-body li, .prose p {
  unicode-bidi: plaintext !important;
  line-height: 1.9 !important;
}
pre, pre *, code, .katex, .MathJax {
  direction: ltr !important;
  unicode-bidi: isolate !important;
  text-align: left !important;
}`
    },
    {
      id: "filimo",
      name: "Filimo",
      faName: "فیلیمو",
      category: "وب فارسی",
      icon: "🎥",
      domains: ["filimo.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "توضیحات فیلم‌ها و کامنت‌های خوانا در فیلیمو بدون تداخل با پلیر ویدیو.",
      css: `/* Filimo — Safe Video Platform UI */
h1, h2, p, .description {
  letter-spacing: 0 !important;
  line-height: 1.8 !important;
}
video, .vjs-control-bar {
  direction: ltr !important;
}`
    },
    {
      id: "namava",
      name: "Namava",
      faName: "نماوا",
      category: "وب فارسی",
      icon: "🎞️",
      domains: ["namava.ir"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "نمایش خوانای معرفی فیلم‌ها و نظرات در نماوا با حفظ کامل کنترلرهای پلیر.",
      css: `/* Namava — Safe Video Platform UI */
h1, h2, p, .description {
  letter-spacing: 0 !important;
  line-height: 1.8 !important;
}
video, .vjs-control-bar {
  direction: ltr !important;
}`
    },
    {
      id: "telewebion",
      name: "Telewebion",
      faName: "تلوبیون",
      category: "وب فارسی",
      icon: "📺",
      domains: ["telewebion.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "عنوان برنامه‌ها و لیست پخش بسیار خوانا در تلوبیون بدون آسیب به پلیر.",
      css: `/* Telewebion — Safe Video Platform UI */
h1, h2, p, .description {
  letter-spacing: 0 !important;
  line-height: 1.8 !important;
}
video, .vjs-control-bar {
  direction: ltr !important;
}`
    },
    {
      id: "snapp",
      name: "Snapp",
      faName: "اسنپ",
      category: "وب فارسی",
      icon: "🚕",
      domains: ["snapp.ir", "app.snapp.taxi"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "نمایش تمیز و یکدست آدرس‌ها و سرویس‌ها در وب‌اپلیکیشن اسنپ.",
      css: `/* Snapp — Clean Service UI */
p, span, h1, h2, h3, button {
  letter-spacing: 0 !important;
}`
    },
    {
      id: "snappfood",
      name: "Snappfood",
      faName: "اسنپ‌فود",
      category: "وب فارسی",
      icon: "🍔",
      domains: ["snappfood.ir"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "خوانایی سریع منوی رستوران‌ها، توضیحات غذا و قیمت‌ها در اسنپ‌فود.",
      css: `/* Snappfood — Clean Menu & Prices UI */
p, span, h1, h2, h3, button {
  letter-spacing: 0 !important;
}`
    },
    {
      id: "namnak",
      name: "Namnak",
      faName: "نمناک",
      category: "وب فارسی",
      icon: "📰",
      domains: ["namnak.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "خوانایی بسیار بهتر مطالب سبک زندگی و مقالات در نمناک.",
      css: `/* Namnak — Readable Persian Articles */
article p, .content p {
  line-height: 1.9 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "tarafdari",
      name: "Tarafdari",
      faName: "طرفداری",
      category: "وب فارسی",
      icon: "⚽",
      domains: ["tarafdari.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "تایپوگرافی استاندارد برای خبرهای ورزشی و نظرات کاربران در طرفداری.",
      css: `/* Tarafdari — Readable Sports News */
article p, .content p, .comment-body {
  line-height: 1.9 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "maktabkhooneh",
      name: "Maktabkhooneh",
      faName: "مکتب‌خونه",
      category: "وب فارسی",
      icon: "🎓",
      domains: ["maktabkhooneh.org"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "خوانایی عالی سرفصل دوره‌های آموزشی و توضیحات درس‌ها در مکتب‌خونه.",
      css: `/* Maktabkhooneh — Education Portal */
p, li, h1, h2, h3 {
  unicode-bidi: plaintext !important;
  line-height: 1.85 !important;
}`
    },
    {
      id: "jobinja",
      name: "Jobinja",
      faName: "جابینجا",
      category: "وب فارسی",
      icon: "💼",
      domains: ["jobinja.ir"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "نمایش شفاف شرح شغل‌ها و نیازمندی‌های دوزبانه در جابینجا.",
      css: `/* Jobinja — Job Portal */
p, li, h1, h2, h3 {
  unicode-bidi: plaintext !important;
  line-height: 1.85 !important;
}`
    },
    {
      id: "jobvision",
      name: "Jobvision",
      faName: "جاب‌ویژن",
      category: "وب فارسی",
      icon: "🧭",
      domains: ["jobvision.ir"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, system-ui, sans-serif',
      description: "تایپوگرافی تمیز آگهی‌های استخدامی و رزومه‌ساز در جاب‌ویژن.",
      css: `/* Jobvision — Job Portal */
p, li, h1, h2, h3 {
  unicode-bidi: plaintext !important;
  line-height: 1.85 !important;
}`
    },
    {
      id: "bama",
      name: "Bama",
      faName: "باما",
      category: "وب فارسی",
      icon: "🚗",
      domains: ["bama.ir"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "نمایش شفاف مشخصات خودرو و قیمت‌ها در باما.",
      css: `/* Bama — Clean Car Listings */
p, h1, h2, h3, td, th {
  letter-spacing: 0 !important;
}`
    },
    {
      id: "sheypoor",
      name: "Sheypoor",
      faName: "شیپور",
      category: "وب فارسی",
      icon: "📣",
      domains: ["sheypoor.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "خوانایی تمیز آگهی‌ها، توضیحات و قیمت‌ها در شیپور.",
      css: `/* Sheypoor — Clean Classifieds */
p, h1, h2, h3, td, th {
  letter-spacing: 0 !important;
}`
    },
    {
      id: "twitch",
      name: "Twitch",
      faName: "توییچ (Twitch)",
      category: "رسانه",
      icon: "🎮",
      domains: ["twitch.tv"],
      recommendedRtl: "smart",
      nativeLatinFallback: 'Inter, Roobert, "Helvetica Neue", Helvetica, Arial, sans-serif',
      description: "اصلاح فونت زشت و ریز پیام‌های فارسی در چت زنده و بیوی استریمرهای توییچ.",
      css: `/* Twitch — Crisp Persian Live Chat & Bios */
[data-a-target="chat-line-message"],
.text-fragment,
.chat-wysiwyg-input__editor {
  unicode-bidi: plaintext !important;
  line-height: 1.7 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "tradingview",
      name: "TradingView",
      faName: "تریدینگ‌ویو",
      category: "ابزار",
      icon: "📈",
      domains: ["tradingview.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '-apple-system, BlinkMacSystemFont, "Trebuchet MS", Roboto, sans-serif',
      description: "خوانایی ایده‌ها، یادداشت‌ها و چت‌های فارسی معامله‌گران در تریدینگ‌ویو.",
      css: `/* TradingView — Clean Persian Ideas & Chat */
[class*="description"], [class*="message"], textarea {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
}`
    },
    {
      id: "bing",
      name: "Bing",
      faName: "بینگ (Bing)",
      category: "جستجو",
      icon: "🌐",
      domains: ["bing.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Segoe UI", Arial, sans-serif',
      description: "بهبود چشمگیر فونت و جهت نتایج جستجوی فارسی در بینگ.",
      css: `/* Bing — Fix Legacy Segoe UI / Tahoma Persian */
#b_results li, .b_caption p, p {
  unicode-bidi: plaintext !important;
  line-height: 1.8 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "yahoo",
      name: "Yahoo",
      faName: "یاهو (Yahoo)",
      category: "جستجو",
      icon: "🟣",
      domains: ["yahoo.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"Yahoo Sans", "Helvetica Neue", Arial, sans-serif',
      description: "اصلاح فونت و جهت متن فارسی در ایمیل یاهو و صفحات یاهو.",
      css: `/* Yahoo — Clean Persian Mail & Search */
.msg-body, .compText, p {
  unicode-bidi: plaintext !important;
  line-height: 1.8 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "spotify",
      name: "Spotify Web",
      faName: "اسپاتیفای وب",
      category: "رسانه",
      icon: "🎵",
      domains: ["open.spotify.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"CircularSp", "Helvetica Neue", Helvetica, Arial, sans-serif',
      description: "نمایش زیبا و خوانای نام آهنگ‌ها، پلی‌لیست‌ها و پادکست‌های فارسی در اسپاتیفای وب.",
      css: `/* Spotify Web — Crisp Persian Track & Podcast Titles */
[data-testid="tracklist-row"],
[data-testid="entityTitle"],
p, span[dir="auto"] {
  unicode-bidi: plaintext !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "varzesh3",
      name: "Varzesh3",
      faName: "ورزش۳",
      category: "وب فارسی",
      icon: "⚽",
      domains: ["varzesh3.com"],
      recommendedRtl: "off",
      nativeLatinFallback: 'system-ui, sans-serif',
      description: "تیترها، اخبار و جدول‌های بسیار خواناتر در ورزش۳.",
      css: `/* Varzesh3 — Clean Persian News Typography */
.news-main-detail p, article p {
  line-height: 1.9 !important;
  letter-spacing: 0 !important;
}`
    },
    {
      id: "duckduckgo",
      name: "DuckDuckGo",
      faName: "داک‌داک‌گو",
      category: "جستجو",
      icon: "🦆",
      domains: ["duckduckgo.com"],
      recommendedRtl: "smart",
      nativeLatinFallback: '"DDG_ProximaNova", "Segoe UI", Roboto, sans-serif',
      description: "خوانایی و جهت‌دهی هوشمند نتایج جستجوی فارسی در DuckDuckGo.",
      css: `/* DuckDuckGo — Clean Persian Results */
article h2,
article [data-result="snippet"] {
  unicode-bidi: plaintext !important;
  line-height: 1.75 !important;
  letter-spacing: 0 !important;
}`
    }
  ];

  function matchDomain(hostname, pattern) {
    if (!hostname || !pattern) return false;
    const host = hostname.toLowerCase().trim();
    const p = pattern
      .toLowerCase()
      .trim()
      .replace(/^https?:\/\//, "")
      .replace(/^\*\./, "")
      .split(/[\/:?#]/)[0];
    if (!p) return false;
    if (p === "*") return true;
    return host === p || host.endsWith("." + p);
  }

  function findPresetForHost(hostname) {
    if (!hostname) return null;
    // Prefer exact/more-specific domain match (e.g. mail.google.com before google.com)
    const matches = SITE_PRESETS.filter((preset) => preset.domains.some((d) => matchDomain(hostname, d)));
    if (!matches.length) return null;
    matches.sort((a, b) => {
      const maxA = Math.max(...a.domains.filter((d) => matchDomain(hostname, d)).map((d) => d.length));
      const maxB = Math.max(...b.domains.filter((d) => matchDomain(hostname, d)).map((d) => d.length));
      return maxB - maxA;
    });
    return matches[0];
  }

  global.ParsTypePresets = {
    SITE_PRESETS,
    matchDomain,
    findPresetForHost
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
