// src/font-catalog.js
// Complete catalog of 38 bundled free open-source Persian fonts (SIL OFL 1.1 / Apache 2.0)
// Every font is packaged locally in /fonts/*.woff2 for instant offline, zero-latency, CSP-proof loading.

(function (global) {
  "use strict";

  const UNICODE_RANGES = {
    // Strictly Persian/Arabic script, ZWNJ, Arabic punctuation & presentation forms
    // Leaves English/Latin text, numbers, emojis, and icon fonts completely untouched!
    "persian-only":
      "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200F, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFF",
    // Persian/Arabic script + Western ASCII digits (0-9) so numbers also render with the Persian font
    "persian-digits":
      "U+0030-0039, U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200F, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FEFF",
    // All Unicode codepoints (applies to both Persian and English/Latin text)
    all: ""
  };

  const FONT_CATEGORIES = [
    { id: "all", label: "همه فونت‌ها" },
    { id: "modern", label: "مدرن و رابط کاربری" },
    { id: "reading", label: "خوانش و کتابی" },
    { id: "display", label: "تیتر و نمایشی" },
    { id: "calligraphy", label: "نستعلیق و سنتی" },
    { id: "fd", label: "اعداد فارسی (FD)" }
  ];

  // Each font entry maps directly to verified bundled .woff2 files in /fonts/
  const BUNDLED_FONTS = [
    {
      id: "vazirmatn",
      name: "وزیرمتن",
      latinName: "Vazirmatn",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: true,
      fdVariantId: "vazirmatn-fd",
      featured: true,
      description: "استاندارد طلایی وب فارسی؛ فوق‌العاده خوانا، متعادل و ایده‌آل برای تمام سایت‌ها و اپلیکیشن‌ها.",
      weights: "100–900",
      files: [{ path: "fonts/Vazirmatn-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "vazirmatn-fd",
      name: "وزیرمتن (اعداد فارسی)",
      latinName: "Vazirmatn FD",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "fd",
      variable: false,
      hasFD: true,
      featured: true,
      description: "نسخه اعداد فارسی وزیرمتن؛ نمایش خودکار اعداد لاتین به‌صورت فارسی در تمام صفحات.",
      weights: "400, 700",
      files: [
        { path: "fonts/Vazirmatn-FD-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Vazirmatn-FD-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "vazirmatn-rd",
      name: "وزیرمتن نقطه‌گرد",
      latinName: "Vazirmatn RD",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      featured: true,
      description: "نسخه نقطه‌گرد و نرم‌تر وزیرمتن با حس صمیمی‌تر و خوانایی عالی.",
      weights: "100–900",
      files: [{ path: "fonts/Vazirmatn-RD-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "vazirmatn-ui",
      name: "وزیرمتن رابط کاربری",
      latinName: "Vazirmatn UI",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "تنظیم‌شده با ارتفاع خط فشرده‌تر، مناسب دکمه‌ها، منوها و داشبوردها.",
      weights: "400, 700",
      files: [
        { path: "fonts/Vazirmatn-UI-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Vazirmatn-UI-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "estedad",
      name: "استعداد",
      latinName: "Estedad",
      designer: "امین عابدی",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: true,
      fdVariantId: "estedad-fd",
      featured: true,
      description: "تایپ‌فیس هندسی، مدرن و بسیار تمیز برای رابط‌های کاربری و خواندن طولانی.",
      weights: "100–900",
      files: [{ path: "fonts/Estedad-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "estedad-fd",
      name: "استعداد (اعداد فارسی)",
      latinName: "Estedad FD",
      designer: "امین عابدی",
      license: "SIL OFL 1.1",
      category: "fd",
      variable: true,
      hasFD: true,
      featured: true,
      description: "نسخه متغیر استعداد با اعداد فارسی یکپارچه و بسیار خوانا.",
      weights: "100–900",
      files: [{ path: "fonts/Estedad-FD-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "mikhak",
      name: "میخک",
      latinName: "Mikhak",
      designer: "امین عابدی",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: true,
      fdVariantId: "mikhak-fd",
      featured: true,
      description: "فونت مدرن با رگه‌های دست‌نویس، گرم و دلنشین برای چت‌ها و مطالعه روزمره.",
      weights: "100–900",
      files: [{ path: "fonts/Mikhak-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "mikhak-fd",
      name: "میخک (اعداد فارسی)",
      latinName: "Mikhak FD",
      designer: "امین عابدی",
      license: "SIL OFL 1.1",
      category: "fd",
      variable: true,
      hasFD: true,
      description: "نسخه اعداد فارسی فونت متغیر میخک.",
      weights: "100–900",
      files: [{ path: "fonts/Mikhak-FD-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "sahel",
      name: "ساحل",
      latinName: "Sahel",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      featured: true,
      description: "فونت انسان‌گرا با قوس‌های نرم و خوانایی عالی در تیترها و متن‌های شبکه‌های اجتماعی.",
      weights: "400, 700",
      files: [
        { path: "fonts/Sahel-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Sahel-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "shabnam",
      name: "شبنم",
      latinName: "Shabnam",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      featured: true,
      description: "فونت نرم، روان و بسیار محبوب برای توییتر، تلگرام و مطالعه مقالات.",
      weights: "400, 700",
      files: [
        { path: "fonts/Shabnam-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Shabnam-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "samim",
      name: "صمیم",
      latinName: "Samim",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: false,
      hasFD: false,
      featured: true,
      description: "فونت متین و رسمی، ایده‌آل برای خواندن مقاله‌های بلند، ویکی‌پدیا و مستندات.",
      weights: "400, 700",
      files: [
        { path: "fonts/Samim-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Samim-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "parastoo",
      name: "پرستو",
      latinName: "Parastoo",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: false,
      hasFD: false,
      description: "الهام‌گرفته از فونت‌های چاپی و روزنامه‌ای کلاسیک با ریتم خوانش آرام.",
      weights: "400, 700",
      files: [
        { path: "fonts/Parastoo-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Parastoo-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "nahid",
      name: "ناهید",
      latinName: "Nahid",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "ساده، شفاف و مینیمال با حس کلاسیک دیجیتال.",
      weights: "400",
      files: [{ path: "fonts/Nahid-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "gandom",
      name: "گندم",
      latinName: "Gandom",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: false,
      hasFD: false,
      description: "گرم، گرد و آشنا برای کسانی که به خوانش سنتی‌تر علاقه دارند.",
      weights: "400",
      files: [{ path: "fonts/Gandom-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "tanha",
      name: "تنها",
      latinName: "Tanha",
      designer: "صابر راستی‌کردار",
      license: "SIL OFL 1.1",
      category: "display",
      variable: false,
      hasFD: false,
      description: "نازک، ظریف و شیک برای صفحات مینیمال.",
      weights: "400",
      files: [{ path: "fonts/Tanha-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "behdad",
      name: "بهداد",
      latinName: "Behdad",
      designer: "محمدصالح سوزنچی",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: false,
      hasFD: false,
      description: "تایپ‌فیس تک‌ضخامت (Monoline) خوش‌فرم برای وب و نشر دیجیتال.",
      weights: "400",
      files: [{ path: "fonts/Behdad-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "ganjnameh",
      name: "گنجنامه",
      latinName: "Ganjnameh Sans",
      designer: "هومن مهر / سوزنچی",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "ساده، مدرن و یکنواخت برای متون تحریریه و وب.",
      weights: "400",
      files: [{ path: "fonts/Ganjnameh-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "lalezar",
      name: "لاله‌زار",
      latinName: "Lalezar",
      designer: "برنا ایزدپناه",
      license: "SIL OFL 1.1",
      category: "display",
      variable: false,
      hasFD: false,
      featured: true,
      description: "فونت تیتر پرانرژی و خاطره‌انگیز با الهام از پوسترهای سینمای کلاسیک ایران.",
      weights: "400",
      files: [{ path: "fonts/Lalezar-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "ibm-plex-sans-arabic",
      name: "آی‌بی‌ام پلکس",
      latinName: "IBM Plex Sans Arabic",
      designer: "IBM / Bold Decisions",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      featured: true,
      description: "فونت سازمانی و مهندسی فوق‌العاده هماهنگ با متون دوزبانه فنی و برنامه‌نویسی.",
      weights: "400, 700",
      files: [
        { path: "fonts/IBMPlexSansArabic-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/IBMPlexSansArabic-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "noto-sans-arabic",
      name: "نوتو سنس",
      latinName: "Noto Sans Arabic",
      designer: "Google Fonts",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      description: "فونت استاندارد و همه‌منظوره گوگل با پشتیبانی کامل از تمام کاراکترهای فارسی و عربی.",
      weights: "100–900",
      files: [{ path: "fonts/NotoSansArabic-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "noto-naskh-arabic",
      name: "نوتو نسخ",
      latinName: "Noto Naskh Arabic",
      designer: "Google Fonts",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: true,
      hasFD: false,
      description: "نسخ مدرن و خوانای گوگل، عالی برای خبرخوان‌ها و متون طولانی.",
      weights: "400–700",
      files: [{ path: "fonts/NotoNaskhArabic-Variable.woff2", weight: "400 700", style: "normal" }]
    },
    {
      id: "readex-pro",
      name: "ریدکس پرو",
      latinName: "Readex Pro",
      designer: "Thomas Jockin / Nadine Chahine",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      featured: true,
      description: "طراحی‌شده با پژوهش‌های خوانایی برای کاهش خستگی چشم در مطالعه سریع.",
      weights: "200–700",
      files: [{ path: "fonts/ReadexPro-Variable.woff2", weight: "200 700", style: "normal" }]
    },
    {
      id: "rubik",
      name: "روبیک",
      latinName: "Rubik",
      designer: "Hubert & Fischer",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      description: "گوشه‌های کمی گرد و ظاهر دوستانه برای رابط‌های مدرن.",
      weights: "300–900",
      files: [{ path: "fonts/Rubik-Variable.woff2", weight: "300 900", style: "normal" }]
    },
    {
      id: "alexandria",
      name: "اسکندریه",
      latinName: "Alexandria",
      designer: "Nour El-Din",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      description: "هندسی، معاصر و بسیار شیک با طیف کامل وزن‌ها.",
      weights: "100–900",
      files: [{ path: "fonts/Alexandria-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "cairo",
      name: "کایرو",
      latinName: "Cairo",
      designer: "Mohamed Gaber",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      description: "فونت مدرن با تعادل عالی بین زیبایی و خوانایی در سایزهای مختلف.",
      weights: "200–1000",
      files: [{ path: "fonts/Cairo-Variable.woff2", weight: "200 1000", style: "normal" }]
    },
    {
      id: "beiruti",
      name: "بیروتی",
      latinName: "Beiruti",
      designer: "Ayman Gebara",
      license: "SIL OFL 1.1",
      category: "display",
      variable: true,
      hasFD: false,
      description: "فونت متغیر پویا و چشم‌نواز برای تیترها و متون متمایز.",
      weights: "200–900",
      files: [{ path: "fonts/Beiruti-Variable.woff2", weight: "200 900", style: "normal" }]
    },
    {
      id: "baloo-bhaijaan-2",
      name: "بالو بایجان ۲",
      latinName: "Baloo Bhaijaan 2",
      designer: "Ek Type",
      license: "SIL OFL 1.1",
      category: "display",
      variable: true,
      hasFD: false,
      description: "گرد، شاد و نمایشی؛ بسیار جذاب برای رابط‌های خلاقانه.",
      weights: "400–800",
      files: [{ path: "fonts/BalooBhaijaan2-Variable.woff2", weight: "400 800", style: "normal" }]
    },
    {
      id: "markazi-text",
      name: "مرکزی تکست",
      latinName: "Markazi Text",
      designer: "Borna Izadpanah / Florian Runge",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: true,
      hasFD: false,
      featured: true,
      description: "تایپ‌فیس نسخ مدرن با اصالت ایرانی، فوق‌العاده برای مقالات، کتاب‌ها و خبرها.",
      weights: "400–700",
      files: [{ path: "fonts/MarkaziText-Variable.woff2", weight: "400 700", style: "normal" }]
    },
    {
      id: "amiri",
      name: "امیری",
      latinName: "Amiri",
      designer: "Khaled Hosny",
      license: "SIL OFL 1.1",
      category: "calligraphy",
      variable: false,
      hasFD: false,
      description: "فونت نسخ کلاسیک و باشکوه برای شعر، ادبیات و متون کتابی.",
      weights: "400, 700",
      files: [
        { path: "fonts/Amiri-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Amiri-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "scheherazade-new",
      name: "شهرزاد جدید",
      latinName: "Scheherazade New",
      designer: "SIL International",
      license: "SIL OFL 1.1",
      category: "calligraphy",
      variable: false,
      hasFD: false,
      description: "نسخ سنتی بسیار خوانا با پشتیبانی کامل از اعراب‌گذاری و علائم.",
      weights: "400, 700",
      files: [
        { path: "fonts/ScheherazadeNew-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/ScheherazadeNew-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "harmattan",
      name: "هارماتان",
      latinName: "Harmattan",
      designer: "SIL International",
      license: "SIL OFL 1.1",
      category: "reading",
      variable: false,
      hasFD: false,
      description: "فونت نسخ ساده و سبک با فضای تنفس عالی بین حروف.",
      weights: "400, 700",
      files: [
        { path: "fonts/Harmattan-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Harmattan-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "gulzar",
      name: "گلزار (نستعلیق)",
      latinName: "Gulzar",
      designer: "Simon Cozens / Alice Savoie",
      license: "SIL OFL 1.1",
      category: "calligraphy",
      variable: false,
      hasFD: false,
      featured: true,
      description: "فونت زیبای نستعلیق استاندارد وب برای شعر، ادبیات و حس هنری اصیل.",
      weights: "400",
      files: [{ path: "fonts/Gulzar-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "el-messiri",
      name: "المسیری",
      latinName: "El Messiri",
      designer: "Mohamed Gaber",
      license: "SIL OFL 1.1",
      category: "display",
      variable: true,
      hasFD: false,
      description: "مدرن و شیک با الهام از خوشنویسی معاصر.",
      weights: "400–700",
      files: [{ path: "fonts/ElMessiri-Variable.woff2", weight: "400 700", style: "normal" }]
    },
    {
      id: "changa",
      name: "چانگا",
      latinName: "Changa",
      designer: "Eduardo Tunni",
      license: "SIL OFL 1.1",
      category: "display",
      variable: true,
      hasFD: false,
      description: "زاویه‌دار، تیز و مدرن با هویت بصری متمایز.",
      weights: "200–800",
      files: [{ path: "fonts/Changa-Variable.woff2", weight: "200 800", style: "normal" }]
    },
    {
      id: "tajawal",
      name: "تجول",
      latinName: "Tajawal",
      designer: "Boutros",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "بسیار سبک، مدرن و تمیز برای رابط‌های کم‌حجم.",
      weights: "400, 700",
      files: [
        { path: "fonts/Tajawal-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Tajawal-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "almarai",
      name: "المراعی",
      latinName: "Almarai",
      designer: "Boutros",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "فونت جمع‌وجور و شفاف برای جدول‌ها، پنل‌ها و اخبار.",
      weights: "400, 700",
      files: [
        { path: "fonts/Almarai-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Almarai-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "zain",
      name: "زین",
      latinName: "Zain",
      designer: "Zain Group",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "مدرن، صمیمی و باکلاس برای متون روزمره و وب‌اپلیکیشن‌ها.",
      weights: "400, 700",
      files: [
        { path: "fonts/Zain-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Zain-Bold.woff2", weight: "700", style: "normal" }
      ]
    },
    {
      id: "arad",
      name: "آراد",
      latinName: "Arad",
      designer: "محمد درویشی",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: true,
      hasFD: false,
      featured: true,
      description: "فونت مدرن، متغیر و بسیار خوانا با طراحی معاصر ایرانی و تناسب عالی برای وب و موبایل.",
      weights: "100–900",
      files: [{ path: "fonts/Arad-Variable.woff2", weight: "100 900", style: "normal" }]
    },
    {
      id: "nika",
      name: "نیکا",
      latinName: "Nika",
      designer: "محمدصالح سوزنچی",
      license: "SIL OFL 1.1",
      category: "modern",
      variable: false,
      hasFD: false,
      description: "تایپ‌فیس ساده، تمیز و مدرن با خوانایی بالا برای رابط‌های کاربری و وبلاگ‌ها.",
      weights: "400",
      files: [{ path: "fonts/Nika-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "shahab",
      name: "شهاب",
      latinName: "Shahab",
      designer: "محمدصالح سوزنچی",
      license: "SIL OFL 1.1",
      category: "display",
      variable: false,
      hasFD: false,
      description: "فونت تیتر و نمایشی مدرن با شخصیت متمایز و خوانا.",
      weights: "400",
      files: [{ path: "fonts/Shahab-Regular.woff2", weight: "400", style: "normal" }]
    },
    {
      id: "mirza",
      name: "میرزا",
      latinName: "Mirza",
      designer: "Nizar Habash",
      license: "SIL OFL 1.1",
      category: "calligraphy",
      variable: false,
      hasFD: false,
      description: "تایپ‌فیس نسخ نمایشی و خوانا با حال‌وهوای ادبی.",
      weights: "400, 700",
      files: [
        { path: "fonts/Mirza-Regular.woff2", weight: "400", style: "normal" },
        { path: "fonts/Mirza-Bold.woff2", weight: "700", style: "normal" }
      ]
    }
  ];

  function getBundledFontById(id) {
    return BUNDLED_FONTS.find((f) => f.id === id) || null;
  }

  global.ParsTypeCatalog = {
    UNICODE_RANGES,
    FONT_CATEGORIES,
    BUNDLED_FONTS,
    getBundledFontById
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
