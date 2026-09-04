/**
 * shared.js — dipakai bersama oleh index.html (input) & dashboard.html
 * (laporan). Ubah CONFIG / MASTER_LIBRARY di sini SAJA — otomatis berlaku
 * di kedua halaman, tidak perlu edit dua tempat.
 */

// ====================== KONFIGURASI ======================
const CONFIG = {
  // Tempel URL deployment Google Apps Script Anda di sini (diakhiri /exec)
  API_URL: 'https://script.google.com/macros/s/AKfycby-NLBo34V7NLM5c8CNIvteBA6ISYQA7NUExgIkDG8p_LVAsL6zOYgcsW_kkWfHRKuW/exec',
  NAMES: ['Annisa', 'Dhanu']
};

// ====================== DAFTAR LATIHAN ======================
// "default": selalu tampil di halaman input. "extra": tersembunyi di balik
// tombol "+ Lainnya", dan begitu salah satu di-tap, dia otomatis pindah ke
// daftar default HP itu (disimpan di localStorage per nama) — supaya
// tampilan tetap ringkas tapi bisa berkembang sesuai kebiasaan masing-masing.
// Nambah jenis latihan baru? Tinggal tambah teksnya di sini, tidak perlu
// ubah apa pun di Code.gs / spreadsheet.
const MASTER_LIBRARY = [
  {
    kategori: 'Lower Body',
    default: ['Goblet Squat', 'Goblet Sumo Squat', 'Single Leg RDL', 'Lunges', 'Reverse Lunges', 'Hip Thrust', 'Bulgarian Split Squat'],
    extra: ['RDL (Dua Kaki)', 'Front Squat', 'Walking Lunges', 'Lateral Lunges', 'Curtsy Lunges', 'Glute Bridge', 'Step Up', 'Calf Raise', 'Wall Sit', 'Deadlift', 'Sumo Deadlift', 'Box Jump', 'Clamshell', 'Donkey Kick']
  },
  {
    kategori: 'Upper Body',
    default: ['Overhead Press', 'Floor Press', 'Curls', 'Row'],
    extra: ['Push Press', 'Push Up', 'Incline Push Up', 'Diamond Push Up', 'Hammer Curl', 'Tricep Extension', 'Tricep Kickback', 'Skull Crusher', 'Lateral Raise', 'Front Raise', 'Arnold Press', 'Single Arm Row', 'Renegade Row', 'Face Pull', 'Reverse Fly', 'Shrug', 'Pull Up / Chin Up', 'Bird Dog Row']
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
    extra: ['Jalan Cepat', 'Sepeda', 'Renang', 'Lompat Tali', 'HIIT', 'Naik Turun Tangga', 'Hiking', 'Elliptical']
  },
  {
    kategori: 'Mobilitas & Pemanasan',
    default: [],
    extra: ['Stretching / Peregangan', 'Yoga', 'Foam Rolling', 'Pemanasan Dinamis']
  }
];

// "Kondisi Harian" bukan bagian dari Log (bukan latihan), disimpan terpisah.
const KONDISI_ITEMS = ['Rest Day', 'Sakit', 'Alasan Lainnya'];

const HARI_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const HARI_SINGKAT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ====================== HELPERS TANGGAL ======================
function pad(n) { return String(n).padStart(2, '0'); }
function toISO(date) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
function fromISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(iso, n) { const d = fromISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
function hariName(iso) { return HARI_NAMES[fromISO(iso).getDay()]; }
function findKategori(latihan) {
  const cat = MASTER_LIBRARY.find(c => c.default.includes(latihan) || c.extra.includes(latihan));
  return cat ? cat.kategori : 'Lainnya';
}

// ====================== API (dipanggil hemat — lihat catatan cache di dashboard.html) ======================
// Proteksi PIN: server (Code.gs) menolak permintaan tanpa "key" yang cocok.
// PIN tersimpan di localStorage setelah lolos layar kunci (lihat initGate di
// bawah) — TIDAK pernah ditulis di file ini / di GitHub, hanya tersimpan di
// perangkat masing-masing dan di Code.gs yang privat di akun Google Anda.
function getAccessKey() {
  return localStorage.getItem('tracker_access_key') || '';
}
function resetAccessKey() {
  localStorage.removeItem('tracker_access_key');
  location.reload();
}

async function apiGet(params) {
  const url = new URL(CONFIG.API_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  url.searchParams.set('key', getAccessKey());
  const res = await fetch(url.toString());
  const data = await res.json();
  if (data && data.error === 'unauthorized') resetAccessKey(); // PIN berubah di server pas sesi jalan → muat ulang, layar kunci tampil lagi
  return data;
}
async function apiPost(payload) {
  const body = Object.assign({}, payload, { key: getAccessKey() });
  const res = await fetch(CONFIG.API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // hindari CORS preflight
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (data && data.error === 'unauthorized') resetAccessKey();
  return data;
}

// ====================== LAYAR KUNCI (PIN) ======================
// Menutupi seluruh halaman sebelum konten tampil — bukan prompt() bawaan
// browser. Panggil initGate(fungsiInitHalaman) di akhir <script> tiap
// halaman, gantikan pemanggilan langsung fungsi init-nya.
let _gateStylesInjected = false;
function injectGateStyles_() {
  if (_gateStylesInjected) return;
  _gateStylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    #accessGate{
      position:fixed; inset:0; z-index:9999;
      background:#14201B;
      display:flex; align-items:center; justify-content:center;
      padding:24px;
      font-family:'IBM Plex Sans', system-ui, sans-serif;
      animation:gateFadeIn .25s ease;
    }
    @keyframes gateFadeIn{ from{opacity:0;} to{opacity:1;} }
    #accessGate .gate-card{ width:100%; max-width:300px; text-align:center; }
    #accessGate .gate-brand{
      font-family:'Bebas Neue', sans-serif;
      font-size:30px; letter-spacing:0.5px; color:#EDEAE0; margin-bottom:6px;
    }
    #accessGate .gate-sub{ font-size:13px; color:#8FA396; margin-bottom:22px; }
    #accessGate .gate-loading{ font-size:13px; color:#8FA396; }
    #accessGate .gate-input{
      width:100%; background:#1C2B23; border:1px solid #3A4A40; color:#EDEAE0;
      border-radius:9px; padding:14px; font-size:19px; letter-spacing:3px;
      text-align:center; font-family:inherit; margin-bottom:12px;
    }
    #accessGate .gate-input:focus{ outline:none; border-color:#D9A441; }
    #accessGate .gate-btn{
      width:100%; background:#D9A441; color:#14201B; border:none;
      border-radius:9px; padding:14px; font-weight:700; font-size:15px;
      cursor:pointer; font-family:inherit;
    }
    #accessGate .gate-btn:disabled{ opacity:0.6; cursor:default; }
    #accessGate .gate-error{
      color:#B5533C; font-size:12.5px; margin-top:10px; min-height:16px;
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
      overlay.remove();
      onSuccess();
    } else {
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
  injectGateStyles_();
  const overlay = document.createElement('div');
  overlay.id = 'accessGate';
  overlay.innerHTML = `<div class="gate-card"><div class="gate-brand">LOG LATIHAN</div><div class="gate-loading">Memeriksa akses…</div></div>`;
  document.body.appendChild(overlay);

  if (!CONFIG.API_URL || CONFIG.API_URL.indexOf('http') !== 0) {
    overlay.remove();
    onReady();
    return;
  }

  const stored = localStorage.getItem('tracker_access_key');
  const res = await checkKeyRaw_(stored || '');
  if (res && res.ok) {
    if (stored === null) localStorage.setItem('tracker_access_key', ''); // proteksi memang nonaktif di server
    overlay.remove();
    onReady();
    return;
  }
  if (stored) localStorage.removeItem('tracker_access_key');
  renderGateForm_(overlay, onReady);
}
