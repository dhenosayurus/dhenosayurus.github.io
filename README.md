# Log Latihan — Tracker Web App

Web app ringan (klik-klik, tanpa buka spreadsheet) untuk mencatat latihan harian
berdua, dengan Google Spreadsheet sebagai "database" gratis dan GitHub Pages
(atau server lokal) sebagai hosting. Ada 2 halaman: **input** (catat harian)
dan **dashboard** (lihat progress — punya sendiri maupun pasangan).

Arsitektur:

```
[ HP / browser ]
   ├─ index.html      (catat latihan harian)
   └─ dashboard.html  (lihat progress, kedua nama bisa saling lihat)
        │  keduanya pakai shared.js (config + daftar latihan + helper)
        │  fetch (GET/POST)
        ▼
   Google Apps Script (Web App)
        │
        ▼
   Google Spreadsheet — tab "Log" + tab "Kondisi"  (murni database,
   tidak perlu dibuka untuk lihat laporan — semua tampil di dashboard.html)
```

Tidak ada login/PIN — siapa pun yang punya link bisa isi/lihat. Cukup jangan
sebar link-nya ke publik (treat it like a private link). Karena tidak ada
akun, "melihat progress pasangan" cukup dengan tap pill namanya di
dashboard — datanya sama-sama ada di satu spreadsheet.

### Soal "database"-nya

Tidak ada file database terpisah yang bisa saya paketkan — **Google
Spreadsheet-nya sendiri adalah database-nya**. Spreadsheet itu live di akun
Google Anda, jadi harus dibuat dari sisi Anda.

**Jawaban singkat untuk "cuma perlu 2 sheet kan? tidak perlu isi kolom
manual?"** — betul, hanya 2 tab: **`Log`** dan **`Kondisi`**, dan **tidak
ada satu pun header atau kolom yang perlu Anda ketik sendiri**. Semuanya
dibuat otomatis oleh `Code.gs` begitu Anda jalankan `setupSheet()` sekali
(langkah 4 di bawah) — Anda cukup menyediakan spreadsheet kosong, sisanya
kode yang mengurus.

Strukturnya:

- **`Log`** — satu baris per latihan yang dicatat: `Tanggal, Hari, Nama,
  Kategori, Latihan, Detail (Set x Rep), Catatan`. Format ini sengaja
  "panjang" (satu baris per latihan, bukan satu kolom per jenis latihan)
  supaya **menambah jenis latihan baru tidak perlu mengubah struktur
  spreadsheet sama sekali** — cukup edit daftar di `shared.js`. Detail
  (set x rep) dan catatan di sini melekat ke latihan itu sendiri — misalnya
  "Goblet Squat" bisa punya catatan "berat dumbbell dinaikkan" terpisah dari
  catatan "Lunges" di hari yang sama.
- **`Kondisi`** — satu baris per hari per orang: `Tanggal, Hari, Nama, Rest
  Day, Sakit, Alasan Lainnya, Catatan`. Kolom Catatan di sini untuk hal yang
  tidak spesifik ke satu latihan — alasan rest/sakit (mis. "lebih banyak
  istirahat", "flu") atau refleksi umum hari itu.

Sheet-nya murni jadi tempat penyimpanan — tidak dirancang untuk dibaca
manual (urutannya "panjang", bukan per-tanggal). Untuk melihat rekap/progress,
buka `dashboard.html`, bukan spreadsheet-nya.

---

## Bagian 1 — Siapkan Spreadsheet + Apps Script (backend)

1. Buat Google Spreadsheet baru (boleh terpisah dari tracker bulanan lama —
   yang lama bisa tetap disimpan sebagai arsip).
2. Buka **Ekstensi → Apps Script**.
3. Hapus isi default `Code.gs`, lalu tempel isi file `apps-script/Code.gs`
   dari folder ini.
4. **Jalankan setup sekali**, supaya kedua tab langsung terbentuk rapi
   (bukan menunggu entri pertama dari HP):
   - Di toolbar editor Apps Script, pilih fungsi **`setupSheet`** dari
     dropdown (di sebelah tombol Run/▷) → klik **Run**.
   - Kali pertama akan diminta izin (Authorize access) — izinkan.
   - Buka kembali spreadsheet Anda → akan ada tab **"Log"** dan **"Kondisi"**,
     header tercetak tebal, baris pertama di-freeze, kolom Nama di tab
     "Kondisi" sudah ada dropdown Annisa/Dhanu untuk isi manual.
5. Klik **Deploy → New deployment**.
   - Ikon gear di samping "Select type" → pilih **Web app**.
   - **Execute as**: Me (akun Anda). **Who has access**: Anyone.
   - Klik **Deploy**, izinkan akses saat diminta.
6. Salin **Web app URL** (bentuknya
   `https://script.google.com/macros/s/xxxxx/exec`). Ini API Anda.
7. **Cek cepat**: buka URL itu + `?action=history&nama=Annisa` di browser.
   Kalau muncul `{"ok":true,"dates":[]}`, backend sudah jalan. Endpoint
   `?action=report&nama=Annisa` (dipakai dashboard) juga bisa dicek sama.

> Kalau menambah/mengubah nama latihan, cukup edit `MASTER_LIBRARY` di
> `shared.js` — **tidak perlu ubah `Code.gs` atau spreadsheet, dan otomatis
> berlaku di halaman input maupun dashboard** karena keduanya memuat file
> yang sama. Begitu juga `CONFIG.API_URL` dan `CONFIG.NAMES` — cukup diisi
> sekali di `shared.js`, tidak perlu diulang di `index.html`/`dashboard.html`.
> Yang harus tetap sinkron hanya `NAMES` (`Code.gs`) dengan `CONFIG.NAMES`
> (`shared.js`).

## Bagian 2 — Siapkan frontend (GitHub Pages)

1. Buat repository baru di GitHub (public atau private).
2. Upload isi folder `webapp/` ini ke root repo: `index.html`,
   `dashboard.html`, `shared.js`, `manifest.json`, `icon-192.png`,
   `icon-512.png`.
3. Di **`shared.js`** (bukan di `index.html`), isi `CONFIG.API_URL` dengan
   Web app URL dari Bagian 1, dan `CONFIG.NAMES` dengan dua nama yang mau
   tampil. Satu file ini yang mengatur kedua halaman.
4. Commit, lalu buka **Settings → Pages**, pilih branch `main` folder
   `/root`. GitHub akan memberi link `https://namamu.github.io/nama-repo/`.
5. Buka link itu di HP → **"Add to Home Screen"** supaya jadi ikon app.

---

## Testing lokal dulu (Laragon / ekstensi Chrome) sebelum ke GitHub Pages

`index.html` file statis biasa (tanpa PHP/database lokal), jadi bisa dites
di server lokal apa pun — asal **jangan** dibuka langsung lewat `file://`.

**Laragon**: salin folder `webapp` ke `C:\laragon\www\log-latihan` → Start
All → buka `http://log-latihan.test`.

**Ekstensi Chrome** (mis. "Web Server for Chrome"): pilih folder `webapp`
sebagai root → buka alamat lokal yang diberikan (biasanya
`http://127.0.0.1:PORT`).

Yang penting `API_URL` di `index.html` sudah diisi sebelum dites — request ke
Apps Script tetap lewat internet meski frontend-nya lokal.

---

## Cara pakai

- **Pilih nama** di atas — tersimpan otomatis per HP.
- **Panah kiri/kanan** atau tap tanggal untuk pindah hari.
- **Tap kotak latihan**, isi Set x Rep/Catatan, atau centang Kondisi Harian —
  semua ini **hanya mengubah tampilan di layar**, belum terkirim ke
  spreadsheet. Indikator di kanan atas akan menunjukkan "Ada perubahan".
- **Tombol "Simpan"** (sticky di bawah layar) — baru saat ini ditekan, semua
  perubahan hari itu (latihan + detail/catatan + kondisi harian) dikirim
  sekaligus dalam satu kali permintaan ke spreadsheet.
- Kalau Anda pindah tanggal/nama sementara ada perubahan yang belum ditekan
  Simpan, akan muncul konfirmasi supaya tidak kehilangan perubahan tanpa
  sadar.
- **"+ Lainnya"** di tiap kategori membuka daftar latihan tambahan (lihat
  bagian di bawah). Tap satu → langsung tercentang di layar **dan** otomatis
  pindah ke daftar utama untuk seterusnya, di HP itu — tetap perlu tekan
  Simpan untuk benar-benar tersimpan.
- **"Detail Latihan Hari Ini"** — muncul otomatis di bawah kategori begitu
  ada minimal 1 latihan yang dicentang. Tiap latihan aktif punya 2 kolom
  kecil: Set x Rep dan Catatan.
- **Kondisi Harian** (Rest Day/Sakit/Alasan Lainnya) + **Catatan hari ini**
  di paling bawah tetap terpisah dari latihan — untuk hal yang sifatnya
  harian, bukan per-latihan.
- **"Salin dari hari kemarin"** — 1 tap untuk menyalin semua latihan kemarin
  beserta detail/catatannya ke layar hari ini (masih perlu tekan Simpan).
- **Beruntun / Minggu ini** — dihitung otomatis dari tab "Log", diperbarui
  setiap kali berhasil Simpan.

### Soal daftar latihan yang lebih lengkap

Saya perbanyak jadi 7 kategori (tambah **Core** dan **Mobilitas &
Pemanasan** yang tadinya belum ada), dengan total puluhan pilihan latihan.
Supaya tidak bikin layar penuh, tiap kategori hanya menampilkan yang biasa
dipakai (sama seperti kebiasaan Anda sekarang) + tombol **"+ Lainnya"** untuk
sisanya. Daftar lengkapnya ada di `MASTER_LIBRARY` dalam `shared.js` kalau
mau ditambah/dikurangi/diganti namanya sendiri.

**Perlu diketahui**: latihan yang "dipromosikan" lewat "+ Lainnya" tersimpan
di `localStorage` — artinya per HP/browser, bukan disinkron lewat
spreadsheet. Kalau Annisa promosikan satu latihan di HP-nya, Dhanu perlu tap
sendiri sekali di HP-nya untuk itu juga tampil default. Semua *data* latihan
tetap tersimpan sama-sama di satu spreadsheet — ini hanya soal tampilan mana
yang muncul duluan.

Spreadsheet murni jadi database — untuk lihat rekap/progress, pakai
`dashboard.html` (lihat bagian di bawah), bukan buka spreadsheet-nya.

---

## Dashboard — lihat progress (punya sendiri & pasangan)

Buka lewat ikon 📊 di pojok kanan atas halaman input, atau langsung ke
`dashboard.html`. Isinya:

- **Tingkat Konsistensi** — cincin persentase hari aktif dalam periode
  terpilih (7/30/90 hari), dengan komentar singkat otomatis.
- **Beruntun, Rekor Terpanjang, Total Sesi** — tiga statistik utama, selalu
  dihitung dari seluruh riwayat (tidak terpengaruh filter periode).
- **Peta Aktivitas** — kalender ala kotak-kotak "kontribusi", 10 minggu
  terakhir, warna beda untuk latihan/Rest Day/Sakit/kosong.
- **Tren Mingguan** — grafik batang jumlah hari aktif per minggu.
- **Kategori Latihan** & **Latihan Favorit** — breakdown dan top 5 latihan
  dalam periode terpilih.
- **Kondisi** — jumlah Rest Day & Sakit dalam periode terpilih.

**Melihat progress pasangan**: tap pill nama di bagian atas dashboard —
sama seperti di halaman input, cuma di sini fungsinya untuk *melihat*, bukan
mengisi. Karena tidak ada sistem akun/login, siapa pun yang buka link bisa
lihat data siapa saja — sesuai kesepakatan awal (link privat, bukan publik).

**Soal performa** (biar tidak membebani Apps Script / kuota Google):
- Data diambil **1 kali per nama per kunjungan** (endpoint `report`) dan
  disimpan di memori halaman — pindah-pindah periode (7/30/90 hari) atau
  pindah nama yang sudah pernah dibuka **tidak** memanggil server lagi,
  murni dihitung ulang di browser.
- Tombol **⟳ (refresh)** di pojok kanan atas dashboard baru memanggil ulang
  server — dipakai kalau baru saja menyimpan data baru dari halaman input
  dan ingin dashboard-nya ikut ter-update.
- Tidak ada auto-refresh/polling berkala — hemat kuota, dan sesuai
  kebiasaan pakai (buka, lihat, tutup).
- Semua animasi (angka berjalan, cincin, bar chart, heatmap) pakai CSS
  transition/`requestAnimationFrame` bawaan browser — tidak ada library
  animasi/chart eksternal yang perlu di-download, jadi halaman tetap ringan
  dan cepat dibuka bahkan di koneksi lambat.

---

## Ide pengembangan lanjutan (opsional)

- **Sinkron daftar kustom lewat spreadsheet** (bukan localStorage), kalau
  ingin "+ Lainnya" yang dipromosikan salah satu langsung muncul juga di HP
  pasangannya — perlu tab tambahan kecil untuk simpan preferensi per nama.
- **Notifikasi pengingat**: time-driven trigger di Apps Script yang kirim
  email/pesan kalau belum ada entri jam 8 malam.
- **Grafik mingguan/bulanan** di dalam app, pakai data dari `action=history`.
- **Kunci sederhana**: tambah 1 field "kode" yang dicek Apps Script sebelum
  baca/tulis (tanpa perlu akun/login), kalau nanti berubah pikiran soal
  proteksi akses.
