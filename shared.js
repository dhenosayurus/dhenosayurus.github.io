/**
 * shared.js — dipakai bersama oleh seluruh halaman web-app Log Latihan.
 * Ubah CONFIG / MASTER_LIBRARY di sini SAJA — otomatis berlaku di semua halaman.
 */

// ====================== KONFIGURASI ======================
const CONFIG = {
  // URL deployment Google Apps Script Anda (diakhiri /exec)
  API_URL: 'https://script.google.com/macros/s/AKfycby-NLBo34V7NLM5c8CNIvteBA6ISYQA7NUExgIkDG8p_LVAsL6zOYgcsW_kkWfHRKuW/exec',
  NAMES: ['Annisa', 'Dhanu']
};

// ====================== DAFTAR LATIHAN ======================
const MASTER_LIBRARY = [
  {
    kategori: 'Lower Body',
    default: ['Goblet Squat', 'Goblet Sumo Squat', 'Single Leg RDL', 'Lunges', 'Reverse Lunges', 'Hip Thrust', 'Bulgarian Split Squat'],
    extra: ['RDL (Dua Kaki)', 'Squat', 'Back Squat', 'Sumo Squat', 'Front Squat', 'Leg Press', 'Walking Lunges', 'Lateral Lunges', 'Curtsy Lunges', 'Glute Bridge', 'Step Up', 'Calf Raise', 'Wall Sit', 'Deadlift', 'Sumo Deadlift', 'Box Jump', 'Clamshell', 'Donkey Kick']
  },
  {
    kategori: 'Upper Body',
    default: ['Overhead Press', 'Floor Press', 'Curls', 'Row'],
    extra: ['Shoulder Press', 'Bench Press', 'Push Press', 'Push Up', 'Incline Push Up', 'Diamond Push Up', 'Wide Push Up', 'Dip', 'Dips', 'Hammer Curl', 'Forearm Curls', 'Tricep Extension', 'Tricep Kickback', 'Skull Crusher', 'Lateral Raise', 'Front Raise', 'Arnold Press', 'Single Arm Row', 'Renegade Row', 'Face Pull', 'Reverse Fly', 'Rear Delt', 'Shrug', 'Pull Up / Chin Up', 'Bird Dog Row']
  },
  {
    kategori: 'Core',
    default: ['Plank Drag', 'Russian Twist'],
    extra: ['Plank', 'Side Plank', 'Sit Up', 'Crunch', 'Bicycle Crunch', 'Leg Raise', 'Hanging Leg Raise', 'Mountain Climber', 'Dead Bug', 'Hollow Hold', 'V-Up', 'Superman', 'Wood Chopper', 'Ab Wheel Rollout']
  },
  {
    kategori: 'Full Body / Fungsional',
    default: ['2H Swing', 'Clean & Press', 'Halo', 'Turkish GU', 'Goblet Thruster', 'Windmill'],
    extra: ['Single Arm Swing', 'Snatch', 'Man Maker', 'Burpee', 'Around The World', 'Bear Crawl', 'Farmers Carry', 'Suitcase Carry', 'Devil Press', 'High Pull']
  },
  {
    kategori: 'Olahraga Raket',
    default: ['Tenis', 'Tenis Meja', 'Badminton'],
    extra: ['Padel', 'Squash']
  },
  {
    kategori: 'Kardio',
    default: ['Lari / Jogging'],
    extra: ['Jalan', 'Jalan Cepat', 'Sepeda', 'Renang', 'Lompat Tali', 'HIIT', 'Naik Turun Tangga', 'Hiking', 'Elliptical']
  },
  {
    kategori: 'Mobilitas & Pemanasan',
    default: [],
    extra: ['Stretching / Peregangan', 'Yoga', 'Foam Rolling', 'Pemanasan Dinamis']
  }
];

const KONDISI_ITEMS = ['Rest Day', 'Sakit', 'Alasan Lainnya'];

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ====================== HELPERS UMUM & TANGGAL ======================
function pad(n) { return String(n).padStart(2, '0'); }
function toISO(date) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
function fromISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(iso, n) { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
function hariName(iso) { return HARI_NAMES[fromISO(iso).getDay()]; }
function findKategori(latihan) {
  const cat = MASTER_LIBRARY.find(c => c.default.includes(latihan) || c.extra.includes(latihan));
  return cat ? cat.kategori : 'Lainnya';
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function isValidDateISO(s) {
  return typeof s === 'string' && ISO_DATE_RE.test(s);
}

// ====================== TEMA WARNA (GELAP PEKAT <-> CERIA TERANG) ======================
const THEME_STORAGE_KEY = 'tracker_theme';

function getCurrentTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch (e) {
    return 'dark';
  }
}

function applyTheme(theme) {
  const isLight = theme === 'light';
  if (typeof document !== 'undefined' && document.documentElement) {
    if (isLight) document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isLight ? '#F2F6F3' : '#070B09');
  }
  updateThemeButton_();
}

function updateThemeButton_() {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('themeToggleBtn');
  if (!btn) return;
  const isLight = getCurrentTheme() === 'light';
  btn.textContent = isLight ? '🌙 Pekat' : '☀️ Ceria';
  btn.title = isLight ? 'Ganti ke tema Gelap Pekat' : 'Ganti ke tema Cerah / Ceria';
}

function toggleTheme() {
  const next = getCurrentTheme() === 'light' ? 'dark' : 'light';
  try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch (e) {}
  applyTheme(next);
}

applyTheme(getCurrentTheme());

// ====================== PARSER SET x REP & DEDUPLIKASI KONDISI ======================
function parseFlexNum_(numStr, isThousandStyle) {
  const s = String(numStr || '').trim();
  if (!s) return 0;
  if (isThousandStyle && /^\d{1,3}(?:[.,]\d{3})+$/.test(s)) {
    return Number(s.replace(/[.,]/g, ''));
  }
  return Number(s.replace(',', '.'));
}

function extractWeightKg_(raw, note) {
  const combined = `${raw || ''} ${note || ''}`;
  const m = combined.match(/(\d+(?:[.,]\d+)?)\s*(kg|lbs?)\b/i);
  if (!m) return 0;
  const val = Number(m[1].replace(',', '.'));
  if (!Number.isFinite(val) || val <= 0) return 0;
  return /lbs?/i.test(m[2]) ? Math.round(val * 0.453592 * 10) / 10 : val;
}

/**
 * Mengurai teks detail seperti "3x12", "4 x 10 12kg", "3x12 + 1x10",
 * "12, 10, 8", "100reps", "3x40kg", "2xfailure", "3 set" (+ catatan "20, 12, 10"),
 * atau "30menit" / "1.5 jam" / "5km" / "12.837 langkah" menjadi struktur numerik lengkap.
 */
function parseSetRep(detailStr, catatanStr) {
  const raw = String(detailStr == null ? '' : detailStr).trim();
  const note = String(catatanStr == null ? '' : catatanStr).trim();
  const base = {
    raw,
    sets: 0,
    reps: 0,
    totalReps: 0,
    durationMin: 0,
    distanceKm: 0,
    steps: 0,
    weightKg: 0,
    isFailure: false,
    unitLabel: '',
    isTimedOrDistance: false,
    isEmpty: !raw
  };
  if (!raw) return base;

  const weightKg = extractWeightKg_(raw, note);

  // Cek satuan durasi/jarak/langkah (termasuk tanpa spasi seperti 5km, 30menit, 60s, 2,5km, 12.837 langkah)
  const unitMatch = raw.match(/^(\d+(?:[.,]\d+)*)\s*(menit|mnt|min|mins|minute|minutes|jam|hour|hours|hr|hrs|detik|dtk|sec|secs|s|km|meter|m|langkah|steps?|kalori|kcal)\b/i);
  if (unitMatch) {
    const unit = unitMatch[2].toLowerCase();
    const isStepOrCal = /^(langkah|steps?|kalori|kcal)$/.test(unit);
    const val = parseFlexNum_(unitMatch[1], isStepOrCal);
    let durationMin = 0;
    let distanceKm = 0;
    let steps = 0;
    if (/^(jam|hour|hours|hr|hrs)$/.test(unit)) durationMin = Math.round(val * 60 * 10) / 10;
    else if (/^(menit|mnt|min|mins|minute|minutes)$/.test(unit)) durationMin = Math.round(val * 10) / 10;
    else if (/^(detik|dtk|sec|secs|s)$/.test(unit)) durationMin = Math.round((val / 60) * 100) / 100;
    else if (unit === 'km') distanceKm = Math.round(val * 100) / 100;
    else if (unit === 'meter' || unit === 'm') distanceKm = Math.round((val / 1000) * 1000) / 1000;
    else if (/^(langkah|steps?)$/.test(unit)) steps = Math.round(val);

    return Object.assign(base, {
      sets: 1,
      durationMin,
      distanceKm,
      steps,
      weightKg,
      unitLabel: raw,
      isTimedOrDistance: true
    });
  }

  // Pola beban/durasi per set seperti "3x40kg", "3x35kg", "3x30s" — JANGAN dihitung sebagai repetisi
  const weightedOrTimedSet = raw.match(/^(\d+)\s*[x×*]\s*(\d+(?:[.,]\d+)?)\s*(kg|lbs?|g|gr|km|cm|mm|menit|mnt|min|detik|dtk|sec|s|jam|hr)\b/i);
  if (weightedOrTimedSet) {
    const setsRaw = Number(weightedOrTimedSet[1]);
    const sets = setsRaw > 0 && setsRaw <= 100 ? setsRaw : 1;
    const perVal = parseFlexNum_(weightedOrTimedSet[2], false);
    const unit = weightedOrTimedSet[3].toLowerCase();
    let durationMin = 0;
    if (/^(jam|hr)$/.test(unit)) durationMin = Math.round(sets * perVal * 60 * 10) / 10;
    else if (/^(menit|mnt|min)$/.test(unit)) durationMin = Math.round(sets * perVal * 10) / 10;
    else if (/^(detik|dtk|sec|s)$/.test(unit)) durationMin = Math.round((sets * perVal / 60) * 100) / 100;

    return Object.assign(base, {
      sets,
      durationMin,
      weightKg,
      unitLabel: raw,
      isTimedOrDistance: durationMin > 0
    });
  }

  // Pola "2xfailure" / "3x max"
  const failureSet = raw.match(/^(\d+)\s*[x×*]\s*(?:failure|fail|max|maks)/i);
  if (failureSet) {
    const setsRaw = Number(failureSet[1]);
    return Object.assign(base, {
      sets: setsRaw > 0 && setsRaw <= 100 ? setsRaw : 1,
      weightKg,
      isFailure: true,
      unitLabel: raw
    });
  }

  // Pola "3 set" — cek apakah catatan berisi daftar repetisi seperti "20, 12, 10"
  const setOnlyMatch = raw.match(/^(\d+)\s*set\b/i);
  if (setOnlyMatch) {
    const setsRaw = Number(setOnlyMatch[1]);
    const sets = setsRaw > 0 && setsRaw <= 100 ? setsRaw : 1;
    let totalReps = 0;
    if (/^\d+(?:\s*[,/-]\s*\d+)+$/.test(note)) {
      totalReps = note.split(/[,/-]/).map(n => Number(n.trim())).filter(n => n > 0 && n <= 2000).reduce((a, b) => a + b, 0);
    }
    return Object.assign(base, {
      sets,
      reps: totalReps > 0 && sets > 0 ? Math.round(totalReps / sets) : 0,
      totalReps,
      weightKg,
      unitLabel: totalReps > 0 ? '' : raw
    });
  }

  // Pola multipel "3x12 + 1x10" atau tunggal "3x12", "5 x 10", "15x3"
  const pairMatches = Array.from(raw.matchAll(/(\d+)\s*[x×*]\s*(\d+)(?!\s*(?:kg|lbs?|km|cm|mm|menit|mnt|min|detik|dtk|sec|s\b|jam|hr))/gi));
  if (pairMatches.length > 0) {
    let sets = 0;
    let totalReps = 0;
    pairMatches.forEach(m => {
      const s = Number(m[1]);
      const r = Number(m[2]);
      if (s > 0 && r > 0 && s <= 100 && r <= 2000) {
        sets += s;
        totalReps += s * r;
      }
    });
    const avgRep = sets > 0 ? Math.round(totalReps / sets) : 0;
    return Object.assign(base, { sets, reps: avgRep, totalReps, weightKg });
  }

  // Pola daftar rep per set, mis. "12, 10, 8" atau "15-12-10"
  const listMatch = raw.match(/^\d+(?:\s*[,/-]\s*\d+)+$/);
  if (listMatch) {
    const nums = raw.split(/[,/-]/).map(n => Number(n.trim())).filter(n => n > 0 && n <= 2000);
    if (nums.length >= 2) {
      const totalReps = nums.reduce((a, b) => a + b, 0);
      return Object.assign(base, {
        sets: nums.length,
        reps: Math.round(totalReps / nums.length),
        totalReps,
        weightKg
      });
    }
  }

  // Pola tunggal "100reps" / "25 rep" / "30"
  const singleRep = raw.match(/^(\d+)\s*(?:rep|reps|repetisi|kali|x)?$/i);
  if (singleRep) {
    const reps = Number(singleRep[1]);
    if (reps > 0 && reps <= 5000) {
      return Object.assign(base, { sets: 1, reps, totalReps: reps, weightKg });
    }
  }

  return Object.assign(base, { sets: 1, weightKg, unitLabel: raw });
}

function dedupeKondisi(kondisiArr) {
  const byDate = {};
  (kondisiArr || []).forEach(r => {
    if (!r || !isValidDateISO(r.tanggal)) return;
    const prev = byDate[r.tanggal];
    if (!prev) {
      byDate[r.tanggal] = Object.assign({}, r);
      return;
    }
    byDate[r.tanggal] = {
      tanggal: r.tanggal,
      hari: r.hari || prev.hari,
      restDay: (prev.restDay === true || prev.restDay === 'TRUE') || (r.restDay === true || r.restDay === 'TRUE'),
      sakit: (prev.sakit === true || prev.sakit === 'TRUE') || (r.sakit === true || r.sakit === 'TRUE'),
      alasanLainnya: (prev.alasanLainnya === true || prev.alasanLainnya === 'TRUE') || (r.alasanLainnya === true || r.alasanLainnya === 'TRUE'),
      catatan: r.catatan || prev.catatan || ''
    };
  });
  return Object.values(byDate);
}

// ====================== KUSTOM PER-ORANG (localStorage) ======================
function getCustom(nama) {
  try { return JSON.parse(localStorage.getItem('tracker_custom_' + nama) || '[]'); }
  catch (e) { return []; }
}
function addCustom(nama, latihan) {
  const list = getCustom(nama);
  if (!list.includes(latihan)) {
    list.push(latihan);
    localStorage.setItem('tracker_custom_' + nama, JSON.stringify(list));
  }
}

function getManualExercises(nama) {
  try {
    const raw = localStorage.getItem('tracker_manual_' + nama);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* abaikan */ }

  try {
    const old = localStorage.getItem('tracker_custom_manual_' + nama);
    if (old) {
      const list = JSON.parse(old);
      const migrated = list.length ? { 'Kustom': list } : {};
      localStorage.setItem('tracker_manual_' + nama, JSON.stringify(migrated));
      localStorage.removeItem('tracker_custom_manual_' + nama);
      return migrated;
    }
  } catch (e) { /* abaikan */ }

  return {};
}

function addManualExercise(nama, kategori, name) {
  const map = getManualExercises(nama);
  if (!map[kategori]) map[kategori] = [];
  if (!map[kategori].includes(name)) map[kategori].push(name);
  localStorage.setItem('tracker_manual_' + nama, JSON.stringify(map));
}

function removeManualExercise(nama, kategori, name) {
  const map = getManualExercises(nama);
  if (!map[kategori]) return;
  map[kategori] = map[kategori].filter(x => x !== name);
  if (map[kategori].length === 0) delete map[kategori];
  localStorage.setItem('tracker_manual_' + nama, JSON.stringify(map));
}

// ====================== TOAST & NAVIGASI TERPADU ======================
function showToast(msg) {
  let toastEl = document.getElementById('toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'toast';
    toastEl.className = 'toast';
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

const APP_NAV_ITEMS = [
  { id: 'index', href: 'index.html', icon: '📝', label: 'Catat', passNama: true },
  { id: 'dashboard', href: 'dashboard.html', icon: '📊', label: 'Progress', passNama: true },
  { id: 'database', href: 'database.html', icon: '🗃️', label: 'Database', passNama: true },
  { id: 'riwayat', href: 'riwayat.html', icon: '🕘', label: 'Riwayat', passNama: true },
  { id: 'explore', href: 'explore.html', icon: '📖', label: 'Explore', passNama: false },
  { id: 'motivasi', href: 'motivasi.html', icon: '✨', label: 'Motivasi', passNama: false }
];

function renderAppNav(activeId, getNamaFn) {
  const appEl = document.getElementById('app');
  if (!appEl) return;

  const topbar = appEl.querySelector('header.topbar');
  if (topbar) {
    let right = topbar.querySelector('.topbar-right');
    if (!right) {
      right = document.createElement('div');
      right.className = 'topbar-right';
      topbar.appendChild(right);
    }
    if (!document.getElementById('themeToggleBtn')) {
      const tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.id = 'themeToggleBtn';
      tBtn.className = 'theme-btn';
      tBtn.onclick = () => {
        toggleTheme();
        if (typeof playSfx === 'function') playSfx('toggle');
      };
      right.prepend(tBtn);
      updateThemeButton_();
    }
    if (!document.getElementById('soundToggleBtn')) {
      const sBtn = document.createElement('button');
      sBtn.type = 'button';
      sBtn.id = 'soundToggleBtn';
      sBtn.className = 'sound-btn';
      sBtn.onclick = toggleSound;
      right.prepend(sBtn);
      updateSoundButton_();
    }
  }

  let nav = document.getElementById('appNav');
  if (!nav) {
    nav = document.createElement('nav');
    nav.id = 'appNav';
    nav.className = 'app-nav';
    nav.setAttribute('aria-label', 'Navigasi utama');
    if (topbar && topbar.nextSibling) {
      appEl.insertBefore(nav, topbar.nextSibling);
    } else {
      appEl.prepend(nav);
    }
  }

  const nama = typeof getNamaFn === 'function'
    ? getNamaFn()
    : (localStorage.getItem('tracker_nama') || CONFIG.NAMES[0]);

  nav.innerHTML = APP_NAV_ITEMS.map(item => {
    const href = item.passNama && nama
      ? `${item.href}?nama=${encodeURIComponent(nama)}`
      : item.href;
    const isActive = item.id === activeId;
    return `
      <a href="${href}" class="app-nav-item${isActive ? ' active' : ''}"${isActive ? ' aria-current="page"' : ''}>
        <span class="nav-ico" aria-hidden="true">${item.icon}</span>
        <span class="nav-lbl">${item.label}</span>
      </a>
    `;
  }).join('');
}

// ====================== API & REPORT CACHE ======================
function getAccessKey() {
  return localStorage.getItem('tracker_access_key') || '';
}
function resetAccessKey() {
  localStorage.removeItem('tracker_access_key');
  try {
    localStorage.removeItem('tracker_pin_verified_v1');
    sessionStorage.removeItem('tracker_pin_verified_v1');
  } catch (e) {}
  location.reload();
}

async function apiGet(params) {
  const url = new URL(CONFIG.API_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  url.searchParams.set('key', getAccessKey());
  const res = await fetch(url.toString());
  const data = await res.json();
  if (data && data.error === 'unauthorized') resetAccessKey();
  return data;
}

async function apiPost(payload) {
  const body = Object.assign({}, payload, { key: getAccessKey() });
  const res = await fetch(CONFIG.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data && data.error === 'unauthorized') resetAccessKey();
  return data;
}

const REPORT_FRESH_TTL = 3 * 60 * 1000;
const REPORT_MAX_AGE = 24 * 60 * 60 * 1000;
const _memReportCache = {};
const _inflightReport = {};

function _reportStorageKey(nama) {
  return 'tracker_report_cache_v2_' + nama;
}

function _readStoredReportMeta(nama) {
  if (_memReportCache[nama]) return _memReportCache[nama];
  try {
    const raw = localStorage.getItem(_reportStorageKey(nama));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.data) return null;
    const age = Date.now() - Number(parsed.savedAt || 0);
    if (age > REPORT_MAX_AGE) return null;
    _memReportCache[nama] = parsed;
    return parsed;
  } catch (e) {
    return null;
  }
}

function peekCachedReport(nama) {
  const meta = _readStoredReportMeta(nama);
  return meta ? meta.data : null;
}

function invalidateReportCache(nama) {
  if (nama) {
    delete _memReportCache[nama];
    delete _inflightReport[nama];
    try { localStorage.removeItem(_reportStorageKey(nama)); } catch (e) {}
    return;
  }
  CONFIG.NAMES.forEach(n => {
    delete _memReportCache[n];
    delete _inflightReport[n];
    try { localStorage.removeItem(_reportStorageKey(n)); } catch (e) {}
  });
}

function _fetchAndStoreReport(nama) {
  if (_inflightReport[nama]) return _inflightReport[nama];
  _inflightReport[nama] = apiGet({ action: 'report', nama })
    .then(res => {
      if (res && res.ok) {
        const entry = { savedAt: Date.now(), data: res };
        _memReportCache[nama] = entry;
        try {
          localStorage.setItem(_reportStorageKey(nama), JSON.stringify(entry));
        } catch (e) { /* localStorage penuh — abaikan */ }
      }
      return res;
    })
    .finally(() => {
      delete _inflightReport[nama];
    });
  return _inflightReport[nama];
}

async function getCachedReport(nama, opts) {
  const force = opts && opts.force;
  const onUpdate = opts && typeof opts.onUpdate === 'function' ? opts.onUpdate : null;
  if (force) invalidateReportCache(nama);

  const meta = _readStoredReportMeta(nama);
  if (meta && meta.data) {
    const age = Date.now() - Number(meta.savedAt || 0);
    if (age > REPORT_FRESH_TTL && CONFIG.API_URL && CONFIG.API_URL.indexOf('http') === 0) {
      _fetchAndStoreReport(nama).then(fresh => {
        if (fresh && fresh.ok && onUpdate) onUpdate(fresh);
      }).catch(() => {});
    }
    return meta.data;
  }

  if (!CONFIG.API_URL || CONFIG.API_URL.indexOf('http') !== 0) return null;
  return _fetchAndStoreReport(nama);
}

// ====================== LAYAR KUNCI (PIN) ======================
let _gateStylesInjected = false;
function injectGateStyles_() {
  if (_gateStylesInjected) return;
  _gateStylesInjected = true;
  const style = document.createElement('style');
  style.setAttribute('data-gate-style', '1');
  style.textContent = `
    #accessGate{
      position:fixed; inset:0; z-index:9999;
      background:var(--bg, #070B09);
      display:flex; align-items:center; justify-content:center;
      padding:24px;
      font-family:'IBM Plex Sans', system-ui, sans-serif;
      animation:gateFadeIn .25s ease;
    }
    @keyframes gateFadeIn{ from{opacity:0;} to{opacity:1;} }
    #accessGate .gate-card{ width:100%; max-width:300px; text-align:center; }
    #accessGate .gate-brand{
      font-family:'Bebas Neue', sans-serif;
      font-size:32px; letter-spacing:0.8px; color:var(--text, #FFFFFF); margin-bottom:6px;
    }
    #accessGate .gate-sub{ font-size:13px; color:var(--muted, #B6CBC0); margin-bottom:22px; }
    #accessGate .gate-loading{ font-size:13px; color:var(--muted, #B6CBC0); }
    #accessGate .gate-input{
      width:100%; background:var(--surface, #101815); border:1px solid var(--line, #2C4236); color:var(--text, #FFFFFF);
      border-radius:10px; padding:14px; font-size:19px; letter-spacing:3px;
      text-align:center; font-family:inherit; margin-bottom:12px;
    }
    #accessGate .gate-input:focus{ outline:none; border-color:var(--accent, #FFB703); }
    #accessGate .gate-btn{
      width:100%; background:var(--accent, #FFB703); color:#070B09; border:none;
      border-radius:10px; padding:14px; font-weight:700; font-size:15px;
      cursor:pointer; font-family:inherit;
    }
    #accessGate .gate-btn:disabled{ opacity:0.6; cursor:default; }
    #accessGate .gate-error{
      color:var(--accent-2, #FF5C4D); font-size:12.5px; margin-top:10px; min-height:16px;
    }
  `;
  document.head.appendChild(style);
}

async function checkKeyRaw_(key) {
  try {
    const url = new URL(CONFIG.API_URL);
    url.searchParams.set('action', 'checkKey');
    url.searchParams.set('key', key);
    const res = await fetch(url.toString());
    return await res.json();
  } catch (err) {
    return { ok: false };
  }
}

const PIN_TRUST_TTL = 12 * 60 * 60 * 1000;
const PIN_RECHECK_TTL = 15 * 60 * 1000;

function markPinVerified_(key) {
  const payload = JSON.stringify({ key: String(key || ''), ts: Date.now() });
  try { sessionStorage.setItem('tracker_pin_verified_v1', payload); } catch (e) {}
  try { localStorage.setItem('tracker_pin_verified_v1', payload); } catch (e) {}
}

function getPinTrustAge_(key) {
  try {
    const raw = sessionStorage.getItem('tracker_pin_verified_v1') || localStorage.getItem('tracker_pin_verified_v1');
    if (!raw) return Infinity;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.key !== String(key || '')) return Infinity;
    return Date.now() - Number(parsed.ts || 0);
  } catch (e) {
    return Infinity;
  }
}

function renderGateForm_(overlay, onSuccess) {
  overlay.innerHTML = `
    <div class="gate-card">
      <div class="gate-brand">LOG LATIHAN</div>
      <div class="gate-sub">Masukkan PIN untuk melanjutkan</div>
      <input type="password" id="gatePinInput" class="gate-input" placeholder="••••"
        autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button id="gateSubmitBtn" class="gate-btn">Masuk</button>
      <div class="gate-error" id="gateError"></div>
    </div>
  `;
  const input = overlay.querySelector('#gatePinInput');
  const btn = overlay.querySelector('#gateSubmitBtn');
  const errorEl = overlay.querySelector('#gateError');
  input.focus();

  async function trySubmit() {
    const val = input.value.trim();
    if (!val) return;
    btn.disabled = true;
    btn.textContent = 'Memeriksa…';
    errorEl.textContent = '';
    const res = await checkKeyRaw_(val);
    if (res && res.ok) {
      localStorage.setItem('tracker_access_key', val);
      markPinVerified_(val);
      if (typeof playSfx === 'function') playSfx('success');
      overlay.remove();
      onSuccess();
    } else {
      if (typeof playSfx === 'function') playSfx('error');
      btn.disabled = false;
      btn.textContent = 'Masuk';
      errorEl.textContent = 'PIN salah, coba lagi.';
      input.value = '';
      input.focus();
    }
  }
  btn.onclick = trySubmit;
  input.onkeydown = (e) => { if (e.key === 'Enter') trySubmit(); };
}

async function initGate(onReady) {
  if (!CONFIG.API_URL || CONFIG.API_URL.indexOf('http') !== 0) {
    onReady();
    return;
  }

  const stored = localStorage.getItem('tracker_access_key');
  const trustAge = stored !== null ? getPinTrustAge_(stored) : Infinity;

  // Sudah terverifikasi baru-baru ini: langsung buka UI dalam 0ms tanpa overlay blocking
  if (stored !== null && trustAge < PIN_TRUST_TTL) {
    onReady();
    if (trustAge > PIN_RECHECK_TTL) {
      checkKeyRaw_(stored).then(res => {
        if (res && res.ok) markPinVerified_(stored);
        else if (res && res.ok === false) resetAccessKey();
      }).catch(() => {});
    }
    return;
  }

  injectGateStyles_();
  const overlay = document.createElement('div');
  overlay.id = 'accessGate';
  overlay.innerHTML = `<div class="gate-card"><div class="gate-brand">LOG LATIHAN</div><div class="gate-loading">Memeriksa akses…</div></div>`;
  document.body.appendChild(overlay);

  const res = await checkKeyRaw_(stored || '');
  if (res && res.ok) {
    const verifiedKey = stored === null ? '' : stored;
    if (stored === null) localStorage.setItem('tracker_access_key', '');
    markPinVerified_(verifiedKey);
    overlay.remove();
    onReady();
    return;
  }
  if (stored) localStorage.removeItem('tracker_access_key');
  renderGateForm_(overlay, onReady);
}

// ====================== AUDIO ENGINE (SFX + BACKSOUND CERIA TANPA PUTUS) ======================
const SOUND_STORAGE_KEY = 'tracker_sound_enabled';
// Pola melodi ceria 118 BPM (C Major Pentatonic - nuansa workout / fitness game)
const MELODY_STEPS = [
  523.25, 0, 659.25, 783.99,  880.00, 783.99, 659.25, 587.33,
  523.25, 659.25, 783.99, 1046.50, 880.00, 783.99, 659.25, 783.99,
  698.46, 0, 880.00, 1046.50, 880.00, 783.99, 659.25, 587.33,
  587.33, 659.25, 783.99, 880.00,  783.99, 659.25, 587.33, 523.25
];
const BASS_STEPS = [
  130.81, 0, 261.63, 0,  130.81, 0, 261.63, 0,
  110.00, 0, 220.00, 0,  110.00, 0, 220.00, 0,
  174.61, 0, 261.63, 0,  174.61, 0, 261.63, 0,
  196.00, 0, 293.66, 0,  196.00, 0, 246.94, 0
];

let _audioCtx = null;
let _masterOut = null;
let _ambientBus = null;
let _ambientTimer = null;
let _ambientStep = 0;
let _noiseBuffer = null;
let _audioUnlockBound = false;

function isSoundEnabled() {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== '0';
  } catch (e) {
    return true;
  }
}

function updateSoundButton_() {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('soundToggleBtn');
  if (!btn) return;
  const on = isSoundEnabled();
  btn.textContent = on ? '🔊' : '🔇';
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.title = on ? 'Matikan suara & musik' : 'Nyalakan suara & musik';
}

function ensureAudioCtx_() {
  if (typeof window === 'undefined') return null;
  if (_audioCtx) return _audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    _audioCtx = new AC();
    const comp = _audioCtx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, _audioCtx.currentTime);
    comp.knee.setValueAtTime(18, _audioCtx.currentTime);
    comp.ratio.setValueAtTime(4, _audioCtx.currentTime);
    comp.connect(_audioCtx.destination);
    _masterOut = comp;
  } catch (e) {
    return null;
  }
  return _audioCtx;
}

function getNoiseBuffer_(ctx) {
  if (_noiseBuffer) return _noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.06);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  _noiseBuffer = buf;
  return buf;
}

function playPluck_(ctx, bus, freq, dur, vol, wave) {
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = wave || 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(bus);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function playShaker_(ctx, bus, vol) {
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer_(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(5500, t);
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  src.connect(hp);
  hp.connect(g);
  g.connect(bus);
  src.start(t);
}

function playAmbientStep_() {
  if (!_ambientBus || !_audioCtx || _audioCtx.state !== 'running') return;
  const idx = _ambientStep % MELODY_STEPS.length;
  const mel = MELODY_STEPS[idx];
  const bass = BASS_STEPS[idx];
  if (mel > 0) {
    playPluck_(_audioCtx, _ambientBus, mel, 0.23, 0.16, 'triangle');
  }
  if (bass > 0) {
    playPluck_(_audioCtx, _ambientBus, bass, 0.26, 0.22, 'sine');
  }
  if (idx % 2 === 1) {
    playShaker_(_audioCtx, _ambientBus, 0.045);
  }
  _ambientStep = (_ambientStep + 1) % MELODY_STEPS.length;
}

function startAmbient_() {
  if (!isSoundEnabled() || (typeof document !== 'undefined' && document.hidden)) return;
  const ctx = ensureAudioCtx_();
  if (!ctx || !_masterOut || ctx.state !== 'running') return;
  if (_ambientTimer) return;

  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, ctx.currentTime);
  bus.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.25);
  bus.connect(_masterOut);
  _ambientBus = bus;

  playAmbientStep_();
  _ambientTimer = setInterval(playAmbientStep_, 255);
}

function stopAmbient_() {
  if (_ambientTimer) {
    clearInterval(_ambientTimer);
    _ambientTimer = null;
  }
  if (!_ambientBus || !_audioCtx) {
    _ambientBus = null;
    return;
  }
  const bus = _ambientBus;
  _ambientBus = null;
  try {
    const t = _audioCtx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t);
    bus.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    setTimeout(() => { try { bus.disconnect(); } catch (e) {} }, 100);
  } catch (e) {}
}

function playSfx(type, _retried) {
  if (!isSoundEnabled()) return;
  const ctx = ensureAudioCtx_();
  if (!ctx || !_masterOut) return;
  if (ctx.state === 'suspended') {
    if (!_retried) {
      ctx.resume().then(() => {
        startAmbient_();
        playSfx(type, true);
      }).catch(() => {});
    }
    return;
  }
  if (ctx.state !== 'running') return;

  const t = ctx.currentTime;
  const playTone = (freqStart, freqEnd, dur, vol, wave, delay) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave || 'triangle';
    const startAt = t + (delay || 0);
    osc.frequency.setValueAtTime(freqStart, startAt);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, startAt + dur);
    }
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(vol, startAt + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(g);
    g.connect(_masterOut);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  };

  if (type === 'tap') {
    playTone(620, 930, 0.075, 0.24, 'sine', 0);
  } else if (type === 'nav') {
    playTone(523.25, 783.99, 0.095, 0.22, 'triangle', 0);
  } else if (type === 'toggle') {
    playTone(659.25, 987.77, 0.11, 0.24, 'triangle', 0);
  } else if (type === 'success') {
    playTone(523.25, 523.25, 0.10, 0.24, 'triangle', 0);
    playTone(659.25, 659.25, 0.10, 0.24, 'triangle', 0.07);
    playTone(783.99, 783.99, 0.11, 0.25, 'triangle', 0.14);
    playTone(1046.50, 1046.50, 0.22, 0.28, 'sine', 0.21);
  } else if (type === 'error') {
    playTone(330, 220, 0.12, 0.24, 'triangle', 0);
    playTone(240, 175, 0.15, 0.22, 'triangle', 0.10);
  }
}

function toggleSound() {
  const next = !isSoundEnabled();
  try { localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0'); } catch (e) {}
  updateSoundButton_();
  if (next) {
    const ctx = ensureAudioCtx_();
    if (ctx) {
      ctx.resume().then(() => {
        startAmbient_();
        playSfx('toggle');
      }).catch(() => {});
    }
    showToast('Suara & backsound aktif 🔊');
  } else {
    stopAmbient_();
    showToast('Suara dimatikan 🔇');
  }
}

function initAudioSystem_() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (_audioUnlockBound) return;
  _audioUnlockBound = true;

  const tryStart = () => {
    if (!isSoundEnabled()) return;
    const ctx = ensureAudioCtx_();
    if (!ctx) return;
    if (ctx.state === 'running') {
      startAmbient_();
      return;
    }
    ctx.resume().then(() => {
      if (isSoundEnabled()) startAmbient_();
    }).catch(() => {});
  };

  // Coba langsung saat halaman dimuat (bekerja jika kebijakan autoplay browser mengizinkan)
  tryStart();

  // Jika ditahan oleh autoplay policy, langsung aktif pada sentuhan/ketukan pertama di mana saja
  const onFirstGesture = () => {
    if (!isSoundEnabled()) return;
    const ctx = ensureAudioCtx_();
    if (!ctx) return;
    ctx.resume().then(() => {
      if (isSoundEnabled()) startAmbient_();
      if (ctx.state === 'running') {
        document.removeEventListener('pointerdown', onFirstGesture, true);
        document.removeEventListener('touchstart', onFirstGesture, true);
        document.removeEventListener('keydown', onFirstGesture, true);
      }
    }).catch(() => {});
  };
  document.addEventListener('pointerdown', onFirstGesture, true);
  document.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
  document.addEventListener('keydown', onFirstGesture, true);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAmbient_();
    else if (isSoundEnabled()) tryStart();
  });

  // Delegasi SFX ringan untuk tombol, chip latihan, pill & navigasi
  document.addEventListener('click', (e) => {
    if (!isSoundEnabled()) return;
    const target = e.target && e.target.closest ? e.target.closest('button, .chip, .pill, .cat-chip, .app-nav-item, .ex-card, .result-row') : null;
    if (!target || target.id === 'soundToggleBtn' || target.id === 'themeToggleBtn') return;
    if (target.classList.contains('app-nav-item')) playSfx('nav');
    else playSfx('tap');
  }, true);
}

// ====================== SOFT-NAVIGATION ROUTER (AUDIO TETAP JALAN) ======================
const _pageHtmlCache = {};
let _pageCleanups = [];
let _navInFlight = false;

function onPageEvent(target, type, fn, opts) {
  if (!target || !target.addEventListener) return;
  target.addEventListener(type, fn, opts);
  _pageCleanups.push(() => target.removeEventListener(type, fn, opts));
}

function runPageCleanups_() {
  while (_pageCleanups.length) {
    const cleanup = _pageCleanups.pop();
    try { cleanup(); } catch (e) {}
  }
  if (typeof window !== 'undefined') window.__beforePageLeave = null;
}

async function fetchPageHtml_(url) {
  const key = new URL(url, location.href).pathname;
  if (_pageHtmlCache[key]) return _pageHtmlCache[key];
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const html = await res.text();
  _pageHtmlCache[key] = html;
  return html;
}

async function softNavigate(targetUrl, skipPushState) {
  if (_navInFlight) return;
  const dest = new URL(targetUrl, location.href);
  if (dest.origin !== location.origin) {
    location.href = targetUrl;
    return;
  }
  if (typeof window.__beforePageLeave === 'function' && window.__beforePageLeave() === false) {
    return;
  }

  _navInFlight = true;
  try {
    const html = await fetchPageHtml_(dest.href);
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const newApp = doc.getElementById('app');
    if (!newApp) {
      location.href = dest.href;
      return;
    }

    runPageCleanups_();

    // Update judul & style halaman
    if (doc.title) document.title = doc.title;
    let oldPageStyle = document.head.querySelector('style[data-page-style="1"]');
    if (!oldPageStyle) {
      oldPageStyle = document.head.querySelector('style:not([data-gate-style])');
    }
    const newPageStyle = doc.head.querySelector('style');
    if (oldPageStyle && newPageStyle) {
      oldPageStyle.setAttribute('data-page-style', '1');
      oldPageStyle.textContent = newPageStyle.textContent;
    } else if (newPageStyle) {
      const s = document.createElement('style');
      s.setAttribute('data-page-style', '1');
      s.textContent = newPageStyle.textContent;
      document.head.appendChild(s);
    }

    // Bersihkan elemen body halaman lama (kecuali toast, gate, dan elemen audio/persistent)
    Array.from(document.body.children).forEach(node => {
      if (node.id === 'toast' || node.id === 'accessGate') return;
      node.remove();
    });

    // Sisipkan konten body halaman baru (selain tag script)
    const inlineScripts = [];
    Array.from(doc.body.children).forEach(node => {
      if (node.tagName === 'SCRIPT') {
        if (!node.src && node.textContent.trim()) inlineScripts.push(node.textContent);
        return;
      }
      document.body.appendChild(document.importNode(node, true));
    });

    if (!skipPushState) {
      history.pushState({ softNav: true }, '', dest.href);
    }
    window.scrollTo(0, 0);

    // Jalankan script halaman baru di scope terisolasi agar variabel const/let tidak bentrok
    inlineScripts.forEach(code => {
      const fn = new Function(code);
      fn();
    });
  } catch (err) {
    location.href = dest.href;
  } finally {
    _navInFlight = false;
  }
}

function initSoftRouter_() {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof DOMParser === 'undefined') return;
  const tagPageStyle = () => {
    const firstStyle = document.head && document.head.querySelector('style:not([data-gate-style])');
    if (firstStyle) firstStyle.setAttribute('data-page-style', '1');
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tagPageStyle);
  } else {
    tagPageStyle();
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref === '#' || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) return;

    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (!/\.html$|^\/$/.test(url.pathname)) return;
    if (url.href === location.href) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    softNavigate(url.href, false);
  });

  window.addEventListener('popstate', () => {
    softNavigate(location.href, true);
  });
}

initAudioSystem_();
initSoftRouter_();

// ====================== SERVICE WORKER PWA ======================
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (isLocal) {
    // Di localhost, bersihkan Service Worker / cache lama agar server lokal (mis. npx serve) selalu bersih
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.filter((k) => k.indexOf('log-latihan') === 0).forEach((k) => caches.delete(k));
      }).catch(() => {});
    }
    return;
  }
  if (location.protocol === 'https:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}
registerSW();
