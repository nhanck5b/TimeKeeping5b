/* ============================================================
   5B Cham Cong — V2-Lite Frontend Logic (Pure ES6, zero deps)
   Connects docs/index.html to firmware/apps_script/Code.gs
   ============================================================ */
"use strict";

(function () {
  // ==================== CONSTANTS ====================
  const TZ = "Asia/Ho_Chi_Minh";
  const API_TIMEOUT_MS = 15000;
  const LOG_PAGE_SIZE = 30;
  const MAX_AVATAR_B64_LEN = 45000;

  const LS = {
    URL: "mcc5b_exec_url",
    KEY: "mcc5b_admin_key",
    PENDING_KEY: "mcc5b_pending_admin_key",
    CACHE_DASH: "mcc5b_cache_dashboard",
    CACHE_LOGS: "mcc5b_cache_logs",
    CACHE_PAYROLL: "mcc5b_cache_payroll",
    THEME: "mcc5b_theme",
    IOS_HINT: "mcc5b_ios_hint_v1",
    PAYER_APP: "mcc5b_payer_bank_app"
  };

  const ALL_LS_KEYS = [
    LS.URL,
    LS.KEY,
    LS.PENDING_KEY,
    LS.CACHE_DASH,
    LS.CACHE_LOGS,
    LS.CACHE_PAYROLL
  ];

  // 50 official Vietnamese NAPAS / VietQR banks (logo + search aliases + brand fallback color)
  const VN_BANKS = [
    { bin: "970436", code: "VCB", short: "Vietcombank", name: "Vietcombank (VCB)", color: "#1B6E2A", keys: "vcb ngoai thuong" },
    { bin: "970415", code: "ICB", short: "VietinBank", name: "VietinBank (CTG)", color: "#00599C", keys: "ctg icb cong thuong" },
    { bin: "970418", code: "BIDV", short: "BIDV", name: "BIDV", color: "#006972", keys: "bidv dau tu phat trien" },
    { bin: "970405", code: "VBA", short: "Agribank", name: "Agribank", color: "#8E1B24", keys: "agri vba nong nghiep" },
    { bin: "970407", code: "TCB", short: "Techcombank", name: "Techcombank (TCB)", color: "#D62828", keys: "tcb ky thuong" },
    { bin: "970422", code: "MB", short: "MB Bank", name: "MB Bank (MB)", color: "#141ED2", keys: "mb quan doi mbbank" },
    { bin: "970416", code: "ACB", short: "ACB", name: "ACB", color: "#00468E", keys: "acb a chau" },
    { bin: "970432", code: "VPB", short: "VPBank", name: "VPBank", color: "#008D4C", keys: "vpb vpbank thinh vuong" },
    { bin: "970423", code: "TPB", short: "TPBank", name: "TPBank", color: "#6D28D9", keys: "tpb tien phong" },
    { bin: "970403", code: "STB", short: "Sacombank", name: "Sacombank", color: "#0062AD", keys: "stb sgb sai gon thuong tin" },
    { bin: "970437", code: "HDB", short: "HDBank", name: "HDBank", color: "#D9261C", keys: "hdb phat trien tphcm" },
    { bin: "970441", code: "VIB", short: "VIB", name: "VIB", color: "#0066B3", keys: "vib quoc te" },
    { bin: "970443", code: "SHB", short: "SHB", name: "SHB", color: "#F26522", keys: "shb sai gon ha noi" },
    { bin: "970431", code: "EIB", short: "Eximbank", name: "Eximbank", color: "#0098DA", keys: "eib xuat nhap khau" },
    { bin: "970426", code: "MSB", short: "MSB", name: "MSB", color: "#D61F26", keys: "msb hang hai maritime" },
    { bin: "970448", code: "OCB", short: "OCB", name: "OCB", color: "#008046", keys: "ocb phuong dong" },
    { bin: "970440", code: "SEAB", short: "SeABank", name: "SeABank", color: "#CE181E", keys: "seab dong nam a" },
    { bin: "970449", code: "LPB", short: "LPBank", name: "LPBank", color: "#B86A00", keys: "lpb buu dien lien viet lpb" },
    { bin: "970428", code: "NAB", short: "Nam A Bank", name: "Nam A Bank", color: "#0055A5", keys: "nab nam a" },
    { bin: "970412", code: "PVCB", short: "PVcomBank", name: "PVcomBank", color: "#D9A404", keys: "pvcb dai chung" },
    { bin: "546034", code: "CAKE", short: "Cake", name: "Cake by VPBank", color: "#E91E63", keys: "cake vpbank so" },
    { bin: "963388", code: "TIMO", short: "Timo", name: "Timo by BVBank", color: "#5B21B6", keys: "timo bvbank ban viet" },
    { bin: "546035", code: "UBANK", short: "Ubank", name: "Ubank by VPBank", color: "#F97316", keys: "ubank vpbank" },
    { bin: "970454", code: "VCCB", short: "BVBank", name: "BVBank (Bản Việt)", color: "#1D4ED8", keys: "vccb bvbank ban viet vietcapital" },
    { bin: "970425", code: "ABB", short: "ABBank", name: "ABBank", color: "#009698", keys: "abb an binh" },
    { bin: "970409", code: "BAB", short: "Bac A Bank", name: "Bac A Bank", color: "#4D4D4F", keys: "bab bac a" },
    { bin: "970438", code: "BVB", short: "BaoViet", name: "BaoViet Bank", color: "#0072BC", keys: "bvb bao viet" },
    { bin: "970429", code: "SCB", short: "SCB", name: "SCB", color: "#1C5091", keys: "scb sai gon" },
    { bin: "970452", code: "KLB", short: "KienLong", name: "KienlongBank", color: "#007A87", keys: "klb kien long" },
    { bin: "970419", code: "NCB", short: "NCB", name: "NCB", color: "#0054A6", keys: "ncb quoc dan" },
    { bin: "970430", code: "PGB", short: "PGBank", name: "PGBank", color: "#0B5394", keys: "pgb xang dau petrolimex" },
    { bin: "970427", code: "VAB", short: "VietABank", name: "VietABank", color: "#004B8D", keys: "vab viet a" },
    { bin: "970433", code: "VIETBANK", short: "VietBank", name: "VietBank", color: "#005B9A", keys: "vietbank viet nam thuong tin" },
    { bin: "970400", code: "SGICB", short: "SaigonBank", name: "SaigonBank", color: "#0067AC", keys: "sgicb saigoncongthuong" },
    { bin: "970406", code: "DOB", short: "Vikki / Đông Á", name: "Vikki (Đông Á)", color: "#0284C7", keys: "dob vikki dong a donga" },
    { bin: "970414", code: "OCEANBANK", short: "MBV / Ocean", name: "MBV (OceanBank)", color: "#005596", keys: "oceanbank mbv dai duong" },
    { bin: "970408", code: "GPB", short: "GPBank", name: "GPBank", color: "#1D4E89", keys: "gpb dau khi toan cau" },
    { bin: "970444", code: "CBB", short: "CBBank", name: "CBBank", color: "#006A4E", keys: "cbb xay dung vncb" },
    { bin: "970446", code: "COOPBANK", short: "Co-opBank", name: "Co-opBank", color: "#0B6E4F", keys: "coopbank hop tac xa" },
    { bin: "970424", code: "SHBVN", short: "Shinhan", name: "Shinhan Bank", color: "#0046FF", keys: "shbvn shinhan han quoc" },
    { bin: "970457", code: "WVN", short: "Woori", name: "Woori Bank", color: "#0067AC", keys: "wvn woori han quoc" },
    { bin: "970439", code: "PBVN", short: "Public Bank", name: "Public Bank", color: "#C8102E", keys: "pbvn public vid" },
    { bin: "422589", code: "CIMB", short: "CIMB", name: "CIMB Bank", color: "#780000", keys: "cimb" },
    { bin: "458761", code: "HSBC", short: "HSBC", name: "HSBC", color: "#DB0011", keys: "hsbc" },
    { bin: "970410", code: "SCVN", short: "Std Chartered", name: "Standard Chartered", color: "#0072AA", keys: "scvn standard chartered" },
    { bin: "970434", code: "IVB", short: "Indovina", name: "Indovina Bank", color: "#1B4F72", keys: "ivb indovina" },
    { bin: "970421", code: "VRB", short: "VRB", name: "VRB (Việt Nga)", color: "#154360", keys: "vrb viet nga" },
    { bin: "970442", code: "HLBVN", short: "Hong Leong", name: "Hong Leong Bank", color: "#002F6C", keys: "hlbvn hong leong" },
    { bin: "668888", code: "KBank", short: "KBank", name: "KBank", color: "#138F2D", keys: "kbank kasikorn thai lan" },
    { bin: "970462", code: "KBHN", short: "Kookmin", name: "Kookmin Bank", color: "#9C6B00", keys: "kbhn kookmin kb han quoc" }
  ];

  const BANK_BY_BIN = {};
  const BANK_NAME_BY_BIN = {};
  for (let i = 0; i < VN_BANKS.length; i++) {
    BANK_BY_BIN[VN_BANKS[i].bin] = VN_BANKS[i];
    BANK_NAME_BY_BIN[VN_BANKS[i].bin] = VN_BANKS[i].name;
  }

  // Top 16 Vietnamese bank apps aligned with api.vietqr.io/v2/android-app-deeplinks
  // The first 5 officially support autofill via dl.vietqr.io/pay when &url= is provided.
  const PAYER_BANK_APPS = [
    { appId: "mb", bin: "970422", short: "MB Bank", code: "MB", color: "#141ED2", autofill: true },
    { appId: "icb", bin: "970415", short: "VietinBank", code: "ICB", color: "#00599C", autofill: true },
    { appId: "bidv", bin: "970418", short: "BIDV", code: "BIDV", color: "#006972", autofill: true },
    { appId: "acb", bin: "970416", short: "ACB", code: "ACB", color: "#00468E", autofill: true },
    { appId: "ocb", bin: "970448", short: "OCB", code: "OCB", color: "#008046", autofill: true },
    { appId: "vcb", bin: "970436", short: "Vietcombank", code: "VCB", color: "#1B6E2A", autofill: false },
    { appId: "tcb", bin: "970407", short: "Techcombank", code: "TCB", color: "#D62828", autofill: false },
    { appId: "vpb", bin: "970432", short: "VPBank", code: "VPB", color: "#008D4C", autofill: false },
    { appId: "tpb", bin: "970423", short: "TPBank", code: "TPB", color: "#6D28D9", autofill: false },
    { appId: "vba", bin: "970405", short: "Agribank", code: "VBA", color: "#8E1B24", autofill: false },
    { appId: "hdb", bin: "970437", short: "HDBank", code: "HDB", color: "#D9261C", autofill: false },
    { appId: "vib-2", bin: "970441", short: "VIB", code: "VIB", color: "#0066B3", autofill: false },
    { appId: "shb", bin: "970443", short: "SHB", code: "SHB", color: "#F26522", autofill: false },
    { appId: "lpb", bin: "970449", short: "LPBank", code: "LPB", color: "#B86A00", autofill: false },
    { appId: "cake", bin: "546034", short: "Cake", code: "CAKE", color: "#E91E63", autofill: false },
    { appId: "timo", bin: "963388", short: "Timo", code: "TIMO", color: "#5B21B6", autofill: false }
  ];

  // Inline Material-style SVG icons (zero emoji)
  const SVG = {
    check: '<svg viewBox="0 0 24 24" class="icon icon-xs" aria-hidden="true"><path d="m5 13 4 4L19 7"></path></svg>',
    clock: '<svg viewBox="0 0 24 24" class="icon icon-sm" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
    card: '<svg viewBox="0 0 24 24" class="icon icon-sm" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"></rect><path d="M3 10h18"></path></svg>',
    alert: '<svg viewBox="0 0 24 24" class="icon icon-sm" aria-hidden="true"><path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path></svg>',
    camera: '<svg viewBox="0 0 24 24" class="icon icon-sm" aria-hidden="true"><path d="M4 7h4l2-2h4l2 2h4v12H4z"></path><circle cx="12" cy="13" r="3.2"></circle></svg>',
    user: '<svg viewBox="0 0 24 24" class="icon icon-sm" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"></circle><path d="M5 19.5c.8-3.4 3.4-5.5 7-5.5s6.2 2.1 7 5.5"></path></svg>',
    chev: '<svg viewBox="0 0 24 24" class="icon icon-xs chev" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>',
    trash: '<svg viewBox="0 0 24 24" class="icon icon-xs" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="M6 6l1 14h10l1-14"></path></svg>'
  };

  // ==================== STATE ====================
  const state = {
    url: "",
    key: "",
    activeTab: "today",
    payrollMode: "payroll",
    payrollFilter: "all",
    logFilter: "all",
    logStaffUid: "",
    logFromDate: "",
    logToDate: "",
    staffSearch: "",
    dashboard: null,
    logs: [],
    logsOffset: 0,
    logsHasMore: false,
    logsTotal: 0,
    logsLoadedOnce: false,
    logsReqSeq: 0,
    logFilterTimer: null,
    payroll: null,
    payrollLoadedOnce: false,
    imgCache: {},
    avatarCache: {},
    modalStack: [],
    lightboxEventId: "",
    payslipUid: "",
    payerLaunchAfterPick: false,
    empMode: null,
    empQrLink: "",
    empQrStaffName: "",
    editingStaffUid: "",
    editingStaffSavedActive: false,
    confirmResolver: null,
    confirmPromptWord: "",
    pendingAvatarB64: null,
    pendingStoreLogoB64: undefined,
    draftShifts: [],
    draftPayRules: null,
    settingsDirty: false,
    lastSyncAt: { dashboard: 0, logs: 0, payroll: 0 },
    autoSyncTimer: null,
    lastFocusSyncAt: 0,
    syncInFlight: false,
    isRotatingKey: false,
    lastRotatedKey: "",
    busy: new Set(),
    reqIds: {
      manual: "",
      adj: ""
    }
  };

  // ==================== DOM HELPERS ====================
  const $ = function (id) {
    return document.getElementById(id);
  };

  function setBtnLoading(btn, loading) {
    if (!btn) return;
    const on = Boolean(loading);
    btn.disabled = on;
    btn.classList.toggle("is-loading", on);
    btn.setAttribute("aria-busy", on ? "true" : "false");
  }

  function escHtml(val) {
    return String(val === undefined || val === null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeImageUri(uri) {
    const s = String(uri || "").trim();
    if (/^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
      return s;
    }
    return "";
  }

  function isValidHttpUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return false;
    try {
      const u = new URL(s);
      return u.protocol === "https:" || u.protocol === "http:";
    } catch (e) {
      return false;
    }
  }

  function cleanServerText(str) {
    return String(str === undefined || str === null ? "" : str)
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, "")
      .replace(/\u25CF/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function initialsOf(name, uid) {
    const cleaned = String(name || "").trim();
    if (!cleaned) return String(uid || "NV").slice(0, 2).toUpperCase();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
  }

  function formatVnd(amount) {
    const n = Math.round(Number(amount) || 0);
    return n.toLocaleString("vi-VN") + " \u0111";
  }

  function formatSignedVnd(amount) {
    const n = Math.round(Number(amount) || 0);
    if (n > 0) return "+" + formatVnd(n);
    return formatVnd(n);
  }

  function formatMoneyInputVal(v) {
    const digits = String(v === undefined || v === null ? "" : v).replace(/[^\d]/g, "");
    if (!digits) return "";
    return Number(digits).toLocaleString("vi-VN");
  }

  function parseMoneyInputVal(v) {
    const digits = String(v === undefined || v === null ? "" : v).replace(/[^\d]/g, "");
    if (!digits) return 0;
    const n = Number(digits);
    return isFinite(n) && n >= 0 ? Math.round(n) : 0;
  }

  function formatHours(hours) {
    const n = Number(hours) || 0;
    return n.toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + "h";
  }

  // ==================== GMT+7 DATE / TIME HELPERS ====================
  function getTodayYmdGmt7() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  function formatYmdGmt7(isoStr) {
    if (!isoStr) return "";
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(d);
  }

  function getPartsGmt7(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
    if (isNaN(d.getTime())) return null;
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    const parts = fmt.formatToParts(d);
    const map = {};
    for (let i = 0; i < parts.length; i++) {
      map[parts[i].type] = parts[i].value;
    }
    if (map.hour === "24") map.hour = "00";
    return map;
  }

  function nowDatetimeLocalGmt7() {
    const p = getPartsGmt7(new Date());
    if (!p) return "";
    return p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute;
  }

  function datetimeLocalToIsoGmt7(val) {
    const s = String(val || "").trim();
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/.exec(s);
    if (!m) return "";
    const sec = m[3] || "00";
    return m[1] + "T" + m[2] + ":" + sec + "+07:00";
  }

  function formatDisplayDateTime(isoStr) {
    if (!isoStr) return "--";
    const p = getPartsGmt7(isoStr);
    if (!p) return String(isoStr);
    return p.day + "/" + p.month + " " + p.hour + ":" + p.minute;
  }

  function formatDisplayDate(ymdStr) {
    const s = String(ymdStr || "").trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return s || "--";
    return m[3] + "/" + m[2] + "/" + m[1];
  }

  function formatRelativeSync(isoStr) {
    if (!isoStr) return "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u \u0111\u1ed3ng b\u1ed9";
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u \u0111\u1ed3ng b\u1ed9";
    const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
    if (diffMin < 1) return "\u0110\u1ed3ng b\u1ed9 v\u1eeba xong";
    if (diffMin < 60) return "\u0110\u1ed3ng b\u1ed9 " + diffMin + " ph\u00fat tr\u01b0\u1edbc";
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return "\u0110\u1ed3ng b\u1ed9 " + diffHr + " gi\u1edd tr\u01b0\u1edbc";
    return "\u0110\u1ed3ng b\u1ed9 l\u00fac " + formatDisplayDateTime(isoStr);
  }

  // ==================== ID / KEY GENERATORS ====================
  function genReqId(prefix) {
    const p = prefix || "req";
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return p + "-" + window.crypto.randomUUID();
    }
    return p + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function genStrongKeyHex(byteLen) {
    const len = byteLen || 16; // 16 bytes => 32 hex chars
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const buf = new Uint8Array(len);
      window.crypto.getRandomValues(buf);
      let out = "";
      for (let i = 0; i < buf.length; i++) {
        out += buf[i].toString(16).padStart(2, "0");
      }
      return out;
    }
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID().replace(/-/g, "").toLowerCase();
    }
    let fallback = "";
    while (fallback.length < len * 2) {
      fallback += Math.random().toString(16).slice(2);
    }
    return fallback.slice(0, len * 2);
  }

  // ==================== TOAST ====================
  function showToast(msg, kind) {
    const box = $("toast-box");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "toast" + (kind === "ok" ? " is-ok" : (kind === "err" ? " is-error" : (kind === "warn" ? " is-warn" : "")));
    el.textContent = String(msg || "");
    el.addEventListener("click", function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
    box.appendChild(el);
    while (box.children.length > 3) {
      box.removeChild(box.firstChild);
    }
    const dur = (kind === "err" || kind === "warn" || String(msg || "").length > 55) ? 4600 : 3200;
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, dur);
  }

  // ==================== LOCALSTORAGE (METADATA ONLY) ====================
  function saveJsonCache(lsKey, obj) {
    try {
      localStorage.setItem(lsKey, JSON.stringify(obj));
    } catch (e) {
      // Ignore quota errors gracefully
    }
  }

  function readJsonCache(lsKey) {
    try {
      const raw = localStorage.getItem(lsKey);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function stripDashboardForCache(d) {
    if (!d) return null;
    return {
      storeName: d.storeName || "",
      storeLogo: safeImageUri(d.storeLogo) || "",
      sheetUrl: isValidHttpUrl(d.sheetUrl) ? d.sheetUrl : "",
      periodStart: d.periodStart || "",
      periodEnd: d.periodEnd || "",
      lastSyncIso: d.lastSyncIso || "",
      deviceOffline24h: Boolean(d.deviceOffline24h),
      deviceId: d.deviceId || "",
      inShift: (d.inShift || []).map(function (x) {
        return { uid: x.uid, name: x.name, time: x.time, avatar: "" };
      }),
      missingOut: (d.missingOut || []).map(function (x) {
        return { eventId: x.eventId, uid: x.uid, name: x.name, time: x.time };
      }),
      pendingPhotos: (d.pendingPhotos || []).map(function (x) {
        return { eventId: x.eventId, uid: x.uid, name: x.name, time: x.time, flag: x.flag, img: "" };
      }),
      unnamedCards: (d.unnamedCards || []).map(function (x) {
        return { uid: x.uid, lastTime: x.lastTime, avatar: "", wage: x.wage || 0 };
      }),
      todayStats: d.todayStats || { swipes: 0, lateCount: 0 },
      storageStats: d.storageStats || null,
      staffList: (d.staffList || []).map(function (x) {
        return { uid: x.uid, name: x.name };
      }),
      settings: d.settings || null
    };
  }

  function stripLogsForCache(items, totalRows, hasMore) {
    return {
      totalRows: totalRows || 0,
      hasMore: Boolean(hasMore),
      items: (items || []).slice(0, 60).map(function (x) {
        return {
          eventId: x.eventId,
          uid: x.uid,
          name: x.name,
          tsIso: x.tsIso,
          type: x.type,
          status: x.status,
          lateMin: x.lateMin,
          hours: x.hours,
          flag: x.flag,
          approved: Boolean(x.approved),
          hasImg: Boolean(x.hasImg),
          img: "",
          avatar: "",
          note: x.note || ""
        };
      })
    };
  }

  function stripPayrollForCache(p) {
    if (!p) return null;
    return {
      periodKey: p.periodKey || "",
      periodLabel: p.periodLabel || "",
      totalPayroll: p.totalPayroll || 0,
      paidCount: p.paidCount || 0,
      staffCount: p.staffCount || 0,
      items: (p.items || []).map(function (x) {
        return Object.assign({}, x, { avatar: "" });
      })
    };
  }

  function saveAuth(url, key) {
    state.url = url;
    state.key = key;
    try {
      localStorage.setItem(LS.URL, url);
      localStorage.setItem(LS.KEY, key);
    } catch (e) {}
  }

  function clearAllStorage() {
    for (let i = 0; i < ALL_LS_KEYS.length; i++) {
      try {
        localStorage.removeItem(ALL_LS_KEYS[i]);
      } catch (e) {}
    }
  }

  // ==================== MEDIA IN-MEMORY CACHE ====================
  function rememberAvatar(uid, uri) {
    const u = String(uid || "").trim().toUpperCase();
    const safe = safeImageUri(uri);
    if (u && safe) state.avatarCache[u] = safe;
  }

  function rememberImg(eventId, uri) {
    const id = String(eventId || "").trim();
    const safe = safeImageUri(uri);
    if (id && safe) state.imgCache[id] = safe;
  }

  function getAvatarUri(uid, inlineUri) {
    const safe = safeImageUri(inlineUri);
    if (safe) {
      rememberAvatar(uid, safe);
      return safe;
    }
    return state.avatarCache[String(uid || "").trim().toUpperCase()] || "";
  }

  function getImgUri(eventId, inlineUri) {
    const safe = safeImageUri(inlineUri);
    if (safe) {
      rememberImg(eventId, safe);
      return safe;
    }
    return state.imgCache[String(eventId || "").trim()] || "";
  }

  // ==================== API CLIENT ====================
  function friendlyApiMessage(code, serverMessage) {
    if (code === "UNAUTHORIZED") {
      return "M\u00e3 kh\u00f3a qu\u1ea3n l\u00fd kh\u00f4ng \u0111\u00fang ho\u1eb7c \u0111\u00e3 b\u1ecb \u0111\u1ed5i.";
    }
    if (code === "LOCK_TIMEOUT") {
      return "H\u1ec7 th\u1ed1ng \u0111ang b\u1eadn x\u1eed l\u00fd l\u01b0\u1ee3t qu\u1eb9t. Vui l\u00f2ng th\u1eed l\u1ea1i sau v\u00e0i gi\u00e2y.";
    }
    if (serverMessage) return String(serverMessage);
    if (code === "INVALID_INPUT") return "D\u1eef li\u1ec7u nh\u1eadp v\u00e0o ch\u01b0a h\u1ee3p l\u1ec7.";
    if (code === "NOT_FOUND") return "Kh\u00f4ng t\u00ecm th\u1ea5y d\u1eef li\u1ec7u c\u1ea7n thao t\u00e1c.";
    if (code === "INTERNAL_ERROR") return "L\u1ed7i m\u00e1y ch\u1ee7 Apps Script. Vui l\u00f2ng th\u1eed l\u1ea1i.";
    return "Kh\u00f4ng th\u1ec3 ho\u00e0n t\u1ea5t y\u00eau c\u1ea7u. Vui l\u00f2ng th\u1eed l\u1ea1i.";
  }

  async function callApi(rpc, params, opts) {
    const options = opts || {};
    const targetUrl = String(options.url !== undefined ? options.url : state.url).trim();
    const targetKey = String(options.key !== undefined ? options.key : state.key).trim();

    if (!isValidHttpUrl(targetUrl) || !targetKey) {
      return {
        ok: false,
        code: "UNAUTHORIZED",
        message: "Thi\u1ebfu \u0111\u01b0\u1eddng d\u1eabn k\u1ebft n\u1ed1i ho\u1eb7c m\u00e3 kh\u00f3a qu\u1ea3n l\u00fd."
      };
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return {
        ok: false,
        code: "OFFLINE",
        message: "Kh\u00f4ng c\u00f3 k\u1ebft n\u1ed1i m\u1ea1ng. Vui l\u00f2ng ki\u1ec3m tra Wi-Fi ho\u1eb7c 4G."
      };
    }

    const controller = new AbortController();
    const timer = window.setTimeout(function () {
      controller.abort();
    }, options.timeoutMs || API_TIMEOUT_MS);

    const payload = Object.assign({}, params || {}, {
      rpc: rpc,
      key: targetKey
    });

    try {
      const resp = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        credentials: "omit",
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      window.clearTimeout(timer);

      if (!resp.ok) {
        return {
          ok: false,
          code: "HTTP_ERROR",
          message: "M\u00e1y ch\u1ee7 tr\u1ea3 v\u1ec1 m\u00e3 l\u1ed7i HTTP " + resp.status + "."
        };
      }

      let json;
      try {
        json = await resp.json();
      } catch (parseErr) {
        return {
          ok: false,
          code: "BAD_RESPONSE",
          message: "Ph\u1ea3n h\u1ed3i t\u1eeb Apps Script kh\u00f4ng h\u1ee3p l\u1ec7. H\u00e3y ki\u1ec3m tra l\u1ea1i \u0111\u01b0\u1eddng d\u1eabn /exec v\u00e0 quy\u1ec1n truy c\u1eadp (Anyone)."
        };
      }

      if (!json || typeof json !== "object") {
        return {
          ok: false,
          code: "BAD_RESPONSE",
          message: "D\u1eef li\u1ec7u tr\u1ea3 v\u1ec1 kh\u00f4ng \u0111\u00fang \u0111\u1ecbnh d\u1ea1ng."
        };
      }

      if (json.ok) {
        // Clear any stale pending key once active key succeeds (outside active rotation)
        if (!options.overrideCreds && !state.isRotatingKey && !options.isRetry) {
          try {
            if (localStorage.getItem(LS.PENDING_KEY)) {
              localStorage.removeItem(LS.PENDING_KEY);
            }
          } catch (e) {}
        }
        return json;
      }

      const code = String(json.code || "INTERNAL_ERROR");

      // Two-phase key recovery: retry ONCE with pendingAdminKey on UNAUTHORIZED
      if (code === "UNAUTHORIZED" && !options.overrideCreds && !options.isRetry) {
        let pendingKey = "";
        try {
          pendingKey = String(localStorage.getItem(LS.PENDING_KEY) || "").trim();
        } catch (e) {}
        if (pendingKey && pendingKey !== targetKey) {
          const retryRes = await callApi(rpc, params, {
            url: targetUrl,
            key: pendingKey,
            isRetry: true,
            timeoutMs: options.timeoutMs
          });
          if (retryRes.ok) {
            saveAuth(targetUrl, pendingKey);
            state.lastRotatedKey = pendingKey;
            try { localStorage.removeItem(LS.PENDING_KEY); } catch (e) {}
            refreshShareLoginQrIfOpen();
            showToast("\u0110\u00e3 t\u1ef1 \u0111\u1ed9ng kh\u00f4i ph\u1ee5c b\u1eb1ng m\u00e3 kh\u00f3a m\u1edbi.", "ok");
            return retryRes;
          }
          if (retryRes.code === "UNAUTHORIZED") {
            try { localStorage.removeItem(LS.PENDING_KEY); } catch (e) {}
          }
          return retryRes;
        }
      }

      return {
        ok: false,
        code: code,
        message: friendlyApiMessage(code, json.message)
      };
    } catch (err) {
      window.clearTimeout(timer);
      if (err && err.name === "AbortError") {
        return {
          ok: false,
          code: "TIMEOUT",
          message: "Qu\u00e1 th\u1eddi gian ch\u1edd (15 gi\u00e2y). Vui l\u00f2ng th\u1eed l\u1ea1i khi m\u1ea1ng \u1ed5n \u0111\u1ecbnh."
        };
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return {
          ok: false,
          code: "OFFLINE",
          message: "M\u1ea5t k\u1ebft n\u1ed1i Internet. Vui l\u00f2ng ki\u1ec3m tra Wi-Fi ho\u1eb7c 4G."
        };
      }
      if (err instanceof TypeError) {
        return {
          ok: false,
          code: "CORS_OR_NETWORK",
          message: "Kh\u00f4ng g\u1ecdi \u0111\u01b0\u1ee3c Apps Script (l\u1ed7i m\u1ea1ng ho\u1eb7c CORS/quy\u1ec1n deploy). Ki\u1ec3m tra \u0111\u01b0\u1eddng d\u1eabn /exec v\u00e0 c\u00e0i \u0111\u1eb7t \"Who has access: Anyone\"."
        };
      }
      return {
        ok: false,
        code: "NETWORK_ERROR",
        message: "Kh\u00f4ng th\u1ec3 k\u1ebft n\u1ed1i t\u1edbi m\u00e1y ch\u1ee7. Vui l\u00f2ng th\u1eed l\u1ea1i."
      };
    }
  }

  // ==================== QR #cfg=... DECODER ====================
  function decodeBase64Flexible(raw) {
    let s = decodeURIComponent(String(raw || "").trim());
    s = s.replace(/-/g, "+").replace(/_/g, "/").replace(/\s+/g, "");
    const pad = s.length % 4;
    if (pad === 2) s += "==";
    else if (pad === 3) s += "=";
    else if (pad === 1) throw new Error("invalid_base64_length");

    const binary = window.atob(s);
    if (typeof TextDecoder === "function") {
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return new TextDecoder("utf-8").decode(bytes);
    }
    return binary;
  }

  function extractAndStripCfgHash() {
    const hash = String(window.location.hash || "");
    if (!hash) return null;
    const m = /(?:^#|&)cfg=([^&]+)/.exec(hash);
    if (!m) return null;

    // IMMEDIATELY strip #cfg=... from URL bar BEFORE any fetch
    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (e) {}

    try {
      const decoded = decodeBase64Flexible(m[1]);
      const sep = decoded.indexOf("|");
      if (sep <= 0) return { error: "M\u00e3 QR kh\u00f4ng \u0111\u00fang \u0111\u1ecbnh d\u1ea1ng (thi\u1ebfu d\u1ea5u ph\u00e2n c\u00e1ch)." };
      const url = decoded.slice(0, sep).trim();
      const key = decoded.slice(sep + 1).trim();
      if (!isValidHttpUrl(url)) {
        return { error: "\u0110\u01b0\u1eddng d\u1eabn trong m\u00e3 QR kh\u00f4ng h\u1ee3p l\u1ec7." };
      }
      if (!key) {
        return { error: "M\u00e3 kh\u00f3a trong m\u00e3 QR \u0111ang tr\u1ed1ng." };
      }
      return { url: url, key: key };
    } catch (err) {
      return { error: "Kh\u00f4ng \u0111\u1ecdc \u0111\u01b0\u1ee3c d\u1eef li\u1ec7u m\u00e3 QR. H\u00e3y qu\u00e9t l\u1ea1i ho\u1eb7c nh\u1eadp tay." };
    }
  }

  // ==================== EMPLOYEE READ-ONLY PORTAL (#emp=...) ====================
  function extractEmpHash() {
    const hash = String(window.location.hash || "");
    if (!hash) return null;
    const m = /(?:^#|&)emp=([^&]+)/.exec(hash);
    if (!m) return null;
    // Intentionally DO NOT strip #emp=... so employees can refresh, bookmark, or add to Home Screen
    try {
      const decoded = decodeBase64Flexible(m[1]);
      const parts = decoded.split("|");
      if (parts.length < 3) {
        return { error: "Link xem c\u00f4ng kh\u00f4ng \u0111\u00fang \u0111\u1ecbnh d\u1ea1ng. H\u00e3y xin l\u1ea1i link t\u1eeb qu\u1ea3n l\u00fd." };
      }
      const url = String(parts[0] || "").trim();
      const uid = cleanUid(parts[1]);
      const token = String(parts.slice(2).join("|") || "").trim();
      if (!isValidHttpUrl(url) || !uid || token.length < 16) {
        return { error: "Link xem c\u00f4ng kh\u00f4ng h\u1ee3p l\u1ec7 ho\u1eb7c b\u1ecb thi\u1ebfu m\u00e3 x\u00e1c th\u1ef1c." };
      }
      return { url: url, uid: uid, token: token };
    } catch (err) {
      return { error: "Kh\u00f4ng \u0111\u1ecdc \u0111\u01b0\u1ee3c link xem c\u00f4ng. Vui l\u00f2ng m\u1edf l\u1ea1i link t\u1eeb Zalo." };
    }
  }

  function buildEmpPortalLink(uid, token) {
    return getSafeReturnUrl() + "#emp=" + encodeBase64UrlUtf8(state.url + "|" + cleanUid(uid) + "|" + String(token || "").trim());
  }

  async function callEmployeeApi(empUrl, uid, token) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, 15000);
    try {
      const resp = await fetch(empUrl, {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ rpc: "appGetEmployeeView", uid: uid, token: token }),
        signal: controller.signal
      });
      const text = await resp.text();
      if (!text) return { ok: false, code: "EMPTY_RESPONSE", message: "M\u00e1y ch\u1ee7 kh\u00f4ng ph\u1ea3n h\u1ed3i." };
      let parsed = null;
      try { parsed = JSON.parse(text); } catch (e) {
        return { ok: false, code: "BAD_JSON", message: "Ph\u1ea3n h\u1ed3i t\u1eeb m\u00e1y ch\u1ee7 kh\u00f4ng h\u1ee3p l\u1ec7." };
      }
      if (!parsed || typeof parsed !== "object") {
        return { ok: false, code: "BAD_JSON", message: "Ph\u1ea3n h\u1ed3i r\u1ed7ng." };
      }
      if (parsed.ok) return { ok: true, data: parsed.data || {} };
      return { ok: false, code: parsed.code || "ERROR", message: parsed.message || "Kh\u00f4ng t\u1ea3i \u0111\u01b0\u1ee3c d\u1eef li\u1ec7u." };
    } catch (err) {
      if (err && err.name === "AbortError") {
        return { ok: false, code: "TIMEOUT", message: "M\u1ea1ng ch\u1eadm, vui l\u00f2ng b\u1ea5m Th\u1eed l\u1ea1i." };
      }
      return { ok: false, code: "NETWORK_ERROR", message: "Kh\u00f4ng k\u1ebft n\u1ed1i \u0111\u01b0\u1ee3c m\u1ea1ng. Vui l\u00f2ng ki\u1ec3m tra Wi-Fi/4G." };
    } finally {
      clearTimeout(timer);
    }
  }

  function showEmployeePortalView() {
    stopAutoSync();
    const splashView = $("view-splash");
    const authView = $("view-auth");
    const appShell = $("app-shell");
    const empView = $("view-emp");
    if (splashView) splashView.hidden = true;
    if (authView) authView.hidden = true;
    if (appShell) appShell.hidden = true;
    if (empView) empView.hidden = false;
  }

  function renderEmployeePortalError(msg) {
    const errCard = $("emp-error-card");
    const errMsg = $("emp-error-msg");
    const content = $("emp-content");
    if (content) content.hidden = true;
    if (errCard) errCard.hidden = false;
    if (errMsg) errMsg.textContent = msg || "Kh\u00f4ng t\u1ea3i \u0111\u01b0\u1ee3c d\u1eef li\u1ec7u c\u00f4ng.";
  }

  function renderEmployeePortal(data) {
    const errCard = $("emp-error-card");
    const content = $("emp-content");
    if (errCard) errCard.hidden = true;
    if (content) content.hidden = false;

    const storeName = data.storeName || "5B Ch\u1ea5m C\u00f4ng";
    if ($("emp-store-name")) $("emp-store-name").textContent = storeName;
    if ($("emp-period-label")) $("emp-period-label").textContent = "K\u1ef3 " + (data.periodLabel || "");
    const avBox = $("emp-store-avatar");
    if (avBox) {
      if (data.storeLogo) {
        avBox.innerHTML = '<img src="' + escHtml(data.storeLogo) + '" alt="Logo">';
      } else {
        avBox.textContent = initialsOf(storeName, "5B");
      }
    }

    const emp = data.employee || {};
    const sum = data.summary || {};
    const showPay = Boolean(data.showPay);
    const missing = Number(sum.missingCount) || 0;
    const late = Number(sum.lateCount) || 0;

    const alertEl = $("emp-alert-banner");
    if (alertEl) {
      if (missing > 0) {
        alertEl.hidden = false;
        alertEl.textContent = "B\u1ea1n \u0111ang c\u00f3 " + missing + " l\u01b0\u1ee3t thi\u1ebfu qu\u1eb9t th\u1ebb v\u00e0o/ra trong k\u1ef3. H\u00e3y nh\u1eafn qu\u1ea3n l\u00fd b\u1ed5 sung s\u1edbm \u0111\u1ec3 \u0111\u1ee7 gi\u1edd c\u00f4ng nh\u00e9.";
      } else {
        alertEl.hidden = true;
        alertEl.textContent = "";
      }
    }

    const sumCard = $("emp-summary-card");
    if (sumCard) {
      let payHtml = "";
      if (showPay) {
        let extraRows = "";
        if ((Number(sum.otPay) || 0) > 0) {
          extraRows += '<div class="emp-pay-row"><span>T\u0103ng ca OT (' + escHtml(formatHours(sum.otHours)) + ')</span><strong style="color:var(--ok-fg)">+' + escHtml(formatVnd(sum.otPay)) + "</strong></div>";
        }
        if ((Number(sum.holidayPay) || 0) > 0) {
          extraRows += '<div class="emp-pay-row"><span>Ph\u1ee5 tr\u1ed9i CN/L\u1ec5 (' + escHtml(formatHours(sum.holidayHours)) + ')</span><strong style="color:var(--ok-fg)">+' + escHtml(formatVnd(sum.holidayPay)) + "</strong></div>";
        }
        if ((Number(sum.autoLatePen) || 0) > 0) {
          extraRows += '<div class="emp-pay-row"><span>Ph\u1ea1t \u0111i tr\u1ec5 t\u1ef1 \u0111\u1ed9ng</span><strong style="color:var(--danger-fg)">-' + escHtml(formatVnd(sum.autoLatePen)) + "</strong></div>";
        }
        payHtml =
          '<div class="emp-pay-rows">' +
            '<div class="emp-pay-row"><span>\u0110\u01a1n gi\u00e1 gi\u1edd</span><strong>' + escHtml(formatVnd(sum.wage || 0)) + "/h</strong></div>" +
            '<div class="emp-pay-row"><span>L\u01b0\u01a1ng c\u01a1 b\u1ea3n</span><strong>' + escHtml(formatVnd(sum.basePay || 0)) + "</strong></div>" +
            extraRows +
            '<div class="emp-pay-row"><span>Th\u01b0\u1edfng / Ph\u1ea1t / \u1ee8ng</span><strong>' + escHtml(formatSignedVnd(sum.adjTotal || 0)) + "</strong></div>" +
            '<div class="emp-pay-total">' +
              '<span class="emp-pay-total-lbl">Th\u1ef1c l\u00e3nh t\u1ea1m t\u00ednh</span>' +
              '<span class="emp-pay-total-val tabular">' + escHtml(formatVnd(sum.netPay || 0)) + "</span>" +
            "</div>" +
          "</div>";
      } else {
        payHtml = '<div class="emp-privacy-note">Qu\u1ea3n l\u00fd \u0111ang \u1ea9n m\u1ee9c l\u01b0\u01a1ng tr\u00ean trang n\u00e0y \u2014 ch\u1ec9 hi\u1ec3n th\u1ecb gi\u1edd c\u00f4ng &amp; l\u1ecbch s\u1eed ch\u1ea5m c\u00f4ng.</div>';
      }

      const paidPill = showPay
        ? ('<span class="pill ' + (sum.paid ? "pill-ok" : "pill-neutral") + '">' + (sum.paid ? "\u0110\u00e3 tr\u1ea3" : "Ch\u01b0a tr\u1ea3") + "</span>")
        : '<span class="pill pill-neutral">Ch\u1ec9 xem</span>';

      sumCard.innerHTML =
        '<div class="emp-sum-head">' +
          "<div>" +
            '<h2 class="emp-emp-name">' + escHtml(emp.name || emp.uid || "Nh\u00e2n vi\u00ean") + "</h2>" +
            '<div class="emp-emp-sub">' + escHtml((emp.role || "Nh\u00e2n vi\u00ean") + " \u2022 " + (emp.shiftStd || "Linh ho\u1ea1t")) + "</div>" +
          "</div>" +
          paidPill +
        "</div>" +
        '<div class="emp-stat-grid">' +
          '<div class="emp-stat-tile"><div class="emp-stat-val tabular">' + escHtml(formatHours(sum.hours || 0)) + '</div><div class="emp-stat-lbl">T\u1ed5ng gi\u1edd</div></div>' +
          '<div class="emp-stat-tile"><div class="emp-stat-val tabular" style="' + (late > 0 ? "color:var(--warn-fg)" : "") + '">' + escHtml(String(late)) + '</div><div class="emp-stat-lbl">\u0110i tr\u1ec5</div></div>' +
          '<div class="emp-stat-tile"><div class="emp-stat-val tabular" style="' + (missing > 0 ? "color:var(--danger-fg)" : "") + '">' + escHtml(String(missing)) + '</div><div class="emp-stat-lbl">Thi\u1ebfu qu\u1eb9t</div></div>' +
        "</div>" +
        payHtml;
    }

    const adjSection = $("emp-adj-section");
    const adjList = $("emp-adj-list");
    const adjs = Array.isArray(data.adjustments) ? data.adjustments : [];
    if (adjSection && adjList) {
      if (showPay && adjs.length > 0) {
        adjSection.hidden = false;
        let aHtml = "";
        for (let i = 0; i < adjs.length; i++) {
          const a = adjs[i];
          const amt = Number(a.amount) || 0;
          aHtml += '<div class="emp-log-item">' +
            '<div class="emp-log-top">' +
              "<strong>" + escHtml(a.type || "Kh\u00e1c") + "</strong>" +
              '<strong class="tabular" style="color:' + (amt >= 0 ? "var(--ok-fg)" : "var(--danger-fg)") + '">' + escHtml(formatSignedVnd(amt)) + "</strong>" +
            "</div>" +
            '<div class="emp-log-sub"><span>' + escHtml(formatDisplayDate(a.date)) + "</span>" + (a.note ? ("<span>\u2022 " + escHtml(a.note) + "</span>") : "") + "</div>" +
          "</div>";
        }
        adjList.innerHTML = aHtml;
      } else {
        adjSection.hidden = true;
        adjList.innerHTML = "";
      }
    }

    const logsEl = $("emp-logs-list");
    if (logsEl) {
      const logs = Array.isArray(data.logs) ? data.logs : [];
      if (logs.length === 0) {
        logsEl.innerHTML = '<div class="emp-empty-box">Ch\u01b0a c\u00f3 l\u01b0\u1ee3t ch\u1ea5m c\u00f4ng n\u00e0o trong k\u1ef3 n\u00e0y.</div>';
      } else {
        let lHtml = "";
        for (let i = 0; i < logs.length; i++) {
          const lg = logs[i];
          const isOut = String(lg.type || "").indexOf("Ra") !== -1;
          const badgeCls = isOut ? "pill-neutral" : "pill-ok";
          const hrsText = lg.hours > 0 ? (" \u2022 " + formatHours(lg.hours)) : "";
          const lateText = (lg.lateMin > 0 && String(lg.status || "").indexOf("Tr\u1ec5") === -1) ? (" \u2022 Tr\u1ec5 " + lg.lateMin + "p") : "";
          const editTag = lg.edited ? '<span class="pill pill-warn">\u0110\u00e3 s\u1eeda gi\u1edd</span>' : "";
          const estTag = lg.estimatedTime ? '<span class="pill pill-warn">Gi\u1edd \u01b0\u1edbc t\u00ednh</span>' : "";
          lHtml += '<div class="emp-log-item">' +
            '<div class="emp-log-top">' +
              '<span class="emp-log-time tabular">' + escHtml((lg.dateDisplay || "") + " \u2022 " + (lg.timeDisplay || "")) + "</span>" +
              '<span class="pill ' + badgeCls + '">' + escHtml(lg.type || "Qu\u1eb9t") + "</span>" +
            "</div>" +
            '<div class="emp-log-sub">' +
              (lg.shift ? ("<span>" + escHtml(lg.shift) + "</span>") : "") +
              "<span>" + escHtml((lg.status || "") + hrsText + lateText) + "</span>" +
              editTag + estTag +
            "</div>" +
            (lg.note ? ('<div class="emp-log-note">' + escHtml(lg.note) + "</div>") : "") +
          "</div>";
        }
        logsEl.innerHTML = lHtml;
      }
    }
  }

  async function loadEmployeePortal() {
    if (!state.empMode || !state.empMode.url) return;
    const btnRefresh = $("btn-emp-refresh");
    const btnRetry = $("btn-emp-retry");
    setBtnLoading(btnRefresh, true);
    setBtnLoading(btnRetry, true);
    const res = await callEmployeeApi(state.empMode.url, state.empMode.uid, state.empMode.token);
    setBtnLoading(btnRefresh, false);
    setBtnLoading(btnRetry, false);
    if (!res.ok) {
      renderEmployeePortalError(res.message);
      return;
    }
    renderEmployeePortal(res.data || {});
  }

  async function fetchEmployeeLink(uid, rotate, btn) {
    const clean = cleanUid(uid);
    if (!clean) return "";
    if (state.busy.has("emp_tok_" + clean)) return "";
    state.busy.add("emp_tok_" + clean);
    setBtnLoading(btn, true);
    const res = await callApi("appGetEmployeeToken", { uid: clean, rotate: Boolean(rotate) });
    setBtnLoading(btn, false);
    state.busy.delete("emp_tok_" + clean);
    if (!res.ok || !res.data || !res.data.token) {
      showToast(res.message || "Kh\u00f4ng t\u1ea1o \u0111\u01b0\u1ee3c link xem c\u00f4ng.", "err");
      return "";
    }
    return buildEmpPortalLink(clean, res.data.token);
  }

  async function shareEmployeeLink(staffName, link) {
    if (!link) return;
    const storeName = (state.dashboard && state.dashboard.settings && state.dashboard.settings.storeName)
      ? state.dashboard.settings.storeName
      : "5B Ch\u1ea5m C\u00f4ng";
    const text = "Link xem gi\u1edd c\u00f4ng & l\u01b0\u01a1ng c\u1ee7a " + (staffName || "b\u1ea1n") + " t\u1ea1i " + storeName + " (kh\u00f4ng c\u1ea7n c\u00e0i app):";
    if (navigator.share) {
      try {
        await navigator.share({ title: storeName + " - Xem c\u00f4ng", text: text, url: link });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    const ok = await copyTextSafe(text + "\n" + link);
    showToast(ok ? "\u0110\u00e3 ch\u00e9p link \u0111\u1ec3 d\u00e1n g\u1eedi Zalo cho nh\u00e2n vi\u00ean." : "Kh\u00f4ng ch\u00e9p \u0111\u01b0\u1ee3c link.", ok ? "ok" : "err");
  }

  async function openEmployeeQrModal(uid, staffName, btn) {
    const link = await fetchEmployeeLink(uid, false, btn);
    if (!link) return;
    state.empQrLink = link;
    state.empQrStaffName = staffName || uid;
    const subEl = $("emp-qr-sub");
    if (subEl) {
      subEl.textContent = "\u0110\u01b0a " + state.empQrStaffName + " qu\u00e9t b\u1eb1ng camera \u0111i\u1ec7n tho\u1ea1i \u0111\u1ec3 xem gi\u1edd c\u00f4ng & l\u01b0\u01a1ng c\u1ee7a ri\u00eang m\u00ecnh.";
    }
    const qrBox = $("emp-qr-svg");
    if (qrBox) {
      try { qrBox.innerHTML = renderQrSvg(link, 2); } catch (e) { qrBox.innerHTML = ""; }
    }
    openModal("modal-emp-qr");
  }

  async function rotateEmployeeLink(uid, btn) {
    const clean = cleanUid(uid);
    if (!clean) return;
    const dlg = await showAppDialog({
      title: "\u0110\u1ed5i link xem c\u00f4ng",
      message: "Link c\u0169 \u0111\u00e3 g\u1eedi cho nh\u00e2n vi\u00ean s\u1ebd b\u1ecb h\u1ee7y ngay l\u1eadp t\u1ee9c v\u00e0 c\u1ea7n g\u1eedi l\u1ea1i link m\u1edbi.",
      confirmText: "\u0110\u1ed5i link",
      tone: "primary"
    });
    if (!dlg.confirmed) return;
    const link = await fetchEmployeeLink(clean, true, btn);
    if (!link) return;
    state.empQrLink = link;
    showToast("\u0110\u00e3 t\u1ea1o link m\u1edbi (link c\u0169 \u0111\u00e3 b\u1ecb v\u00f4 hi\u1ec7u h\u00f3a).", "ok");
    await shareEmployeeLink($("stf-name") ? $("stf-name").value.trim() : clean, link);
  }

  // ==================== VIEW / AUTH SWITCHING ====================
  function showSplash(statusText) {
    const splashView = $("view-splash");
    const authView = $("view-auth");
    const empView = $("view-emp");
    const appShell = $("app-shell");
    if (splashView) splashView.hidden = false;
    if (authView) authView.hidden = true;
    if (empView) empView.hidden = true;
    if (appShell) appShell.hidden = true;
    const stEl = $("splash-status");
    if (stEl && statusText) stEl.textContent = statusText;
  }

  function showAuthScreen(errMsg, openManual) {
    stopAutoSync();
    const splashView = $("view-splash");
    const authView = $("view-auth");
    const empView = $("view-emp");
    const appShell = $("app-shell");
    if (splashView) splashView.hidden = true;
    if (authView) authView.hidden = false;
    if (empView) empView.hidden = true;
    if (appShell) appShell.hidden = true;
    const errEl = $("auth-error");
    if (errEl) errEl.textContent = errMsg || "";
    const detailsEl = $("auth-manual-details");
    if (detailsEl) {
      detailsEl.open = Boolean(openManual);
    }
  }

  function cleanUid(raw) {
    return String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function parseQuickLoginString(raw) {
    const s = String(raw || "").trim();
    if (!s) return { error: "Vui l\u00f2ng d\u00e1n link \u0111\u0103ng nh\u1eadp nhanh (#cfg=...)." };
    let payload = s;
    const m = /(?:^|[#&?])cfg=([^&\s]+)/.exec(s);
    if (m) {
      payload = m[1];
    } else if (/^https?:\/\//i.test(s)) {
      return { error: "Link ch\u01b0a c\u00f3 ph\u1ea7n #cfg=... H\u00e3y ch\u00e9p \u0111\u1ea7y \u0111\u1ee7 t\u1eeb m\u1ee5c \u0110\u0103ng nh\u1eadp m\u00e1y kh\u00e1c." };
    }
    try {
      const decoded = decodeBase64Flexible(payload);
      const sep = decoded.indexOf("|");
      if (sep <= 0) return { error: "Link \u0111\u0103ng nh\u1eadp kh\u00f4ng \u0111\u00fang \u0111\u1ecbnh d\u1ea1ng." };
      const url = decoded.slice(0, sep).trim();
      const key = decoded.slice(sep + 1).trim();
      if (!isValidHttpUrl(url)) {
        return { error: "\u0110\u01b0\u1eddng d\u1eabn trong link kh\u00f4ng h\u1ee3p l\u1ec7." };
      }
      if (!key) {
        return { error: "M\u00e3 kh\u00f3a trong link \u0111ang tr\u1ed1ng." };
      }
      return { url: url, key: key };
    } catch (err) {
      return { error: "Kh\u00f4ng \u0111\u1ecdc \u0111\u01b0\u1ee3c link \u0111\u0103ng nh\u1eadp nhanh. H\u00e3y ch\u00e9p l\u1ea1i ho\u1eb7c qu\u00e9t QR." };
    }
  }

  async function submitQuickLogin(rawInput) {
    const raw = String(rawInput !== undefined ? rawInput : ($("auth-quick-link") ? $("auth-quick-link").value : "")).trim();
    const parsed = parseQuickLoginString(raw);
    if (parsed.error) {
      showAuthScreen(parsed.error, false);
      return false;
    }
    return await validateAndConnect(parsed.url, parsed.key, true);
  }

  function showAppShell() {
    const splashView = $("view-splash");
    const authView = $("view-auth");
    const empView = $("view-emp");
    const appShell = $("app-shell");
    if (splashView) splashView.hidden = true;
    if (authView) authView.hidden = true;
    if (empView) empView.hidden = true;
    if (appShell) appShell.hidden = false;
    const errEl = $("auth-error");
    if (errEl) errEl.textContent = "";
    startAutoSync();
  }

  function setAuthSubmitting(loading) {
    const btnQuick = $("btn-auth-quick");
    if (btnQuick) {
      setBtnLoading(btnQuick, loading);
      const sp = btnQuick.querySelector("span");
      if (sp) sp.textContent = loading ? "\u0110ang k\u1ebft n\u1ed1i..." : "V\u00e0o qu\u00e1n ngay";
    }
    const btn = $("btn-auth-submit");
    if (btn) {
      setBtnLoading(btn, loading);
      const span = btn.querySelector("span");
      if (span) span.textContent = loading ? "\u0110ang k\u1ebft n\u1ed1i..." : "K\u1ebft n\u1ed1i th\u1ee7 c\u00f4ng";
    }
  }

  async function validateAndConnect(url, key, isQrFlow) {
    let cleanUrl = String(url || "").trim();
    let cleanKey = String(key || "").trim();

    // If user accidentally pasted a #cfg=... quick login link into the URL box, decode it automatically!
    if (!isQrFlow && /cfg=/.test(cleanUrl)) {
      const parsed = parseQuickLoginString(cleanUrl);
      if (parsed.url && parsed.key) {
        cleanUrl = parsed.url;
        cleanKey = parsed.key;
        isQrFlow = true;
      }
    }

    if (cleanUrl.indexOf("docs.google.com/spreadsheets") !== -1) {
      showAuthScreen("\u0110\u00e2y l\u00e0 link Google Sheets, kh\u00f4ng ph\u1ea3i Web App URL (/exec).", !isQrFlow);
      return false;
    }
    if (!isValidHttpUrl(cleanUrl)) {
      showAuthScreen("Vui l\u00f2ng nh\u1eadp \u0111\u01b0\u1eddng d\u1eabn Web App URL h\u1ee3p l\u1ec7 (https://.../exec).", !isQrFlow);
      return false;
    }
    if (!cleanKey) {
      showAuthScreen("Vui l\u00f2ng nh\u1eadp m\u00e3 kh\u00f3a qu\u1ea3n l\u00fd.", !isQrFlow);
      return false;
    }

    setAuthSubmitting(true);
    $("auth-error").textContent = "";
    const res = await callApi("appGetDashboard", {}, {
      url: cleanUrl,
      key: cleanKey,
      overrideCreds: true
    });
    setAuthSubmitting(false);

    if (!res.ok) {
      const authUrlEl = $("auth-url");
      if (authUrlEl && !authUrlEl.value && !isQrFlow) authUrlEl.value = cleanUrl;
      showAuthScreen((isQrFlow ? "M\u00e3 QR/Link kh\u00f4ng k\u1ebft n\u1ed1i \u0111\u01b0\u1ee3c: " : "") + res.message, !isQrFlow);
      return false;
    }

    // Only persist after appGetDashboard verifies credentials
    saveAuth(cleanUrl, cleanKey);
    try { localStorage.removeItem(LS.PENDING_KEY); } catch (e) {}
    const qlEl = $("auth-quick-link");
    if (qlEl) qlEl.value = "";

    applyDashboardData(res.data);
    setSettingsDirty(false);
    showAppShell();
    showToast("\u0110\u00e3 k\u1ebft n\u1ed1i & l\u01b0u phi\u00ean tr\u00ean m\u00e1y n\u00e0y", "ok");

    // Background load remaining tabs
    Promise.all([
      loadLogs(true, true),
      loadPayroll(true)
    ]);
    return true;
  }

  // ==================== IN-APP CONFIRM / PROMPT DIALOG ====================
  function showAppDialog(opts) {
    const o = opts || {};
    const bd = $("confirm-backdrop");
    const dlg = $("modal-confirm");
    if (!bd || !dlg) return Promise.resolve({ confirmed: false, checked: false, value: "" });
    if (state.confirmResolver) {
      const prev = state.confirmResolver;
      state.confirmResolver = null;
      prev({ confirmed: false, checked: false, value: "" });
    }

    const titleEl = $("confirm-title");
    const msgEl = $("confirm-msg");
    const checkWrap = $("confirm-check-wrap");
    const checkEl = $("confirm-check");
    const checkLbl = $("confirm-check-label");
    const inputWrap = $("confirm-input-wrap");
    const inputEl = $("confirm-input");
    const okBtn = $("btn-confirm-ok");
    const cancelBtn = $("btn-confirm-cancel");

    if (titleEl) titleEl.textContent = o.title || "X\u00e1c nh\u1eadn";
    if (msgEl) msgEl.textContent = o.message || "";

    if (checkWrap && checkEl && checkLbl) {
      if (o.checkboxLabel) {
        checkWrap.hidden = false;
        checkLbl.textContent = o.checkboxLabel;
        checkEl.checked = Boolean(o.checkboxChecked);
      } else {
        checkWrap.hidden = true;
        checkEl.checked = false;
      }
    }

    state.confirmPromptWord = o.promptWord ? String(o.promptWord).trim().toUpperCase() : "";
    if (inputWrap && inputEl) {
      if (o.promptWord) {
        inputWrap.hidden = false;
        inputEl.value = "";
        inputEl.placeholder = o.promptPlaceholder || ("Nh\u1eadp " + o.promptWord);
      } else {
        inputWrap.hidden = true;
        inputEl.value = "";
      }
    }

    if (cancelBtn) cancelBtn.textContent = o.cancelText || "H\u1ee7y";
    if (okBtn) {
      okBtn.textContent = o.confirmText || "X\u00e1c nh\u1eadn";
      okBtn.className = "btn " + (o.tone === "danger" ? "btn-danger" : "btn-primary");
      okBtn.disabled = Boolean(state.confirmPromptWord);
    }

    bd.hidden = false;
    dlg.hidden = false;
    if (o.promptWord && inputEl) {
      setTimeout(function () { try { inputEl.focus(); } catch (e) {} }, 40);
    }

    return new Promise(function (resolve) {
      state.confirmResolver = resolve;
    });
  }

  function resolveAppDialog(confirmed) {
    const bd = $("confirm-backdrop");
    const dlg = $("modal-confirm");
    const checkEl = $("confirm-check");
    const inputEl = $("confirm-input");
    const checked = Boolean(checkEl && checkEl.checked);
    const val = inputEl ? String(inputEl.value || "").trim() : "";
    if (confirmed && state.confirmPromptWord && val.toUpperCase() !== state.confirmPromptWord) {
      return;
    }
    if (bd) bd.hidden = true;
    if (dlg) dlg.hidden = true;
    state.confirmPromptWord = "";
    const res = state.confirmResolver;
    state.confirmResolver = null;
    if (res) res({ confirmed: Boolean(confirmed), checked: checked, value: val });
  }

  // ==================== VIETNAMESE dd/MM/yyyy & 24h HH:mm HELPERS ====================
  function formatYmdToVn(ymd) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || "").trim());
    return m ? (m[3] + "/" + m[2] + "/" + m[1]) : "";
  }

  function syncVnDateInput(inp) {
    if (!inp) return;
    const wrap = inp.closest ? inp.closest(".vn-date-wrap") : null;
    if (!wrap) return;
    const lbl = wrap.querySelector("[data-vn-date-label]");
    if (!lbl) return;
    const vn = formatYmdToVn(inp.value);
    if (vn) {
      lbl.textContent = vn;
      lbl.classList.remove("is-placeholder");
    } else {
      lbl.textContent = lbl.getAttribute("data-placeholder") || "dd/mm/yyyy";
      lbl.classList.add("is-placeholder");
    }
  }

  function syncAllVnDateInputs() {
    const list = document.querySelectorAll(".vn-date-native");
    for (let i = 0; i < list.length; i++) syncVnDateInput(list[i]);
  }

  function buildTime24Options(maxVal, step, selectedVal) {
    const pad2 = function (n) { return ("0" + n).slice(-2); };
    const sel = Number(selectedVal);
    const vals = [];
    for (let v = 0; v <= maxVal; v += (step || 1)) vals.push(v);
    if (isFinite(sel) && sel >= 0 && sel <= maxVal && vals.indexOf(sel) === -1) {
      vals.push(sel);
      vals.sort(function (a, b) { return a - b; });
    }
    let html = "";
    for (let i = 0; i < vals.length; i++) {
      const s = pad2(vals[i]);
      html += '<option value="' + s + '"' + (vals[i] === sel ? " selected" : "") + ">" + s + "</option>";
    }
    return html;
  }

  function initDatetime24Selects() {
    const pairs = [
      ["man-hh", "man-mm"],
      ["lb-edit-hh", "lb-edit-mm"]
    ];
    for (let i = 0; i < pairs.length; i++) {
      const hhEl = $(pairs[i][0]);
      const mmEl = $(pairs[i][1]);
      if (hhEl && !hhEl.options.length) hhEl.innerHTML = buildTime24Options(23, 1, 8);
      if (mmEl && !mmEl.options.length) mmEl.innerHTML = buildTime24Options(59, 1, 0);
    }
  }

  function setVnDatetime(prefix, dtLocalStr) {
    const dateEl = $(prefix + "-date");
    const hhEl = $(prefix + "-hh");
    const mmEl = $(prefix + "-mm");
    const hiddenEl = $(prefix === "man" ? "man-time" : "lb-edit-time");
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(String(dtLocalStr || "").trim());
    if (m) {
      if (dateEl) dateEl.value = m[1];
      if (hhEl) hhEl.value = m[2];
      if (mmEl) mmEl.value = m[3];
      if (hiddenEl) hiddenEl.value = m[1] + "T" + m[2] + ":" + m[3];
    } else {
      if (dateEl) dateEl.value = "";
      if (hiddenEl) hiddenEl.value = "";
    }
    syncVnDateInput(dateEl);
  }

  function syncVnDatetimeHidden(prefix) {
    const dateEl = $(prefix + "-date");
    const hhEl = $(prefix + "-hh");
    const mmEl = $(prefix + "-mm");
    const hiddenEl = $(prefix === "man" ? "man-time" : "lb-edit-time");
    if (!hiddenEl) return;
    const d = dateEl ? String(dateEl.value || "").trim() : "";
    const h = hhEl ? String(hhEl.value || "00").trim() : "00";
    const mn = mmEl ? String(mmEl.value || "00").trim() : "00";
    hiddenEl.value = d ? (d + "T" + h + ":" + mn) : "";
    syncVnDateInput(dateEl);
  }

  // ==================== MODAL STACK MANAGER ====================
  function syncModalBodyLock() {
    const backdrop = $("modal-backdrop");
    const hasOpen = state.modalStack.length > 0;
    if (backdrop) backdrop.hidden = !hasOpen;
    document.body.classList.toggle("has-modal", hasOpen);
  }

  function openModal(id) {
    const el = $(id);
    if (!el) return;
    const idx = state.modalStack.indexOf(id);
    if (idx !== -1) state.modalStack.splice(idx, 1);
    state.modalStack.push(id);
    el.hidden = false;
    syncModalBodyLock();
  }

  function closeModal(id) {
    const targetId = id || state.modalStack[state.modalStack.length - 1];
    if (!targetId) return;
    const el = $(targetId);
    if (el) el.hidden = true;
    const idx = state.modalStack.indexOf(targetId);
    if (idx !== -1) state.modalStack.splice(idx, 1);
    syncModalBodyLock();

    if (targetId === "modal-lightbox") {
      state.lightboxEventId = "";
    } else if (targetId === "modal-payslip") {
      state.payslipUid = "";
    } else if (targetId === "modal-staff") {
      state.editingStaffUid = "";
      state.editingStaffSavedActive = false;
      state.pendingAvatarB64 = null;
    }
  }

  function closeAllModals() {
    const all = state.modalStack.slice();
    for (let i = 0; i < all.length; i++) {
      const el = $(all[i]);
      if (el) el.hidden = true;
    }
    state.modalStack = [];
    state.lightboxEventId = "";
    state.payslipUid = "";
    state.editingStaffUid = "";
    state.editingStaffSavedActive = false;
    state.pendingAvatarB64 = null;
    syncModalBodyLock();
  }

  // ==================== STAFF LOOKUP HELPERS ====================
  function getMergedStaffList() {
    const map = {};
    const activeMap = {};
    const order = [];
    const push = function (uid, name, active) {
      const u = String(uid || "").trim().toUpperCase();
      if (!u) return;
      const n = String(name || "").trim() || ("NV " + u);
      if (!map[u]) {
        map[u] = n;
        activeMap[u] = active !== false;
        order.push(u);
      } else {
        if (n && n.toUpperCase() !== ("NV " + u)) map[u] = n;
        if (active !== undefined) activeMap[u] = active !== false;
      }
    };
    if (state.dashboard && Array.isArray(state.dashboard.staffList)) {
      for (let i = 0; i < state.dashboard.staffList.length; i++) {
        const s = state.dashboard.staffList[i];
        push(s.uid, s.name, s.active);
      }
    }
    if (state.payroll && Array.isArray(state.payroll.items)) {
      for (let i = 0; i < state.payroll.items.length; i++) {
        const it = state.payroll.items[i];
        const isActive = String(it.status || "").indexOf("T\u1ea1m ngh\u1ec9") === -1;
        push(it.uid, it.name, isActive);
      }
    }
    return order.map(function (u) {
      return { uid: u, name: map[u], active: activeMap[u] !== false };
    });
  }

  function getStaffName(uid) {
    const u = String(uid || "").trim().toUpperCase();
    if (!u) return "";
    const list = getMergedStaffList();
    for (let i = 0; i < list.length; i++) {
      if (list[i].uid === u) return list[i].name;
    }
    return u;
  }

  function populateStaffSelects() {
    const list = getMergedStaffList();

    // Tab 2 filter select
    const filterSel = $("log-staff-filter");
    if (filterSel) {
      const prev = state.logStaffUid || filterSel.value || "";
      let html = '<option value="">T\u1ea5t c\u1ea3 nh\u00e2n vi\u00ean</option>';
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        const tag = s.active === false ? " (T\u1ea1m ngh\u1ec9)" : "";
        html += '<option value="' + escHtml(s.uid) + '">' + escHtml(s.name + " (" + s.uid + ")" + tag) + "</option>";
      }
      filterSel.innerHTML = html;
      filterSel.value = prev;
      if (filterSel.value !== prev) {
        filterSel.value = "";
        state.logStaffUid = "";
      }
    }

    // Manual checkin select (prioritize active staff only)
    const manSel = $("man-uid");
    if (manSel) {
      const prevMan = manSel.value || "";
      const activeList = list.filter(function (s) { return s.active !== false; });
      const targetList = activeList.length > 0 ? activeList : list;
      if (targetList.length === 0) {
        manSel.innerHTML = '<option value="">Ch\u01b0a c\u00f3 nh\u00e2n vi\u00ean</option>';
      } else {
        let htmlMan = "";
        for (let i = 0; i < targetList.length; i++) {
          const s = targetList[i];
          htmlMan += '<option value="' + escHtml(s.uid) + '">' + escHtml(s.name + " (" + s.uid + ")") + "</option>";
        }
        manSel.innerHTML = htmlMan;
        if (prevMan) manSel.value = prevMan;
      }
    }
  }

  function normalizeSearchVi(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\u0111/g, "d")
      .replace(/\u0110/g, "D")
      .toLowerCase()
      .trim();
  }

  function bankLogoHtml(bank) {
    if (!bank) return "";
    const url = "https://api.vietqr.io/img/" + encodeURIComponent(bank.code) + ".png";
    const mono = String(bank.code || "").slice(0, 4).toUpperCase();
    return '<img src="' + escHtml(url) + '" alt="' + escHtml(bank.short) + '" loading="lazy" data-bank-mono="' + escHtml(mono) + '" data-bank-color="' + escHtml(bank.color || "#2563EB") + '">';
  }

  function handleBankLogoError(ev) {
    const img = ev.target;
    if (!img || img.tagName !== "IMG") return;
    const mono = img.getAttribute("data-bank-mono");
    if (!mono || !img.parentNode) return;
    const pill = document.createElement("span");
    pill.className = "bank-mono-pill";
    pill.style.background = img.getAttribute("data-bank-color") || "#2563EB";
    pill.textContent = mono;
    img.parentNode.replaceChild(pill, img);
  }

  function renderSelectedBankTrigger(binRaw) {
    const bin = String(binRaw || "").replace(/[^\d]/g, "");
    const inp = $("stf-bank-bin");
    const logoEl = $("stf-bank-logo");
    const lblEl = $("stf-bank-label");
    const clearBtn = $("btn-clear-bank");
    if (inp) inp.value = bin;
    const bank = bin ? BANK_BY_BIN[bin] : null;
    if (bank) {
      if (logoEl) logoEl.innerHTML = bankLogoHtml(bank);
      if (lblEl) {
        lblEl.textContent = bank.name;
        lblEl.classList.remove("is-placeholder");
      }
      if (clearBtn) clearBtn.hidden = false;
    } else if (bin) {
      if (logoEl) logoEl.innerHTML = "";
      if (lblEl) {
        lblEl.textContent = "Ng\u00e2n h\u00e0ng kh\u00e1c (" + bin + ")";
        lblEl.classList.remove("is-placeholder");
      }
      if (clearBtn) clearBtn.hidden = false;
    } else {
      if (logoEl) logoEl.innerHTML = "";
      if (lblEl) {
        lblEl.textContent = "Ch\u1ecdn ng\u00e2n h\u00e0ng...";
        lblEl.classList.add("is-placeholder");
      }
      if (clearBtn) clearBtn.hidden = true;
    }
  }

  function renderBankGrid(query) {
    const grid = $("bank-grid");
    if (!grid) return;
    const q = normalizeSearchVi(query);
    const curBin = $("stf-bank-bin") ? String($("stf-bank-bin").value || "").trim() : "";
    const list = q
      ? VN_BANKS.filter(function (b) {
          const hay = normalizeSearchVi(b.short + " " + b.name + " " + b.code + " " + b.keys);
          return hay.indexOf(q) !== -1;
        })
      : VN_BANKS;
    if (list.length === 0) {
      grid.innerHTML = '<div class="bank-grid-empty">Kh\u00f4ng t\u00ecm th\u1ea5y ng\u00e2n h\u00e0ng ph\u00f9 h\u1ee3p.</div>';
      return;
    }
    let html = "";
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const selCls = b.bin === curBin ? " is-selected" : "";
      html += '<button type="button" class="bank-tile' + selCls + '" data-bank-bin="' + escHtml(b.bin) + '">' +
        '<span class="bank-tile-logo">' + bankLogoHtml(b) + "</span>" +
        '<span class="bank-tile-name">' + escHtml(b.short) + "</span>" +
      "</button>";
    }
    grid.innerHTML = html;
  }

  function openBankPickerModal() {
    const sInp = $("bank-search-input");
    if (sInp) sInp.value = "";
    renderBankGrid("");
    openModal("modal-bank-picker");
    if (sInp && typeof window !== "undefined" && window.innerWidth >= 900) {
      window.setTimeout(function () {
        try { sInp.focus(); } catch (e) {}
      }, 50);
    }
  }

  // ==================== STATUS PILL HELPER ====================
  function statusPillInfo(rawStatus, rawFlag, approved) {
    const clean = cleanServerText(rawStatus);
    const hasUnapprovedFlag = Boolean(rawFlag && !approved);
    if (hasUnapprovedFlag) {
      return { cls: "pill-violet", text: cleanServerText(rawFlag) || "C\u1ea7n ki\u1ec3m tra m\u1eb7t" };
    }
    if (clean.indexOf("Tr\u1ec5") !== -1) {
      return { cls: "pill-danger", text: clean };
    }
    if (clean.indexOf("Thi\u1ebfu") !== -1) {
      return { cls: "pill-warn", text: clean };
    }
    if (clean.indexOf("\u0110ang l\u00e0m") !== -1) {
      return { cls: "pill-blue", text: clean };
    }
    if (clean.indexOf("\u0110\u00fang gi\u1edd") !== -1) {
      return { cls: "pill-ok", text: clean };
    }
    if (clean.indexOf("\u0110\u00e3 tan ca") !== -1) {
      return { cls: "pill-neutral", text: clean };
    }
    return { cls: "pill-neutral", text: clean || "--" };
  }

  // ==================== HEADER & TAB 1: DASHBOARD ====================
  function applyDashboardData(d) {
    if (!d || typeof d !== "object") return;
    state.dashboard = d;
    state.lastSyncAt.dashboard = Date.now();

    if (Array.isArray(d.inShift)) {
      for (let i = 0; i < d.inShift.length; i++) {
        rememberAvatar(d.inShift[i].uid, d.inShift[i].avatar);
      }
    }
    if (Array.isArray(d.pendingPhotos)) {
      for (let i = 0; i < d.pendingPhotos.length; i++) {
        rememberImg(d.pendingPhotos[i].eventId, d.pendingPhotos[i].img);
      }
    }
    if (Array.isArray(d.unnamedCards)) {
      for (let i = 0; i < d.unnamedCards.length; i++) {
        rememberAvatar(d.unnamedCards[i].uid, d.unnamedCards[i].avatar);
      }
    }

    saveJsonCache(LS.CACHE_DASH, stripDashboardForCache(d));
    populateStaffSelects();
    renderHeader();
    renderStoreAvatar();
    renderToday();
    renderNavBadges();
    renderStaffPendingCards();
    populateSettingsTab(true);
  }

  function storeInitialsOf(name) {
    const cleaned = cleanServerText(name || "").replace(/\b(quan|tiem|cafe|ca phe|coffee|tea|tra sua|cua hang)\b/gi, "").trim();
    const src = cleaned || cleanServerText(name || "") || "5B";
    const parts = src.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return src.slice(0, 2).toUpperCase();
  }

  function applyThemePref(pref) {
    const valid = (pref === "light" || pref === "dark" || pref === "system") ? pref : "system";
    try { localStorage.setItem(LS.THEME, valid); } catch (e) {}
    const sysDark = Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const isDark = valid === "dark" || (valid === "system" && sysDark);
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    document.documentElement.dataset.themePref = valid;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0F172A" : "#FFFFFF");

    const seg = $("seg-theme");
    if (seg) {
      const btns = seg.querySelectorAll("[data-theme-pref]");
      for (let i = 0; i < btns.length; i++) {
        const active = btns[i].getAttribute("data-theme-pref") === valid;
        btns[i].classList.toggle("is-active", active);
        btns[i].classList.toggle("active", active);
      }
    }
  }

  function renderStoreAvatar() {
    const d = state.dashboard;
    const storeName = (d && d.storeName) ? d.storeName : "5B Ch\u1ea5m C\u00f4ng";
    const mono = storeInitialsOf(d && d.storeName ? d.storeName : "5B");
    let logoUri = "";
    if (state.pendingStoreLogoB64 !== undefined) {
      logoUri = safeImageUri(state.pendingStoreLogoB64);
    } else if (d && d.storeLogo) {
      logoUri = safeImageUri(d.storeLogo);
    }

    const navAv = $("nav-store-avatar");
    const navImg = $("nav-store-logo-img");
    const setAv = $("set-store-avatar");
    const setImg = $("set-store-logo-img");
    const clearLogoBtn = $("btn-store-logo-clear");
    const splashImg = $("splash-logo-img");
    const splashSvg = $("splash-brand-svg");
    const profName = $("set-profile-name");
    const profSub = $("set-profile-sub");
    const splashTitle = $("splash-title");

    if (navAv) {
      navAv.textContent = mono;
      navAv.hidden = Boolean(logoUri);
    }
    if (navImg) {
      if (logoUri) { navImg.setAttribute("src", logoUri); navImg.hidden = false; }
      else { navImg.removeAttribute("src"); navImg.hidden = true; }
    }
    if (setAv) {
      setAv.textContent = mono;
      setAv.hidden = Boolean(logoUri);
    }
    if (setImg) {
      if (logoUri) { setImg.setAttribute("src", logoUri); setImg.hidden = false; }
      else { setImg.removeAttribute("src"); setImg.hidden = true; }
    }
    if (clearLogoBtn) clearLogoBtn.hidden = !logoUri;
    if (splashImg && splashSvg) {
      if (logoUri) {
        splashImg.setAttribute("src", logoUri);
        splashImg.hidden = false;
        splashSvg.style.display = "none";
      } else {
        splashImg.removeAttribute("src");
        splashImg.hidden = true;
        splashSvg.style.display = "";
      }
    }

    if (profName) profName.textContent = storeName;
    if (splashTitle && d && d.storeName) splashTitle.textContent = d.storeName;
    if (profSub) {
      if (!d) {
        profSub.textContent = "Ch\u01b0a k\u1ebft n\u1ed1i m\u00e1y";
      } else {
        const dev = d.deviceId && d.deviceId !== "Ch\u01b0a k\u1ebft n\u1ed1i" ? d.deviceId + " \u2022 " : "";
        profSub.textContent = dev + formatRelativeSync(d.lastSyncIso);
      }
    }
  }

  function renderNavBadges() {
    const d = state.dashboard;
    const todayBadge = $("badge-today");
    if (todayBadge) {
      const cnt = d
        ? ((Array.isArray(d.unnamedCards) ? d.unnamedCards.length : 0) +
           (Array.isArray(d.missingOut) ? d.missingOut.length : 0) +
           (Array.isArray(d.pendingPhotos) ? d.pendingPhotos.length : 0))
        : 0;
      todayBadge.hidden = cnt <= 0;
      todayBadge.textContent = cnt > 99 ? "99+" : String(cnt);
    }
  }

  function renderHeader() {
    const d = state.dashboard;
    const storeEl = $("hdr-store-name");
    const syncEl = $("hdr-sync-text");
    const dotEl = $("hdr-status-dot");
    const bannerEl = $("banner-offline-24h");

    if (!d) {
      if (storeEl) storeEl.textContent = "5B Ch\u1ea5m C\u00f4ng";
      if (syncEl) syncEl.textContent = "\u0110ang \u0111\u1ed3ng b\u1ed9...";
      return;
    }

    if (storeEl) storeEl.textContent = d.storeName || "Qu\u00e1n c\u1ee7a t\u00f4i";
    if (syncEl) {
      const onlinePart = d.deviceId && d.deviceId !== "Ch\u01b0a k\u1ebft n\u1ed1i"
        ? d.deviceId + " \u2022 "
        : "";
      syncEl.textContent = onlinePart + formatRelativeSync(d.lastSyncIso);
    }

    const offline24 = Boolean(d.deviceOffline24h);
    const isNetOff = typeof navigator !== "undefined" && navigator.onLine === false;
    if (dotEl) {
      dotEl.classList.toggle("is-offline", isNetOff);
      dotEl.classList.toggle("is-warn", !isNetOff && offline24);
    }
    if (bannerEl) {
      bannerEl.hidden = !offline24;
    }
  }

  function renderToday() {
    const d = state.dashboard;
    if (!d) return;

    const swipesEl = $("today-stats-swipes");
    const lateEl = $("today-stats-late");
    const stats = d.todayStats || { swipes: 0, lateCount: 0 };
    if (swipesEl) swipesEl.textContent = String(stats.swipes || 0);
    if (lateEl) lateEl.textContent = String(stats.lateCount || 0);

    // Alerts list: unnamedCards, missingOut, pendingPhotos
    const alertsEl = $("today-alerts");
    if (alertsEl) {
      let html = "";

      const unnamed = Array.isArray(d.unnamedCards) ? d.unnamedCards : [];
      for (let i = 0; i < unnamed.length; i++) {
        const c = unnamed[i];
        const avUri = getAvatarUri(c.uid, c.avatar);
        const mediaHtml = avUri
          ? '<img class="pending-enroll-avatar" src="' + escHtml(avUri) + '" alt="\u1ea2nh nh\u00e2n vi\u00ean m\u1edbi">'
          : '<div class="pending-enroll-avatar">' + SVG.user + "</div>";
        html += '<div class="pending-enroll-card">' +
          mediaHtml +
          '<div class="item-body is-clickable" data-action="name-card" data-uid="' + escHtml(c.uid) + '">' +
            '<div class="item-title">Nh\u00e2n vi\u00ean m\u1edbi ch\u1edd duy\u1ec7t</div>' +
            '<div class="item-sub tabular">' + escHtml(c.uid + (c.lastTime ? " \u2022 " + c.lastTime : "")) + "</div>" +
          "</div>" +
          '<div class="alert-actions-col">' +
            '<button type="button" class="btn btn-primary btn-xs" data-action="name-card" data-uid="' + escHtml(c.uid) + '">Nh\u1eadp h\u1ed3 s\u01a1</button>' +
            '<button type="button" class="btn btn-danger-soft btn-xs" data-action="delete-staff" data-uid="' + escHtml(c.uid) + '">X\u00f3a</button>' +
          "</div>" +
        "</div>";
      }

      const missing = Array.isArray(d.missingOut) ? d.missingOut : [];
      for (let i = 0; i < missing.length; i++) {
        const m = missing[i];
        html += '<div class="item-card">' +
          '<div class="stat-icon stat-icon-amber">' + SVG.alert + "</div>" +
          '<div class="item-body">' +
            '<div class="item-title">' + escHtml(m.name || m.uid) + "</div>" +
            '<div class="item-sub tabular">Qu\u00ean qu\u1eb9t Ra \u2022 ' + escHtml(m.time || "") + "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-secondary btn-xs" data-action="manual-for" data-uid="' + escHtml(m.uid) + '">Ch\u1ea5m b\u00f9</button>' +
        "</div>";
      }

      const photos = Array.isArray(d.pendingPhotos) ? d.pendingPhotos : [];
      for (let i = 0; i < photos.length; i++) {
        const p = photos[i];
        const imgUri = getImgUri(p.eventId, p.img);
        const flagClean = cleanServerText(p.flag) || "C\u1ea7n ki\u1ec3m tra m\u1eb7t";
        const thumbHtml = imgUri
          ? '<img class="thumb-img" src="' + escHtml(imgUri) + '" alt="\u1ea2nh c\u1ea7n ki\u1ec3m tra" data-action="open-lightbox" data-event-id="' + escHtml(p.eventId) + '">'
          : '<button type="button" class="avatar-circle" data-action="open-lightbox" data-event-id="' + escHtml(p.eventId) + '" aria-label="Xem \u1ea3nh">' + SVG.camera + "</button>";

        html += '<div class="item-card">' +
          thumbHtml +
          '<div class="item-body is-clickable" data-action="open-lightbox" data-event-id="' + escHtml(p.eventId) + '">' +
            '<div class="item-title">' + escHtml(p.name || p.uid) + "</div>" +
            '<div class="item-sub"><span class="pill pill-violet">' + escHtml(flagClean) + "</span> " + escHtml(p.time || "") + "</div>" +
          "</div>" +
          '<button type="button" class="btn btn-primary btn-xs" data-action="approve-photo" data-event-id="' + escHtml(p.eventId) + '">H\u1ee3p l\u1ec7</button>' +
        "</div>";
      }

      alertsEl.innerHTML = html || '<div class="empty-card">Kh\u00f4ng c\u00f3 vi\u1ec7c c\u1ea7n x\u1eed l\u00fd</div>';
    }

    // In-shift staff list
    const inShiftEl = $("today-in-shift");
    if (inShiftEl) {
      const list = Array.isArray(d.inShift) ? d.inShift : [];
      if (list.length === 0) {
        inShiftEl.innerHTML = '<div class="empty-card">Ch\u01b0a c\u00f3 nh\u00e2n vi\u00ean \u0111ang trong ca</div>';
      } else {
        let sHtml = "";
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          const avUri = getAvatarUri(item.uid, item.avatar);
          const avHtml = avUri
            ? '<img src="' + escHtml(avUri) + '" alt="' + escHtml(item.name) + '">'
            : escHtml(initialsOf(item.name, item.uid));
          sHtml += '<div class="item-card">' +
            '<div class="avatar-circle">' + avHtml + "</div>" +
            '<div class="item-body">' +
              '<div class="item-title">' + escHtml(item.name || item.uid) + "</div>" +
              '<div class="item-sub tabular">V\u00e0o ca l\u00fac ' + escHtml(item.time || "--") + "</div>" +
            "</div>" +
            '<div class="alert-actions-col">' +
              '<span class="pill pill-ok">\u0110ang l\u00e0m</span>' +
              '<button type="button" class="btn btn-secondary btn-xs" data-action="manual-for" data-uid="' + escHtml(item.uid) + '">Ch\u1ea5m ra</button>' +
            "</div>" +
          "</div>";
        }
        inShiftEl.innerHTML = sHtml;
      }
    }
  }

  async function loadDashboard(silent) {
    const res = await callApi("appGetDashboard", {});
    if (!res.ok) {
      if (!silent) showToast(res.message, "err");
      if (res.code === "UNAUTHORIZED") {
        showAuthScreen(res.message);
      }
      return false;
    }
    applyDashboardData(res.data);
    return true;
  }

  // ==================== TAB 2: LOGS ====================
  function mergeLogItems(existing, incoming) {
    const map = {};
    const out = [];
    const push = function (item) {
      const k = item.eventId || (item.uid + "_" + item.tsIso);
      if (map[k] !== undefined) {
        out[map[k]] = item;
      } else {
        map[k] = out.length;
        out.push(item);
      }
    };
    for (let i = 0; i < existing.length; i++) push(existing[i]);
    for (let i = 0; i < incoming.length; i++) push(incoming[i]);
    return out;
  }

  function applyLogsData(data, reset) {
    const items = Array.isArray(data.items) ? data.items : [];
    for (let i = 0; i < items.length; i++) {
      rememberImg(items[i].eventId, items[i].img);
      rememberAvatar(items[i].uid, items[i].avatar);
    }
    state.logs = reset ? items : mergeLogItems(state.logs, items);
    state.logsOffset = state.logs.length;
    state.logsTotal = Number(data.totalRows) || state.logs.length;
    state.logsHasMore = Boolean(data.hasMore);
    state.logsLoadedOnce = true;
    state.lastSyncAt.logs = Date.now();

    saveJsonCache(LS.CACHE_LOGS, stripLogsForCache(state.logs, state.logsTotal, state.logsHasMore));
    renderLogs();
  }

  function renderLogs() {
    const listEl = $("log-list");
    const moreBtn = $("btn-load-more-logs");
    if (!listEl) return;

    const filtered = state.logs;

    if (filtered.length === 0) {
      const hasAnyFilter = Boolean(state.logStaffUid || state.logFromDate || state.logToDate || state.logFilter !== "all");
      const msg = hasAnyFilter
        ? "Kh\u00f4ng c\u00f3 l\u01b0\u1ee3t ph\u00f9 h\u1ee3p b\u1ed9 l\u1ecdc"
        : "Ch\u01b0a c\u00f3 l\u01b0\u1ee3t ch\u1ea5m c\u00f4ng n\u00e0o";
      listEl.innerHTML = '<div class="empty-card">' + escHtml(msg) + "</div>";
    } else {
      let html = "";
      for (let i = 0; i < filtered.length; i++) {
        const it = filtered[i];
        const imgUri = getImgUri(it.eventId, it.img);
        const avUri = getAvatarUri(it.uid, it.avatar);
        const pill = statusPillInfo(it.status, it.flag, it.approved);
        const typeText = it.type ? it.type : "";
        const timeText = formatDisplayDateTime(it.tsIso);
        const hoursText = (it.type === "Ra" && Number(it.hours) > 0) ? formatHours(it.hours) : "";

        let mediaHtml;
        if (imgUri) {
          mediaHtml = '<img class="log-thumb" src="' + escHtml(imgUri) + '" alt="\u1ea2nh ch\u1ea5m c\u00f4ng">';
        } else if (avUri) {
          mediaHtml = '<img class="log-thumb" src="' + escHtml(avUri) + '" alt="' + escHtml(it.name) + '">';
        } else {
          mediaHtml = '<div class="log-thumb log-thumb-empty">' + (it.hasImg ? SVG.camera : escHtml(initialsOf(it.name, it.uid))) + "</div>";
        }

        const subParts = '<span class="log-time tabular">' + escHtml(timeText) + "</span>" +
          (typeText ? '<span class="log-type-tag">' + escHtml(typeText) + "</span>" : "") +
          (hoursText ? '<span class="log-hours tabular">' + escHtml(hoursText) + "</span>" : "") +
          (it.edited ? '<span class="log-tag-edited">\u0110\u00e3 s\u1eeda gi\u1edd</span>' : "") +
          (it.estimatedTime ? '<span class="log-tag-est">Gi\u1edd \u01b0\u1edbc t\u00ednh</span>' : "");

        html += '<div class="item-card log-card is-clickable" data-action="open-lightbox" data-event-id="' + escHtml(it.eventId) + '">' +
          mediaHtml +
          '<div class="log-content">' +
            '<div class="log-head">' +
              '<div class="log-name">' + escHtml(it.name || it.uid) + "</div>" +
              '<span class="pill ' + escHtml(pill.cls) + '">' + escHtml(pill.text) + "</span>" +
            "</div>" +
            '<div class="log-sub-row">' + subParts + "</div>" +
          "</div>" +
        "</div>";
      }
      listEl.innerHTML = html;
    }

    if (moreBtn) {
      moreBtn.hidden = !state.logsHasMore;
    }
    renderLogsFilterSummary();
  }

  function renderLogsFilterSummary() {
    const bar = $("logs-filter-summary");
    const txt = $("logs-filter-text");
    if (!bar || !txt) return;
    const hasFilter = Boolean(state.logFilter !== "all" || state.logStaffUid || state.logFromDate || state.logToDate);
    bar.hidden = !hasFilter;
    if (hasFilter) {
      txt.textContent = "\u0110ang hi\u1ec7n " + state.logs.length + " l\u01b0\u1ee3t" + (state.logsHasMore ? "+" : "") + " theo b\u1ed9 l\u1ecdc";
    }
  }

  function resetLogFilters() {
    state.logFilter = "all";
    state.logStaffUid = "";
    state.logFromDate = "";
    state.logToDate = "";
    if ($("log-staff-filter")) $("log-staff-filter").value = "";
    if ($("log-from-date")) {
      $("log-from-date").value = "";
      syncVnDateInput($("log-from-date"));
    }
    if ($("log-to-date")) {
      $("log-to-date").value = "";
      syncVnDateInput($("log-to-date"));
    }
    if (state.logFilterTimer) {
      window.clearTimeout(state.logFilterTimer);
      state.logFilterTimer = null;
    }
    syncLogFilterChips();
    renderLogsFilterSummary();
    loadLogs(true, false);
  }

  function addDaysYmd(ymd, deltaDays) {
    const p = String(ymd || "").split("-");
    if (p.length !== 3) return "";
    const d = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + deltaDays));
    return d.toISOString().slice(0, 10);
  }

  function syncLogFilterChips() {
    const logFilters = $("log-filters");
    if (!logFilters) return;
    const allChips = logFilters.querySelectorAll(".chip");
    for (let i = 0; i < allChips.length; i++) {
      const f = allChips[i].getAttribute("data-filter") || "all";
      const isAct = f === state.logFilter;
      allChips[i].classList.toggle("is-active", isAct);
      allChips[i].classList.toggle("active", isAct);
    }
  }

  function setLogsLoading(on) {
    const bar = $("logs-loading-bar");
    const list = $("log-list");
    if (bar) bar.hidden = !on;
    if (list) list.classList.toggle("is-loading-list", Boolean(on));
  }

  function scheduleLogFilterLoad() {
    if (state.logFilterTimer) {
      window.clearTimeout(state.logFilterTimer);
      state.logFilterTimer = null;
    }
    setLogsLoading(true);
    state.logFilterTimer = window.setTimeout(function () {
      state.logFilterTimer = null;
      loadLogs(true, false);
    }, 180);
  }

  async function loadLogs(reset, silent) {
    const reqSeq = ++state.logsReqSeq;
    const offset = reset ? 0 : state.logsOffset;
    const moreBtn = $("btn-load-more-logs");
    if (reset && !silent) {
      setLogsLoading(true);
    }
    if (!reset && moreBtn) {
      setBtnLoading(moreBtn, true);
      moreBtn.textContent = "\u0110ang t\u1ea3i...";
    }
    const payload = {
      offset: offset,
      limit: LOG_PAGE_SIZE,
      filter: state.logFilter === "7d" ? "all" : state.logFilter,
      uid: state.logStaffUid || "",
      fromDate: state.logFromDate || "",
      toDate: state.logToDate || ""
    };
    const res = await callApi("appGetLogs", payload);
    if (reqSeq !== state.logsReqSeq) return false;
    if (reset) {
      setLogsLoading(false);
    }
    if (!reset && moreBtn) {
      setBtnLoading(moreBtn, false);
      moreBtn.textContent = "Xem th\u00eam nh\u1eadt k\u00fd c\u0169";
    }
    if (!res.ok) {
      if (!silent) showToast(res.message, "err");
      return false;
    }
    applyLogsData(res.data, reset);
    return true;
  }

  // ==================== LIGHTBOX (LAZY IMAGE LOAD + APPROVE + DELETE) ====================
  function findEventRecord(eventId) {
    for (let i = 0; i < state.logs.length; i++) {
      if (state.logs[i].eventId === eventId) {
        return { source: "log", item: state.logs[i] };
      }
    }
    if (state.dashboard && Array.isArray(state.dashboard.pendingPhotos)) {
      for (let i = 0; i < state.dashboard.pendingPhotos.length; i++) {
        if (state.dashboard.pendingPhotos[i].eventId === eventId) {
          return { source: "pending", item: state.dashboard.pendingPhotos[i] };
        }
      }
    }
    return null;
  }

  function buildLightboxMetaHtml(rec, timeText, pill, noteText) {
    let html = '<div class="lb-meta-top">' +
      '<div class="lb-meta-name">' + escHtml(rec.name || rec.uid) +
        '<span class="lb-meta-uid">(' + escHtml(rec.uid) + ")</span>" +
      "</div>" +
      '<span class="pill ' + escHtml(pill.cls) + '">' + escHtml(pill.text) + "</span>" +
    "</div>" +
    '<div class="lb-meta-row">' +
      '<span class="lb-meta-label">Th\u1eddi gian</span>' +
      '<span class="lb-meta-val tabular">' + escHtml(timeText) + (rec.type ? " \u2022 " + escHtml(rec.type) : "") + "</span>" +
    "</div>";
    if (rec.flag && !rec.approved) {
      html += '<div class="lb-meta-row">' +
        '<span class="lb-meta-label">C\u1ea7n ki\u1ec3m tra</span>' +
        '<span class="lb-meta-val">' + escHtml(cleanServerText(rec.flag)) + "</span>" +
      "</div>";
    }
    if (noteText) {
      html += '<div class="lb-meta-note">' + escHtml(noteText) + "</div>";
    }
    return html;
  }

  async function openLightbox(eventId) {
    const id = String(eventId || "").trim();
    if (!id) return;
    const found = findEventRecord(id);
    if (!found) {
      showToast("Kh\u00f4ng t\u00ecm th\u1ea5y th\u00f4ng tin l\u01b0\u1ee3t ch\u1ea5m c\u00f4ng.", "err");
      return;
    }
    const rec = found.item;
    state.lightboxEventId = id;

    const photoEl = $("lb-photo");
    const photoFrame = $("lb-photo-frame");
    const photoEmptyText = document.querySelector("[data-lb-photo-empty-text]");
    const avEl = $("lb-avatar");
    const avFrame = $("lb-avatar-frame");
    const metaEl = $("lb-meta");
    const approveBtn = $("btn-lb-approve");
    const deleteBtn = $("btn-lb-delete");

    const avUri = getAvatarUri(rec.uid, rec.avatar);
    if (avEl) {
      if (avUri) avEl.setAttribute("src", avUri);
      else avEl.removeAttribute("src");
    }
    if (avFrame) avFrame.classList.toggle("has-img", Boolean(avUri));

    const existingImg = getImgUri(id, rec.img);
    if (photoEl) {
      if (existingImg) photoEl.setAttribute("src", existingImg);
      else photoEl.removeAttribute("src");
    }
    if (photoFrame) photoFrame.classList.toggle("has-img", Boolean(existingImg));

    const shouldFetchImg = !existingImg && (rec.hasImg || found.source === "pending");
    if (photoEmptyText) {
      photoEmptyText.textContent = shouldFetchImg
        ? "\u0110ang t\u1ea3i \u1ea3nh..."
        : "Ch\u01b0a c\u00f3 \u1ea3nh";
    }

    const hasFlag = Boolean(rec.flag && !rec.approved);
    const editBox = $("lb-edit-box");
    const editTimeEl = $("lb-edit-time");
    const editReasonEl = $("lb-edit-reason");
    if (editBox) editBox.hidden = true;
    if (editReasonEl) editReasonEl.value = "";
    if (editTimeEl) {
      if (rec.tsIso) {
        const p = getPartsGmt7(new Date(rec.tsIso));
        setVnDatetime("lb-edit", p ? (p.year + "-" + p.month + "-" + p.day + "T" + p.hour + ":" + p.minute) : "");
      } else if (rec.time && /^\d{2}:\d{2}/.test(String(rec.time).trim())) {
        setVnDatetime("lb-edit", getTodayYmdGmt7() + "T" + String(rec.time).trim().slice(0, 5));
      } else {
        setVnDatetime("lb-edit", "");
      }
    }
    if (approveBtn) {
      approveBtn.hidden = !hasFlag;
      approveBtn.disabled = false;
    }
    if (deleteBtn) deleteBtn.disabled = false;

    const timeText = rec.tsIso ? formatDisplayDateTime(rec.tsIso) : (rec.time || "--");
    const pill = statusPillInfo(rec.status || (hasFlag ? "C\u1ea7n ki\u1ec3m tra" : "--"), rec.flag, rec.approved);
    let baseNote = "";
    if (rec.edited && rec.note) {
      baseNote = "L\u1ecbch s\u1eed s\u1eeda gi\u1edd: " + rec.note;
    } else if (rec.estimatedTime) {
      baseNote = "Gi\u1edd \u01b0\u1edbc t\u00ednh do m\u1ea5t \u0111i\u1ec7n/m\u1ea1ng l\u00fac qu\u1eb9t \u2014 h\u00e3y ki\u1ec3m tra v\u00e0 b\u1ea5m S\u1eeda gi\u1edd n\u1ebfu c\u1ea7n.";
    } else if (rec.note) {
      baseNote = "Ghi ch\u00fa: " + rec.note;
    }
    let initNote = baseNote;
    if (!initNote) {
      if (shouldFetchImg) {
        initNote = "\u0110ang t\u1ea3i \u1ea3nh ch\u1ea5m c\u00f4ng...";
      } else if (!existingImg && !rec.hasImg && found.source === "log") {
        initNote = "L\u01b0\u1ee3t n\u00e0y kh\u00f4ng c\u00f3 \u1ea3nh ch\u1ea5m c\u00f4ng.";
      }
    }
    if (metaEl) metaEl.innerHTML = buildLightboxMetaHtml(rec, timeText, pill, initNote);

    openModal("modal-lightbox");

    // Lazy-load full image when hasImg && !img (or pending photo without inline img)
    if (shouldFetchImg) {
      const res = await callApi("appGetImage", { eventId: id });
      if (state.lightboxEventId !== id) return;
      if (res.ok && res.data && res.data.img) {
        const safe = safeImageUri(res.data.img);
        if (safe) {
          rememberImg(id, safe);
          if (photoEl) photoEl.setAttribute("src", safe);
          if (found.source === "log") rec.img = safe;
        }
      }
      const finalImg = getImgUri(id, "");
      if (photoFrame) photoFrame.classList.toggle("has-img", Boolean(finalImg));
      if (photoEmptyText && !finalImg) {
        photoEmptyText.textContent = "Kh\u00f4ng c\u00f2n \u1ea3nh";
      }
      if (metaEl) {
        const noteLine = finalImg
          ? baseNote
          : (baseNote ? (baseNote + " \u2022 \u1ea2nh \u0111\u00e3 \u0111\u01b0\u1ee3c d\u1ecdn ho\u1eb7c kh\u00f4ng l\u01b0u.") : "\u1ea2nh \u0111\u00e3 \u0111\u01b0\u1ee3c d\u1ecdn ho\u1eb7c kh\u00f4ng l\u01b0u tr\u00ean m\u00e1y ch\u1ee7.");
        metaEl.innerHTML = buildLightboxMetaHtml(rec, timeText, pill, noteLine);
      }
    }
  }

  async function approvePhotoOptimistic(eventId) {
    const id = String(eventId || "").trim();
    if (!id || state.busy.has("approve_" + id)) return;
    state.busy.add("approve_" + id);

    // Snapshot for rollback
    const prevPending = state.dashboard && Array.isArray(state.dashboard.pendingPhotos)
      ? state.dashboard.pendingPhotos.slice()
      : null;
    let targetLog = null;
    let prevLogSnap = null;
    for (let i = 0; i < state.logs.length; i++) {
      if (state.logs[i].eventId === id) {
        targetLog = state.logs[i];
        prevLogSnap = Object.assign({}, targetLog);
        break;
      }
    }

    // Optimistic update
    if (state.dashboard && Array.isArray(state.dashboard.pendingPhotos)) {
      state.dashboard.pendingPhotos = state.dashboard.pendingPhotos.filter(function (p) {
        return p.eventId !== id;
      });
      renderToday();
    }
    if (targetLog) {
      targetLog.flag = "";
      targetLog.approved = true;
      targetLog.status = "\u0110\u00fang gi\u1edd";
      renderLogs();
    }
    if (state.lightboxEventId === id) {
      closeModal("modal-lightbox");
    }

    const res = await callApi("appApprovePhoto", { eventId: id });
    state.busy.delete("approve_" + id);

    if (!res.ok) {
      // Rollback
      if (state.dashboard && prevPending) {
        state.dashboard.pendingPhotos = prevPending;
        renderToday();
      }
      if (targetLog && prevLogSnap) {
        Object.assign(targetLog, prevLogSnap);
        renderLogs();
      }
      showToast("Kh\u00f4ng duy\u1ec7t \u0111\u01b0\u1ee3c \u1ea3nh: " + res.message, "err");
      return;
    }

    if (targetLog && res.data && res.data.status) {
      targetLog.status = res.data.status;
      renderLogs();
    }
    if (state.dashboard) saveJsonCache(LS.CACHE_DASH, stripDashboardForCache(state.dashboard));
    if (state.logsLoadedOnce) saveJsonCache(LS.CACHE_LOGS, stripLogsForCache(state.logs, state.logsTotal, state.logsHasMore));
    showToast("\u0110\u00e3 x\u00e1c nh\u1eadn \u1ea3nh h\u1ee3p l\u1ec7.", "ok");
  }

  async function deleteLogFromLightbox() {
    const id = state.lightboxEventId;
    if (!id || state.busy.has("del_log_" + id)) return;
    const dlg = await showAppDialog({
      title: "X\u00f3a l\u01b0\u1ee3t ch\u1ea5m c\u00f4ng",
      message: "H\u1ec7 th\u1ed1ng s\u1ebd x\u00f3a l\u01b0\u1ee3t n\u00e0y v\u00e0 t\u1ef1 gh\u00e9p l\u1ea1i c\u00e1c ca li\u00ean quan.",
      confirmText: "X\u00f3a l\u01b0\u1ee3t",
      tone: "danger"
    });
    if (!dlg.confirmed) return;
    const btn = $("btn-lb-delete");
    state.busy.add("del_log_" + id);
    setBtnLoading(btn, true);

    const res = await callApi("appRepairFormulas", {
      mode: "delete_log",
      payload: { eventId: id }
    });

    state.busy.delete("del_log_" + id);
    setBtnLoading(btn, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    closeModal("modal-lightbox");
    showToast(res.data && res.data.summary ? res.data.summary : "\u0110\u00e3 x\u00f3a l\u01b0\u1ee3t ch\u1ea5m c\u00f4ng.", "ok");
    await Promise.all([loadDashboard(true), loadLogs(true, true), loadPayroll(true)]);
  }

  async function saveEditedLogTime() {
    const id = state.lightboxEventId;
    if (!id || state.busy.has("edit_log_" + id)) return;
    const rawVal = String($("lb-edit-time").value || "").trim();
    const isoTime = datetimeLocalToIsoGmt7(rawVal);
    if (!isoTime) {
      showToast("Vui l\u00f2ng ch\u1ecdn ng\u00e0y gi\u1edd h\u1ee3p l\u1ec7.", "err");
      return;
    }
    const reason = $("lb-edit-reason") ? String($("lb-edit-reason").value || "").trim() : "";
    if (reason.length < 2) {
      showToast("Vui l\u00f2ng nh\u1eadp l\u00fd do s\u1eeda gi\u1edd \u0111\u1ec3 \u0111\u1ea3m b\u1ea3o minh b\u1ea1ch.", "warn");
      if ($("lb-edit-reason")) $("lb-edit-reason").focus();
      return;
    }
    const btn = $("btn-lb-edit-save");
    state.busy.add("edit_log_" + id);
    setBtnLoading(btn, true);

    const res = await callApi("appEditLogTime", { eventId: id, isoTime: isoTime, note: reason });
    state.busy.delete("edit_log_" + id);
    setBtnLoading(btn, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    $("lb-edit-box").hidden = true;
    closeModal("modal-lightbox");
    showToast("\u0110\u00e3 c\u1eadp nh\u1eadt gi\u1edd ch\u1ea5m c\u00f4ng v\u00e0 gh\u00e9p l\u1ea1i ca.", "ok");
    await Promise.all([loadDashboard(true), loadLogs(true, true), loadPayroll(true)]);
  }

  // ==================== MANUAL CHECKIN ====================
  function renderManualTimeChips() {
    const box = $("man-time-chips");
    if (!box) return;
    const shifts = (state.dashboard && state.dashboard.settings && Array.isArray(state.dashboard.settings.shifts))
      ? state.dashboard.settings.shifts
      : [];
    const seen = {};
    const times = [];
    for (let i = 0; i < shifts.length && times.length < 4; i++) {
      const t = String(shifts[i].start || "").trim();
      if (/^\d{2}:\d{2}$/.test(t) && !seen[t]) {
        seen[t] = true;
        times.push(t);
      }
    }
    if (times.length === 0) {
      times.push("07:00", "12:00", "17:00", "22:00");
    }
    let html = '<button type="button" class="reason-chip" data-man-time="now">B\u00e2y gi\u1edd</button>';
    for (let i = 0; i < times.length; i++) {
      html += '<button type="button" class="reason-chip tabular" data-man-time="' + escHtml(times[i]) + '">' + escHtml(times[i]) + "</button>";
    }
    box.innerHTML = html;
  }

  function shiftDatetimeLocalMinutes(dtLocalStr, deltaMin) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(dtLocalStr || "").trim());
    if (!m) return nowDatetimeLocalGmt7();
    const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]) + deltaMin);
    const d = new Date(ms);
    const pad2 = function (n) { return ("0" + n).slice(-2); };
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate()) + "T" + pad2(d.getUTCHours()) + ":" + pad2(d.getUTCMinutes());
  }

  function openManualModal(prefillUid) {
    populateStaffSelects();
    renderManualTimeChips();
    state.reqIds.manual = genReqId("man");
    const uidSel = $("man-uid");
    const timeEl = $("man-time");
    const noteEl = $("man-note");
    if (uidSel && prefillUid) uidSel.value = String(prefillUid).toUpperCase();
    if (timeEl) setVnDatetime("man", nowDatetimeLocalGmt7());
    if (noteEl) noteEl.value = "";
    const btn = $("btn-save-manual");
    if (btn) btn.disabled = false;
    openModal("modal-manual");
  }

  async function submitManualCheckin() {
    if (state.busy.has("manual")) return;
    const uid = String($("man-uid").value || "").trim().toUpperCase();
    const rawTime = String($("man-time").value || "").trim();
    const note = String($("man-note").value || "").trim();
    if (!uid) {
      showToast("Vui l\u00f2ng ch\u1ecdn nh\u00e2n vi\u00ean.", "err");
      return;
    }
    const isoTime = datetimeLocalToIsoGmt7(rawTime);
    if (!isoTime) {
      showToast("Vui l\u00f2ng ch\u1ecdn ng\u00e0y gi\u1edd h\u1ee3p l\u1ec7.", "err");
      return;
    }
    if (!state.reqIds.manual) state.reqIds.manual = genReqId("man");

    const btn = $("btn-save-manual");
    state.busy.add("manual");
    setBtnLoading(btn, true);

    const res = await callApi("appManualCheckin", {
      uid: uid,
      isoTime: isoTime,
      note: note,
      reqId: state.reqIds.manual
    });

    state.busy.delete("manual");
    setBtnLoading(btn, false);

    if (!res.ok) {
      // Keep reqId intact so retrying deduplicates safely if the request reached server
      showToast(res.message, "err");
      return;
    }

    state.reqIds.manual = "";
    closeModal("modal-manual");
    showToast("\u0110\u00e3 ch\u1ea5m c\u00f4ng b\u00f9 cho " + getStaffName(uid) + ".", "ok");
    await Promise.all([loadDashboard(true), loadLogs(true, true), loadPayroll(true)]);
  }

  // ==================== TAB 3: PAYROLL & STAFF ====================
  function applyPayrollData(data) {
    if (!data || typeof data !== "object") return;
    if (Array.isArray(data.items)) {
      for (let i = 0; i < data.items.length; i++) {
        rememberAvatar(data.items[i].uid, data.items[i].avatar);
      }
    }
    state.payroll = data;
    state.payrollLoadedOnce = true;
    state.lastSyncAt.payroll = Date.now();
    saveJsonCache(LS.CACHE_PAYROLL, stripPayrollForCache(data));
    populateStaffSelects();
    renderPayroll();
    if (state.payslipUid) {
      renderPayslipModal(state.payslipUid);
    }
  }

  function recomputePayrollSummary() {
    if (!state.payroll || !Array.isArray(state.payroll.items)) return;
    let total = 0;
    let paidCount = 0;
    for (let i = 0; i < state.payroll.items.length; i++) {
      total += Number(state.payroll.items[i].netPay) || 0;
      if (state.payroll.items[i].paid) paidCount++;
    }
    state.payroll.totalPayroll = total;
    state.payroll.paidCount = paidCount;
    state.payroll.staffCount = state.payroll.items.length;
  }

  function renderStaffPendingCards() {
    const wrap = $("staff-pending-wrap");
    if (!wrap) return;
    const unnamed = (state.dashboard && Array.isArray(state.dashboard.unnamedCards))
      ? state.dashboard.unnamedCards
      : [];
    if (unnamed.length === 0) {
      wrap.hidden = true;
      wrap.innerHTML = "";
      return;
    }
    wrap.hidden = false;
    let html = "";
    for (let i = 0; i < unnamed.length; i++) {
      const c = unnamed[i];
      const avUri = getAvatarUri(c.uid, c.avatar);
      const mediaHtml = avUri
        ? '<img class="pending-enroll-avatar" src="' + escHtml(avUri) + '" alt="\u1ea2nh nh\u00e2n vi\u00ean m\u1edbi">'
        : '<div class="pending-enroll-avatar">' + SVG.user + "</div>";
      html += '<div class="pending-enroll-card">' +
        mediaHtml +
        '<div class="item-body is-clickable" data-action="name-card" data-uid="' + escHtml(c.uid) + '">' +
          '<div class="item-title">Th\u1ebb m\u1edbi ch\u1edd duy\u1ec7t</div>' +
          '<div class="item-sub tabular">' + escHtml(c.uid + (c.lastTime ? " \u2022 " + c.lastTime : "")) + "</div>" +
        "</div>" +
        '<div class="alert-actions-col">' +
          '<button type="button" class="btn btn-primary btn-xs" data-action="name-card" data-uid="' + escHtml(c.uid) + '">Nh\u1eadp h\u1ed3 s\u01a1</button>' +
          '<button type="button" class="btn btn-danger-soft btn-xs" data-action="delete-staff" data-uid="' + escHtml(c.uid) + '">X\u00f3a</button>' +
        "</div>" +
      "</div>";
    }
    wrap.innerHTML = html;
  }

  function renderPayroll() {
    const p = state.payroll;
    const periodEl = $("payroll-period-label");
    const totalEl = $("payroll-total");
    const progressEl = $("payroll-paid-progress");
    const payListEl = $("payroll-list");
    const stfListEl = $("staff-list");
    const addStaffBtn = $("btn-open-add-staff");
    const staffTools = $("staff-tools");

    if (addStaffBtn) addStaffBtn.hidden = state.payrollMode !== "staff";
    if (staffTools) staffTools.hidden = state.payrollMode !== "staff";
    if (payListEl) payListEl.hidden = state.payrollMode !== "payroll";
    if (stfListEl) stfListEl.hidden = state.payrollMode !== "staff";
    renderStaffPendingCards();

    if (!p) return;

    // Expired payroll period reminder banner
    const expBanner = $("banner-period-expired");
    const expText = $("banner-period-text");
    if (expBanner && state.dashboard && state.dashboard.periodEnd) {
      const todayYmd = getTodayYmdGmt7();
      const isExpired = todayYmd > String(state.dashboard.periodEnd);
      expBanner.hidden = !isExpired;
      if (isExpired && expText) {
        expText.textContent = "K\u1ef3 l\u01b0\u01a1ng \u0111\u00e3 k\u1ebft th\u00fac ng\u00e0y " + formatDisplayDate(state.dashboard.periodEnd) + ".";
      }
    }

    if (periodEl) periodEl.textContent = p.periodLabel ? ("K\u1ef3 " + p.periodLabel) : "K\u1ef3 l\u01b0\u01a1ng hi\u1ec7n t\u1ea1i";
    if (totalEl) totalEl.textContent = formatVnd(p.totalPayroll || 0);
    if (progressEl) {
      progressEl.textContent = "\u0110\u00e3 tr\u1ea3 " + (p.paidCount || 0) + "/" + (p.staffCount || 0) + " nh\u00e2n vi\u00ean";
    }

    const items = Array.isArray(p.items) ? p.items : [];
    const payFiltersEl = $("payroll-filters");
    if (payFiltersEl) {
      payFiltersEl.hidden = state.payrollMode !== "payroll";
      let paidCnt = 0;
      let unpaidCnt = 0;
      for (let i = 0; i < items.length; i++) {
        if (items[i].paid) paidCnt++;
        else unpaidCnt++;
      }
      const fBtns = payFiltersEl.querySelectorAll("[data-pay-filter]");
      for (let i = 0; i < fBtns.length; i++) {
        const f = fBtns[i].getAttribute("data-pay-filter");
        const act = f === state.payrollFilter;
        fBtns[i].classList.toggle("is-active", act);
        fBtns[i].classList.toggle("active", act);
        if (f === "all") fBtns[i].textContent = "T\u1ea5t c\u1ea3 (" + items.length + ")";
        else if (f === "unpaid") fBtns[i].textContent = "Ch\u01b0a tr\u1ea3 (" + unpaidCnt + ")";
        else if (f === "paid") fBtns[i].textContent = "\u0110\u00e3 tr\u1ea3 (" + paidCnt + ")";
      }
    }

    // Payroll mode cards
    if (payListEl) {
      const displayItems = state.payrollFilter === "unpaid"
        ? items.filter(function (it) { return !it.paid; })
        : (state.payrollFilter === "paid" ? items.filter(function (it) { return Boolean(it.paid); }) : items);
      if (displayItems.length === 0) {
        const emptyMsg = state.payrollFilter === "unpaid"
          ? "Kh\u00f4ng c\u00f3 nh\u00e2n vi\u00ean ch\u01b0a tr\u1ea3"
          : (state.payrollFilter === "paid"
              ? "Ch\u01b0a c\u00f3 nh\u00e2n vi\u00ean n\u00e0o \u0111\u01b0\u1ee3c \u0111\u00e1nh d\u1ea5u \u0111\u00e3 tr\u1ea3"
              : "Ch\u01b0a c\u00f3 d\u1eef li\u1ec7u b\u1ea3ng l\u01b0\u01a1ng");
        payListEl.innerHTML = '<div class="empty-card">' + emptyMsg + "</div>";
      } else {
        let html = "";
        for (let i = 0; i < displayItems.length; i++) {
          const it = displayItems[i];
          const avUri = getAvatarUri(it.uid, it.avatar);
          const avHtml = avUri
            ? '<img src="' + escHtml(avUri) + '" alt="' + escHtml(it.name) + '">'
            : escHtml(initialsOf(it.name, it.uid));
          const warnCount = (Number(it.lateCount) || 0) + (Number(it.missingCount) || 0) + (Number(it.flagCount) || 0);
          let pillHtml = "";
          if (it.paid) {
            pillHtml = '<span class="pill pill-ok">\u0110\u00e3 tr\u1ea3</span>';
          } else if (Number(it.wage) === 0) {
            pillHtml = '<span class="pill pill-warn">Ch\u01b0a \u0111\u1eb7t l\u01b0\u01a1ng</span>';
          } else if (warnCount > 0) {
            pillHtml = '<span class="pill pill-danger">' + warnCount + " l\u01b0u \u00fd</span>";
          } else {
            pillHtml = '<span class="pill pill-neutral">Ch\u01b0a tr\u1ea3</span>';
          }

          html += '<div class="item-card is-clickable" data-action="open-payslip" data-uid="' + escHtml(it.uid) + '">' +
            '<div class="avatar-circle">' + avHtml + "</div>" +
            '<div class="item-body">' +
              '<div class="item-title">' + escHtml(it.name || it.uid) + "</div>" +
              '<div class="item-sub tabular">' + escHtml(formatHours(it.hours) + " \u2022 " + (it.role || "Nh\u00e2n vi\u00ean")) + "</div>" +
            "</div>" +
            '<div class="item-end">' +
              '<div class="item-amount">' + escHtml(formatVnd(it.netPay)) + "</div>" +
              pillHtml +
            "</div>" +
          "</div>";
        }
        payListEl.innerHTML = html;
      }
    }

    // Staff mode cards
    if (stfListEl) {
      const q = String(state.staffSearch || "").trim().toLowerCase();
      const filteredStaff = q
        ? items.filter(function (it) {
            return String(it.name || "").toLowerCase().indexOf(q) !== -1 ||
                   String(it.uid || "").toLowerCase().indexOf(q) !== -1 ||
                   String(it.role || "").toLowerCase().indexOf(q) !== -1;
          })
        : items;
      if (filteredStaff.length === 0) {
        stfListEl.innerHTML = '<div class="empty-card">' + (q ? "Kh\u00f4ng t\u00ecm th\u1ea5y nh\u00e2n vi\u00ean ph\u00f9 h\u1ee3p" : "Ch\u01b0a c\u00f3 danh s\u00e1ch nh\u00e2n s\u1ef1") + "</div>";
      } else {
        let sHtml = "";
        for (let i = 0; i < filteredStaff.length; i++) {
          const it = filteredStaff[i];
          const avUri = getAvatarUri(it.uid, it.avatar);
          const avHtml = avUri
            ? '<img src="' + escHtml(avUri) + '" alt="' + escHtml(it.name) + '">'
            : escHtml(initialsOf(it.name, it.uid));
          const isInactive = String(it.status || "").indexOf("T\u1ea1m ngh\u1ec9") !== -1;
          const bankName = it.bankBin ? (BANK_NAME_BY_BIN[it.bankBin] || "") : "";
          const bankTag = (it.bankBin && it.bankAcc) ? (" \u2022 " + (bankName || "C\u00f3 STK")) : "";
          sHtml += '<div class="item-card is-clickable" data-action="open-staff" data-uid="' + escHtml(it.uid) + '">' +
            '<div class="avatar-circle">' + avHtml + "</div>" +
            '<div class="item-body">' +
              '<div class="item-title">' + escHtml(it.name || it.uid) + "</div>" +
              '<div class="item-sub tabular">' + escHtml(it.uid + " \u2022 " + formatVnd(it.wage) + "/h" + bankTag) + "</div>" +
            "</div>" +
            '<div class="staff-card-actions">' +
              '<span class="pill ' + (isInactive ? "pill-neutral" : "pill-ok") + '">' + (isInactive ? "T\u1ea1m ngh\u1ec9" : "\u0110ang l\u00e0m") + "</span>" +
              ((!isInactive && it.uid.indexOf("OLD_") !== 0)
                ? ('<button type="button" class="staff-emp-btn" data-action="emp-qr" data-uid="' + escHtml(it.uid) + '" data-name="' + escHtml(it.name || it.uid) + '" aria-label="G\u1eedi link xem c\u00f4ng" title="G\u1eedi link / QR xem c\u00f4ng"><svg viewBox="0 0 24 24" class="icon icon-xs" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3z"></path><path d="M17 17h4v4h-4z"></path><path d="M21 14h-1"></path><path d="M14 21h1"></path></svg></button>')
                : "") +
            "</div>" +
          "</div>";
        }
        stfListEl.innerHTML = sHtml;
      }
    }
  }

  async function loadPayroll(silent) {
    const bar = $("payroll-loading-bar");
    const list = $("payroll-list");
    if (!silent) {
      if (bar) bar.hidden = false;
      if (list) list.classList.add("is-loading-list");
    }
    const res = await callApi("appGetPayroll", {});
    if (!silent) {
      if (bar) bar.hidden = true;
      if (list) list.classList.remove("is-loading-list");
    }
    if (!res.ok) {
      if (!silent) showToast(res.message, "err");
      return false;
    }
    applyPayrollData(res.data);
    return true;
  }

  function findPayrollItem(uid) {
    if (!state.payroll || !Array.isArray(state.payroll.items)) return null;
    const u = String(uid || "").trim().toUpperCase();
    for (let i = 0; i < state.payroll.items.length; i++) {
      if (state.payroll.items[i].uid === u) return state.payroll.items[i];
    }
    return null;
  }

  // ==================== PAYSLIP & VIETQR ====================
  function renderPayslipModal(uid) {
    const item = findPayrollItem(uid);
    if (!item || !state.payroll) return;
    state.payslipUid = item.uid;

    const storeName = (state.dashboard && state.dashboard.storeName) ? state.dashboard.storeName : "5B Ch\u1ea5m C\u00f4ng";
    const basePay = item.basePay !== undefined ? Math.round(Number(item.basePay) || 0) : Math.round((Number(item.hours) || 0) * (Number(item.wage) || 0));
    const otPay = Math.round(Number(item.otPay) || 0);
    const holidayPay = Math.round(Number(item.holidayPay) || 0);
    const autoLatePen = Math.round(Number(item.autoLatePen) || 0);
    const adjTotal = Math.round(Number(item.adjTotal) || 0);
    const netPay = Math.round(Number(item.netPay) || 0);

    const cardEl = $("ps-card");
    if (cardEl) {
      let issuesHtml = "";
      if (item.lateCount > 0 || item.missingCount > 0 || item.flagCount > 0) {
        const parts = [];
        if (item.lateCount > 0) parts.push("\u0110i tr\u1ec5 " + item.lateCount + " l\u1ea7n");
        if (item.missingCount > 0) parts.push("Thi\u1ebfu qu\u1eb9t " + item.missingCount + " l\u1ea7n");
        if (item.flagCount > 0) parts.push("C\u1ea7n \u0111\u1ed1i chi\u1ebfu " + item.flagCount + " \u1ea3nh");
        issuesHtml = '<div class="ps-row"><span>L\u01b0u \u00fd</span><strong style="color:var(--danger-fg)">' + escHtml(parts.join(" \u2022 ")) + "</strong></div>";
      }
      let extraRows = "";
      if (otPay > 0) {
        extraRows += '<div class="ps-row"><span>Ph\u1ee5 tr\u1ed9i t\u0103ng ca (' + escHtml(formatHours(item.otHours)) + ')</span><strong style="color:var(--ok-fg)">+' + escHtml(formatVnd(otPay)) + "</strong></div>";
      }
      if (holidayPay > 0) {
        extraRows += '<div class="ps-row"><span>Ph\u1ee5 tr\u1ed9i CN / L\u1ec5 (' + escHtml(formatHours(item.holidayHours)) + ')</span><strong style="color:var(--ok-fg)">+' + escHtml(formatVnd(holidayPay)) + "</strong></div>";
      }
      if (autoLatePen > 0) {
        extraRows += '<div class="ps-row"><span>Ph\u1ea1t \u0111i tr\u1ec5 t\u1ef1 \u0111\u1ed9ng</span><strong style="color:var(--danger-fg)">-' + escHtml(formatVnd(autoLatePen)) + "</strong></div>";
      }

      cardEl.innerHTML =
        '<div class="ps-header">' +
          "<div>" +
            '<h4 class="ps-name">' + escHtml(item.name || item.uid) + "</h4>" +
            '<div class="ps-period">' + escHtml(storeName + " \u2022 K\u1ef3 " + (state.payroll.periodLabel || "")) + "</div>" +
          "</div>" +
          '<span class="pill ' + (item.paid ? "pill-ok" : "pill-neutral") + '">' + (item.paid ? "\u0110\u00e3 tr\u1ea3" : "Ch\u01b0a tr\u1ea3") + "</span>" +
        "</div>" +
        '<div class="ps-rows">' +
          '<div class="ps-row"><span>M\u00e3 th\u1ebb / V\u1ecb tr\u00ed</span><strong>' + escHtml(item.uid + " \u2022 " + (item.role || "Nh\u00e2n vi\u00ean")) + "</strong></div>" +
          '<div class="ps-row"><span>T\u1ed5ng gi\u1edd c\u00f4ng</span><strong>' + escHtml(formatHours(item.hours)) + "</strong></div>" +
          '<div class="ps-row"><span>\u0110\u01a1n gi\u00e1 gi\u1edd</span><strong>' + escHtml(formatVnd(item.wage)) + "/h</strong></div>" +
          '<div class="ps-row"><span>L\u01b0\u01a1ng c\u01a1 b\u1ea3n</span><strong>' + escHtml(formatVnd(basePay)) + "</strong></div>" +
          extraRows +
          '<div class="ps-row"><span>Th\u01b0\u1edfng / Ph\u1ea1t / \u1ee8ng</span><strong>' + escHtml(formatSignedVnd(adjTotal)) + "</strong></div>" +
          issuesHtml +
        "</div>" +
        '<div class="ps-total-row">' +
          '<span class="ps-total-label">Th\u1ef1c l\u00e3nh</span>' +
          '<span class="ps-total-value">' + escHtml(formatVnd(netPay)) + "</span>" +
        "</div>";
    }

    // Adjustments list
    const adjListEl = $("ps-adj-list");
    if (adjListEl) {
      const adjs = Array.isArray(item.adjustments) ? item.adjustments : [];
      if (adjs.length === 0) {
        adjListEl.innerHTML = '<div class="field-hint">Ch\u01b0a c\u00f3 kho\u1ea3n th\u01b0\u1edfng, ph\u1ea1t ho\u1eb7c \u1ee9ng l\u01b0\u01a1ng trong k\u1ef3.</div>';
      } else {
        let aHtml = "";
        for (let i = 0; i < adjs.length; i++) {
          const a = adjs[i];
          const amt = Number(a.amount) || 0;
          const colorStyle = amt >= 0 ? "color:var(--ok-fg)" : "color:var(--danger-fg)";
          const delBtn = a.adjId
            ? '<button type="button" class="icon-mini-del" data-action="delete-adj" data-adj-id="' + escHtml(a.adjId) + '" aria-label="X\u00f3a kho\u1ea3n n\u00e0y">' + SVG.trash + "</button>"
            : "";
          aHtml += '<div class="ps-adj-item">' +
            "<div><strong>" + escHtml(a.type || "Kh\u00e1c") + "</strong> \u2022 " + escHtml(formatDisplayDate(a.date)) +
              (a.note ? ("<div class=\"field-hint\">" + escHtml(a.note) + "</div>") : "") +
            "</div>" +
            '<div class="ps-adj-right">' +
              '<strong style="' + colorStyle + '">' + escHtml(formatSignedVnd(amt)) + "</strong>" +
              delBtn +
            "</div>" +
          "</div>";
        }
        adjListEl.innerHTML = aHtml;
      }
    }

    // Offline NAPAS 247 / EMVCo VietQR Frame (compact2 style) + 1-Tap Bank App Deeplink
    const qrBox = $("ps-qr-box");
    const payReady = $("ps-pay-ready");
    const qrSvgBox = $("ps-vietqr-svg");
    const qrBankLogoEl = $("ps-qr-bank-logo");
    const qrAmountEl = $("ps-qr-amount");
    const qrRecipientEl = $("ps-qr-recipient");
    const qrMetaEl = $("ps-qr-meta");
    const qrEmptyNote = $("ps-qr-empty-note");
    const openBankLbl = $("ps-open-bank-label");
    const payerHintEl = $("ps-payer-hint");
    const changePayerBtn = $("btn-ps-change-payer");

    if (qrBox && payReady && qrSvgBox && qrEmptyNote) {
      const ctx = getActivePayslipPayContext();
      if (ctx) {
        payReady.hidden = false;
        qrEmptyNote.hidden = true;
        qrEmptyNote.className = "ps-qr-note";
        qrEmptyNote.textContent = "";
        try {
          qrSvgBox.innerHTML = renderQrSvg(ctx.qrPayload, 2);
        } catch (err) {
          qrSvgBox.innerHTML = "";
        }
        if (qrBankLogoEl) {
          const destBank = BANK_BY_BIN[ctx.bin] || { code: ctx.bin, short: ctx.bankLabel, color: "#1A3C8B" };
          qrBankLogoEl.innerHTML = bankLogoHtml(destBank);
        }
        if (qrRecipientEl) qrRecipientEl.textContent = String(ctx.item.name || ctx.item.uid);
        if (qrMetaEl) qrMetaEl.textContent = ctx.acc;
        if (qrAmountEl) qrAmountEl.textContent = "S\u1ed1 ti\u1ec1n: " + formatVnd(ctx.netPay).replace(/\u0111$/, "VN\u0110");
        const savedPayer = getSavedPayerApp();
        if (openBankLbl) {
          if (savedPayer && savedPayer.autofill) {
            openBankLbl.textContent = "Chuy\u1ec3n ngay qua " + savedPayer.short + " (t\u1ef1 \u0111i\u1ec1n)";
          } else if (savedPayer) {
            openBankLbl.textContent = "M\u1edf " + savedPayer.short + " (ch\u1ec9 m\u1edf App)";
          } else {
            openBankLbl.textContent = "M\u1edf App ng\u00e2n h\u00e0ng chuy\u1ec3n ngay";
          }
        }
        if (payerHintEl) {
          if (savedPayer && savedPayer.autofill) {
            payerHintEl.hidden = true;
            payerHintEl.textContent = "";
          } else if (savedPayer) {
            payerHintEl.hidden = false;
            payerHintEl.textContent = "Ng\u00e2n h\u00e0ng n\u00e0y ch\u01b0a h\u1ed7 tr\u1ee3 t\u1ef1 \u0111i\u1ec1n t\u1eeb web \u2014 d\u00f9ng L\u01b0u \u1ea3nh QR \u0111\u1ec3 qu\u00e9t nhanh.";
          } else {
            payerHintEl.hidden = false;
            payerHintEl.textContent = "T\u1ef1 \u0111i\u1ec1n s\u1eb5n cho MB, VietinBank, BIDV, ACB, OCB. Ng\u00e2n h\u00e0ng kh\u00e1c d\u00f9ng L\u01b0u \u1ea3nh QR.";
          }
        }
        if (changePayerBtn) changePayerBtn.hidden = !savedPayer;
      } else {
        payReady.hidden = true;
        qrSvgBox.innerHTML = "";
        if (qrBankLogoEl) qrBankLogoEl.innerHTML = "";
        if (qrAmountEl) qrAmountEl.textContent = "";
        if (qrRecipientEl) qrRecipientEl.textContent = "";
        if (qrMetaEl) qrMetaEl.textContent = "";
        if (payerHintEl) {
          payerHintEl.hidden = true;
          payerHintEl.textContent = "";
        }
        qrEmptyNote.hidden = false;
        if (item.paid) {
          qrEmptyNote.className = "ps-qr-note ps-qr-paid-note";
          qrEmptyNote.textContent = "\u0110\u00e3 thanh to\u00e1n k\u1ef3 l\u01b0\u01a1ng n\u00e0y \u2014 \u1ea9n m\u00e3 QR \u0111\u1ec3 tr\u00e1nh chuy\u1ec3n kho\u1ea3n nh\u1ea7m hai l\u1ea7n.";
        } else {
          qrEmptyNote.className = "ps-qr-note";
          const bin = String(item.bankBin || "").replace(/[^\d]/g, "");
          const acc = String(item.bankAcc || "").replace(/[^A-Za-z0-9]/g, "");
          if (!bin || !acc) {
            qrEmptyNote.textContent = "Ch\u01b0a c\u00f3 STK ng\u00e2n h\u00e0ng. C\u1eadp nh\u1eadt trong m\u1ee5c Nh\u00e2n s\u1ef1 \u0111\u1ec3 t\u1ea1o m\u00e3 chuy\u1ec3n kho\u1ea3n.";
          } else if (netPay < 0) {
            qrEmptyNote.textContent = "Th\u1ef1c l\u00e3nh \u00e2m (" + formatVnd(netPay) + ") \u2014 kh\u00f4ng t\u1ea1o m\u00e3 QR.";
          } else {
            qrEmptyNote.textContent = "Th\u1ef1c l\u00e3nh 0 \u0111 \u2014 kh\u00f4ng t\u1ea1o m\u00e3 QR.";
          }
        }
      }
    }

    const paidBtn = $("btn-ps-toggle-paid");
    if (paidBtn) {
      paidBtn.textContent = item.paid ? "Ho\u00e0n t\u00e1c ch\u01b0a tr\u1ea3" : "\u0110\u00e1nh d\u1ea5u \u0111\u00e3 tr\u1ea3";
      paidBtn.className = "btn " + (item.paid ? "btn-secondary" : "btn-primary");
    }
  }

  // ==================== OFFLINE NAPAS 247 / EMVCO VIETQR & DEEPLINK ====================
  function cleanTransferAscii(str, maxLen) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\u0111/g, "d")
      .replace(/\u0110/g, "D")
      .replace(/[^A-Za-z0-9 ]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLen || 50);
  }

  function emvTlv(tag, val) {
    const s = String(val === undefined || val === null ? "" : val);
    return tag + ("0" + s.length).slice(-2) + s;
  }

  function crc16CcittFalse(str) {
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= (str.charCodeAt(i) & 0xFF) << 8;
      for (let b = 0; b < 8; b++) {
        crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xFFFF) : ((crc << 1) & 0xFFFF);
      }
    }
    return ("0000" + crc.toString(16).toUpperCase()).slice(-4);
  }

  function buildNapasQrPayload(bin, acc, amount, addInfo) {
    const cleanBin = String(bin || "").replace(/[^\d]/g, "");
    const cleanAcc = String(acc || "").replace(/[^A-Za-z0-9]/g, "");
    const amt = Math.round(Number(amount) || 0);
    const info = cleanTransferAscii(addInfo, 50);
    const merchantBank = emvTlv("00", cleanBin) + emvTlv("01", cleanAcc);
    const merchantInfo = emvTlv("00", "A000000727") + emvTlv("01", merchantBank) + emvTlv("02", "QRIBFTTA");
    let body = emvTlv("00", "01") +
      emvTlv("01", amt > 0 ? "12" : "11") +
      emvTlv("38", merchantInfo) +
      emvTlv("53", "704") +
      (amt > 0 ? emvTlv("54", String(amt)) : "") +
      emvTlv("58", "VN") +
      (info ? emvTlv("62", emvTlv("08", info)) : "") +
      "6304";
    return body + crc16CcittFalse(body);
  }

  function getSavedPayerApp() {
    let id = "";
    try { id = String(localStorage.getItem(LS.PAYER_APP) || "").trim().toLowerCase(); } catch (e) {}
    if (!id) return null;
    if (id === "vib") id = "vib-2";
    for (let i = 0; i < PAYER_BANK_APPS.length; i++) {
      if (PAYER_BANK_APPS[i].appId === id) return PAYER_BANK_APPS[i];
    }
    return null;
  }

  function findPayerApp(appId) {
    let id = String(appId || "").trim().toLowerCase();
    if (id === "vib") id = "vib-2";
    for (let i = 0; i < PAYER_BANK_APPS.length; i++) {
      if (PAYER_BANK_APPS[i].appId === id) return PAYER_BANK_APPS[i];
    }
    return null;
  }

  function getSafeReturnUrl() {
    try {
      if (typeof window !== "undefined" && window.location && /^https?:$/i.test(window.location.protocol)) {
        return window.location.origin + window.location.pathname;
      }
    } catch (e) {}
    return "https://nhanck5b.github.io/TimeKeeping5b/";
  }

  function savePayerApp(appId) {
    try { localStorage.setItem(LS.PAYER_APP, String(appId || "").trim().toLowerCase()); } catch (e) {}
  }

  function getActivePayslipPayContext() {
    const item = findPayrollItem(state.payslipUid);
    if (!item || !state.payroll) return null;
    if (item.paid) return null;
    const bin = String(item.bankBin || "").replace(/[^\d]/g, "");
    const acc = String(item.bankAcc || "").replace(/[^A-Za-z0-9]/g, "");
    const netPay = Math.round(Number(item.netPay) || 0);
    if (!bin || !acc || netPay <= 0) return null;
    const info = cleanTransferAscii("Luong " + (state.payroll.periodKey || "") + " " + (item.name || item.uid), 50);
    const bankLabel = BANK_NAME_BY_BIN[bin] || ("BIN " + bin);
    return {
      item: item,
      bin: bin,
      acc: acc,
      netPay: netPay,
      bankLabel: bankLabel,
      info: info,
      qrPayload: buildNapasQrPayload(bin, acc, netPay, info)
    };
  }

  function buildVietQrDeeplink(payerAppId, ctx) {
    let appId = String(payerAppId || "").trim().toLowerCase();
    if (appId === "vib") appId = "vib-2";
    const destBank = BANK_BY_BIN[ctx.bin];
    const destCode = destBank ? String(destBank.code || "").toLowerCase() : ctx.bin;
    const destName = cleanTransferAscii(ctx.item.name || "", 40);
    return "https://dl.vietqr.io/pay?app=" + encodeURIComponent(appId) +
      "&ba=" + encodeURIComponent(ctx.acc + "@" + destCode) +
      "&am=" + encodeURIComponent(String(ctx.netPay)) +
      "&tn=" + encodeURIComponent(ctx.info) +
      (destName ? ("&bn=" + encodeURIComponent(destName)) : "") +
      "&url=" + encodeURIComponent(getSafeReturnUrl());
  }

  function launchPayerBankApp(payerAppId) {
    const ctx = getActivePayslipPayContext();
    if (!ctx) return;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(String(navigator.userAgent || ""));
    if (!isMobile) {
      showToast("Tr\u00ean m\u00e1y t\u00ednh h\u00e3y m\u1edf App ng\u00e2n h\u00e0ng qu\u00e9t m\u00e3 QR b\u00ean d\u01b0\u1edbi (m\u1edf App t\u1ef1 \u0111\u1ed9ng d\u00f9ng tr\u00ean \u0111i\u1ec7n tho\u1ea1i).", "warn");
      return;
    }
    const payer = findPayerApp(payerAppId);
    const url = buildVietQrDeeplink(payerAppId, ctx);
    if (payer && !payer.autofill) {
      copyTextSafe(ctx.acc);
      showToast(payer.short + " ch\u01b0a h\u1ed7 tr\u1ee3 t\u1ef1 \u0111i\u1ec1n t\u1eeb web \u2014 \u0111\u00e3 ch\u00e9p s\u1eb5n STK, ho\u1eb7c d\u00f9ng L\u01b0u \u1ea3nh QR.", "info");
      setTimeout(function () {
        window.location.href = url;
      }, 250);
      return;
    }
    window.location.href = url;
  }

  function openPayerAppModal(launchAfterPick) {
    state.payerLaunchAfterPick = Boolean(launchAfterPick);
    const grid = $("payer-app-grid");
    if (!grid) return;
    const cur = getSavedPayerApp();
    let html = "";
    for (let i = 0; i < PAYER_BANK_APPS.length; i++) {
      const b = PAYER_BANK_APPS[i];
      const selCls = (cur && cur.appId === b.appId) ? " is-selected" : "";
      const badge = b.autofill ? '<span class="bank-tile-autofill">T\u1ef1 \u0111i\u1ec1n</span>' : "";
      html += '<button type="button" class="bank-tile' + selCls + '" data-payer-app="' + escHtml(b.appId) + '">' +
        '<span class="bank-tile-logo">' + bankLogoHtml(b) + "</span>" +
        '<span class="bank-tile-name">' + escHtml(b.short) + "</span>" +
        badge +
      "</button>";
    }
    grid.innerHTML = html;
    openModal("modal-payer-app");
  }

  function canvasRoundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  // Official VietQR 3-path vector logo (viewBox 0 0 3000 860)
  const VIETQR_LOGO_PATHS = {
    red: "M 403.4,799.2 C 384.5,792.9 372.1,786.2 357.3,773.8 343.8,763.7 332.6,748.5 324,734.6 252.5,608.3 178.7,483.4 107,357.3 98.5,342.7 61.7,278.8 45.2,250.9 29,223.6 26.1,216.5 21.4,200.2 c -1.9,-6.5 -4.9,-15.8 -5,-36.1 -0.1,-18.9 1.7,-29.2 4.1,-38.9 10.4,-42.9 42.1,-79.7 83.8,-97.5 18.5,-7.9 38.5,-11.2 63.1,-10.3 12.7,0.5 18.4,1.1 26.6,3.2 33.6,8.4 61,24.6 77.4,45.8 50.7,80.7 97,164.3 144.7,246.8 22.1,38.4 33.9,58.4 34.2,57.9 4.9,-8.9 10.6,-18 15.8,-27 10,-17.2 34,-58.7 70.5,-122 C 619.7,77.8 618,80.7 625.6,70.9 638.3,54.4 658.4,38.6 678.1,29.6 707.6,16.3 731.3,17 743.5,17.4 c 18.6,0.6 28.9,2.3 43.8,7.5 29.7,10.3 54.7,32.9 67.2,49.6 6,8 12,18.6 16.7,29.6 7.8,18.1 10.8,33.8 10.8,56.5 0,32.6 -6.2,52.4 -28.3,89.7 -91.7,159.4 -184.9,317.9 -275.1,478.2 -17,31.2 -36.5,48.9 -64,62.4 -20.9,10.3 -37,15.4 -65.4,15.4 -25.6,0 -32.9,-2.8 -45.8,-7.1 z m 527.8,1.4 c -11.6,-3.3 -20.4,-9.6 -26.4,-18.9 -7.5,-11.6 -6.9,7.1 -6.9,-223.9 0,-201.3 0.1,-207.9 1.9,-212.7 2.9,-7.8 6.5,-13.1 12,-18.3 5.5,-5.1 14,-9.6 18.1,-9.7 1.4,0 3.1,-0.5 3.7,-1.1 1.8,-1.8 21.7,-1.4 28,0.5 12.9,3.9 24.3,12.8 29.5,23.3 6,12 5.7,0.3 5.7,219.1 0,218.8 0.3,206.8 -6,219.3 -5.3,10.5 -14,17.6 -26.9,21.7 -6.8,2.2 -26.3,2.7 -32.8,0.9 z m 654.6,-1.1 c -16.6,-5.4 -28.2,-19.3 -30.8,-36.9 -0.6,-4.4 -1.1,-71.1 -1.3,-178.7 -0.2,-94.4 -0.5,-171.9 -0.8,-172.1 -0.2,-0.2 -20.1,-0.7 -44.1,-1 -49,-0.7 -49.6,-0.8 -59,-8.4 -9.8,-7.9 -14.9,-18.8 -15.6,-33.4 -1.2,-23.5 9.1,-40 30,-48.1 5.2,-2 6.7,-2 138.7,-1.9 89.8,0.1 134.8,0.5 137.5,1.2 9.8,2.6 21.3,11.1 26.2,19.5 8,13.7 8.6,35.2 1.3,49.6 -3.2,6.2 -11.2,14.1 -17.4,17.2 -9.3,4.6 -13.8,4.9 -56.2,4.2 -35.1,-0.5 -39.2,-0.4 -39.7,1 -0.3,0.9 -0.6,80 -0.6,175.8 0,189.8 0.3,179.2 -5.6,190.8 -3.8,7.5 -10.8,14.4 -17.8,17.8 -13.7,6.5 -31.3,7.9 -44.8,3.5 z m -486.6,-2.9 c -8,-2.2 -15.1,-6.2 -21,-11.8 -6.8,-6.4 -10.8,-13.5 -13.3,-23.4 -1.9,-7.7 -2,-11.4 -1.7,-211.3 l 0.3,-203.5 2.7,-5.7 c 5.2,-11.1 15.9,-19.5 27.4,-21.5 2.7,-0.5 67.6,-0.7 145.9,-0.6 124.8,0.3 141.6,0.5 146.5,1.9 20.1,5.8 31.1,21.2 31,43.7 0,10.8 -1.1,15.9 -4.8,23.5 -5.7,11.7 -16.4,19.8 -29.2,22.2 -5.4,1 -134.7,0.6 -182.6,-0.6 -12.9,-0.3 -22.1,-0.1 -23.7,0.5 -1.5,0.6 -3.6,0.6 -4.8,0.2 -1.4,-0.5 -3.2,-0.3 -5,0.6 l -2.8,1.4 0.3,48.7 0.3,48.7 105.5,0.5 c 116.5,0.6 109.3,0.1 119.9,6.9 15.6,10 23,26.8 20.2,45.8 -2.8,18.9 -16,33.9 -33.5,38.2 -3.7,0.9 -30.7,1.1 -107.6,1 -56.5,-0.1 -103.2,0.1 -103.8,0.5 -0.8,0.5 -1.2,14.3 -1.2,52.1 v 51.4 l 113.8,0.3 113.8,0.3 7.5,3.7 c 9.3,4.6 16.7,12.1 21.2,21.5 3.1,6.5 3.2,7.3 3.2,19.3 0,12.3 0,12.6 -3.7,20.2 -4.1,8.6 -10.8,16.4 -17.4,20.3 -2.4,1.4 -8.1,3.5 -12.6,4.7 -8.1,2 -9.3,2.1 -58.2,1.2 -52.3,-0.9 -106.4,-0.9 -182,0 -37.7,0.5 -45.9,0.3 -50.2,-0.9 z M 1141,329.5 c 0,-0.2 -0.9,-0.3 -1.9,-0.2 -1.1,0.1 -1.7,0.5 -1.5,0.9 0.4,0.7 3.4,0.1 3.4,-0.7 z m 15,0.2 c 0,-0.2 -0.7,-0.7 -1.6,-1 -0.9,-0.3 -1.3,-0.2 -0.9,0.4 0.6,1 2.5,1.4 2.5,0.6 z",
    navy: "m 1994.4,803.4 c -46.9,-5.7 -91.6,-23.4 -127.8,-50.8 -20.3,-15.3 -45.2,-42.5 -58.2,-63.6 -23.6,-38.2 -35.3,-81.5 -35.3,-130.5 0,-45.9 11.3,-89.3 32.7,-125 29.9,-50.1 74.7,-85.9 132.7,-106.4 49.3,-17.4 119,-19.8 171.6,-6 69.3,18.2 126.2,62.5 157.9,123 12.3,23.4 19.9,46.7 24.3,74.4 1.9,12.1 2.2,17.9 2.2,42 0,25.9 -0.2,29.1 -2.7,42.5 -7.5,41.1 -22,74.2 -46.6,106.4 -4.2,5.5 -10.7,13.2 -14.4,16.9 -6.5,6.6 -7.8,8.9 -5.8,10.1 0.5,0.3 2.8,4 5.1,8.2 2.3,4.2 9.8,17.3 16.6,29 6.8,11.8 12.4,21.9 12.4,22.6 -10e-5,1 -11.2,1.2 -51.2,1.1 l -51.2,-0.2 -5.1,-8.8 c -2.8,-4.9 -13.6,-23.4 -23.9,-41.3 -10.3,-17.9 -22.7,-39.2 -27.5,-47.5 -8.5,-14.6 -29,-50.2 -59.2,-102.9 -8.2,-14.2 -14.8,-25.9 -14.8,-26 10e-5,-0.1 23.3,0 51.7,0.1 42.2,0.1 51.9,0.4 52.5,1.5 0.4,0.7 7,12.1 14.6,25.3 19.4,33.6 19.5,33.8 20.9,34.3 2.5,0.8 10.8,-22.1 14.2,-39.3 13,-65.5 -12.3,-129.9 -64.2,-163.1 -28.1,-18 -65.3,-26.4 -99.3,-22.3 -45.1,5.4 -82.5,27.7 -105.6,62.9 -14.8,22.5 -22.2,44 -25.3,73.9 -3.7,35.6 5.4,73.7 24.7,103.3 19,29.1 49.2,50.5 83.9,59.3 13.3,3.4 21.8,4.5 36.4,4.5 12.3,0.1 12.6,0.1 14.3,2.7 0.9,1.4 12.6,21.3 25.8,44.2 l 24.1,41.6 -5.1,1.2 c -17.5,4.2 -70.4,5.7 -95.2,2.7 z M 2345.8,797.4 C 2345.3,797 2345,689.6 2345,558.8 V 321 l 116.8,0 c 122.4,0 126.8,0.1 150.4,4.5 45.8,8.6 87.5,31.8 112.1,62.4 26.1,32.4 36.6,69.9 33.7,120.3 -1.1,18.5 -3.7,31.7 -9.5,47.3 -7.9,21.3 -16.7,34.8 -34.5,52.6 -14.5,14.5 -27.3,23.9 -43.8,32.1 -4.5,2.3 -8.2,4.5 -8.2,5 0,0.5 1.5,2.8 3.3,5.1 1.8,2.3 8,10.9 13.7,19.2 17.9,26 32.6,47 73.9,106 7.3,10.5 13.5,19.7 13.7,20.5 0.4,1.3 -6.6,1.5 -58.9,1.3 L 2648.5,797.1 2580.3,698.8 C 2542.8,644.7 2507.8,594.2 2502.5,586.5 c -5.3,-7.7 -15.3,-22.1 -22.1,-32 -6.9,-9.9 -12.9,-18.7 -13.3,-19.5 -0.8,-1.3 6,-1.5 58.3,-1.5 h 59.1 l 10.5,15.2 c 5.8,8.4 11.1,15.2 11.8,15.3 4.2,0.1 21.5,-15.5 27.8,-25 8.9,-13.5 11.8,-24.7 11.9,-46 0.1,-13.4 -0.2,-16.6 -2.2,-23.5 -9.4,-32.4 -31.2,-49.9 -71.7,-57.2 -10.7,-2 -113.9,-3 -116.1,-1.2 -1.2,1 -1.4,29.3 -1.4,193.5 V 797 h -48.4 c -26.6,0 -51,0.3 -54.2,0.6 -3.2,0.3 -6.2,0.3 -6.6,-0.2 z",
    fold: "m 323.3,435 c -27.3,-4.2 -44.7,-11.1 -63,-24.8 -8.8,-6.6 -27.5,-27.1 -36.9,-40.5 -39.7,-61.1 -74.6,-125.3 -110.8,-188.5 -16.5,-29.8 -18.8,-37.1 -18.7,-58 0.1,-16.3 1.9,-25.8 8.1,-40.1 5.4,-12.4 10.6,-20.2 21.4,-30.7 13.6,-13.4 21.1,-16.5 38.2,-21.9 9.6,-3 17.9,-3.5 29.2,-3.5 12.3,0.1 28.9,-1.5 55.2,15.8 21.5,14.1 27.9,22.6 53.4,66.9 44.9,77.7 89.8,155.5 134.8,233.2 l 16.1,27.7 -2.8,5.8 c -1.6,3.2 -5.8,9.1 -9.5,13.2 -14.3,15.8 -26.5,24.7 -49.9,36.3 -7.3,3.6 -21.2,7.1 -33.5,9.1 -6.6,1.1 -24.8,1 -31.2,0 z"
  };

  function buildPayslipQrCanvas(ctx) {
    const qr = generateQrMatrix(ctx.qrPayload);
    const w = 460;
    const h = 600;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext("2d");

    // Pure white card (compact2 style)
    c.fillStyle = "#FFFFFF";
    c.fillRect(0, 0, w, h);

    canvasRoundRectPath(c, 12, 12, w - 24, h - 24, 18);
    c.lineWidth = 1.5;
    c.strokeStyle = "#E2E8F0";
    c.stroke();

    // Top official VietQR 3-path vector logo
    c.save();
    const logoW = 160;
    const logoScale = logoW / 3000;
    const logoH = 860 * logoScale;
    const logoX = (w - logoW) / 2;
    const logoY = 30;
    if (typeof Path2D === "function") {
      c.translate(logoX, logoY);
      c.scale(logoScale, logoScale);
      c.transform(1.0908, 0, 0, 1.0898, -17.9, -18.7);
      c.fillStyle = "#e7222d";
      c.fill(new Path2D(VIETQR_LOGO_PATHS.red));
      c.fillStyle = "#22447b";
      c.fill(new Path2D(VIETQR_LOGO_PATHS.navy));
      c.fillStyle = "#9e2d1f";
      c.fill(new Path2D(VIETQR_LOGO_PATHS.fold));
    } else {
      c.font = "800 28px Arial, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#e7222d";
      c.fillText("VietQR", w / 2, logoY + logoH / 2);
    }
    c.restore();

    // Crisp #1E3A8A rectangle around QR matrix
    const quiet = 2;
    const totalMods = qr.size + quiet * 2;
    const maxQrBox = 334;
    const scale = Math.max(4, Math.floor(maxQrBox / totalMods));
    const qrPx = totalMods * scale;
    const boxPad = 10;
    const boxSize = qrPx + boxPad * 2;
    const bx = Math.floor((w - boxSize) / 2);
    const by = 92;

    c.fillStyle = "#FFFFFF";
    c.fillRect(bx, by, boxSize, boxSize);
    c.lineWidth = 2;
    c.strokeStyle = "#1E3A8A";
    c.strokeRect(bx, by, boxSize, boxSize);

    const qx = bx + boxPad;
    const qy = by + boxPad;
    c.fillStyle = "#0F172A";
    for (let r = 0; r < qr.size; r++) {
      for (let col = 0; col < qr.size; col++) {
        if (qr.modules[r][col]) {
          c.fillRect(qx + (col + quiet) * scale, qy + (r + quiet) * scale, scale, scale);
        }
      }
    }

    // Co-brand row: napas 247 | BANK_CODE
    const destBank = BANK_BY_BIN[ctx.bin];
    const bankShortCode = destBank ? String(destBank.code || destBank.short || "") : ctx.bin;
    const bankColor = destBank && destBank.color ? destBank.color : "#1A3C8B";
    const rowY = by + boxSize + 34;

    c.save();
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.font = "italic 800 22px Arial, sans-serif";
    const napasW = c.measureText("napas").width;
    c.font = "italic 800 20px Arial, sans-serif";
    const n247W = c.measureText("247").width;
    const sepGap = 16;
    c.font = "800 20px Arial, sans-serif";
    const codeW = c.measureText(bankShortCode).width;
    const rowW = napasW + 4 + n247W + sepGap + 1.5 + sepGap + codeW;
    let rx = Math.floor((w - rowW) / 2);

    c.font = "italic 800 22px Arial, sans-serif";
    c.fillStyle = "#1A3C8B";
    c.fillText("napas", rx, rowY);
    rx += napasW + 4;
    c.font = "italic 800 20px Arial, sans-serif";
    c.fillStyle = "#009FE3";
    c.fillText("247", rx, rowY);
    rx += n247W + sepGap;

    c.fillStyle = "#CBD5E1";
    c.fillRect(rx, rowY - 12, 1.5, 24);
    rx += 1.5 + sepGap;

    c.font = "800 20px Arial, sans-serif";
    c.fillStyle = bankColor;
    c.fillText(bankShortCode, rx, rowY);
    c.restore();

    // Understated bottom info (compact2 style)
    let ty = rowY + 38;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillStyle = "#334155";
    c.font = "600 16px Arial, sans-serif";
    c.fillText(String(ctx.item.name || ctx.item.uid).toUpperCase().slice(0, 36), w / 2, ty);

    ty += 24;
    c.fillStyle = "#64748B";
    c.font = "500 15px Arial, sans-serif";
    c.fillText(ctx.acc, w / 2, ty);

    ty += 26;
    c.fillStyle = "#334155";
    c.font = "600 16px Arial, sans-serif";
    c.fillText("S\u1ed1 ti\u1ec1n: " + formatVnd(ctx.netPay).replace(/\u0111$/, "VN\u0110"), w / 2, ty);

    return canvas;
  }

  function downloadPayslipQrPng() {
    const ctx = getActivePayslipPayContext();
    if (!ctx) return;
    try {
      const canvas = buildPayslipQrCanvas(ctx);
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "VietQR_Luong_" + slugFilePart(ctx.item.name || ctx.item.uid) + ".png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("\u0110\u00e3 l\u01b0u \u1ea3nh m\u00e3 VietQR v\u1ec1 m\u00e1y.", "ok");
    } catch (err) {
      showToast("Kh\u00f4ng t\u1ea1o \u0111\u01b0\u1ee3c \u1ea3nh QR l\u00fac n\u00e0y.", "err");
    }
  }

  function openPayslip(uid) {
    if (!findPayrollItem(uid)) return;
    renderPayslipModal(uid);
    openModal("modal-payslip");
  }

  async function togglePaidOptimistic() {
    const uid = state.payslipUid;
    const item = findPayrollItem(uid);
    if (!item || !state.payroll || state.busy.has("paid_" + uid)) return;
    state.busy.add("paid_" + uid);

    const prevPaid = Boolean(item.paid);
    const prevCount = state.payroll.paidCount;
    const nextPaid = !prevPaid;

    // Optimistic update
    item.paid = nextPaid;
    recomputePayrollSummary();
    renderPayroll();
    renderPayslipModal(uid);

    const paidBtn = $("btn-ps-toggle-paid");
    setBtnLoading(paidBtn, true);
    const res = await callApi("appTogglePaid", {
      uid: uid,
      periodKey: state.payroll.periodKey,
      paid: nextPaid
    });
    setBtnLoading(paidBtn, false);
    state.busy.delete("paid_" + uid);

    if (!res.ok) {
      // Rollback
      item.paid = prevPaid;
      state.payroll.paidCount = prevCount;
      recomputePayrollSummary();
      renderPayroll();
      if (state.payslipUid === uid) renderPayslipModal(uid);
      showToast("Kh\u00f4ng c\u1eadp nh\u1eadt \u0111\u01b0\u1ee3c tr\u1ea1ng th\u00e1i tr\u1ea3 l\u01b0\u01a1ng: " + res.message, "err");
      return;
    }

    if (res.data && typeof res.data.paidCount === "number") {
      state.payroll.paidCount = res.data.paidCount;
      renderPayroll();
    }
    saveJsonCache(LS.CACHE_PAYROLL, stripPayrollForCache(state.payroll));
    showToast(nextPaid ? "\u0110\u00e3 \u0111\u00e1nh d\u1ea5u \u0111\u00e3 tr\u1ea3 l\u01b0\u01a1ng." : "\u0110\u00e3 chuy\u1ec3n v\u1ec1 ch\u01b0a tr\u1ea3.", "ok");
  }

  async function copyTextSafe(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  async function copyPayslipZalo() {
    const item = findPayrollItem(state.payslipUid);
    if (!item || !state.payroll) return;
    const storeName = (state.dashboard && state.dashboard.storeName) ? state.dashboard.storeName : "5B Cham Cong";
    const basePay = item.basePay !== undefined ? Math.round(Number(item.basePay) || 0) : Math.round((Number(item.hours) || 0) * (Number(item.wage) || 0));
    const lines = [
      "PHIEU LUONG - " + storeName.toUpperCase(),
      "Ky: " + (state.payroll.periodLabel || ""),
      "Nhan vien: " + (item.name || item.uid) + " (" + item.uid + ")",
      "Vi tri: " + (item.role || "Nhan vien"),
      "------------------------",
      "Tong gio cong: " + formatHours(item.hours),
      "Don gia: " + formatVnd(item.wage) + "/h",
      "Luong co ban: " + formatVnd(basePay)
    ];
    if ((Number(item.otPay) || 0) > 0) lines.push("Phu troi OT (" + formatHours(item.otHours) + "): +" + formatVnd(item.otPay));
    if ((Number(item.holidayPay) || 0) > 0) lines.push("Phu troi CN/Le (" + formatHours(item.holidayHours) + "): +" + formatVnd(item.holidayPay));
    if ((Number(item.autoLatePen) || 0) > 0) lines.push("Phat di tre tu dong: -" + formatVnd(item.autoLatePen));
    lines.push("Thuong/Phat/Ung: " + formatSignedVnd(item.adjTotal || 0));
    if (item.lateCount > 0) lines.push("Di tre: " + item.lateCount + " lan");
    if (item.missingCount > 0) lines.push("Thieu quet: " + item.missingCount + " lan");
    lines.push("------------------------");
    lines.push("THUC LANH: " + formatVnd(item.netPay));
    lines.push("Trang thai: " + (item.paid ? "Da thanh toan" : "Cho thanh toan"));
    if (item.bankBin && item.bankAcc) {
      const bankLabel = BANK_NAME_BY_BIN[item.bankBin] || item.bankBin;
      lines.push("STK: " + item.bankAcc + " (" + bankLabel + ")");
    }

    const ok = await copyTextSafe(lines.join("\n"));
    showToast(ok ? "\u0110\u00e3 sao ch\u00e9p phi\u1ebfu l\u01b0\u01a1ng \u0111\u1ec3 g\u1eedi Zalo." : "Kh\u00f4ng sao ch\u00e9p \u0111\u01b0\u1ee3c, vui l\u00f2ng ch\u1ee5p m\u00e0n h\u00ecnh.", ok ? "ok" : "err");
  }

  // ==================== ADJUSTMENT MODAL ====================
  function syncAdjTypeUi(val) {
    const typeVal = (val === "Th\u01b0\u1edfng" || val === "Ph\u1ea1t") ? val : "\u1ee8ng l\u01b0\u01a1ng";
    if ($("adj-type")) $("adj-type").value = typeVal;
    const seg = $("adj-type-seg");
    if (seg) {
      const btns = seg.querySelectorAll("[data-adj-type]");
      for (let i = 0; i < btns.length; i++) {
        const act = btns[i].getAttribute("data-adj-type") === typeVal;
        btns[i].classList.toggle("is-active", act);
        btns[i].classList.toggle("active", act);
      }
    }
    const hint = $("adj-type-hint");
    if (hint) {
      if (typeVal === "Th\u01b0\u1edfng") {
        hint.textContent = "C\u1ed9ng th\u00eam v\u00e0o th\u1ef1c l\u00e3nh k\u1ef3 n\u00e0y";
        hint.className = "adj-type-hint is-plus";
      } else if (typeVal === "Ph\u1ea1t") {
        hint.textContent = "Tr\u1eeb ti\u1ec1n ph\u1ea1t kh\u1ecfi th\u1ef1c l\u00e3nh k\u1ef3 n\u00e0y";
        hint.className = "adj-type-hint is-minus";
      } else {
        hint.textContent = "Tr\u1eeb kho\u1ea3n \u0111\u00e3 \u1ee9ng kh\u1ecfi th\u1ef1c l\u00e3nh k\u1ef3 n\u00e0y";
        hint.className = "adj-type-hint is-minus";
      }
    }
    const noteEl = $("adj-note");
    if (noteEl) {
      if (typeVal === "Th\u01b0\u1edfng") noteEl.placeholder = "V\u00ed d\u1ee5: Th\u01b0\u1edfng doanh thu";
      else if (typeVal === "Ph\u1ea1t") noteEl.placeholder = "V\u00ed d\u1ee5: \u0110i tr\u1ec5 / l\u00e0m v\u1ee1 \u0111\u1ed3";
      else noteEl.placeholder = "V\u00ed d\u1ee5: \u1ee8ng ti\u1ec1n gi\u1eefa th\u00e1ng";
    }
  }

  function openAdjModal(uid) {
    const u = String(uid || state.payslipUid || "").trim().toUpperCase();
    if (!u) return;
    state.reqIds.adj = genReqId("adj");
    $("adj-uid").value = u;
    const titleEl = $("modal-adj-title");
    if (titleEl) titleEl.textContent = "\u0110i\u1ec1u ch\u1ec9nh \u2014 " + getStaffName(u);
    syncAdjTypeUi("\u1ee8ng l\u01b0\u01a1ng");
    $("adj-amount").value = "";
    $("adj-note").value = "";
    const btn = $("btn-save-adj");
    if (btn) btn.disabled = false;
    openModal("modal-adj");
  }

  async function submitAdjustment() {
    if (state.busy.has("adj")) return;
    const uid = String($("adj-uid").value || "").trim().toUpperCase();
    const type = String($("adj-type").value || "").trim();
    const amount = parseMoneyInputVal($("adj-amount").value);
    const note = String($("adj-note").value || "").trim();

    if (!uid) {
      showToast("Thi\u1ebfu m\u00e3 th\u1ebb nh\u00e2n vi\u00ean.", "err");
      return;
    }
    if (!isFinite(amount) || amount <= 0) {
      showToast("S\u1ed1 ti\u1ec1n ph\u1ea3i l\u1edbn h\u01a1n 0.", "err");
      return;
    }
    if (!state.reqIds.adj) state.reqIds.adj = genReqId("adj");

    const btn = $("btn-save-adj");
    state.busy.add("adj");
    setBtnLoading(btn, true);

    const res = await callApi("appAddAdjustment", {
      uid: uid,
      type: type,
      amount: amount,
      note: note,
      reqId: state.reqIds.adj
    });

    state.busy.delete("adj");
    setBtnLoading(btn, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    state.reqIds.adj = "";
    closeModal("modal-adj");
    showToast("\u0110\u00e3 l\u01b0u kho\u1ea3n " + type.toLowerCase() + ".", "ok");
    await loadPayroll(true);
  }

  // ==================== STAFF MODAL + AVATAR COMPRESSION + REPLACE CARD ====================
  function compressAvatarFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf("image/") !== 0) {
        reject(new Error("Vui l\u00f2ng ch\u1ecdn t\u1ec7p h\u00ecnh \u1ea3nh h\u1ee3p l\u1ec7."));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(objectUrl);
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const sw = img.naturalWidth || img.width;
        const sh = img.naturalHeight || img.height;
        const side = Math.min(sw, sh);
        const sx = Math.max(0, Math.floor((sw - side) / 2));
        const sy = Math.max(0, Math.floor((sh - side) / 2));
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

        let dataUri = canvas.toDataURL("image/jpeg", 0.6);
        if (dataUri.length > MAX_AVATAR_B64_LEN) {
          dataUri = canvas.toDataURL("image/jpeg", 0.45);
        }
        if (dataUri.length > MAX_AVATAR_B64_LEN) {
          reject(new Error("\u1ea2nh sau khi n\u00e9n v\u1eabn v\u01b0\u1ee3t qu\u00e1 45KB. H\u00e3y ch\u1ecdn \u1ea3nh kh\u00e1c."));
          return;
        }
        resolve(dataUri);
      };
      img.onerror = function () {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Kh\u00f4ng \u0111\u1ecdc \u0111\u01b0\u1ee3c \u1ea3nh \u0111\u00e3 ch\u1ecdn."));
      };
      img.src = objectUrl;
    });
  }

  function openStaffModal(uid, isNewCardFromAlert) {
    const normalizedUid = cleanUid(uid);
    const existing = normalizedUid ? findPayrollItem(normalizedUid) : null;
    const isEditExisting = Boolean(existing && !isNewCardFromAlert);
    const defaultWage = (state.dashboard && state.dashboard.settings && Number(state.dashboard.settings.defaultWage) >= 0)
      ? Number(state.dashboard.settings.defaultWage)
      : 25000;

    state.editingStaffUid = isEditExisting ? existing.uid : "";
    state.pendingAvatarB64 = null;

    const titleEl = $("modal-staff-title");
    if (titleEl) {
      titleEl.textContent = isNewCardFromAlert
        ? "Duy\u1ec7t h\u1ed3 s\u01a1 nh\u00e2n vi\u00ean m\u1edbi"
        : (isEditExisting ? "S\u1eeda h\u1ed3 s\u01a1 nh\u00e2n vi\u00ean" : "Th\u00eam nh\u00e2n vi\u00ean m\u1edbi");
    }

    const uidEl = $("stf-uid");
    const nameEl = $("stf-name");
    const roleEl = $("stf-role");
    const wageEl = $("stf-wage");
    const shiftEl = $("stf-shift");
    const statusEl = $("stf-status");
    const bankBinEl = $("stf-bank-bin");
    const bankAccEl = $("stf-bank-acc");
    const avPreview = $("stf-avatar-preview");
    const avInput = $("stf-avatar-input");
    const repBtn = $("btn-open-replace-card");
    const reclaimBtn = $("btn-reclaim-card");
    const delBtn = $("btn-delete-staff");
    const empBox = $("stf-emp-portal-box");

    if (avInput) avInput.value = "";
    if (uidEl) {
      uidEl.value = normalizedUid;
      uidEl.readOnly = isEditExisting || isNewCardFromAlert;
    }

    if (isEditExisting) {
      nameEl.value = existing.name || "";
      roleEl.value = existing.role || "";
      wageEl.value = formatMoneyInputVal(existing.wage || 0);
      shiftEl.value = existing.shiftStd || "";
      const isInactive = String(existing.status || "").indexOf("T\u1ea1m ngh\u1ec9") !== -1;
      state.editingStaffSavedActive = Boolean(!isInactive && existing.uid.indexOf("OLD_") !== 0);
      statusEl.value = isInactive
        ? "\u25CF T\u1ea1m ngh\u1ec9"
        : "\u25CF \u0110ang l\u00e0m";
      renderSelectedBankTrigger(existing.bankBin || "");
      bankAccEl.value = existing.bankAcc || "";
      const avUri = getAvatarUri(existing.uid, existing.avatar);
      if (avUri) avPreview.setAttribute("src", avUri);
      else avPreview.removeAttribute("src");
      if (repBtn) repBtn.hidden = false;
      if (reclaimBtn) reclaimBtn.hidden = !(isInactive && existing.uid.indexOf("OLD_") !== 0);
      if (empBox) empBox.hidden = !(!isInactive && existing.uid.indexOf("OLD_") !== 0);
      if (delBtn) {
        delBtn.hidden = false;
        delBtn.querySelector("span").textContent = "X\u00f3a nh\u00e2n vi\u00ean";
      }
    } else if (isNewCardFromAlert) {
      nameEl.value = "";
      roleEl.value = "Nh\u00e2n vi\u00ean";
      wageEl.value = formatMoneyInputVal(defaultWage > 0 ? defaultWage : 25000);
      shiftEl.value = "Xoay ca";
      statusEl.value = "\u25CF \u0110ang l\u00e0m";
      renderSelectedBankTrigger("");
      bankAccEl.value = "";
      // Show ESP32-captured face portrait from unnamedCards/avatarCache!
      let newAv = getAvatarUri(normalizedUid, "");
      if (!newAv && state.dashboard && Array.isArray(state.dashboard.unnamedCards)) {
        for (let i = 0; i < state.dashboard.unnamedCards.length; i++) {
          if (state.dashboard.unnamedCards[i].uid === normalizedUid) {
            newAv = getAvatarUri(normalizedUid, state.dashboard.unnamedCards[i].avatar);
            break;
          }
        }
      }
      if (newAv) avPreview.setAttribute("src", newAv);
      else avPreview.removeAttribute("src");
      if (repBtn) repBtn.hidden = true;
      if (reclaimBtn) reclaimBtn.hidden = true;
      state.editingStaffSavedActive = false;
      if (empBox) empBox.hidden = true;
      if (delBtn) {
        delBtn.hidden = false;
        delBtn.querySelector("span").textContent = "X\u00f3a th\u1ebb n\u00e0y";
      }
    } else {
      nameEl.value = "";
      roleEl.value = "Nh\u00e2n vi\u00ean";
      wageEl.value = formatMoneyInputVal(defaultWage > 0 ? defaultWage : 25000);
      shiftEl.value = "Xoay ca";
      statusEl.value = "\u25CF \u0110ang l\u00e0m";
      renderSelectedBankTrigger("");
      bankAccEl.value = "";
      avPreview.removeAttribute("src");
      if (repBtn) repBtn.hidden = true;
      if (reclaimBtn) reclaimBtn.hidden = true;
      state.editingStaffSavedActive = false;
      if (empBox) empBox.hidden = true;
      if (delBtn) delBtn.hidden = true;
    }

    const saveBtn = $("btn-save-staff");
    if (saveBtn) saveBtn.disabled = false;
    openModal("modal-staff");
  }

  async function reclaimStaffCard() {
    const uid = cleanUid(state.editingStaffUid || ($("stf-uid") ? $("stf-uid").value : ""));
    if (!uid || uid.indexOf("OLD_") === 0 || state.busy.has("reclaim_" + uid)) return;
    const msg = "Thu h\u1ed3i th\u1ebb v\u1eadt l\u00fd " + uid + " c\u1ee7a " + getStaffName(uid) + "?\n\n" +
      "\u2022 B\u1ea3ng l\u01b0\u01a1ng v\u00e0 gi\u1edd c\u00f4ng c\u0169 c\u1ee7a nh\u00e2n vi\u00ean n\u00e0y \u0111\u01b0\u1ee3c chuy\u1ec3n sang m\u00e3 l\u01b0u tr\u1eef ri\u00eang (gi\u1eef nguy\u00ean \u0111\u1ec3 tr\u1ea3 l\u01b0\u01a1ng).\n" +
      "\u2022 Th\u1ebb v\u1eadt l\u00fd " + uid + " s\u1ebd \u0111\u01b0\u1ee3c gi\u1ea3i ph\u00f3ng ngay \u0111\u1ec3 n\u1ea1p cho nh\u00e2n vi\u00ean m\u1edbi (kh\u00f4ng tr\u1ed9n c\u00f4ng).";
    const dlg = await showAppDialog({
      title: "Thu h\u1ed3i th\u1ebb nh\u00e2n vi\u00ean",
      message: msg,
      confirmText: "Thu h\u1ed3i th\u1ebb",
      tone: "primary"
    });
    if (!dlg.confirmed) return;
    const btn = $("btn-reclaim-card");
    state.busy.add("reclaim_" + uid);
    setBtnLoading(btn, true);
    const res = await callApi("appReclaimCard", { uid: uid });
    state.busy.delete("reclaim_" + uid);
    setBtnLoading(btn, false);
    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }
    const archUid = res.data && res.data.archivedUid ? res.data.archivedUid : ("OLD_" + uid);
    if (state.avatarCache[uid]) {
      state.avatarCache[archUid] = state.avatarCache[uid];
      delete state.avatarCache[uid];
    }
    closeModal("modal-staff");
    showToast("\u0110\u00e3 thu h\u1ed3i th\u1ebb " + uid + " \u2014 s\u1eb5n s\u00e0ng c\u1ea5p cho ng\u01b0\u1eddi m\u1edbi.", "ok");
    await Promise.all([loadDashboard(true), loadLogs(true, true), loadPayroll(true)]);
  }

  async function deleteStaff(uidRaw) {
    const uid = cleanUid(uidRaw || state.editingStaffUid || ($("stf-uid") ? $("stf-uid").value : ""));
    if (!uid || state.busy.has("del_staff_" + uid)) return;
    const pItem = findPayrollItem(uid);
    const hasPayrollActivity = Boolean(pItem && ((Number(pItem.hours) || 0) > 0 || (Number(pItem.adjTotal) || 0) !== 0));
    const confirmMsg = hasPayrollActivity
      ? ("C\u1ea2NH B\u00c1O: " + getStaffName(uid) + " (" + uid + ") \u0111ang c\u00f3 " + formatHours(pItem.hours) +
          ((Number(pItem.adjTotal) || 0) !== 0 ? (" v\u00e0 \u0111i\u1ec1u ch\u1ec9nh " + formatSignedVnd(pItem.adjTotal)) : "") +
          " trong k\u1ef3 l\u01b0\u01a1ng n\u00e0y.\n\nKhuy\u1ebfn ngh\u1ecb ch\u1ecdn tr\u1ea1ng th\u00e1i \"T\u1ea1m ngh\u1ec9\" thay v\u00ec x\u00f3a \u0111\u1ec3 gi\u1eef nguy\u00ean l\u1ecbch s\u1eed l\u01b0\u01a1ng v\u00e0 tr\u00e1nh nh\u1ea7m l\u1eabn khi t\u00e1i s\u1eed d\u1ee5ng th\u1ebb v\u1eadt l\u00fd.\n\nB\u1ea1n v\u1eabn ch\u1eafc ch\u1eafn mu\u1ed1n X\u00d3A?")
      : ("X\u00f3a nh\u00e2n vi\u00ean " + getStaffName(uid) + " (" + uid + ")?\n\nTh\u1ebb n\u00e0y s\u1ebd b\u1ecb kh\u00f3a ch\u1ea5m c\u00f4ng ngay l\u1eadp t\u1ee9c.");
    const dlg = await showAppDialog({
      title: "X\u00f3a nh\u00e2n vi\u00ean",
      message: confirmMsg,
      confirmText: "X\u00f3a",
      tone: "danger"
    });
    if (!dlg.confirmed) return;
    const delBtn = $("btn-delete-staff");
    state.busy.add("del_staff_" + uid);
    setBtnLoading(delBtn, true);
    const res = await callApi("appDeleteStaff", { uid: uid });
    state.busy.delete("del_staff_" + uid);
    setBtnLoading(delBtn, false);
    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }
    delete state.avatarCache[uid];
    if (state.modalStack.indexOf("modal-staff") !== -1) closeModal("modal-staff");
    showToast("\u0110\u00e3 x\u00f3a nh\u00e2n vi\u00ean v\u00e0 kh\u00f3a th\u1ebb " + uid + ".", "ok");
    await Promise.all([loadDashboard(true), loadPayroll(true)]);
  }

  async function deleteAdjustment(adjId) {
    const id = String(adjId || "").trim();
    if (!id || state.busy.has("del_adj_" + id)) return;
    const dlg = await showAppDialog({
      title: "X\u00f3a kho\u1ea3n \u0111i\u1ec1u ch\u1ec9nh",
      message: "B\u1ea1n c\u00f3 ch\u1eafc mu\u1ed1n x\u00f3a kho\u1ea3n th\u01b0\u1edfng / ph\u1ea1t / \u1ee9ng n\u00e0y?",
      confirmText: "X\u00f3a",
      tone: "danger"
    });
    if (!dlg.confirmed) return;
    state.busy.add("del_adj_" + id);
    const res = await callApi("appDeleteAdjustment", { adjId: id });
    state.busy.delete("del_adj_" + id);
    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }
    showToast("\u0110\u00e3 x\u00f3a kho\u1ea3n \u0111i\u1ec1u ch\u1ec9nh.", "ok");
    await loadPayroll(true);
  }

  function openEnrollGuideModal() {
    renderEnrollPendingList();
    openModal("modal-enroll-guide");
  }

  function renderEnrollPendingList() {
    const box = $("enroll-pending-list");
    if (!box) return;
    const unnamed = (state.dashboard && Array.isArray(state.dashboard.unnamedCards))
      ? state.dashboard.unnamedCards
      : [];
    if (unnamed.length === 0) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    let html = "";
    for (let i = 0; i < unnamed.length; i++) {
      const c = unnamed[i];
      const avUri = getAvatarUri(c.uid, c.avatar);
      const mediaHtml = avUri
        ? '<img class="pending-enroll-avatar" src="' + escHtml(avUri) + '" alt="\u1ea2nh nh\u00e2n vi\u00ean">'
        : '<div class="pending-enroll-avatar">' + SVG.user + "</div>";
      html += '<div class="pending-enroll-card">' +
        mediaHtml +
        '<div class="item-body">' +
          '<div class="item-title">Th\u1ebb v\u1eeba qu\u1eb9t ch\u1edd nh\u1eadp</div>' +
          '<div class="item-sub tabular">' + escHtml(c.uid) + "</div>" +
        "</div>" +
        '<button type="button" class="btn btn-primary btn-xs" data-action="name-card" data-uid="' + escHtml(c.uid) + '">Nh\u1eadp ngay</button>' +
      "</div>";
    }
    box.innerHTML = html;
  }

  async function checkNewEnrolledCard() {
    const btn = $("btn-enroll-check");
    setBtnLoading(btn, true);
    await Promise.all([loadDashboard(true), loadPayroll(true)]);
    setBtnLoading(btn, false);
    renderEnrollPendingList();
    const unnamed = (state.dashboard && Array.isArray(state.dashboard.unnamedCards))
      ? state.dashboard.unnamedCards
      : [];
    if (unnamed.length > 0) {
      closeModal("modal-enroll-guide");
      openStaffModal(unnamed[0].uid, true);
    } else {
      showToast("Ch\u01b0a th\u1ea5y th\u1ebb m\u1edbi. H\u00e3y qu\u1eb9t Th\u1ebb Ch\u1ee7 r\u1ed3i ch\u1ea1m th\u1ebb tr\u1eafng l\u00ean m\u00e1y.", "warn");
    }
  }

  async function submitSaveStaff() {
    if (state.busy.has("staff")) return;
    const uid = cleanUid($("stf-uid").value);
    const name = String($("stf-name").value || "").trim();
    const role = String($("stf-role").value || "").trim();
    const wage = parseMoneyInputVal($("stf-wage").value);
    const shiftStd = String($("stf-shift").value || "").trim();
    const status = String($("stf-status").value || "\u25CF \u0110ang l\u00e0m");
    const bankBin = String($("stf-bank-bin").value || "").replace(/[^\d]/g, "");
    const bankAcc = String($("stf-bank-acc").value || "").replace(/[^A-Za-z0-9]/g, "");

    if (!uid) {
      showToast("Vui l\u00f2ng nh\u1eadp m\u00e3 th\u1ebb nh\u00e2n vi\u00ean.", "err");
      return;
    }
    if (!name) {
      showToast("Vui l\u00f2ng nh\u1eadp h\u1ecd t\u00ean nh\u00e2n vi\u00ean.", "err");
      return;
    }
    if (!isFinite(wage) || wage < 0) {
      showToast("L\u01b0\u01a1ng m\u1ed7i gi\u1edd ph\u1ea3i l\u1edbn h\u01a1n ho\u1eb7c b\u1eb1ng 0.", "err");
      return;
    }

    const payload = {
      uid: uid,
      name: name,
      role: role,
      wage: Math.round(wage),
      shiftStd: shiftStd,
      status: status,
      bankBin: bankBin,
      bankAcc: bankAcc
    };
    if (state.pendingAvatarB64) {
      payload.avatarB64 = state.pendingAvatarB64;
    }

    const btn = $("btn-save-staff");
    state.busy.add("staff");
    setBtnLoading(btn, true);

    const res = await callApi("appSaveStaff", payload);
    state.busy.delete("staff");
    setBtnLoading(btn, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    if (state.pendingAvatarB64) {
      rememberAvatar(uid, state.pendingAvatarB64);
    }
    closeModal("modal-staff");
    showToast("\u0110\u00e3 l\u01b0u h\u1ed3 s\u01a1 " + name + ".", "ok");
    await Promise.all([loadDashboard(true), loadPayroll(true)]);
  }

  function populateReplacePendingList(oldUid) {
    const pWrap = $("rep-pending-wrap");
    const pSel = $("rep-pending-select");
    const unnamed = (state.dashboard && Array.isArray(state.dashboard.unnamedCards))
      ? state.dashboard.unnamedCards.filter(function (c) { return c.uid !== oldUid; })
      : [];
    if (pWrap && pSel) {
      if (unnamed.length > 0) {
        pWrap.hidden = false;
        let opts = '<option value="">-- Ch\u1ecdn th\u1ebb v\u1eeba qu\u1eb9t --</option>';
        for (let i = 0; i < unnamed.length; i++) {
          opts += '<option value="' + escHtml(unnamed[i].uid) + '">' + escHtml(unnamed[i].uid + (unnamed[i].lastTime ? " (" + unnamed[i].lastTime + ")" : "")) + "</option>";
        }
        pSel.innerHTML = opts;
      } else {
        pWrap.hidden = true;
        pSel.innerHTML = '<option value="">-- Ch\u1ecdn th\u1ebb v\u1eeba qu\u1eb9t --</option>';
      }
    }
    return unnamed;
  }

  function openReplaceCardModal() {
    const oldUid = state.editingStaffUid || cleanUid($("stf-uid").value);
    if (!oldUid) return;
    $("rep-old-uid").value = oldUid;
    $("rep-new-uid").value = "";
    populateReplacePendingList(oldUid);
    const btn = $("btn-confirm-replace");
    if (btn) btn.disabled = false;
    openModal("modal-replace-card");
  }

  async function refreshReplaceCardPending() {
    const btn = $("btn-rep-refresh");
    setBtnLoading(btn, true);
    await loadDashboard(true);
    setBtnLoading(btn, false);
    const oldUid = cleanUid($("rep-old-uid").value);
    const list = populateReplacePendingList(oldUid);
    if (list.length > 0) {
      $("rep-pending-select").value = list[0].uid;
      $("rep-new-uid").value = list[0].uid;
      showToast("\u0110\u00e3 t\u00ecm th\u1ea5y " + list.length + " th\u1ebb m\u1edbi ch\u1edd \u0111\u1ed5i.", "ok");
    } else {
      showToast("Ch\u01b0a th\u1ea5y th\u1ebb m\u1edbi. H\u00e3y qu\u1eb9t Th\u1ebb Ch\u1ee7 r\u1ed3i ch\u1ea1m th\u1ebb tr\u1eafng m\u1edbi l\u00ean m\u00e1y.", "warn");
    }
  }

  async function submitReplaceCard() {
    if (state.busy.has("replace")) return;
    const oldUid = cleanUid($("rep-old-uid").value);
    const newUid = cleanUid($("rep-new-uid").value);
    if (!oldUid || !newUid || oldUid === newUid) {
      showToast("Vui l\u00f2ng nh\u1eadp m\u00e3 th\u1ebb m\u1edbi kh\u00e1c v\u1edbi m\u00e3 c\u0169.", "err");
      return;
    }

    const btn = $("btn-confirm-replace");
    state.busy.add("replace");
    setBtnLoading(btn, true);

    const res = await callApi("appReplaceCard", { oldUid: oldUid, newUid: newUid });
    state.busy.delete("replace");
    setBtnLoading(btn, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    if (state.avatarCache[oldUid]) {
      state.avatarCache[newUid] = state.avatarCache[oldUid];
      delete state.avatarCache[oldUid];
    }

    closeModal("modal-replace-card");
    closeModal("modal-staff");
    showToast("\u0110\u00e3 \u0111\u1ed5i th\u1ebb " + oldUid + " sang " + newUid + ".", "ok");
    await Promise.all([loadDashboard(true), loadLogs(true, true), loadPayroll(true)]);
  }

  // ==================== SETTINGS TAB & DYNAMIC SHIFTS ====================
  function renderShiftsEditor() {
    const listEl = $("set-shifts-list");
    const addBtn = $("btn-add-shift");
    const panelEl = $("set-shifts-panel");
    const lateOn = Boolean($("set-late-en") && $("set-late-en").checked);
    if (panelEl) panelEl.hidden = !lateOn;
    if (!listEl) return;

    const shifts = Array.isArray(state.draftShifts) ? state.draftShifts : [];
    let html = "";
    for (let i = 0; i < shifts.length; i++) {
      const sh = shifts[i];
      const disDel = shifts.length <= 1 ? " disabled" : "";
      const tm = /^(\d{2}):(\d{2})$/.exec(String(sh.start || "07:00").trim());
      const shH = tm ? Number(tm[1]) : 7;
      const shM = tm ? Number(tm[2]) : 0;
      html += '<div class="shift-row" data-shift-idx="' + i + '">' +
        '<input type="text" class="input input-compact" data-shift-field="name" maxlength="30" placeholder="T\u00ean ca" value="' + escHtml(sh.name || "") + '">' +
        '<span class="vn-time-24 vn-time-24-compact">' +
          '<svg viewBox="0 0 24 24" class="icon icon-xs vn-time-ico" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>' +
          '<select class="vn-time-sel tabular" data-shift-part="hh" aria-label="Gi\u1edd b\u1eaft \u0111\u1ea7u ca">' + buildTime24Options(23, 1, shH) + "</select>" +
          '<span class="vn-time-colon" aria-hidden="true">:</span>' +
          '<select class="vn-time-sel tabular" data-shift-part="mm" aria-label="Ph\u00fat b\u1eaft \u0111\u1ea7u ca">' + buildTime24Options(59, 5, shM) + "</select>" +
        "</span>" +
        '<button type="button" class="shift-del-btn" data-action="del-shift" data-shift-idx="' + i + '" aria-label="X\u00f3a ca"' + disDel + ">" + SVG.trash + "</button>" +
      "</div>";
    }
    listEl.innerHTML = html;
    if (addBtn) addBtn.disabled = shifts.length >= 8;

    // Also sync staff shift datalist presets dynamically
    const dl = $("shift-presets");
    if (dl && shifts.length > 0) {
      let opts = "";
      for (let i = 0; i < shifts.length; i++) {
        if (shifts[i].name) opts += '<option value="' + escHtml(shifts[i].name) + '"></option>';
      }
      opts += '<option value="Xoay ca"></option>';
      dl.innerHTML = opts;
    }
  }

  function setSettingsDirty(flag) {
    state.settingsDirty = Boolean(flag);
    const btn = $("btn-save-settings");
    if (btn) {
      const lbl = btn.querySelector("span");
      const text = state.settingsDirty ? "L\u01b0u c\u00e0i \u0111\u1eb7t \u2022 Ch\u01b0a l\u01b0u" : "L\u01b0u c\u00e0i \u0111\u1eb7t";
      if (lbl) lbl.textContent = text;
      else btn.textContent = text;
    }
    const dirtyBar = $("settings-dirty-bar");
    if (dirtyBar) {
      dirtyBar.hidden = !(state.settingsDirty && state.activeTab === "settings");
    }
  }

  function populateSettingsTab(fromRefresh) {
    renderStoreAvatar();
    const s = (state.dashboard && state.dashboard.settings) ? state.dashboard.settings : null;
    if (s && !(fromRefresh && state.settingsDirty)) {
      $("set-store-name").value = s.storeName || "";
      $("set-period-start").value = s.periodStart || "";
      $("set-period-end").value = s.periodEnd || "";
      syncVnDateInput($("set-period-start"));
      syncVnDateInput($("set-period-end"));
      $("set-late-en").checked = Boolean(s.lateEnabled);
      if (Array.isArray(s.shifts) && s.shifts.length >= 1) {
        state.draftShifts = s.shifts.map(function (it) {
          return { name: String(it.name || ""), start: String(it.start || "07:00") };
        });
      } else {
        state.draftShifts = [
          { name: "Ca s\u00e1ng", start: s.morningStart || "07:00" },
          { name: "Ca chi\u1ec1u", start: s.afternoonStart || "12:00" },
          { name: "Ca t\u1ed1i", start: s.eveningStart || "17:00" }
        ];
      }
      renderShiftsEditor();
      $("set-grace").value = String(s.graceMin !== undefined ? s.graceMin : 10);
      $("set-round").checked = Boolean(s.round1000);
      if ($("set-emp-show-pay")) $("set-emp-show-pay").checked = (s.empShowPay !== false);
      $("set-default-wage").value = formatMoneyInputVal(s.defaultWage !== undefined ? s.defaultWage : 0);
      $("set-retention").value = String(s.retentionDays !== undefined ? s.retentionDays : 30);
      if ($("set-dup-sec")) $("set-dup-sec").value = String(s.dupSec !== undefined ? s.dupSec : 60);
    }
    const sheetLink = $("btn-open-sheet");
    if (sheetLink) {
      const sUrl = (state.dashboard && isValidHttpUrl(state.dashboard.sheetUrl)) ? state.dashboard.sheetUrl : "";
      if (sUrl) {
        sheetLink.setAttribute("href", sUrl);
        sheetLink.hidden = false;
      } else {
        sheetLink.removeAttribute("href");
        sheetLink.hidden = true;
      }
    }
    const devCard = $("set-device-card");
    if (devCard && state.dashboard) {
      const st = state.dashboard.storageStats || { logRows: 0, imgRows: 0, staffCount: 0 };
      devCard.innerHTML =
        '<div class="device-meta-item"><span class="device-meta-label">M\u00e1y</span><span class="device-meta-value">' + escHtml(state.dashboard.deviceId || "Ch\u01b0a r\u00f5") + "</span></div>" +
        '<div class="device-meta-item"><span class="device-meta-label">\u0110\u1ed3ng b\u1ed9</span><span class="device-meta-value">' + escHtml(formatRelativeSync(state.dashboard.lastSyncIso)) + "</span></div>" +
        '<div class="device-meta-item"><span class="device-meta-label">Nh\u00e2n s\u1ef1</span><span class="device-meta-value">' + escHtml(String(st.staffCount || 0) + " NV \u2022 " + String(st.logRows || 0) + " l\u01b0\u1ee3t") + "</span></div>" +
        '<div class="device-meta-item"><span class="device-meta-label">\u1ea2nh l\u01b0u</span><span class="device-meta-value">' + escHtml(String(st.imgRows || 0) + " \u1ea3nh") + "</span></div>";
    }
    const newKeyBox = $("set-new-key-box");
    if (newKeyBox) {
      newKeyBox.hidden = !state.lastRotatedKey;
      const codeEl = newKeyBox.querySelector("[data-new-key-text]");
      if (codeEl) codeEl.textContent = state.lastRotatedKey || "";
    }
    const pruneDesc = $("set-prune-desc");
    if (pruneDesc && state.dashboard) {
      pruneDesc.textContent = state.dashboard.autoPruneActive
        ? "T\u1ef1 \u0111\u1ed9ng d\u1ecdn Ch\u1ee7 Nh\u1eadt 04:00"
        : "Gi\u1eef b\u1ea3ng t\u00ednh lu\u00f4n nh\u1eb9";
    }
    renderShiftsSummary();
    renderPayRulesSummary();
  }

  function renderShiftsSummary() {
    const el = $("shifts-summary");
    if (!el) return;
    const s = (state.dashboard && state.dashboard.settings) ? state.dashboard.settings : null;
    if (!s || !s.lateEnabled) {
      el.textContent = "\u0110ang t\u1eaft";
      return;
    }
    const shifts = Array.isArray(s.shifts) ? s.shifts : [];
    const grace = Number(s.graceMin) || 0;
    const times = shifts.slice(0, 3).map(function (it) { return it.start || ""; }).filter(Boolean).join(" \u2022 ");
    el.textContent = shifts.length + " ca" + (times ? (" (" + times + (shifts.length > 3 ? "\u2026" : "") + ")") : "") + " \u2022 Tr\u1ec5 " + grace + "p";
  }

  function openShiftsModal() {
    const s = (state.dashboard && state.dashboard.settings) ? state.dashboard.settings : null;
    if (s) {
      $("set-late-en").checked = Boolean(s.lateEnabled);
      if (Array.isArray(s.shifts) && s.shifts.length >= 1) {
        state.draftShifts = s.shifts.map(function (it) {
          return { name: String(it.name || ""), start: String(it.start || "07:00") };
        });
      } else {
        state.draftShifts = [
          { name: "Ca s\u00e1ng", start: s.morningStart || "07:00" },
          { name: "Ca chi\u1ec1u", start: s.afternoonStart || "12:00" },
          { name: "Ca t\u1ed1i", start: s.eveningStart || "17:00" }
        ];
      }
      $("set-grace").value = String(s.graceMin !== undefined ? s.graceMin : 10);
    }
    renderShiftsEditor();
    openModal("modal-shifts");
  }

  async function saveShiftsFromModal() {
    if (state.busy.has("save_shifts")) return;
    const cleanShifts = (state.draftShifts || [])
      .map(function (sh) {
        return { name: String(sh.name || "").trim(), start: String(sh.start || "").trim() };
      })
      .filter(function (sh) { return sh.name || sh.start; });
    if (cleanShifts.length < 1) {
      showToast("C\u1ea7n \u00edt nh\u1ea5t 1 ca l\u00e0m.", "err");
      return;
    }
    for (let i = 0; i < cleanShifts.length; i++) {
      if (!cleanShifts[i].name) {
        showToast("Vui l\u00f2ng nh\u1eadp t\u00ean cho ca s\u1ed1 " + (i + 1) + ".", "err");
        return;
      }
      if (!/^\d{2}:\d{2}$/.test(cleanShifts[i].start)) {
        showToast("Gi\u1edd b\u1eaft \u0111\u1ea7u ca \"" + cleanShifts[i].name + "\" kh\u00f4ng h\u1ee3p l\u1ec7.", "err");
        return;
      }
    }
    const payload = {
      lateEnabled: Boolean($("set-late-en").checked),
      shifts: cleanShifts,
      graceMin: Math.max(0, Math.round(Number($("set-grace").value) || 0))
    };
    const btn = $("btn-save-shifts");
    state.busy.add("save_shifts");
    setBtnLoading(btn, true);
    const res = await callApi("appRepairFormulas", { mode: "save_settings", payload: payload });
    state.busy.delete("save_shifts");
    setBtnLoading(btn, false);
    if (!res.ok) { showToast(res.message, "err"); return; }
    closeModal("modal-shifts");
    showToast("\u0110\u00e3 l\u01b0u ca l\u00e0m v\u00e0 m\u1ee9c \u0111i tr\u1ec5.", "ok");
    await Promise.all([loadDashboard(true), loadPayroll(true)]);
  }

  // ==================== PAY RULES (OT / LATE PENALTY / HOLIDAYS) ====================
  function defaultPayRulesObj() {
    return {
      otEnabled: false,
      otAfterHours: 8,
      otMultiplier: 1.5,
      latePenEnabled: false,
      latePenMode: "per_time",
      latePenAmount: 20000,
      latePenMaxDay: 50000,
      sundayMultiplier: 1,
      specialDays: []
    };
  }

  function renderPayRulesSummary() {
    const el = $("pay-rules-summary");
    if (!el) return;
    const pr = (state.dashboard && state.dashboard.payRules) ? state.dashboard.payRules : defaultPayRulesObj();
    const parts = [];
    if (pr.otEnabled && Number(pr.otMultiplier) > 1) parts.push("OT \u00d7" + pr.otMultiplier);
    if (pr.latePenEnabled && Number(pr.latePenAmount) > 0) {
      parts.push("Tr\u1ec5 " + Math.round(Number(pr.latePenAmount) / 1000) + "k/" + (pr.latePenMode === "per_min" ? "ph\u00fat" : "l\u1ea7n"));
    }
    if (Number(pr.sundayMultiplier) > 1) parts.push("CN \u00d7" + pr.sundayMultiplier);
    if (Array.isArray(pr.specialDays) && pr.specialDays.length > 0) parts.push(pr.specialDays.length + " ng\u00e0y l\u1ec5");
    el.textContent = parts.length > 0 ? parts.join(" \u2022 ") : "\u0110ang t\u1eaft";
  }

  function switchPayRulesTab(tab) {
    const valid = ["ot", "holiday", "late"];
    const target = valid.indexOf(tab) !== -1 ? tab : "ot";
    for (let i = 0; i < valid.length; i++) {
      const p = $("pr-panel-" + valid[i]);
      if (p) p.hidden = valid[i] !== target;
    }
    const seg = $("seg-pr-tab");
    if (seg) {
      const btns = seg.querySelectorAll("[data-pr-tab]");
      for (let i = 0; i < btns.length; i++) {
        const act = btns[i].getAttribute("data-pr-tab") === target;
        btns[i].classList.toggle("is-active", act);
        btns[i].classList.toggle("active", act);
      }
    }
  }

  function updatePayRulesPreviews() {
    const pr = state.draftPayRules;
    if (!pr) return;
    const otBody = $("pr-ot-body");
    if (otBody) otBody.hidden = !pr.otEnabled;
    const otPills = $("pr-ot-presets") ? $("pr-ot-presets").querySelectorAll("[data-ot-mult]") : [];
    for (let i = 0; i < otPills.length; i++) {
      otPills[i].classList.toggle("is-active", Number(otPills[i].getAttribute("data-ot-mult")) === Number(pr.otMultiplier));
    }
    const sunPills = $("pr-sun-presets") ? $("pr-sun-presets").querySelectorAll("[data-sun-mult]") : [];
    for (let i = 0; i < sunPills.length; i++) {
      sunPills[i].classList.toggle("is-active", Number(sunPills[i].getAttribute("data-sun-mult")) === Number(pr.sundayMultiplier));
    }
    const otPrev = $("pr-ot-preview");
    if (otPrev) {
      const sampleBase = 25000;
      const aft = Number(pr.otAfterHours) || 8;
      const mul = Number(pr.otMultiplier) || 1.5;
      const extra = Math.round(sampleBase * Math.max(0, mul - 1));
      otPrev.textContent = "V\u00ed d\u1ee5: L\u01b0\u01a1ng 25.000\u0111/h, l\u00e0m " + (aft + 2) + "h \u2192 2h v\u01b0\u1ee3t c\u1ed9ng th\u00eam " + formatVnd(extra * 2) + ".";
    }
    const lateBody = $("pr-late-body");
    if (lateBody) lateBody.hidden = !pr.latePenEnabled;
    const amtLbl = $("pr-late-amt-label");
    if (amtLbl) amtLbl.textContent = pr.latePenMode === "per_min" ? "Ph\u1ea1t / ph\u00fat" : "Ph\u1ea1t / l\u1ea7n";
    const latePrev = $("pr-late-preview");
    if (latePrev) {
      const amt = Math.round(Number(pr.latePenAmount) || 0);
      const maxD = Math.round(Number(pr.latePenMaxDay) || 0);
      let sample = pr.latePenMode === "per_min" ? (15 * amt) : amt;
      if (maxD > 0) sample = Math.min(sample, maxD);
      latePrev.textContent = pr.latePenMode === "per_min"
        ? ("V\u00ed d\u1ee5: Tr\u1ec5 v\u01b0\u1ee3t 15 ph\u00fat \u2192 ph\u1ea1t " + formatVnd(sample) + (maxD > 0 ? (" (tr\u1ea7n " + formatVnd(maxD) + ")") : "") + ".")
        : ("V\u00ed d\u1ee5: M\u1ed7i ca \u0111i tr\u1ec5 \u2192 ph\u1ea1t " + formatVnd(sample) + ".");
    }
  }

  function renderSpecialDaysList() {
    const listEl = $("pr-special-list");
    if (!listEl || !state.draftPayRules) return;
    const days = Array.isArray(state.draftPayRules.specialDays) ? state.draftPayRules.specialDays : [];
    if (days.length === 0) {
      listEl.innerHTML = '<div class="field-hint">Ch\u01b0a c\u00f3 ng\u00e0y l\u1ec5 n\u00e0o. B\u1ea5m + Th\u00eam ng\u00e0y ho\u1eb7c ch\u1ecdn \u0110i\u1ec1n s\u1eb5n 4 ng\u00e0y l\u1ec5 VN b\u00ean d\u01b0\u1edbi.</div>';
      return;
    }
    let html = "";
    for (let i = 0; i < days.length; i++) {
      const sd = days[i];
      const vnDate = formatYmdToVn(sd.date || "");
      html += '<div class="special-day-row" data-sd-idx="' + i + '">' +
        '<span class="vn-date-wrap vn-date-compact">' +
          '<span class="vn-date-text tabular' + (vnDate ? "" : " is-placeholder") + '" data-vn-date-label data-placeholder="dd/mm/yyyy">' + escHtml(vnDate || "dd/mm/yyyy") + "</span>" +
          '<svg viewBox="0 0 24 24" class="icon icon-xs vn-date-ico" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2.5"></rect><path d="M16 2v4"></path><path d="M8 2v4"></path><path d="M3 10h18"></path></svg>' +
          '<input type="date" class="vn-date-native" data-sd-field="date" value="' + escHtml(sd.date || "") + '" aria-label="Ng\u00e0y l\u1ec5">' +
        "</span>" +
        '<input type="text" class="input input-compact" data-sd-field="label" maxlength="40" placeholder="T\u00ean ng\u00e0y l\u1ec5" value="' + escHtml(sd.label || "") + '">' +
        '<input type="number" class="input input-compact tabular" data-sd-field="mult" min="1" max="5" step="0.1" value="' + escHtml(String(sd.mult || 2)) + '">' +
        '<button type="button" class="shift-del-btn" data-action="del-sd" data-sd-idx="' + i + '" aria-label="X\u00f3a ng\u00e0y">' + SVG.trash + "</button>" +
      "</div>";
    }
    listEl.innerHTML = html;
  }

  function openPayRulesModal() {
    const src = (state.dashboard && state.dashboard.payRules) ? state.dashboard.payRules : defaultPayRulesObj();
    state.draftPayRules = {
      otEnabled: Boolean(src.otEnabled),
      otAfterHours: Number(src.otAfterHours) || 8,
      otMultiplier: Number(src.otMultiplier) || 1.5,
      latePenEnabled: Boolean(src.latePenEnabled),
      latePenMode: src.latePenMode === "per_min" ? "per_min" : "per_time",
      latePenAmount: Number(src.latePenAmount) || 0,
      latePenMaxDay: Number(src.latePenMaxDay) || 0,
      sundayMultiplier: Number(src.sundayMultiplier) || 1,
      specialDays: Array.isArray(src.specialDays) ? src.specialDays.map(function (d) {
        return { date: String(d.date || ""), label: String(d.label || ""), mult: Number(d.mult) || 2 };
      }) : []
    };
    const pr = state.draftPayRules;
    $("pr-ot-en").checked = pr.otEnabled;
    $("pr-ot-after").value = String(pr.otAfterHours);
    $("pr-ot-mult").value = String(pr.otMultiplier);
    $("pr-late-en").checked = pr.latePenEnabled;
    $("pr-late-amt").value = formatMoneyInputVal(pr.latePenAmount);
    $("pr-late-max").value = formatMoneyInputVal(pr.latePenMaxDay);
    $("pr-sun-mult").value = String(pr.sundayMultiplier);
    const segBtns = $("seg-pr-late-mode") ? $("seg-pr-late-mode").querySelectorAll("[data-late-mode]") : [];
    for (let i = 0; i < segBtns.length; i++) {
      const active = segBtns[i].getAttribute("data-late-mode") === pr.latePenMode;
      segBtns[i].classList.toggle("is-active", active);
      segBtns[i].classList.toggle("active", active);
    }
    switchPayRulesTab("ot");
    updatePayRulesPreviews();
    renderSpecialDaysList();
    openModal("modal-pay-rules");
  }

  async function savePayRules() {
    if (!state.draftPayRules || state.busy.has("save_pr")) return;
    const pr = state.draftPayRules;
    const cleanDays = (pr.specialDays || [])
      .map(function (d) {
        return { date: String(d.date || "").trim(), label: String(d.label || "").trim() || "Ng\u00e0y l\u1ec5", mult: Number(d.mult) || 2 };
      })
      .filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d.date); });
    const payload = {
      otEnabled: Boolean(pr.otEnabled),
      otAfterHours: Number(pr.otAfterHours) || 8,
      otMultiplier: Number(pr.otMultiplier) || 1.5,
      latePenEnabled: Boolean(pr.latePenEnabled),
      latePenMode: pr.latePenMode === "per_min" ? "per_min" : "per_time",
      latePenAmount: Math.round(Number(pr.latePenAmount) || 0),
      latePenMaxDay: Math.round(Number(pr.latePenMaxDay) || 0),
      sundayMultiplier: Number(pr.sundayMultiplier) || 1,
      specialDays: cleanDays
    };
    const btn = $("btn-save-pay-rules");
    state.busy.add("save_pr");
    setBtnLoading(btn, true);
    const res = await callApi("appRepairFormulas", { mode: "save_settings", payload: { payRules: payload } });
    state.busy.delete("save_pr");
    setBtnLoading(btn, false);
    if (!res.ok) { showToast(res.message, "err"); return; }
    closeModal("modal-pay-rules");
    showToast("\u0110\u00e3 l\u01b0u quy t\u1eafc l\u01b0\u01a1ng v\u00e0 c\u1eadp nh\u1eadt b\u1ea3ng l\u01b0\u01a1ng.", "ok");
    await Promise.all([loadDashboard(true), loadPayroll(true)]);
  }

  // ==================== SUPPORT, FAQ & DIAGNOSTICS ====================
  function renderSupportModal() {
    const info = (state.dashboard && state.dashboard.supportInfo)
      ? state.dashboard.supportInfo
      : { name: "K\u1ef9 thu\u1eadt M\u00e1y Ch\u1ea5m C\u00f4ng 5B", phone: "", zalo: "", hours: "08:00 \u2013 21:00 h\u1eb1ng ng\u00e0y", note: "" };
    const card = $("sup-contact-card");
    if (card) {
      const telClean = String(info.phone || "").replace(/[^\d+]/g, "");
      const zaloClean = String(info.zalo || "").replace(/[^\dA-Za-z._-]/g, "");
      let ctas = "";
      if (telClean || zaloClean) {
        ctas = '<div class="support-cta-row">' +
          (telClean ? ('<a class="btn btn-primary btn-sm" href="tel:' + escHtml(telClean) + '">G\u1ecdi ' + escHtml(info.phone) + "</a>") : "") +
          (zaloClean ? ('<a class="btn btn-secondary btn-sm" target="_blank" rel="noopener noreferrer" href="https://zalo.me/' + escHtml(encodeURIComponent(zaloClean)) + '">Nh\u1eafn Zalo</a>') : "") +
        "</div>";
      }
      card.innerHTML =
        '<div class="support-name">' + escHtml(info.name || "K\u1ef9 thu\u1eadt M\u00e1y Ch\u1ea5m C\u00f4ng 5B") + "</div>" +
        '<div class="support-meta">Gi\u1edd h\u1ed7 tr\u1ee3: ' + escHtml(info.hours || "08:00 \u2013 21:00 h\u1eb1ng ng\u00e0y") + "</div>" +
        (info.note ? ('<div class="support-meta">' + escHtml(info.note) + "</div>") : "") +
        (!telClean && !zaloClean ? '<div class="support-meta">Ch\u01b0a \u0111i\u1ec1n S\u0110T/Zalo h\u1ed7 tr\u1ee3. M\u1edf m\u1ee5c "C\u1eadp nh\u1eadt th\u00f4ng tin li\u00ean h\u1ec7 h\u1ed7 tr\u1ee3" b\u00ean d\u01b0\u1edbi \u0111\u1ec3 th\u00eam.</div>' : "") +
        ctas;
    }
    if ($("sup-name")) $("sup-name").value = info.name || "";
    if ($("sup-phone")) $("sup-phone").value = info.phone || "";
    if ($("sup-zalo")) $("sup-zalo").value = info.zalo || "";
    if ($("sup-hours")) $("sup-hours").value = info.hours || "";
    if ($("sup-note")) $("sup-note").value = info.note || "";
  }

  function openSupportModal() {
    renderSupportModal();
    openModal("modal-support");
  }

  async function saveSupportInfo() {
    if (state.busy.has("save_sup")) return;
    const payload = {
      supportInfo: {
        name: String($("sup-name").value || "").trim(),
        phone: String($("sup-phone").value || "").trim(),
        zalo: String($("sup-zalo").value || "").trim(),
        hours: String($("sup-hours").value || "").trim(),
        note: String($("sup-note").value || "").trim()
      }
    };
    const btn = $("btn-save-support");
    state.busy.add("save_sup");
    setBtnLoading(btn, true);
    const res = await callApi("appRepairFormulas", { mode: "save_settings", payload: payload });
    state.busy.delete("save_sup");
    setBtnLoading(btn, false);
    if (!res.ok) { showToast(res.message, "err"); return; }
    if ($("sup-edit-details")) $("sup-edit-details").open = false;
    await loadDashboard(true);
    renderSupportModal();
    showToast("\u0110\u00e3 l\u01b0u th\u00f4ng tin li\u00ean h\u1ec7 h\u1ed7 tr\u1ee3.", "ok");
  }

  async function copyDiagForSupport() {
    const d = state.dashboard || {};
    const st = d.storageStats || { staffCount: 0, logRows: 0, imgRows: 0 };
    const txt = [
      "HO TRO KY THUAT - MAY CHAM CONG 5B",
      "Quan: " + (d.storeName || "Chua dat ten"),
      "Ma may: " + (d.deviceId || "Chua ket noi"),
      "Dong bo cuoi: " + formatRelativeSync(d.lastSyncIso),
      "Ky luong: " + (d.periodStart || "") + " -> " + (d.periodEnd || ""),
      "Du lieu: " + st.staffCount + " NV | " + st.logRows + " luot | " + st.imgRows + " anh"
    ].join("\n");
    const ok = await copyTextSafe(txt);
    showToast(ok ? "\u0110\u00e3 ch\u00e9p th\u00f4ng s\u1ed1 m\u00e1y \u2014 d\u00e1n g\u1eedi Zalo k\u1ef9 thu\u1eadt." : "Kh\u00f4ng sao ch\u00e9p \u0111\u01b0\u1ee3c.", ok ? "ok" : "err");
  }

  function initIosPwaHint() {
    const el = $("banner-ios-pwa");
    if (!el) return;
    try {
      if (localStorage.getItem(LS.IOS_HINT) === "1") return;
    } catch (e) {}
    const ua = String(navigator.userAgent || "");
    const isIos = /iPhone|iPad|iPod/i.test(ua);
    const isStandalone = Boolean(window.navigator.standalone) || Boolean(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    if (isIos && !isStandalone) el.hidden = false;
  }

  async function saveSettings() {
    if (state.busy.has("save_settings")) return;
    const dupSecRaw = $("set-dup-sec") ? Number($("set-dup-sec").value) : 60;

    const payload = {
      storeName: String($("set-store-name").value || "").trim(),
      periodStart: String($("set-period-start").value || "").trim(),
      periodEnd: String($("set-period-end").value || "").trim(),
      dupSec: Math.min(600, Math.max(5, Math.round(dupSecRaw || 60))),
      round1000: Boolean($("set-round").checked),
      empShowPay: $("set-emp-show-pay") ? Boolean($("set-emp-show-pay").checked) : true,
      defaultWage: parseMoneyInputVal($("set-default-wage").value),
      retentionDays: Math.max(0, Math.round(Number($("set-retention").value) || 30))
    };

    if (!payload.storeName) {
      showToast("T\u00ean qu\u00e1n kh\u00f4ng \u0111\u01b0\u1ee3c \u0111\u1ec3 tr\u1ed1ng.", "err");
      return;
    }
    if (!payload.periodStart || !payload.periodEnd) {
      showToast("Vui l\u00f2ng ch\u1ecdn \u0111\u1ee7 ng\u00e0y b\u1eaft \u0111\u1ea7u v\u00e0 k\u1ebft th\u00fac k\u1ef3 l\u01b0\u01a1ng.", "err");
      return;
    }
    if (payload.periodStart > payload.periodEnd) {
      showToast("Ng\u00e0y b\u1eaft \u0111\u1ea7u k\u1ef3 ph\u1ea3i nh\u1ecf h\u01a1n ho\u1eb7c b\u1eb1ng ng\u00e0y k\u1ebft th\u00fac.", "err");
      return;
    }

    const btn = $("btn-save-settings");
    const btnFloat = $("btn-save-settings-float");
    state.busy.add("save_settings");
    setBtnLoading(btn, true);
    setBtnLoading(btnFloat, true);

    const res = await callApi("appRepairFormulas", {
      mode: "save_settings",
      payload: payload
    });
    state.busy.delete("save_settings");
    setBtnLoading(btn, false);
    setBtnLoading(btnFloat, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    setSettingsDirty(false);
    showToast("\u0110\u00e3 l\u01b0u c\u00e0i \u0111\u1eb7t qu\u00e1n.", "ok");
    await Promise.all([loadDashboard(true), loadPayroll(true)]);
  }

  async function saveStoreLogoImmediately(logoValue) {
    if (state.busy.has("save_logo")) return;
    const logoBtn = $("btn-store-logo-pick");
    const clearBtn = $("btn-store-logo-clear");
    state.busy.add("save_logo");
    setBtnLoading(logoBtn, true);
    setBtnLoading(clearBtn, true);
    state.pendingStoreLogoB64 = logoValue;
    renderStoreAvatar();

    const res = await callApi("appRepairFormulas", {
      mode: "save_settings",
      payload: { storeLogoB64: logoValue }
    });
    state.busy.delete("save_logo");
    setBtnLoading(logoBtn, false);
    setBtnLoading(clearBtn, false);
    if (!res.ok) {
      state.pendingStoreLogoB64 = undefined;
      renderStoreAvatar();
      showToast(res.message, "err");
      return;
    }
    if (state.dashboard) {
      state.dashboard.storeLogo = logoValue;
      saveJsonCache(LS.CACHE_DASH, stripDashboardForCache(state.dashboard));
    }
    state.pendingStoreLogoB64 = undefined;
    renderStoreAvatar();
    showToast(logoValue ? "\u0110\u00e3 c\u1eadp nh\u1eadt logo qu\u00e1n." : "\u0110\u00e3 g\u1ee1 logo qu\u00e1n.", "ok");
  }

  async function runMaintenance(mode, confirmMsg, btnId, extraPayload, confirmOpts) {
    if (state.busy.has("maint_" + mode)) return;
    const payload = Object.assign({}, extraPayload || {});

    if (confirmMsg || confirmOpts) {
      const dlgOpts = Object.assign({
        title: "X\u00e1c nh\u1eadn",
        message: confirmMsg || "",
        confirmText: "X\u00e1c nh\u1eadn",
        tone: (mode === "clean_attendance" || mode === "reset_all") ? "danger" : "primary"
      }, confirmOpts || {});
      if (mode === "archive") {
        dlgOpts.title = "Ch\u1ed1t k\u1ef3 l\u01b0\u01a1ng";
        dlgOpts.confirmText = "Ch\u1ed1t k\u1ef3";
        dlgOpts.checkboxLabel = "T\u1ef1 \u0111\u1ed9ng chuy\u1ec3n ng\u00e0y k\u1ef3 l\u01b0\u01a1ng sang th\u00e1ng ti\u1ebfp theo";
        dlgOpts.checkboxChecked = true;
      }
      const dlg = await showAppDialog(dlgOpts);
      if (!dlg.confirmed) return;
      if (mode === "archive") payload.advancePeriod = Boolean(dlg.checked);
    }

    if (mode === "prune") {
      const daysVal = Number($("set-retention").value);
      if (isFinite(daysVal) && daysVal >= 0) payload.days = Math.round(daysVal);
    }

    const btn = $(btnId);
    state.busy.add("maint_" + mode);
    setBtnLoading(btn, true);

    const res = await callApi("appRepairFormulas", {
      mode: mode,
      payload: payload
    }, { timeoutMs: 30000 });

    state.busy.delete("maint_" + mode);
    setBtnLoading(btn, false);

    if (!res.ok) {
      showToast(res.message, "err");
      return;
    }

    showToast(res.data && res.data.summary ? res.data.summary : "\u0110\u00e3 ho\u00e0n t\u1ea5t b\u1ea3o tr\u00ec.", "ok");
    if (mode === "repair" || mode === "archive" || mode === "clean_attendance" || mode === "reset_all") {
      if (mode === "clean_attendance" || mode === "reset_all") {
        state.imgCache = {};
        if (mode === "reset_all") state.avatarCache = {};
      }
      await Promise.all([loadDashboard(true), loadLogs(true, true), loadPayroll(true)]);
    } else if (mode === "prune") {
      state.imgCache = {};
      await loadLogs(true, true);
    }
  }

  // ==================== OFFLINE OOXML .XLSX EXPORTER (ZERO CDN / ZERO DEPS) ====================
  const XLSX_CRC_TABLE = (function () {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function xlsxCrc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = XLSX_CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function xlsxUtf8(str) {
    if (typeof TextEncoder === "function") return new TextEncoder().encode(String(str));
    const bin = unescape(encodeURIComponent(String(str)));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function xlsxEscXml(s) {
    return String(s === undefined || s === null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;")
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
  }

  function xlsxColLetter(idx) {
    let n = idx + 1;
    let s = "";
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  function xlsxCellXml(ref, val, styleIdx) {
    if (typeof val === "number" && isFinite(val)) {
      return '<c r="' + ref + '" s="' + styleIdx + '"><v>' + val + "</v></c>";
    }
    return '<c r="' + ref + '" t="inlineStr" s="' + styleIdx + '"><is><t>' + xlsxEscXml(val) + "</t></is></c>";
  }

  function xlsxBuildSheetXml(spec) {
    const title = spec.title || spec.name || "Báo cáo";
    const subtitle = spec.subtitle || "";
    const headers = spec.headers || [];
    const dataRows = spec.rows || [];
    const totalRow = spec.totalRow || null;
    const widths = spec.widths || [];
    const colTypes = spec.colTypes || []; // "text" | "center" | "vnd" | "hours" | "int" | "badge"
    const colCount = Math.max(headers.length, widths.length, 1);
    const lastColRef = xlsxColLetter(colCount - 1);

    let xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetViews><sheetView workbookViewId="0">' +
        '<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>' +
      "</sheetView></sheetViews>";

    if (widths.length > 0) {
      xml += "<cols>";
      for (let i = 0; i < widths.length; i++) {
        xml += '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + widths[i] + '" customWidth="1"/>';
      }
      xml += "</cols>";
    }

    xml += "<sheetData>";
    // Row 1: Title banner
    xml += '<row r="1" ht="30" customHeight="1">' + xlsxCellXml("A1", title, 1);
    for (let c = 1; c < colCount; c++) xml += '<c r="' + xlsxColLetter(c) + '1" s="1"/>';
    xml += "</row>";
    // Row 2: Subtitle bar
    xml += '<row r="2" ht="20" customHeight="1">' + xlsxCellXml("A2", subtitle, 2);
    for (let c = 1; c < colCount; c++) xml += '<c r="' + xlsxColLetter(c) + '2" s="2"/>';
    xml += "</row>";
    // Row 3: Clean spacer
    xml += '<row r="3" ht="8" customHeight="1"></row>';
    // Row 4: Table headers
    xml += '<row r="4" ht="26" customHeight="1">';
    for (let c = 0; c < headers.length; c++) {
      xml += xlsxCellXml(xlsxColLetter(c) + "4", headers[c], 3);
    }
    xml += "</row>";

    // Data rows starting at row 5
    for (let r = 0; r < dataRows.length; r++) {
      const rNum = 5 + r;
      const isOdd = (r % 2) === 1;
      const row = dataRows[r];
      xml += '<row r="' + rNum + '" ht="21" customHeight="1">';
      for (let c = 0; c < headers.length; c++) {
        const val = row[c] !== undefined ? row[c] : "";
        const ct = colTypes[c] || "text";
        let sIdx = isOdd ? 5 : 4;
        if (ct === "center") sIdx = isOdd ? 7 : 6;
        else if (ct === "vnd") {
          sIdx = isOdd ? 9 : 8;
          if (typeof val === "number" && val < 0) sIdx = 20;
        } else if (ct === "hours") sIdx = isOdd ? 11 : 10;
        else if (ct === "int") sIdx = isOdd ? 13 : 12;
        else if (ct === "badge") {
          const sv = String(val);
          if (sv.indexOf("\u0110\u00e3 tr\u1ea3") !== -1 || sv.indexOf("\u0110\u00fang gi\u1edd") !== -1 || sv.indexOf("Th\u01b0\u1edfng") !== -1) sIdx = 18;
          else if (sv.indexOf("Tr\u1ec5") !== -1 || sv.indexOf("Ph\u1ea1t") !== -1 || sv.indexOf("Thi\u1ebfu") !== -1) sIdx = 20;
          else if (sv.indexOf("Ch\u01b0a tr\u1ea3") !== -1 || sv.indexOf("\u1ee8ng") !== -1) sIdx = 19;
          else sIdx = isOdd ? 7 : 6;
        }
        xml += xlsxCellXml(xlsxColLetter(c) + rNum, val, sIdx);
      }
      xml += "</row>";
    }

    const lastDataRow = Math.max(4, 4 + dataRows.length);
    if (Array.isArray(totalRow) && totalRow.length > 0) {
      const tNum = 5 + dataRows.length;
      xml += '<row r="' + tNum + '" ht="24" customHeight="1">';
      for (let c = 0; c < headers.length; c++) {
        const val = totalRow[c] !== undefined ? totalRow[c] : "";
        const ct = colTypes[c] || "text";
        let sIdx = 14;
        if (ct === "vnd") sIdx = 15;
        else if (ct === "hours") sIdx = 16;
        else if (ct === "int") sIdx = 17;
        xml += xlsxCellXml(xlsxColLetter(c) + tNum, val, sIdx);
      }
      xml += "</row>";
    }

    xml += "</sheetData>";
    xml += '<autoFilter ref="A4:' + lastColRef + lastDataRow + '"/>';
    xml += '<mergeCells count="2">' +
      '<mergeCell ref="A1:' + lastColRef + '1"/>' +
      '<mergeCell ref="A2:' + lastColRef + '2"/>' +
    "</mergeCells>";
    xml += "</worksheet>";
    return xml;
  }

  function xlsxBuildZipBytes(files) {
    const locals = [];
    const centrals = [];
    let offset = 0;
    for (let i = 0; i < files.length; i++) {
      const nameBytes = xlsxUtf8(files[i].name);
      const dataBytes = xlsxUtf8(files[i].content);
      const crc = xlsxCrc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lh.set(nameBytes, 30);
      locals.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centrals.push(ch);

      offset += lh.length + dataBytes.length;
    }
    let cdSize = 0;
    for (let i = 0; i < centrals.length; i++) cdSize += centrals[i].length;
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);

    const totalLen = offset + cdSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (let i = 0; i < locals.length; i++) { out.set(locals[i], pos); pos += locals[i].length; }
    for (let i = 0; i < centrals.length; i++) { out.set(centrals[i], pos); pos += centrals[i].length; }
    out.set(eocd, pos);
    return out;
  }

  function buildXlsxBytes(sheets) {
    const files = [];
    let ctOverrides = "";
    let wbSheets = "";
    let wbRels = "";
    for (let i = 0; i < sheets.length; i++) {
      const idx = i + 1;
      const safeName = xlsxEscXml(String(sheets[i].name || ("Sheet" + idx)).slice(0, 31));
      ctOverrides += '<Override PartName="/xl/worksheets/sheet' + idx + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      wbSheets += '<sheet name="' + safeName + '" sheetId="' + idx + '" r:id="rId' + idx + '"/>';
      wbRels += '<Relationship Id="rId' + idx + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + idx + '.xml"/>';
      files.push({
        name: "xl/worksheets/sheet" + idx + ".xml",
        content: xlsxBuildSheetXml(sheets[i])
      });
    }
    const stylesIdx = sheets.length + 1;
    wbRels += '<Relationship Id="rId' + stylesIdx + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>';

    files.unshift(
      {
        name: "[Content_Types].xml",
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
          '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
          ctOverrides + "</Types>"
      },
      {
        name: "_rels/.rels",
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
          "</Relationships>"
      },
      {
        name: "xl/workbook.xml",
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
          "<sheets>" + wbSheets + "</sheets></workbook>"
      },
      {
        name: "xl/_rels/workbook.xml.rels",
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          wbRels + "</Relationships>"
      },
      {
        name: "xl/styles.xml",
        content: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
          '<numFmts count="3">' +
            '<numFmt numFmtId="164" formatCode="#,##0&quot; \u0111&quot;"/>' +
            '<numFmt numFmtId="165" formatCode="0.00"/>' +
            '<numFmt numFmtId="166" formatCode="#,##0"/>' +
          "</numFmts>" +
          '<fonts count="8">' +
            '<font><sz val="10"/><color rgb="FF0F172A"/><name val="Arial"/></font>' +
            '<font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>' +
            '<font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>' +
            '<font><i/><sz val="9.5"/><color rgb="FF475569"/><name val="Arial"/></font>' +
            '<font><b/><sz val="10"/><color rgb="FF0F172A"/><name val="Arial"/></font>' +
            '<font><b/><sz val="10"/><color rgb="FF047857"/><name val="Arial"/></font>' +
            '<font><b/><sz val="10"/><color rgb="FFB45309"/><name val="Arial"/></font>' +
            '<font><b/><sz val="10"/><color rgb="FFBE123C"/><name val="Arial"/></font>' +
          "</fonts>" +
          '<fills count="9">' +
            '<fill><patternFill patternType="none"/></fill>' +
            '<fill><patternFill patternType="gray125"/></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FFDBEAFE"/></patternFill></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/></patternFill></fill>' +
            '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF1F2"/></patternFill></fill>' +
          "</fills>" +
          '<borders count="3">' +
            '<border><left/><right/><top/><bottom/><diagonal/></border>' +
            '<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>' +
            '<border><left style="thin"><color rgb="FF93C5FD"/></left><right style="thin"><color rgb="FF93C5FD"/></right><top style="thin"><color rgb="FF1E3A8A"/></top><bottom style="double"><color rgb="FF0F172A"/></bottom><diagonal/></border>' +
          "</borders>" +
          '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
          '<cellXfs count="21">' +
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
            '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>' +
            '<xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center" indent="1"/></xf>' +
            '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
            '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="164" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="165" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="166" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="166" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="4" fillId="5" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>' +
            '<xf numFmtId="164" fontId="4" fillId="5" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="165" fontId="4" fillId="5" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="166" fontId="4" fillId="5" borderId="2" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="5" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="6" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
            '<xf numFmtId="0" fontId="7" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
          "</cellXfs></styleSheet>"
      }
    );
    return xlsxBuildZipBytes(files);
  }

  function downloadXlsx(filename, sheets) {
    const bytes = buildXlsxBytes(sheets);
    const blob = new Blob([bytes], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function slugFilePart(str) {
    return String(str || "5B")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 28) || "5B";
  }

  async function exportPayrollExcel() {
    if (state.busy.has("exp_pay")) return;
    const btn = $("btn-export-payroll");
    state.busy.add("exp_pay");
    setBtnLoading(btn, true);
    showToast("\u0110ang t\u1ea1o file Excel b\u1ea3ng l\u01b0\u01a1ng...", "ok");
    const res = await callApi("appGetExportData", { scope: "payroll" }, { timeoutMs: 25000 });
    state.busy.delete("exp_pay");
    setBtnLoading(btn, false);
    if (!res.ok) { showToast(res.message, "err"); return; }

    const d = res.data;
    const storeUpper = String(d.storeName || "5B CHAM CONG").toUpperCase();
    const expTime = formatDisplayDateTime(new Date().toISOString());
    const subLine = "K\u1ef3 l\u01b0\u01a1ng: " + (d.periodLabel || d.periodKey || "") + "   |   Xu\u1ea5t l\u00fac: " + expTime;

    const payData = [];
    const hasAuto = Boolean(d.hasAutoRules);
    let sumHours = 0, sumBase = 0, sumExtra = 0, sumPen = 0, sumLate = 0, sumMiss = 0, sumAdj = 0, sumNet = 0;
    const payList = d.payroll || [];
    payList.forEach(function (it) {
      const h = Number(it.hours) || 0;
      const bp = it.basePay !== undefined ? (Number(it.basePay) || 0) : Math.round(h * (Number(it.wage) || 0));
      const ex = (Number(it.otPay) || 0) + (Number(it.holidayPay) || 0);
      const pn = Number(it.autoLatePen) || 0;
      const lt = Number(it.lateCount) || 0;
      const ms = Number(it.missingCount) || 0;
      const aj = Number(it.adjTotal) || 0;
      const np = Number(it.netPay) || 0;
      sumHours += h; sumBase += bp; sumExtra += ex; sumPen += pn; sumLate += lt; sumMiss += ms; sumAdj += aj; sumNet += np;
      const bankLabel = BANK_NAME_BY_BIN[it.bankBin] || it.bankBin || "";
      if (hasAuto) {
        payData.push([it.uid, it.name, it.role, Number(it.wage) || 0, h, bp, ex, -pn, lt, ms, aj, np, it.paid ? "\u0110\u00e3 tr\u1ea3" : "Ch\u01b0a tr\u1ea3", bankLabel, it.bankAcc || ""]);
      } else {
        payData.push([it.uid, it.name, it.role, Number(it.wage) || 0, h, lt, ms, aj, np, it.paid ? "\u0110\u00e3 tr\u1ea3" : "Ch\u01b0a tr\u1ea3", bankLabel, it.bankAcc || ""]);
      }
    });

    const logData = [];
    let logHours = 0, logLate = 0;
    (d.logs || []).forEach(function (l) {
      const lh = Number(l.hours) || 0;
      const ll = Number(l.lateMin) || 0;
      logHours += lh;
      logLate += ll;
      logData.push([l.date, l.time, l.uid, l.name, l.type, lh, ll, l.status, l.note || ""]);
    });

    const adjData = [];
    let adjSum = 0;
    (d.adjustments || []).forEach(function (a) {
      const am = Number(a.amount) || 0;
      adjSum += am;
      adjData.push([a.date, a.uid, a.name, a.type, am, a.note || ""]);
    });

    const fname = "BangLuong_" + slugFilePart(d.storeName) + "_" + (d.periodKey || getTodayYmdGmt7()) + ".xlsx";
    const payHeaders = hasAuto
      ? ["M\u00e3 th\u1ebb", "H\u1ecd t\u00ean", "V\u1ecb tr\u00ed", "L\u01b0\u01a1ng/gi\u1edd", "T\u1ed5ng gi\u1edd", "L\u01b0\u01a1ng CB", "OT / L\u1ec5", "Ph\u1ea1t tr\u1ec5 T\u0110", "\u0110i tr\u1ec5", "Thi\u1ebfu ra", "Th\u01b0\u1edfng/Ph\u1ea1t/\u1ee8ng", "Th\u1ef1c l\u00e3nh", "Tr\u1ea1ng th\u00e1i", "Ng\u00e2n h\u00e0ng", "S\u1ed1 TK"]
      : ["M\u00e3 th\u1ebb", "H\u1ecd t\u00ean", "V\u1ecb tr\u00ed", "L\u01b0\u01a1ng/gi\u1edd", "T\u1ed5ng gi\u1edd", "\u0110i tr\u1ec5", "Thi\u1ebfu ra", "Th\u01b0\u1edfng/Ph\u1ea1t/\u1ee8ng", "Th\u1ef1c l\u00e3nh", "Tr\u1ea1ng th\u00e1i", "Ng\u00e2n h\u00e0ng", "S\u1ed1 TK"];
    const payColTypes = hasAuto
      ? ["center", "text", "center", "vnd", "hours", "vnd", "vnd", "vnd", "int", "int", "vnd", "vnd", "badge", "center", "center"]
      : ["center", "text", "center", "vnd", "hours", "int", "int", "vnd", "vnd", "badge", "center", "center"];
    const payTotal = payList.length > 0
      ? (hasAuto
          ? ["T\u1ed4NG C\u1ed8NG", payList.length + " nh\u00e2n vi\u00ean", "", "", Math.round(sumHours * 100) / 100, Math.round(sumBase), Math.round(sumExtra), -Math.round(sumPen), sumLate, sumMiss, Math.round(sumAdj), Math.round(sumNet), "", "", ""]
          : ["T\u1ed4NG C\u1ed8NG", payList.length + " nh\u00e2n vi\u00ean", "", "", Math.round(sumHours * 100) / 100, sumLate, sumMiss, Math.round(sumAdj), Math.round(sumNet), "", "", ""])
      : null;
    const payWidths = hasAuto
      ? [13, 24, 15, 14, 11, 16, 14, 14, 9, 10, 18, 17, 13, 20, 19]
      : [13, 24, 15, 14, 11, 9, 10, 18, 17, 13, 20, 19];

    downloadXlsx(fname, [
      {
        name: "Bang Luong",
        title: "B\u1ea2NG L\u01af\u01a0NG NH\u00c2N VI\u00caN — " + storeUpper,
        subtitle: subLine,
        headers: payHeaders,
        colTypes: payColTypes,
        rows: payData,
        totalRow: payTotal,
        widths: payWidths
      },
      {
        name: "Nhat Ky Cong",
        title: "NH\u1eacT K\u00dd CH\u1ea4M C\u00d4NG — " + storeUpper,
        subtitle: subLine,
        headers: ["Ng\u00e0y", "Gi\u1edd", "M\u00e3 th\u1ebb", "H\u1ecd t\u00ean", "Lo\u1ea1i", "S\u1ed1 gi\u1edd", "\u0110i tr\u1ec5 (ph\u00fat)", "Tr\u1ea1ng th\u00e1i", "Ghi ch\u00fa"],
        colTypes: ["center", "center", "center", "text", "center", "hours", "int", "badge", "text"],
        rows: logData,
        totalRow: logData.length > 0 ? ["T\u1ed4NG C\u1ed8NG", logData.length + " l\u01b0\u1ee3t", "", "", "", Math.round(logHours * 100) / 100, logLate, "", ""] : null,
        widths: [13, 11, 13, 23, 9, 10, 13, 20, 24]
      },
      {
        name: "Thuong Phat Ung",
        title: "TH\u01af\u1edeNG, PH\u1ea0T & \u1ee8NG L\u01af\u01a0NG — " + storeUpper,
        subtitle: subLine,
        headers: ["Ng\u00e0y", "M\u00e3 th\u1ebb", "H\u1ecd t\u00ean", "Lo\u1ea1i", "S\u1ed1 ti\u1ec1n", "Ghi ch\u00fa"],
        colTypes: ["center", "center", "text", "badge", "vnd", "text"],
        rows: adjData,
        totalRow: adjData.length > 0 ? ["T\u1ed4NG C\u1ed8NG", adjData.length + " kho\u1ea3n", "", "", Math.round(adjSum), ""] : null,
        widths: [13, 13, 24, 15, 16, 28]
      }
    ]);
    showToast("\u0110\u00e3 t\u1ea3i file " + fname, "ok");
  }

  async function exportLogsExcel() {
    if (state.busy.has("exp_log")) return;
    const btn = $("btn-export-logs");
    state.busy.add("exp_log");
    setBtnLoading(btn, true);
    const res = await callApi("appGetExportData", {
      scope: "logs",
      uid: state.logStaffUid || "",
      filter: state.logFilter === "7d" ? "all" : state.logFilter,
      fromDate: state.logFromDate || "",
      toDate: state.logToDate || ""
    }, { timeoutMs: 25000 });
    state.busy.delete("exp_log");
    setBtnLoading(btn, false);
    if (!res.ok) { showToast(res.message, "err"); return; }

    const d = res.data;
    const storeUpper = String(d.storeName || "5B CHAM CONG").toUpperCase();
    const expTime = formatDisplayDateTime(new Date().toISOString());
    const logData = [];
    let logHours = 0, logLate = 0;
    (d.logs || []).forEach(function (l) {
      const lh = Number(l.hours) || 0;
      const ll = Number(l.lateMin) || 0;
      logHours += lh;
      logLate += ll;
      logData.push([l.date, l.time, l.uid, l.name, l.type, lh, ll, l.status, l.note || ""]);
    });
    const fname = "NhatKy_" + slugFilePart(d.storeName) + "_" + getTodayYmdGmt7() + ".xlsx";
    downloadXlsx(fname, [{
      name: "Nhat Ky Cong",
      title: "NH\u1eacT K\u00dd CH\u1ea4M C\u00d4NG — " + storeUpper,
      subtitle: "Xu\u1ea5t l\u00fac: " + expTime + (state.logFromDate || state.logToDate ? ("   |   Kho\u1ea3ng: " + (state.logFromDate || "...") + " \u2192 " + (state.logToDate || "...")) : ""),
      headers: ["Ng\u00e0y", "Gi\u1edd", "M\u00e3 th\u1ebb", "H\u1ecd t\u00ean", "Lo\u1ea1i", "S\u1ed1 gi\u1edd", "\u0110i tr\u1ec5 (ph\u00fat)", "Tr\u1ea1ng th\u00e1i", "Ghi ch\u00fa"],
      colTypes: ["center", "center", "center", "text", "center", "hours", "int", "badge", "text"],
      rows: logData,
      totalRow: logData.length > 0 ? ["T\u1ed4NG C\u1ed8NG", logData.length + " l\u01b0\u1ee3t", "", "", "", Math.round(logHours * 100) / 100, logLate, "", ""] : null,
      widths: [13, 11, 13, 23, 9, 10, 13, 20, 24]
    }]);
    showToast("\u0110\u00e3 t\u1ea3i file " + fname, "ok");
  }

  // ==================== ARCHIVES MODAL ====================
  async function openArchivesModal() {
    const sel = $("archive-select");
    const sum = $("archive-summary");
    const list = $("archive-list");
    if (sel) sel.innerHTML = '<option value="">-- \u0110ang t\u1ea3i --</option>';
    if (sum) sum.hidden = true;
    if (list) list.innerHTML = '<div class="empty-card">\u0110ang t\u1ea3i danh s\u00e1ch k\u1ef3 \u0111\u00e3 ch\u1ed1t...</div>';
    openModal("modal-archives");

    const res = await callApi("appGetArchives", {});
    if (!res.ok) {
      if (list) list.innerHTML = '<div class="empty-card">' + escHtml(res.message) + "</div>";
      return;
    }
    const items = (res.data && Array.isArray(res.data.list)) ? res.data.list : [];
    if (items.length === 0) {
      if (sel) sel.innerHTML = '<option value="">Ch\u01b0a c\u00f3 k\u1ef3 l\u01b0u tr\u1eef</option>';
      if (list) list.innerHTML = '<div class="empty-card">Ch\u01b0a c\u00f3 k\u1ef3 l\u01b0\u01a1ng n\u00e0o \u0111\u01b0\u1ee3c ch\u1ed1t.</div>';
      return;
    }
    let opts = "";
    for (let i = 0; i < items.length; i++) {
      opts += '<option value="' + escHtml(items[i].name) + '">' + escHtml(items[i].name + " \u2022 " + items[i].label) + "</option>";
    }
    if (sel) sel.innerHTML = opts;
    await loadArchiveSheet(items[0].name);
  }

  async function loadArchiveSheet(sheetName) {
    const sum = $("archive-summary");
    const list = $("archive-list");
    if (!sheetName) return;
    if (list) list.innerHTML = '<div class="empty-card">\u0110ang t\u1ea3i d\u1eef li\u1ec7u...</div>';
    const res = await callApi("appGetArchives", { sheetName: sheetName });
    if (!res.ok) {
      if (list) list.innerHTML = '<div class="empty-card">' + escHtml(res.message) + "</div>";
      return;
    }
    const d = res.data;
    if (sum) {
      sum.hidden = false;
      sum.innerHTML = "<span>" + escHtml(d.period || sheetName) + "</span><strong>" + escHtml(d.totalFund || "0") + "</strong>";
    }
    const rows = Array.isArray(d.items) ? d.items : [];
    if (rows.length === 0) {
      if (list) list.innerHTML = '<div class="empty-card">K\u1ef3 n\u00e0y kh\u00f4ng c\u00f3 d\u1eef li\u1ec7u nh\u00e2n vi\u00ean.</div>';
      return;
    }
    let html = "";
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      html += '<div class="item-card">' +
        '<div class="item-body">' +
          '<div class="item-title">' + escHtml(r.nameRole || r.uid) + "</div>" +
          '<div class="item-sub tabular">' + escHtml(r.hours + "h \u2022 " + (r.note || r.uid)) + "</div>" +
        "</div>" +
        '<div class="item-end"><div class="item-amount">' + escHtml(r.netPay) + "</div></div>" +
      "</div>";
    }
    if (list) list.innerHTML = html;
  }

  // ==================== OFFLINE QR SVG GENERATOR (ISO/IEC 18004, Level M, V1-V20) ====================
  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (function initQrGf() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  })();

  // Level M EC block table: [ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] for V1..V20
  const QR_M_BLOCKS = [
    null,
    [10, 1, 16, 0, 0],   // V1
    [16, 1, 28, 0, 0],   // V2
    [26, 1, 44, 0, 0],   // V3
    [18, 2, 32, 0, 0],   // V4
    [24, 2, 43, 0, 0],   // V5
    [16, 4, 27, 0, 0],   // V6
    [18, 4, 31, 0, 0],   // V7
    [22, 2, 38, 2, 39],  // V8
    [22, 3, 36, 2, 37],  // V9
    [26, 4, 43, 1, 44],  // V10
    [30, 1, 50, 4, 51],  // V11
    [22, 6, 36, 2, 37],  // V12
    [22, 8, 37, 1, 38],  // V13
    [24, 4, 40, 5, 41],  // V14
    [24, 5, 41, 5, 42],  // V15
    [28, 7, 45, 3, 46],  // V16
    [28, 10, 46, 1, 47], // V17
    [26, 9, 43, 4, 44],  // V18
    [26, 3, 44, 11, 45], // V19
    [26, 3, 41, 13, 42]  // V20
  ];

  const QR_ALIGN = [
    null,
    [],
    [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62],
    [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74],
    [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90]
  ];

  function qrUtf8Bytes(str) {
    if (typeof TextEncoder === "function") {
      return Array.from(new TextEncoder().encode(String(str || "")));
    }
    const enc = unescape(encodeURIComponent(String(str || "")));
    const out = [];
    for (let i = 0; i < enc.length; i++) out.push(enc.charCodeAt(i));
    return out;
  }

  function qrGfMul(a, b) {
    return (a === 0 || b === 0) ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
  }

  function qrRsDivisor(deg) {
    const res = new Array(deg).fill(0);
    res[deg - 1] = 1;
    let root = 1;
    for (let i = 0; i < deg; i++) {
      for (let j = 0; j < deg; j++) {
        res[j] = qrGfMul(res[j], root);
        if (j + 1 < deg) res[j] ^= res[j + 1];
      }
      root = qrGfMul(root, 2);
    }
    return res;
  }

  function qrRsRemainder(data, ecLen) {
    const gen = qrRsDivisor(ecLen);
    const rem = new Array(ecLen).fill(0);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem.shift();
      rem.push(0);
      for (let j = 0; j < ecLen; j++) {
        rem[j] ^= qrGfMul(gen[j], factor);
      }
    }
    return rem;
  }

  function qrFormatBits(mask) {
    // Error correction Level M = 0b00
    const data = (0 << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }

  function qrVersionBits(ver) {
    let rem = ver;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
    return (ver << 12) | rem;
  }

  function qrMaskBit(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function qrPenalty(mat, size) {
    let score = 0;
    // N1: horizontal and vertical runs >= 5
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mat[r][c] === mat[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mat[r][c] === mat[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // N2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    // N3: finder-like patterns
    const patA = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const patB = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c <= size - 11; c++) {
        let mA = true;
        let mB = true;
        for (let k = 0; k < 11; k++) {
          const val = mat[r][c + k];
          if (val !== patA[k]) mA = false;
          if (val !== patB[k]) mB = false;
          if (!mA && !mB) break;
        }
        if (mA || mB) score += 40;
      }
    }
    for (let c = 0; c < size; c++) {
      for (let r = 0; r <= size - 11; r++) {
        let mA = true;
        let mB = true;
        for (let k = 0; k < 11; k++) {
          const val = mat[r + k][c];
          if (val !== patA[k]) mA = false;
          if (val !== patB[k]) mB = false;
          if (!mA && !mB) break;
        }
        if (mA || mB) score += 40;
      }
    }
    // N4: dark ratio balance
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) dark += mat[r][c];
    }
    const pct = (dark * 100) / (size * size);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    score += k * 10;
    return score;
  }

  function generateQrMatrix(text) {
    const bytes = qrUtf8Bytes(text);
    let ver = 0;
    for (let v = 1; v < QR_M_BLOCKS.length; v++) {
      const b = QR_M_BLOCKS[v];
      const dataCap = b[1] * b[2] + b[3] * b[4];
      const countBits = v <= 9 ? 8 : 16;
      const totalBitsNeeded = 4 + countBits + bytes.length * 8;
      if (totalBitsNeeded <= dataCap * 8) {
        ver = v;
        break;
      }
    }
    if (!ver) throw new Error("QR payload too long");

    const spec = QR_M_BLOCKS[ver];
    const ecLen = spec[0];
    const g1Blocks = spec[1];
    const g1Data = spec[2];
    const g2Blocks = spec[3];
    const g2Data = spec[4];
    const dataCap = g1Blocks * g1Data + g2Blocks * g2Data;
    const countBits = ver <= 9 ? 8 : 16;

    const bits = [];
    const pushBits = function (val, len) {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, countBits);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    const capBits = dataCap * 8;
    pushBits(0, Math.min(4, capBits - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let cw = 0;
      for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j];
      dataCodewords.push(cw);
    }
    const pads = [0xEC, 0x11];
    let pIdx = 0;
    while (dataCodewords.length < dataCap) {
      dataCodewords.push(pads[pIdx & 1]);
      pIdx++;
    }

    // Split into RS blocks & interleave
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < g1Blocks; i++) {
      const blk = dataCodewords.slice(offset, offset + g1Data);
      offset += g1Data;
      dataBlocks.push(blk);
      ecBlocks.push(qrRsRemainder(blk, ecLen));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const blk = dataCodewords.slice(offset, offset + g2Data);
      offset += g2Data;
      dataBlocks.push(blk);
      ecBlocks.push(qrRsRemainder(blk, ecLen));
    }

    const interleaved = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxDataLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) interleaved.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        interleaved.push(ecBlocks[b][i]);
      }
    }

    const size = ver * 4 + 17;
    const base = Array.from({ length: size }, function () { return new Uint8Array(size); });
    const isFunc = Array.from({ length: size }, function () { return new Uint8Array(size); });

    const setFunc = function (r, c, dark) {
      base[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    };

    // Finder patterns + separators
    const drawFinder = function (tr, tc) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr;
          const c = tc + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inOuter && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(r, c, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const pos = QR_ALIGN[ver];
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const cr = pos[i];
        const cc = pos[j];
        const isFinderCorner =
          (i === 0 && j === 0) ||
          (i === 0 && j === pos.length - 1) ||
          (i === pos.length - 1 && j === 0);
        if (isFinderCorner) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }

    // Dark module
    setFunc(size - 8, 8, true);

    // Reserve format info cells
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, false);
      if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, false);
    }

    // Version info (V7+)
    if (ver >= 7) {
      const vBits = qrVersionBits(ver);
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >>> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    // Place data codewords zigzag
    let byteIdx = 0;
    let bitIdx = 7;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? (size - 1 - step) : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (isFunc[r][c]) continue;
          let dark = 0;
          if (byteIdx < interleaved.length) {
            dark = (interleaved[byteIdx] >>> bitIdx) & 1;
            bitIdx--;
            if (bitIdx < 0) {
              bitIdx = 7;
              byteIdx++;
            }
          }
          base[r][c] = dark;
        }
      }
      upward = !upward;
    }

    // Choose best mask (0..7)
    let bestMask = 0;
    let bestScore = Infinity;
    let bestMat = null;

    for (let mask = 0; mask < 8; mask++) {
      const mat = Array.from({ length: size }, function (_, r) { return new Uint8Array(base[r]); });
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && qrMaskBit(mask, r, c)) {
            mat[r][c] ^= 1;
          }
        }
      }
      const fBits = qrFormatBits(mask);
      for (let i = 0; i <= 5; i++) mat[8][i] = (fBits >>> (14 - i)) & 1;
      mat[8][7] = (fBits >>> 8) & 1;
      mat[8][8] = (fBits >>> 7) & 1;
      mat[7][8] = (fBits >>> 6) & 1;
      for (let i = 0; i <= 5; i++) mat[i][8] = (fBits >>> i) & 1;
      for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fBits >>> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = (fBits >>> (7 - i)) & 1;
      mat[size - 8][8] = 1;

      const score = qrPenalty(mat, size);
      if (score < bestScore) {
        bestScore = score;
        bestMask = mask;
        bestMat = mat;
      }
    }

    return { version: ver, mask: bestMask, size: size, modules: bestMat };
  }

  function renderQrSvg(text, quietZone) {
    const qr = generateQrMatrix(text);
    const border = quietZone !== undefined ? quietZone : 4;
    const total = qr.size + border * 2;
    let d = "";
    for (let r = 0; r < qr.size; r++) {
      const row = qr.modules[r];
      for (let c = 0; c < qr.size; c++) {
        if (row[c]) {
          d += "M" + (c + border) + "," + (r + border) + "h1v1h-1z";
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + " " + total +
      '" shape-rendering="crispEdges" role="img" aria-label="M\u00e3 QR \u0111\u0103ng nh\u1eadp nhanh">' +
      '<rect width="' + total + '" height="' + total + '" fill="#FFFFFF"/>' +
      '<path d="' + d + '" fill="#0F172A"/></svg>';
  }

  function encodeBase64UrlUtf8(str) {
    const bytes = qrUtf8Bytes(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return window.btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function buildQuickLoginUrl() {
    if (!isValidHttpUrl(state.url) || !state.key) return "";
    const base = String(window.location.href || "").split("#")[0].split("?")[0];
    const encoded = encodeBase64UrlUtf8(state.url + "|" + state.key);
    return base + "#cfg=" + encoded;
  }

  function renderShareLoginQr() {
    const qrBox = $("share-qr-svg");
    const capEl = $("share-qr-caption");
    const copyBtn = $("btn-copy-login-link");
    const loginUrl = buildQuickLoginUrl();
    if (!loginUrl) {
      if (qrBox) qrBox.innerHTML = "";
      if (capEl) capEl.textContent = "Ch\u01b0a c\u00f3 th\u00f4ng tin \u0111\u0103ng nh\u1eadp h\u1ee3p l\u1ec7.";
      if (copyBtn) copyBtn.disabled = true;
      return false;
    }
    try {
      if (qrBox) qrBox.innerHTML = renderQrSvg(loginUrl, 4);
      const storeName = (state.dashboard && state.dashboard.storeName) ? state.dashboard.storeName : "5B Ch\u1ea5m C\u00f4ng";
      if (capEl) capEl.textContent = storeName + " \u2022 Qu\u00e9t \u0111\u1ec3 v\u00e0o th\u1eb3ng App";
      if (copyBtn) copyBtn.disabled = false;
      return true;
    } catch (err) {
      if (qrBox) qrBox.innerHTML = "";
      if (capEl) capEl.textContent = "Kh\u00f4ng t\u1ea1o \u0111\u01b0\u1ee3c m\u00e3 QR tr\u00ean thi\u1ebft b\u1ecb n\u00e0y.";
      if (copyBtn) copyBtn.disabled = false;
      return false;
    }
  }

  function refreshShareLoginQrIfOpen() {
    const modal = $("modal-share-login");
    if (modal && !modal.hidden) {
      renderShareLoginQr();
    }
  }

  function openShareLoginModal() {
    renderShareLoginQr();
    openModal("modal-share-login");
  }

  async function copyQuickLoginLink() {
    const loginUrl = buildQuickLoginUrl();
    if (!loginUrl) {
      showToast("Ch\u01b0a c\u00f3 th\u00f4ng tin \u0111\u0103ng nh\u1eadp \u0111\u1ec3 sao ch\u00e9p.", "err");
      return;
    }
    const ok = await copyTextSafe(loginUrl);
    showToast(
      ok
        ? "\u0110\u00e3 ch\u00e9p link \u0111\u0103ng nh\u1eadp nhanh."
        : "Kh\u00f4ng sao ch\u00e9p \u0111\u01b0\u1ee3c, vui l\u00f2ng th\u1eed l\u1ea1i.",
      ok ? "ok" : "err"
    );
  }

  // Two-phase anti-lockout admin key rotation
  async function rotateAdminKey() {
    if (state.busy.has("rotate_key")) return;
    const dlg = await showAppDialog({
      title: "\u0110\u1ed5i m\u00e3 kh\u00f3a qu\u1ea3n l\u00fd",
      message: "M\u00e3 QR v\u00e0 link \u0111\u0103ng nh\u1eadp c\u0169 s\u1ebd h\u1ebft hi\u1ec7u l\u1ef1c ngay sau khi \u0111\u1ed5i.",
      confirmText: "\u0110\u1ed5i kh\u00f3a",
      tone: "danger"
    });
    if (!dlg.confirmed) return;

    const newKey = genStrongKeyHex(16); // 32 hex chars >= 24 required by Code.gs
    const btn = $("btn-rotate-key");
    state.busy.add("rotate_key");
    state.isRotatingKey = true;
    setBtnLoading(btn, true);

    // Phase 1: store pendingAdminKey BEFORE sending request (survives 4G drop!)
    try {
      localStorage.setItem(LS.PENDING_KEY, newKey);
    } catch (e) {}

    const res = await callApi("appRotateAdminKey", { newAdminKey: newKey });

    state.isRotatingKey = false;
    state.busy.delete("rotate_key");
    setBtnLoading(btn, false);

    if (!res.ok) {
      if (res.code === "OFFLINE" || res.code === "INVALID_INPUT" || res.code === "UNAUTHORIZED") {
        // Request clearly did not rotate on server
        if (res.code !== "OFFLINE") {
          try { localStorage.removeItem(LS.PENDING_KEY); } catch (e) {}
        }
      }
      showToast(
        res.code === "TIMEOUT" || res.code === "CORS_OR_NETWORK"
          ? "M\u1ea1ng gi\u00e1n \u0111o\u1ea1n khi \u0111\u1ed5i kh\u00f3a. App \u0111\u00e3 l\u01b0u d\u1ef1 ph\u00f2ng kh\u00f3a m\u1edbi v\u00e0 s\u1ebd t\u1ef1 kh\u00f4i ph\u1ee5c khi b\u1ea1n l\u00e0m m\u1edbi."
          : res.message,
        "err"
      );
      return;
    }

    // Phase 2: promote pending key to active key and clear pending
    saveAuth(state.url, newKey);
    try { localStorage.removeItem(LS.PENDING_KEY); } catch (e) {}
    state.lastRotatedKey = newKey;
    refreshShareLoginQrIfOpen();

    const newKeyBox = $("set-new-key-box");
    if (newKeyBox) {
      const codeEl = newKeyBox.querySelector("[data-new-key-text]");
      if (codeEl) codeEl.textContent = newKey;
      newKeyBox.hidden = false;
    }
    showToast("\u0110\u00e3 \u0111\u1ed5i m\u00e3 kh\u00f3a qu\u1ea3n l\u00fd. H\u00e3y sao ch\u00e9p l\u01b0u d\u1ef1 ph\u00f2ng.", "ok");
  }

  async function logout() {
    const dlg = await showAppDialog({
      title: "\u0110\u0103ng xu\u1ea5t",
      message: "B\u1ea1n s\u1ebd c\u1ea7n qu\u00e9t QR ho\u1eb7c nh\u1eadp l\u1ea1i m\u00e3 kh\u00f3a \u0111\u1ec3 v\u00e0o l\u1ea1i thi\u1ebft b\u1ecb n\u00e0y.",
      confirmText: "\u0110\u0103ng xu\u1ea5t",
      tone: "danger"
    });
    if (!dlg.confirmed) return;
    clearAllStorage();
    closeAllModals();

    state.url = "";
    state.key = "";
    state.activeTab = "today";
    state.payrollFilter = "all";
    state.logFilter = "all";
    state.logStaffUid = "";
    state.logFromDate = "";
    state.logToDate = "";
    if (state.logFilterTimer) {
      window.clearTimeout(state.logFilterTimer);
      state.logFilterTimer = null;
    }
    setLogsLoading(false);
    if ($("payroll-loading-bar")) $("payroll-loading-bar").hidden = true;
    if ($("payroll-list")) $("payroll-list").classList.remove("is-loading-list");
    if ($("settings-dirty-bar")) $("settings-dirty-bar").hidden = true;
    state.staffSearch = "";
    state.empQrLink = "";
    state.empQrStaffName = "";
    state.editingStaffSavedActive = false;
    state.dashboard = null;
    state.logs = [];
    state.logsOffset = 0;
    state.logsHasMore = false;
    state.logsTotal = 0;
    state.logsLoadedOnce = false;
    state.payroll = null;
    state.payrollLoadedOnce = false;
    state.imgCache = {};
    state.avatarCache = {};
    state.lastRotatedKey = "";
    state.reqIds = { manual: "", adj: "" };
    state.lastSyncAt = { dashboard: 0, logs: 0, payroll: 0 };
    stopAutoSync();
    setSettingsDirty(false);

    const authUrl = $("auth-url");
    const authKey = $("auth-key");
    const authQuick = $("auth-quick-link");
    const staffSearchEl = $("staff-search");
    const logFromEl = $("log-from-date");
    const logToEl = $("log-to-date");
    const empQrBox = $("emp-qr-svg");
    if (authUrl) authUrl.value = "";
    if (authKey) authKey.value = "";
    if (authQuick) authQuick.value = "";
    if (staffSearchEl) staffSearchEl.value = "";
    if (logFromEl) { logFromEl.value = ""; syncVnDateInput(logFromEl); }
    if (logToEl) { logToEl.value = ""; syncVnDateInput(logToEl); }
    if (empQrBox) empQrBox.innerHTML = "";
    const resetTabs = ["today", "logs", "payroll", "settings"];
    for (let i = 0; i < resetTabs.length; i++) {
      const t = resetTabs[i];
      const view = $("tab-" + t);
      if (view) {
        view.hidden = t !== "today";
        view.classList.toggle("is-active", t === "today");
      }
    }
    const navBtns = document.querySelectorAll("#bottom-nav .nav-btn");
    for (let i = 0; i < navBtns.length; i++) {
      const isAct = navBtns[i].getAttribute("data-tab") === "today";
      navBtns[i].classList.toggle("is-active", isAct);
      navBtns[i].classList.toggle("active", isAct);
    }
    const newKeyBox = $("set-new-key-box");
    if (newKeyBox) newKeyBox.hidden = true;
    const shareQrBox = $("share-qr-svg");
    if (shareQrBox) shareQrBox.innerHTML = "";

    showAuthScreen("");
    showToast("\u0110\u00e3 \u0111\u0103ng xu\u1ea5t v\u00e0 x\u00f3a d\u1eef li\u1ec7u tr\u00ean m\u00e1y.", "ok");
  }

  // ==================== TAB NAVIGATION ====================
  function switchTab(tabName) {
    const valid = ["today", "logs", "payroll", "settings"];
    if (valid.indexOf(tabName) === -1) return;
    state.activeTab = tabName;

    for (let i = 0; i < valid.length; i++) {
      const t = valid[i];
      const view = $("tab-" + t);
      if (view) {
        view.hidden = t !== tabName;
        view.classList.toggle("is-active", t === tabName);
      }
    }
    try { window.scrollTo(0, 0); } catch (e) {}
    const dirtyBar = $("settings-dirty-bar");
    if (dirtyBar) dirtyBar.hidden = !(state.settingsDirty && tabName === "settings");

    const navBtns = document.querySelectorAll("#bottom-nav .nav-btn");
    for (let i = 0; i < navBtns.length; i++) {
      const btn = navBtns[i];
      const isAct = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", isAct);
      btn.classList.toggle("active", isAct);
    }

    if (tabName === "logs" && !state.logsLoadedOnce) {
      loadLogs(true, false);
    } else if (tabName === "payroll" && !state.payrollLoadedOnce) {
      loadPayroll(false);
    } else {
      if (tabName === "settings") populateSettingsTab(true);
      syncActiveTabSilent(false);
    }
  }

  async function syncActiveTabSilent(force) {
    if (!state.url || !state.key || document.hidden) return;
    if (state.modalStack.length > 0 || state.busy.size > 0 || state.syncInFlight) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;

    const now = Date.now();
    const staleMs = force ? 0 : 15000;
    const tasks = [];
    if (state.activeTab === "logs") {
      if (state.logs.length <= LOG_PAGE_SIZE && (force || (now - state.lastSyncAt.logs) >= staleMs)) {
        tasks.push(loadLogs(true, true));
      }
      if ((now - state.lastSyncAt.dashboard) >= 30000) {
        tasks.push(loadDashboard(true));
      }
    } else if (state.activeTab === "payroll") {
      if (force || (now - state.lastSyncAt.payroll) >= staleMs) {
        tasks.push(loadPayroll(true));
      }
      if ((now - state.lastSyncAt.dashboard) >= 30000) {
        tasks.push(loadDashboard(true));
      }
    } else {
      if (force || (now - state.lastSyncAt.dashboard) >= staleMs) {
        tasks.push(loadDashboard(true));
      }
    }
    if (tasks.length === 0) return;
    state.syncInFlight = true;
    try {
      await Promise.all(tasks);
    } finally {
      state.syncInFlight = false;
    }
  }

  function startAutoSync() {
    stopAutoSync();
    state.autoSyncTimer = window.setInterval(function () {
      syncActiveTabSilent(false);
    }, 22000);
  }

  function stopAutoSync() {
    if (state.autoSyncTimer) {
      window.clearInterval(state.autoSyncTimer);
      state.autoSyncTimer = null;
    }
  }

  async function refreshAll() {
    const btn = $("btn-refresh");
    if (btn) {
      btn.disabled = true;
      btn.classList.add("is-spinning");
    }
    const results = await Promise.all([
      loadDashboard(false),
      loadLogs(true, true),
      loadPayroll(true)
    ]);
    if (results[0]) {
      showToast("\u0110\u00e3 c\u1eadp nh\u1eadt d\u1eef li\u1ec7u m\u1edbi nh\u1ea5t.", "ok");
    }
    if (btn) {
      btn.disabled = false;
      btn.classList.remove("is-spinning");
    }
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // QR-First quick login & paste
    const quickBtn = $("btn-auth-quick");
    const quickInput = $("auth-quick-link");
    const pasteBtn = $("btn-paste-quick-link");
    if (quickBtn) {
      quickBtn.addEventListener("click", function () {
        submitQuickLogin();
      });
    }
    if (quickInput) {
      quickInput.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          submitQuickLogin();
        }
      });
    }
    if (pasteBtn) {
      pasteBtn.addEventListener("click", async function () {
        if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
          try {
            const clipText = String(await navigator.clipboard.readText() || "").trim();
            if (clipText) {
              if (quickInput) quickInput.value = clipText;
              await submitQuickLogin(clipText);
              return;
            }
          } catch (e) {}
        }
        if (quickInput) quickInput.focus();
        showToast("H\u00e3y ch\u1ea1m gi\u1eef v\u00e0o \u00f4 tr\u00ean r\u1ed3i ch\u1ecdn D\u00e1n.", "warn");
      });
    }

    // Auth manual fallback submit
    const authSubmit = $("btn-auth-submit");
    if (authSubmit) {
      authSubmit.addEventListener("click", function () {
        validateAndConnect($("auth-url").value, $("auth-key").value, false);
      });
    }
    const authUrl = $("auth-url");
    if (authUrl) {
      authUrl.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          const keyEl = $("auth-key");
          if (keyEl) keyEl.focus();
        }
      });
    }

    // Live hashchange support for opening a new #cfg=... QR link in the same tab
    window.addEventListener("hashchange", async function () {
      const qrCfg = extractAndStripCfgHash();
      if (!qrCfg) return;
      if (qrCfg.error) {
        showAuthScreen(qrCfg.error, false);
        return;
      }
      showSplash("\u0110ang k\u1ebft n\u1ed1i t\u1eeb m\u00e3 QR...");
      await validateAndConnect(qrCfg.url, qrCfg.key, true);
    });
    const authKey = $("auth-key");
    if (authKey) {
      authKey.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          validateAndConnect($("auth-url").value, authKey.value, false);
        }
      });
    }
    const toggleKeyBtn = $("btn-toggle-auth-key");
    if (toggleKeyBtn && authKey) {
      toggleKeyBtn.addEventListener("click", function () {
        const show = authKey.type === "password";
        authKey.type = show ? "text" : "password";
        toggleKeyBtn.classList.toggle("is-visible", show);
        toggleKeyBtn.setAttribute("aria-pressed", show ? "true" : "false");
      });
    }

    // Header theme quick toggle
    const themeToggleBtn = $("btn-theme-toggle");
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener("click", function () {
        const curDark = document.documentElement.dataset.theme === "dark";
        applyThemePref(curDark ? "light" : "dark");
      });
    }

    // Header actions
    const btnRefresh = $("btn-refresh");
    if (btnRefresh) btnRefresh.addEventListener("click", refreshAll);

    // Bottom nav
    const bottomNav = $("bottom-nav");
    if (bottomNav) {
      bottomNav.addEventListener("click", function (ev) {
        const btn = ev.target.closest("[data-tab]");
        if (!btn) return;
        switchTab(btn.getAttribute("data-tab"));
      });
    }

    // Tab 1 interactive stat cards & quick actions
    const jumpToTodayLogs = function () {
      const todayYmd = getTodayYmdGmt7();
      state.logFilter = "today";
      state.logStaffUid = "";
      state.logFromDate = todayYmd;
      state.logToDate = todayYmd;
      if ($("log-staff-filter")) $("log-staff-filter").value = "";
      if ($("log-from-date")) {
        $("log-from-date").value = todayYmd;
        syncVnDateInput($("log-from-date"));
      }
      if ($("log-to-date")) {
        $("log-to-date").value = todayYmd;
        syncVnDateInput($("log-to-date"));
      }
      if (state.logFilterTimer) {
        window.clearTimeout(state.logFilterTimer);
        state.logFilterTimer = null;
      }
      syncLogFilterChips();
      state.logsLoadedOnce = true;
      state.lastSyncAt.logs = Date.now();
      switchTab("logs");
      loadLogs(true, false);
    };
    ["stat-card-swipes", "stat-card-late"].forEach(function (cardId) {
      const card = $(cardId);
      if (!card) return;
      card.addEventListener("click", jumpToTodayLogs);
      card.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          jumpToTodayLogs();
        }
      });
    });
    if ($("btn-today-manual")) {
      $("btn-today-manual").addEventListener("click", function () { openManualModal(""); });
    }
    if ($("btn-today-add-staff")) {
      $("btn-today-add-staff").addEventListener("click", openEnrollGuideModal);
    }

    // Tab 1 delegated actions
    const todayAlerts = $("today-alerts");
    if (todayAlerts) {
      todayAlerts.addEventListener("click", function (ev) {
        const el = ev.target.closest("[data-action]");
        if (!el) return;
        const action = el.getAttribute("data-action");
        if (action === "name-card") {
          openStaffModal(el.getAttribute("data-uid"), true);
        } else if (action === "delete-staff") {
          deleteStaff(el.getAttribute("data-uid"));
        } else if (action === "manual-for") {
          openManualModal(el.getAttribute("data-uid"));
        } else if (action === "approve-photo") {
          approvePhotoOptimistic(el.getAttribute("data-event-id"));
        } else if (action === "open-lightbox") {
          openLightbox(el.getAttribute("data-event-id"));
        }
      });
    }

    const todayInShift = $("today-in-shift");
    if (todayInShift) {
      todayInShift.addEventListener("click", function (ev) {
        const el = ev.target.closest("[data-action='manual-for']");
        if (!el) return;
        openManualModal(el.getAttribute("data-uid"));
      });
    }

    // Tab 2 filters & actions
    const logFilters = $("log-filters");
    if (logFilters) {
      logFilters.addEventListener("click", function (ev) {
        const chip = ev.target.closest("[data-filter]");
        if (!chip) return;
        state.logFilter = chip.getAttribute("data-filter") || "all";
        const todayYmd = getTodayYmdGmt7();
        if (state.logFilter === "7d") {
          state.logFromDate = addDaysYmd(todayYmd, -6);
          state.logToDate = todayYmd;
        } else if (state.logFilter === "today") {
          state.logFromDate = todayYmd;
          state.logToDate = todayYmd;
        } else if (state.logFilter === "all") {
          state.logFromDate = "";
          state.logToDate = "";
        }
        if ($("log-from-date")) {
          $("log-from-date").value = state.logFromDate;
          syncVnDateInput($("log-from-date"));
        }
        if ($("log-to-date")) {
          $("log-to-date").value = state.logToDate;
          syncVnDateInput($("log-to-date"));
        }
        if (state.logFilterTimer) {
          window.clearTimeout(state.logFilterTimer);
          state.logFilterTimer = null;
        }
        syncLogFilterChips();
        loadLogs(true, false);
      });
    }

    const logFromEl = $("log-from-date");
    const logToEl = $("log-to-date");
    if (logFromEl) {
      logFromEl.addEventListener("change", function () {
        state.logFromDate = String(logFromEl.value || "").trim();
        if (state.logFromDate && state.logToDate && state.logFromDate > state.logToDate) {
          state.logToDate = state.logFromDate;
          if (logToEl) {
            logToEl.value = state.logToDate;
            syncVnDateInput(logToEl);
          }
        }
        if (state.logFilter === "today" || state.logFilter === "7d") {
          state.logFilter = "all";
          syncLogFilterChips();
        }
        scheduleLogFilterLoad();
      });
    }
    if (logToEl) {
      logToEl.addEventListener("change", function () {
        state.logToDate = String(logToEl.value || "").trim();
        if (state.logFromDate && state.logToDate && state.logFromDate > state.logToDate) {
          state.logFromDate = state.logToDate;
          if (logFromEl) {
            logFromEl.value = state.logFromDate;
            syncVnDateInput(logFromEl);
          }
        }
        if (state.logFilter === "today" || state.logFilter === "7d") {
          state.logFilter = "all";
          syncLogFilterChips();
        }
        scheduleLogFilterLoad();
      });
    }

    const logStaffFilter = $("log-staff-filter");
    if (logStaffFilter) {
      logStaffFilter.addEventListener("change", function () {
        state.logStaffUid = String(logStaffFilter.value || "").trim().toUpperCase();
        loadLogs(true, false);
      });
    }

    if ($("btn-export-logs")) $("btn-export-logs").addEventListener("click", exportLogsExcel);
    if ($("btn-reset-log-filters")) $("btn-reset-log-filters").addEventListener("click", resetLogFilters);
    if ($("payroll-filters")) {
      $("payroll-filters").addEventListener("click", function (ev) {
        const chip = ev.target.closest("[data-pay-filter]");
        if (!chip) return;
        state.payrollFilter = chip.getAttribute("data-pay-filter") || "all";
        renderPayroll();
      });
    }

    const btnOpenManual = $("btn-open-manual");
    if (btnOpenManual) {
      btnOpenManual.addEventListener("click", function () {
        openManualModal("");
      });
    }

    const logList = $("log-list");
    if (logList) {
      logList.addEventListener("click", function (ev) {
        const card = ev.target.closest("[data-action='open-lightbox']");
        if (!card) return;
        openLightbox(card.getAttribute("data-event-id"));
      });
    }

    const btnMoreLogs = $("btn-load-more-logs");
    if (btnMoreLogs) {
      btnMoreLogs.addEventListener("click", function () {
        loadLogs(false, false);
      });
    }

    // Tab 3 segmented control & lists
    const segPayroll = $("seg-payroll");
    if (segPayroll) {
      segPayroll.addEventListener("click", function (ev) {
        const btn = ev.target.closest("[data-mode]");
        if (!btn) return;
        state.payrollMode = btn.getAttribute("data-mode") || "payroll";
        const allSegs = segPayroll.querySelectorAll(".seg-btn");
        for (let i = 0; i < allSegs.length; i++) {
          const isAct = allSegs[i] === btn;
          allSegs[i].classList.toggle("is-active", isAct);
          allSegs[i].classList.toggle("active", isAct);
        }
        renderPayroll();
      });
    }

    const btnAddStaff = $("btn-open-add-staff");
    if (btnAddStaff) {
      btnAddStaff.addEventListener("click", openEnrollGuideModal);
    }

    if ($("btn-export-payroll")) $("btn-export-payroll").addEventListener("click", exportPayrollExcel);
    if ($("btn-open-archives")) $("btn-open-archives").addEventListener("click", openArchivesModal);
    if ($("archive-select")) {
      $("archive-select").addEventListener("change", function () {
        loadArchiveSheet($("archive-select").value);
      });
    }
    if ($("staff-search")) {
      $("staff-search").addEventListener("input", function () {
        state.staffSearch = $("staff-search").value;
        renderPayroll();
      });
    }
    if ($("staff-pending-wrap")) {
      $("staff-pending-wrap").addEventListener("click", function (ev) {
        const el = ev.target.closest("[data-action]");
        if (!el) return;
        const action = el.getAttribute("data-action");
        if (action === "name-card") openStaffModal(el.getAttribute("data-uid"), true);
        else if (action === "delete-staff") deleteStaff(el.getAttribute("data-uid"));
      });
    }
    if ($("enroll-pending-list")) {
      $("enroll-pending-list").addEventListener("click", function (ev) {
        const el = ev.target.closest("[data-action='name-card']");
        if (!el) return;
        closeModal("modal-enroll-guide");
        openStaffModal(el.getAttribute("data-uid"), true);
      });
    }
    if ($("btn-enroll-check")) $("btn-enroll-check").addEventListener("click", checkNewEnrolledCard);

    const payrollList = $("payroll-list");
    if (payrollList) {
      payrollList.addEventListener("click", function (ev) {
        const card = ev.target.closest("[data-action='open-payslip']");
        if (!card) return;
        openPayslip(card.getAttribute("data-uid"));
      });
    }

    const staffList = $("staff-list");
    if (staffList) {
      staffList.addEventListener("click", function (ev) {
        const empBtn = ev.target.closest("[data-action='emp-qr']");
        if (empBtn) {
          ev.stopPropagation();
          openEmployeeQrModal(empBtn.getAttribute("data-uid"), empBtn.getAttribute("data-name"), empBtn);
          return;
        }
        const card = ev.target.closest("[data-action='open-staff']");
        if (!card) return;
        openStaffModal(card.getAttribute("data-uid"), false);
      });
    }

    // Modal backdrop & close buttons
    const backdrop = $("modal-backdrop");
    if (backdrop) {
      backdrop.addEventListener("click", function () {
        closeModal();
      });
    }

    document.addEventListener("click", function (ev) {
      const closeBtn = ev.target.closest("[data-close-modal]");
      if (!closeBtn) return;
      const sheet = closeBtn.closest(".bottom-sheet");
      closeModal(sheet ? sheet.id : undefined);
    });

    // In-app confirm / prompt dialog controls
    if ($("btn-confirm-ok")) $("btn-confirm-ok").addEventListener("click", function () { resolveAppDialog(true); });
    if ($("btn-confirm-cancel")) $("btn-confirm-cancel").addEventListener("click", function () { resolveAppDialog(false); });
    if ($("confirm-backdrop")) $("confirm-backdrop").addEventListener("click", function () { resolveAppDialog(false); });
    if ($("confirm-input")) {
      $("confirm-input").addEventListener("input", function () {
        const okBtn = $("btn-confirm-ok");
        if (!okBtn || !state.confirmPromptWord) return;
        okBtn.disabled = String($("confirm-input").value || "").trim().toUpperCase() !== state.confirmPromptWord;
      });
      $("confirm-input").addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          resolveAppDialog(true);
        }
      });
    }

    // Delegated Vietnamese dd/MM/yyyy date input sync + picker trigger
    document.addEventListener("input", function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains("vn-date-native")) {
        syncVnDateInput(ev.target);
      }
    });
    document.addEventListener("change", function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains("vn-date-native")) {
        syncVnDateInput(ev.target);
      }
    });
    document.addEventListener("click", function (ev) {
      const inp = ev.target && ev.target.classList && ev.target.classList.contains("vn-date-native") ? ev.target : null;
      if (inp && typeof inp.showPicker === "function") {
        try { inp.showPicker(); } catch (e) {}
      }
    });

    // Sync 24h date/time composites -> hidden ISO-like value
    ["man", "lb-edit"].forEach(function (prefix) {
      ["date", "hh", "mm"].forEach(function (part) {
        const el = $(prefix + "-" + part);
        if (el) {
          el.addEventListener("change", function () { syncVnDatetimeHidden(prefix); });
          el.addEventListener("input", function () { syncVnDatetimeHidden(prefix); });
        }
      });
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        if (state.confirmResolver) {
          resolveAppDialog(false);
          return;
        }
        if (state.modalStack.length > 0) closeModal();
      }
    });

    // Modal actions
    $("btn-save-manual").addEventListener("click", submitManualCheckin);
    $("btn-lb-approve").addEventListener("click", function () {
      if (state.lightboxEventId) approvePhotoOptimistic(state.lightboxEventId);
    });
    $("btn-lb-delete").addEventListener("click", deleteLogFromLightbox);
    if ($("btn-lb-edit-toggle")) {
      $("btn-lb-edit-toggle").addEventListener("click", function () {
        const box = $("lb-edit-box");
        if (!box) return;
        box.hidden = !box.hidden;
        if (!box.hidden) {
          window.setTimeout(function () {
            try { box.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) {}
          }, 40);
        }
      });
    }
    if ($("man-time-chips")) {
      $("man-time-chips").addEventListener("click", function (ev) {
        const chip = ev.target.closest("[data-man-time]");
        if (!chip) return;
        const val = chip.getAttribute("data-man-time") || "now";
        if (val === "now") {
          setVnDatetime("man", nowDatetimeLocalGmt7());
        } else {
          const curDate = ($("man-date") && $("man-date").value) ? $("man-date").value : getTodayYmdGmt7();
          setVnDatetime("man", curDate + "T" + val);
        }
      });
    }
    if ($("lb-time-nudge")) {
      $("lb-time-nudge").addEventListener("click", function (ev) {
        const chip = ev.target.closest("[data-lb-nudge]");
        if (!chip) return;
        const val = chip.getAttribute("data-lb-nudge") || "now";
        if (val === "now") {
          setVnDatetime("lb-edit", nowDatetimeLocalGmt7());
        } else {
          const base = ($("lb-edit-time") && $("lb-edit-time").value) ? $("lb-edit-time").value : nowDatetimeLocalGmt7();
          setVnDatetime("lb-edit", shiftDatetimeLocalMinutes(base, Number(val) || 0));
        }
      });
    }
    if ($("adj-type-seg")) {
      $("adj-type-seg").addEventListener("click", function (ev) {
        const btn = ev.target.closest("[data-adj-type]");
        if (!btn) return;
        syncAdjTypeUi(btn.getAttribute("data-adj-type"));
      });
    }
    if ($("adj-amount-chips")) {
      $("adj-amount-chips").addEventListener("click", function (ev) {
        const chip = ev.target.closest("[data-adj-amt]");
        if (!chip || !$("adj-amount")) return;
        $("adj-amount").value = formatMoneyInputVal(chip.getAttribute("data-adj-amt") || "0");
      });
    }
    if ($("btn-lb-edit-cancel")) {
      $("btn-lb-edit-cancel").addEventListener("click", function () {
        const box = $("lb-edit-box");
        if (box) box.hidden = true;
      });
    }
    if ($("btn-lb-edit-save")) $("btn-lb-edit-save").addEventListener("click", saveEditedLogTime);
    if ($("lb-reason-chips")) {
      $("lb-reason-chips").addEventListener("click", function (ev) {
        const chip = ev.target.closest("[data-edit-reason]");
        if (!chip || !$("lb-edit-reason")) return;
        $("lb-edit-reason").value = chip.getAttribute("data-edit-reason") || "";
      });
    }
    if ($("btn-close-ios-hint")) {
      $("btn-close-ios-hint").addEventListener("click", function () {
        if ($("banner-ios-pwa")) $("banner-ios-pwa").hidden = true;
        try { localStorage.setItem(LS.IOS_HINT, "1"); } catch (e) {}
      });
    }
    if ($("btn-banner-archive")) {
      $("btn-banner-archive").addEventListener("click", function () {
        runMaintenance(
          "archive",
          "Ch\u1ed1t k\u1ef3 l\u01b0\u01a1ng hi\u1ec7n t\u1ea1i \u0111\u1ec3 l\u01b0u l\u1ecbch s\u1eed b\u1ea3ng l\u01b0\u01a1ng & nh\u1eadt k\u00fd v\u00e0o m\u1ee5c K\u1ef3 \u0111\u00e3 ch\u1ed1t (xem l\u1ea1i b\u1ea5t c\u1ee9 l\u00fac n\u00e0o), \u0111\u1ed3ng th\u1eddi d\u1ecdn b\u1edbt nh\u1eadt k\u00fd qu\u00e1 c\u0169 tr\u00ean 40 ng\u00e0y?",
          "btn-banner-archive",
          { advancePeriod: true }
        );
      });
    }

    $("btn-ps-copy-zalo").addEventListener("click", copyPayslipZalo);
    $("btn-ps-toggle-paid").addEventListener("click", togglePaidOptimistic);
    if ($("btn-ps-open-bank")) {
      $("btn-ps-open-bank").addEventListener("click", function () {
        const saved = getSavedPayerApp();
        if (saved) launchPayerBankApp(saved.appId);
        else openPayerAppModal(true);
      });
    }
    if ($("btn-ps-change-payer")) {
      $("btn-ps-change-payer").addEventListener("click", function () {
        openPayerAppModal(false);
      });
    }
    if ($("btn-ps-save-qr")) {
      $("btn-ps-save-qr").addEventListener("click", downloadPayslipQrPng);
    }
    if ($("ps-qr-bank-logo")) {
      $("ps-qr-bank-logo").addEventListener("error", handleBankLogoError, true);
    }
    if ($("payer-app-grid")) {
      $("payer-app-grid").addEventListener("error", handleBankLogoError, true);
      $("payer-app-grid").addEventListener("click", function (ev) {
        const tile = ev.target.closest("[data-payer-app]");
        if (!tile) return;
        const appId = tile.getAttribute("data-payer-app");
        savePayerApp(appId);
        closeModal("modal-payer-app");
        if (state.payslipUid) renderPayslipModal(state.payslipUid);
        if (state.payerLaunchAfterPick) {
          state.payerLaunchAfterPick = false;
          launchPayerBankApp(appId);
        } else {
          const picked = getSavedPayerApp();
          if (picked) showToast("\u0110\u00e3 l\u01b0u App ng\u00e2n h\u00e0ng m\u1eb7c \u0111\u1ecbnh: " + picked.short, "ok");
        }
      });
    }
    $("btn-ps-add-adj").addEventListener("click", function () {
      openAdjModal(state.payslipUid);
    });
    if ($("btn-ps-view-logs")) {
      $("btn-ps-view-logs").addEventListener("click", function () {
        const uid = state.payslipUid;
        if (!uid) return;
        state.logStaffUid = uid;
        state.logFilter = "all";
        if (state.dashboard && state.dashboard.periodStart) {
          state.logFromDate = state.dashboard.periodStart;
          state.logToDate = state.dashboard.periodEnd || "";
        }
        if ($("log-staff-filter")) $("log-staff-filter").value = uid;
        if ($("log-from-date")) {
          $("log-from-date").value = state.logFromDate;
          syncVnDateInput($("log-from-date"));
        }
        if ($("log-to-date")) {
          $("log-to-date").value = state.logToDate;
          syncVnDateInput($("log-to-date"));
        }
        syncLogFilterChips();
        closeModal("modal-payslip");
        state.logsLoadedOnce = true;
        state.lastSyncAt.logs = Date.now();
        switchTab("logs");
        loadLogs(true, false);
      });
    }
    if ($("ps-adj-list")) {
      $("ps-adj-list").addEventListener("click", function (ev) {
        const btn = ev.target.closest("[data-action='delete-adj']");
        if (!btn) return;
        deleteAdjustment(btn.getAttribute("data-adj-id"));
      });
    }

    $("btn-save-adj").addEventListener("click", submitAdjustment);

    $("stf-avatar-input").addEventListener("change", async function (ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      try {
        const dataUri = await compressAvatarFile(file);
        state.pendingAvatarB64 = dataUri;
        $("stf-avatar-preview").setAttribute("src", dataUri);
        showToast("\u0110\u00e3 n\u00e9n \u1ea3nh \u0111\u1ea1i di\u1ec7n s\u1eb5n s\u00e0ng l\u01b0u.", "ok");
      } catch (err) {
        ev.target.value = "";
        showToast(err && err.message ? err.message : "Kh\u00f4ng x\u1eed l\u00fd \u0111\u01b0\u1ee3c \u1ea3nh.", "err");
      }
    });

    $("btn-save-staff").addEventListener("click", submitSaveStaff);
    if ($("btn-open-bank-picker")) $("btn-open-bank-picker").addEventListener("click", openBankPickerModal);
    if ($("btn-clear-bank")) {
      $("btn-clear-bank").addEventListener("click", function () {
        renderSelectedBankTrigger("");
      });
    }
    if ($("bank-search-input")) {
      $("bank-search-input").addEventListener("input", function () {
        renderBankGrid($("bank-search-input").value);
      });
    }
    if ($("bank-grid")) {
      $("bank-grid").addEventListener("error", handleBankLogoError, true);
      $("bank-grid").addEventListener("click", function (ev) {
        const tile = ev.target.closest("[data-bank-bin]");
        if (!tile) return;
        renderSelectedBankTrigger(tile.getAttribute("data-bank-bin"));
        closeModal("modal-bank-picker");
      });
    }
    if ($("stf-bank-logo")) {
      $("stf-bank-logo").addEventListener("error", handleBankLogoError, true);
    }
    $("btn-open-replace-card").addEventListener("click", openReplaceCardModal);
    if ($("btn-stf-share-emp")) {
      $("btn-stf-share-emp").addEventListener("click", async function () {
        const uid = state.editingStaffUid || ($("stf-uid") ? $("stf-uid").value : "");
        const name = $("stf-name") ? $("stf-name").value.trim() : uid;
        const link = await fetchEmployeeLink(uid, false, $("btn-stf-share-emp"));
        if (link) await shareEmployeeLink(name, link);
      });
    }
    if ($("btn-stf-qr-emp")) {
      $("btn-stf-qr-emp").addEventListener("click", function () {
        const uid = state.editingStaffUid || ($("stf-uid") ? $("stf-uid").value : "");
        const name = $("stf-name") ? $("stf-name").value.trim() : uid;
        openEmployeeQrModal(uid, name, $("btn-stf-qr-emp"));
      });
    }
    if ($("btn-stf-rotate-emp")) {
      $("btn-stf-rotate-emp").addEventListener("click", function () {
        const uid = state.editingStaffUid || ($("stf-uid") ? $("stf-uid").value : "");
        rotateEmployeeLink(uid, $("btn-stf-rotate-emp"));
      });
    }
    if ($("btn-emp-qr-share")) {
      $("btn-emp-qr-share").addEventListener("click", function () {
        shareEmployeeLink(state.empQrStaffName, state.empQrLink);
      });
    }
    if ($("btn-emp-qr-copy")) {
      $("btn-emp-qr-copy").addEventListener("click", async function () {
        if (!state.empQrLink) return;
        const ok = await copyTextSafe(state.empQrLink);
        showToast(ok ? "\u0110\u00e3 ch\u00e9p link xem c\u00f4ng nh\u00e2n vi\u00ean." : "Kh\u00f4ng ch\u00e9p \u0111\u01b0\u1ee3c link.", ok ? "ok" : "err");
      });
    }
    if ($("btn-emp-refresh")) {
      $("btn-emp-refresh").addEventListener("click", loadEmployeePortal);
    }
    if ($("btn-emp-retry")) {
      $("btn-emp-retry").addEventListener("click", loadEmployeePortal);
    }
    if ($("btn-emp-theme")) {
      $("btn-emp-theme").addEventListener("click", function () {
        const isDark = document.documentElement.dataset.theme === "dark";
        applyThemePref(isDark ? "light" : "dark");
      });
    }
    if ($("btn-reclaim-card")) $("btn-reclaim-card").addEventListener("click", reclaimStaffCard);
    if ($("stf-status")) {
      $("stf-status").addEventListener("change", function () {
        const rc = $("btn-reclaim-card");
        const eb = $("stf-emp-portal-box");
        const isEdit = Boolean(state.editingStaffUid && state.editingStaffUid.indexOf("OLD_") !== 0);
        const isInactive = String($("stf-status").value || "").indexOf("T\u1ea1m ngh\u1ec9") !== -1;
        if (rc) rc.hidden = !(isEdit && isInactive);
        if (eb) eb.hidden = !(state.editingStaffSavedActive && !isInactive);
      });
    }
    if ($("btn-delete-staff")) {
      $("btn-delete-staff").addEventListener("click", function () {
        deleteStaff(state.editingStaffUid || $("stf-uid").value);
      });
    }
    if ($("btn-rep-refresh")) $("btn-rep-refresh").addEventListener("click", refreshReplaceCardPending);
    if ($("rep-pending-select")) {
      $("rep-pending-select").addEventListener("change", function () {
        const v = $("rep-pending-select").value;
        $("rep-new-uid").value = v || "";
      });
    }
    $("btn-confirm-replace").addEventListener("click", submitReplaceCard);

    // Settings: Theme segmented control
    const segTheme = $("seg-theme");
    if (segTheme) {
      segTheme.addEventListener("click", function (ev) {
        const btn = ev.target.closest("[data-theme-pref]");
        if (!btn) return;
        applyThemePref(btn.getAttribute("data-theme-pref"));
      });
    }
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onSysChange = function () {
        if ((localStorage.getItem(LS.THEME) || "system") === "system") {
          applyThemePref("system");
        }
      };
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onSysChange);
    }

    // Settings: Store Logo upload & clear
    const logoPickBtn = $("btn-store-logo-pick");
    const logoInput = $("set-store-logo-input");
    const logoClearBtn = $("btn-store-logo-clear");
    if (logoPickBtn && logoInput) {
      logoPickBtn.addEventListener("click", function () { logoInput.click(); });
    }
    if (logoInput) {
      logoInput.addEventListener("change", async function (ev) {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        try {
          const dataUri = await compressAvatarFile(file);
          await saveStoreLogoImmediately(dataUri);
        } catch (err) {
          showToast(err && err.message ? err.message : "Kh\u00f4ng x\u1eed l\u00fd \u0111\u01b0\u1ee3c \u1ea3nh.", "err");
        } finally {
          ev.target.value = "";
        }
      });
    }
    if (logoClearBtn) {
      logoClearBtn.addEventListener("click", async function () {
        const dlg = await showAppDialog({
          title: "G\u1ee1 logo qu\u00e1n",
          message: "Logo qu\u00e1n s\u1ebd \u0111\u01b0\u1ee3c g\u1ee1 v\u00e0 quay v\u1ec1 ch\u1eef vi\u1ebft t\u1eaft.",
          confirmText: "G\u1ee1 logo",
          tone: "danger"
        });
        if (!dlg.confirmed) return;
        saveStoreLogoImmediately("");
      });
    }

    // Settings: Track unsaved edits so background refreshes never wipe form inputs
    const tabSettings = $("tab-settings");
    if (tabSettings) {
      const onSettingsChange = function (ev) {
        const t = ev.target;
        if (!t || t.id === "set-store-logo-input") return;
        if (t.matches("input, select, textarea")) {
          setSettingsDirty(true);
        }
      };
      tabSettings.addEventListener("input", onSettingsChange);
      tabSettings.addEventListener("change", onSettingsChange);
    }

    // Settings: Quick "Tháng này" period button
    const btnThisMonth = $("btn-period-this-month");
    if (btnThisMonth) {
      btnThisMonth.addEventListener("click", function () {
        const ymd = getTodayYmdGmt7().split("-");
        const yy = Number(ymd[0]), mm = Number(ymd[1]);
        const lastDay = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
        const pad2 = function (v) { return ("0" + v).slice(-2); };
        $("set-period-start").value = yy + "-" + pad2(mm) + "-01";
        $("set-period-end").value = yy + "-" + pad2(mm) + "-" + pad2(lastDay);
        syncVnDateInput($("set-period-start"));
        syncVnDateInput($("set-period-end"));
        setSettingsDirty(true);
        showToast("\u0110\u00e3 \u0111i\u1ec1n k\u1ef3 th\u00e1ng " + pad2(mm) + "/" + yy + ". B\u1ea5m L\u01b0u c\u00e0i \u0111\u1eb7t \u0111\u1ec3 \u00e1p d\u1ee5ng.", "ok");
      });
    }

    // Settings: Dynamic shifts editor
    const lateSwitch = $("set-late-en");
    if (lateSwitch) lateSwitch.addEventListener("change", renderShiftsEditor);
    const btnAddShift = $("btn-add-shift");
    if (btnAddShift) {
      btnAddShift.addEventListener("click", function () {
        if (!Array.isArray(state.draftShifts)) state.draftShifts = [];
        if (state.draftShifts.length >= 8) {
          showToast("T\u1ed1i \u0111a 8 ca l\u00e0m.", "warn");
          return;
        }
        state.draftShifts.push({ name: "Ca " + (state.draftShifts.length + 1), start: "12:00" });
        setSettingsDirty(true);
        renderShiftsEditor();
      });
    }
    const shiftsListEl = $("set-shifts-list");
    if (shiftsListEl) {
      shiftsListEl.addEventListener("input", function (ev) {
        const row = ev.target.closest("[data-shift-idx]");
        if (!row) return;
        const idx = Number(row.getAttribute("data-shift-idx"));
        const field = ev.target.getAttribute("data-shift-field");
        if (!state.draftShifts[idx] || !field) return;
        state.draftShifts[idx][field] = ev.target.value;
        setSettingsDirty(true);
      });
      shiftsListEl.addEventListener("change", function (ev) {
        const row = ev.target.closest("[data-shift-idx]");
        if (!row) return;
        const idx = Number(row.getAttribute("data-shift-idx"));
        const part = ev.target.getAttribute("data-shift-part");
        if (!state.draftShifts[idx] || !part) return;
        const hhSel = row.querySelector("[data-shift-part='hh']");
        const mmSel = row.querySelector("[data-shift-part='mm']");
        state.draftShifts[idx].start = (hhSel ? hhSel.value : "07") + ":" + (mmSel ? mmSel.value : "00");
        setSettingsDirty(true);
      });
      shiftsListEl.addEventListener("click", function (ev) {
        const del = ev.target.closest("[data-action='del-shift']");
        if (!del || state.draftShifts.length <= 1) return;
        const idx = Number(del.getAttribute("data-shift-idx"));
        state.draftShifts.splice(idx, 1);
        setSettingsDirty(true);
        renderShiftsEditor();
      });
    }

    // Live VND dot-separator formatting for all [data-money-input="1"] fields
    document.addEventListener("input", function (ev) {
      const inp = ev.target;
      if (!inp || !inp.getAttribute || inp.getAttribute("data-money-input") !== "1") return;
      const oldVal = inp.value;
      const selEnd = inp.selectionEnd || oldVal.length;
      const digitsAfter = oldVal.slice(selEnd).replace(/[^\d]/g, "").length;
      const formatted = formatMoneyInputVal(oldVal);
      if (formatted === oldVal) return;
      inp.value = formatted;
      // Restore caret preserving distance from right edge
      let pos = formatted.length;
      let counted = 0;
      for (let i = formatted.length - 1; i >= 0 && counted < digitsAfter; i--) {
        if (/\d/.test(formatted[i])) counted++;
        pos = i;
      }
      if (digitsAfter === 0) pos = formatted.length;
      try { inp.setSelectionRange(pos, pos); } catch (e) {}
    });

    $("btn-save-settings").addEventListener("click", saveSettings);
    if ($("btn-save-settings-float")) $("btn-save-settings-float").addEventListener("click", saveSettings);
    if ($("btn-discard-settings")) {
      $("btn-discard-settings").addEventListener("click", function () {
        setSettingsDirty(false);
        populateSettingsTab(false);
        showToast("\u0110\u00e3 ho\u00e0n t\u00e1c c\u00e1c thay \u0111\u1ed5i ch\u01b0a l\u01b0u.", "ok");
      });
    }
    if ($("btn-open-shifts")) $("btn-open-shifts").addEventListener("click", openShiftsModal);
    if ($("btn-save-shifts")) $("btn-save-shifts").addEventListener("click", saveShiftsFromModal);
    if ($("btn-open-pay-rules")) $("btn-open-pay-rules").addEventListener("click", openPayRulesModal);
    if ($("btn-save-pay-rules")) $("btn-save-pay-rules").addEventListener("click", savePayRules);
    if ($("seg-pr-tab")) {
      $("seg-pr-tab").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-pr-tab]");
        if (!b) return;
        switchPayRulesTab(b.getAttribute("data-pr-tab"));
      });
    }
    if ($("pr-ot-presets")) {
      $("pr-ot-presets").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-ot-mult]");
        if (!b || !state.draftPayRules) return;
        const m = Number(b.getAttribute("data-ot-mult")) || 1.5;
        state.draftPayRules.otMultiplier = m;
        if ($("pr-ot-mult")) $("pr-ot-mult").value = String(m);
        updatePayRulesPreviews();
      });
    }
    if ($("pr-sun-presets")) {
      $("pr-sun-presets").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-sun-mult]");
        if (!b || !state.draftPayRules) return;
        const m = Number(b.getAttribute("data-sun-mult")) || 1;
        state.draftPayRules.sundayMultiplier = m;
        if ($("pr-sun-mult")) $("pr-sun-mult").value = String(m);
        updatePayRulesPreviews();
      });
    }
    if ($("btn-open-support")) $("btn-open-support").addEventListener("click", openSupportModal);
    if ($("btn-save-support")) $("btn-save-support").addEventListener("click", saveSupportInfo);
    if ($("btn-copy-diag-msg")) $("btn-copy-diag-msg").addEventListener("click", copyDiagForSupport);

    if ($("pr-ot-en")) {
      $("pr-ot-en").addEventListener("change", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.otEnabled = $("pr-ot-en").checked;
        updatePayRulesPreviews();
      });
    }
    if ($("pr-ot-after")) {
      $("pr-ot-after").addEventListener("input", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.otAfterHours = Number($("pr-ot-after").value) || 8;
        updatePayRulesPreviews();
      });
    }
    if ($("pr-ot-mult")) {
      $("pr-ot-mult").addEventListener("input", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.otMultiplier = Number($("pr-ot-mult").value) || 1;
        updatePayRulesPreviews();
      });
    }
    if ($("pr-late-en")) {
      $("pr-late-en").addEventListener("change", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.latePenEnabled = $("pr-late-en").checked;
        updatePayRulesPreviews();
      });
    }
    if ($("seg-pr-late-mode")) {
      $("seg-pr-late-mode").addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-late-mode]");
        if (!b || !state.draftPayRules) return;
        state.draftPayRules.latePenMode = b.getAttribute("data-late-mode") === "per_min" ? "per_min" : "per_time";
        const all = $("seg-pr-late-mode").querySelectorAll("[data-late-mode]");
        for (let i = 0; i < all.length; i++) {
          const act = all[i] === b;
          all[i].classList.toggle("is-active", act);
          all[i].classList.toggle("active", act);
        }
        updatePayRulesPreviews();
      });
    }
    if ($("pr-late-amt")) {
      $("pr-late-amt").addEventListener("input", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.latePenAmount = parseMoneyInputVal($("pr-late-amt").value);
        updatePayRulesPreviews();
      });
    }
    if ($("pr-late-max")) {
      $("pr-late-max").addEventListener("input", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.latePenMaxDay = parseMoneyInputVal($("pr-late-max").value);
        updatePayRulesPreviews();
      });
    }
    if ($("pr-sun-mult")) {
      $("pr-sun-mult").addEventListener("input", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.sundayMultiplier = Number($("pr-sun-mult").value) || 1;
        updatePayRulesPreviews();
      });
    }
    if ($("btn-add-special-day")) {
      $("btn-add-special-day").addEventListener("click", function () {
        if (!state.draftPayRules) return;
        state.draftPayRules.specialDays.push({ date: getTodayYmdGmt7(), label: "Ng\u00e0y l\u1ec5", mult: 2 });
        renderSpecialDaysList();
      });
    }
    if ($("btn-preset-vn-holidays")) {
      $("btn-preset-vn-holidays").addEventListener("click", function () {
        if (!state.draftPayRules) return;
        const yr = getTodayYmdGmt7().slice(0, 4);
        const presets = [
          { date: yr + "-01-01", label: "T\u1ebft D\u01b0\u01a1ng l\u1ecbch", mult: 2 },
          { date: yr + "-04-30", label: "30/04", mult: 2 },
          { date: yr + "-05-01", label: "01/05", mult: 2 },
          { date: yr + "-09-02", label: "Qu\u1ed1c kh\u00e1nh 02/09", mult: 2 }
        ];
        const exists = {};
        state.draftPayRules.specialDays.forEach(function (d) { exists[d.date] = true; });
        let added = 0;
        presets.forEach(function (p) {
          if (!exists[p.date]) { state.draftPayRules.specialDays.push(p); added++; }
        });
        renderSpecialDaysList();
        showToast(added > 0 ? ("\u0110\u00e3 th\u00eam " + added + " ng\u00e0y l\u1ec5 VN (\u00d72).") : "C\u00e1c ng\u00e0y l\u1ec5 VN \u0111\u00e3 c\u00f3 s\u1eb5n.", "ok");
      });
    }
    if ($("pr-special-list")) {
      $("pr-special-list").addEventListener("input", function (ev) {
        const row = ev.target.closest("[data-sd-idx]");
        if (!row || !state.draftPayRules) return;
        const idx = Number(row.getAttribute("data-sd-idx"));
        const field = ev.target.getAttribute("data-sd-field");
        if (!state.draftPayRules.specialDays[idx] || !field) return;
        state.draftPayRules.specialDays[idx][field] = field === "mult" ? (Number(ev.target.value) || 1) : ev.target.value;
      });
      $("pr-special-list").addEventListener("click", function (ev) {
        const del = ev.target.closest("[data-action='del-sd']");
        if (!del || !state.draftPayRules) return;
        const idx = Number(del.getAttribute("data-sd-idx"));
        state.draftPayRules.specialDays.splice(idx, 1);
        renderSpecialDaysList();
      });
    }
    $("btn-prune-images").addEventListener("click", function () {
      runMaintenance(
        "prune",
        "D\u1ecdn c\u00e1c \u1ea3nh ch\u1ea5m c\u00f4ng qu\u00e1 h\u1ea1n? Gi\u1edd c\u00f4ng, b\u1ea3ng l\u01b0\u01a1ng v\u00e0 \u1ea3nh g\u1ed1c nh\u00e2n vi\u00ean v\u1eabn gi\u1eef nguy\u00ean.",
        "btn-prune-images"
      );
    });
    $("btn-archive-period").addEventListener("click", function () {
      runMaintenance(
        "archive",
        "Ch\u1ed1t k\u1ef3 l\u01b0\u01a1ng hi\u1ec7n t\u1ea1i \u0111\u1ec3 l\u01b0u l\u1ecbch s\u1eed b\u1ea3ng l\u01b0\u01a1ng & nh\u1eadt k\u00fd v\u00e0o m\u1ee5c K\u1ef3 \u0111\u00e3 ch\u1ed1t (xem l\u1ea1i b\u1ea5t c\u1ee9 l\u00fac n\u00e0o)? C\u00e1c l\u01b0\u1ee3t qu\u1eb9t qu\u00e1 c\u0169 (>40 ng\u00e0y tr\u01b0\u1edbc k\u1ef3) s\u1ebd t\u1ef1 \u0111\u1ed9ng d\u1ecdn cho nh\u1eb9 m\u00e1y.",
        "btn-archive-period"
      );
    });
    $("btn-repair-formulas").addEventListener("click", function () {
      runMaintenance(
        "repair",
        "Ki\u1ec3m tra v\u00e0 kh\u00f4i ph\u1ee5c l\u1ea1i to\u00e0n b\u1ed9 c\u00f4ng th\u1ee9c t\u00ednh gi\u1edd, t\u00ednh l\u01b0\u01a1ng b\u1ecb l\u1ed7i trong b\u1ea3ng t\u00ednh?",
        "btn-repair-formulas"
      );
    });
    if ($("btn-clean-attendance")) {
      $("btn-clean-attendance").addEventListener("click", function () {
        runMaintenance(
          "clean_attendance",
          "X\u00f3a s\u1ea1ch Nh\u1eadt K\u00fd, \u1ea2nh ch\u1ea5m c\u00f4ng, Th\u01b0\u1edfng/Ph\u1ea1t/\u1ee8ng v\u00e0 tr\u1ea1ng th\u00e1i \u0110\u00e3 tr\u1ea3?\n\nGI\u1eee NGUY\u00caN: danh s\u00e1ch Nh\u00e2n Vi\u00ean, \u1ea2nh g\u1ed1c, Logo qu\u00e1n & C\u00e0i \u0111\u1eb7t.",
          "btn-clean-attendance"
        );
      });
    }
    if ($("btn-reset-all")) {
      $("btn-reset-all").addEventListener("click", function () {
        runMaintenance(
          "reset_all",
          "C\u1ea2NH B\u00c1O: X\u00f3a S\u1ea0CH c\u1ea3 Nh\u00e2n Vi\u00ean, \u1ea2nh g\u1ed1c, Nh\u1eadt K\u00fd & \u0110i\u1ec1u ch\u1ec9nh (gi\u1eef Logo qu\u00e1n & Kh\u00f3a).\n\nNh\u1eadp ch\u1eef XOA b\u00ean d\u01b0\u1edbi \u0111\u1ec3 x\u00e1c nh\u1eadn:",
          "btn-reset-all",
          { confirm: "XOA" },
          {
            title: "Reset tr\u1eafng to\u00e0n b\u1ed9",
            promptWord: "XOA",
            promptPlaceholder: "Nh\u1eadp ch\u1eef XOA \u0111\u1ec3 x\u00e1c nh\u1eadn",
            confirmText: "X\u00f3a s\u1ea1ch",
            tone: "danger"
          }
        );
      });
    }
    $("btn-open-share-login").addEventListener("click", openShareLoginModal);
    $("btn-copy-login-link").addEventListener("click", copyQuickLoginLink);
    $("btn-rotate-key").addEventListener("click", rotateAdminKey);
    $("btn-copy-new-key").addEventListener("click", async function () {
      const codeEl = document.querySelector("#set-new-key-box [data-new-key-text]");
      const txt = codeEl ? String(codeEl.textContent || "").trim() : "";
      if (!txt) return;
      const ok = await copyTextSafe(txt);
      showToast(ok ? "\u0110\u00e3 sao ch\u00e9p m\u00e3 kh\u00f3a m\u1edbi." : "Kh\u00f4ng sao ch\u00e9p \u0111\u01b0\u1ee3c, h\u00e3y ch\u1ecdn v\u00e0 copy th\u1ee7 c\u00f4ng.", ok ? "ok" : "err");
    });
    $("btn-logout").addEventListener("click", logout);

    // Online/offline live header dot + instant resume auto-sync
    const onWakeSync = function () {
      if (document.hidden) return;
      const now = Date.now();
      if (state.empMode) {
        if ((now - state.lastFocusSyncAt) < 15000) return;
        state.lastFocusSyncAt = now;
        loadEmployeePortal();
        return;
      }
      renderHeader();
      if ((now - state.lastFocusSyncAt) < 5000) return;
      state.lastFocusSyncAt = now;
      syncActiveTabSilent(true);
    };
    window.addEventListener("online", onWakeSync);
    window.addEventListener("focus", onWakeSync);
    document.addEventListener("visibilitychange", onWakeSync);
    window.addEventListener("offline", renderHeader);
    window.addEventListener("hashchange", function () {
      const h = String(window.location.hash || "");
      if (/(?:^#|&)(?:emp|cfg)=/.test(h) || state.empMode) {
        window.location.reload();
      }
    });
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    let savedTheme = "system";
    try { savedTheme = localStorage.getItem(LS.THEME) || "system"; } catch (e) {}
    applyThemePref(savedTheme);
    setSettingsDirty(false);
    initIosPwaHint();
    initDatetime24Selects();
    syncAllVnDateInputs();
    renderSelectedBankTrigger("");
    bindEvents();

    // Step 0: Check Employee Read-Only Portal (#emp=...) — isolated from owner localStorage
    const empHash = extractEmpHash();
    if (empHash) {
      showEmployeePortalView();
      if (empHash.error) {
        renderEmployeePortalError(empHash.error);
        return;
      }
      state.empMode = empHash;
      await loadEmployeePortal();
      return;
    }

    // Step 1: Check QR #cfg=... and IMMEDIATELY strip hash before any network call
    const qrCfg = extractAndStripCfgHash();
    if (qrCfg) {
      if (qrCfg.error) {
        showAuthScreen(qrCfg.error);
        return;
      }
      showSplash("\u0110ang k\u1ebft n\u1ed1i t\u1eeb m\u00e3 QR...");
      await validateAndConnect(qrCfg.url, qrCfg.key, true);
      return;
    }

    // Step 2: Check cached credentials in localStorage
    let savedUrl = "";
    let savedKey = "";
    try {
      savedUrl = String(localStorage.getItem(LS.URL) || "").trim();
      savedKey = String(localStorage.getItem(LS.KEY) || "").trim();
    } catch (e) {}

    if (!isValidHttpUrl(savedUrl) || !savedKey) {
      showAuthScreen("");
      return;
    }

    state.url = savedUrl;
    state.key = savedKey;
    showSplash("\u0110ang \u0111\u0103ng nh\u1eadp...");

    // Hydrate lightweight metadata cache for instant paint if available
    const cachedDash = readJsonCache(LS.CACHE_DASH);
    const cachedLogs = readJsonCache(LS.CACHE_LOGS);
    const cachedPayroll = readJsonCache(LS.CACHE_PAYROLL);

    if (cachedDash) {
      state.dashboard = cachedDash;
      populateStaffSelects();
      renderHeader();
      renderStoreAvatar();
      renderToday();
      populateSettingsTab();
    }
    if (cachedLogs && Array.isArray(cachedLogs.items)) {
      state.logs = cachedLogs.items;
      state.logsOffset = state.logs.length;
      state.logsTotal = Number(cachedLogs.totalRows) || state.logs.length;
      state.logsHasMore = Boolean(cachedLogs.hasMore);
      renderLogs();
    }
    if (cachedPayroll) {
      state.payroll = cachedPayroll;
      populateStaffSelects();
      renderPayroll();
    }

    // Verify credentials & fetch all 3 tabs in parallel for instant startup
    const bootRes = await Promise.all([
      callApi("appGetDashboard", {}),
      callApi("appGetLogs", { offset: 0, limit: LOG_PAGE_SIZE, filter: "all", uid: "", fromDate: "", toDate: "" }),
      callApi("appGetPayroll", {})
    ]);
    const dashRes = bootRes[0];
    const logsRes = bootRes[1];
    const payRes = bootRes[2];
    if (!dashRes.ok) {
      if (dashRes.code === "UNAUTHORIZED") {
        showAuthScreen(dashRes.message);
        return;
      }
      // If offline/network blip AND we have cached dashboard, let user view cache safely
      if (cachedDash) {
        showAppShell();
        showToast(dashRes.message + " \u0110ang hi\u1ec3n th\u1ecb d\u1eef li\u1ec7u \u0111\u00e3 l\u01b0u.", "err");
        return;
      }
      showAuthScreen(dashRes.message);
      return;
    }

    applyDashboardData(dashRes.data);
    if (logsRes && logsRes.ok) applyLogsData(logsRes.data, true);
    if (payRes && payRes.ok) applyPayrollData(payRes.data);
    showAppShell();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
