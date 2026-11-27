# Aku Mw Magang — Progres Pengerjaan & Pembagian Ulang Tugas

Dokumen ini dipakai untuk tiga hal:

1. Mencatat apa yang **sudah dikerjakan Anggota 1** (pondasi + eksplorasi lowongan).
2. Memberi tahu Anggota 2 dan Anggota 3, **bagian mana yang sudah disiapkan** dan bisa langsung dipakai saat lanjut mengerjakan.
3. Menjadi bahan jika pembagian tugas ingin dibagikan ulang ke grup.

Terakhir diperbarui: **25 November 2026**.

---

## 1. Kondisi project saat ini

- Stack: **React 19 + TypeScript + Vite 8 + Oxlint**.
- Tidak ada library UI, state management, atau animation tambahan.
- Cek wajib sudah lolos: `npx tsc --noEmit`, `npm run lint`, `npm run build`. **Catatan:** pakai `npm run build` untuk verifikasi gabungan — `tsc --noEmit` polos di beberapa mesin mengambil paket global yang salah.
- Jalankan dengan `npm run dev` → `http://127.0.0.1:5173`.
- **Pemindahan file Anggota 2 ke `src/` dan pengerjaan Anggota 3 sudah di-commit** di branch `main` (mulai dari commit `3309ab0`). Kerjaan lanjutan berada di branch `anggota-3`.

---

## 2. Yang sudah selesai — ANGGOTA 1: PONDASI & EKSPLORASI LOWONGAN

### 2.1 Pondasi

| Item | Status | Lokasi |
| --- | --- | --- |
| Folder `components/`, `hooks/`, `services/`, `types/`, `utils/` | Selesai | `src/` |
| Dataset fallback 15 lowongan | Selesai | `public/magang-fallback.json` dan `src/data/magang-fallback.json` |
| Interface `Application`, `ApplicationStatus`, `WorkMode`, `ChecklistItem`, `ActivityLog`, `JobListing` | Selesai | `src/types/application.ts`, `src/types/job.ts`, `src/types/index.ts` |
| Kerangka `App.tsx`: navbar 3 tab, tombol **+ Catat Lamaran**, state `applications` & `kaptenSkills` | Selesai | `src/App.tsx` |
| Style global + font Inter / JetBrains Mono | Selesai | `src/index.css`, `index.html` |
| Stub komponen Anggota 2 & 3 | Selesai | `src/components/` |

Label tab final: **Eksplorasi Lowongan** · **Pipeline Lamaran** · **Bandingkan Offer**.

Seluruh prop antar-komponen sudah didefinisikan di `src/types/index.ts` (`PipelinePanelProps`, `DetailModalProps`, `ApplicationFormModalProps`, `JobExplorerProps`).

### 2.2 Hook, util, dan service

| File | Isi singkat |
| --- | --- |
| `src/hooks/useLocalStorage.ts` | State React yang otomatis dibaca/ditulis ke `localStorage`, penulisan di `useEffect`. Dipakai untuk `applications` dan `kaptenSkills`. |
| `src/hooks/useDebounce.ts` | `useDebounce<T>(value, delay = 400)`, dipanggil dengan `useDebounce(keyword, 400)`. |
| `src/utils/skillMatch.ts` | `calculateSkillMatch()` dan `getMatchScore()`, case-insensitive, mengabaikan skill kosong/duplikat. |
| `src/services/jobService.ts` | `fetchJobs(source, signal)` untuk Remotive Live dengan `AbortController`; dataset lokal dibundle dari JSON supaya tetap jalan saat DevTools Offline. Juga `inferWorkMode()` dan `formatJobLocation()`. |

`formatJobLocation()` menghasilkan:
- `Surabaya (Hybrid)` → `Surabaya · Hybrid`
- `Jakarta (Onsite)` → `Jakarta · Onsite`
- `Remote` → `Indonesia · Remote`

### 2.3 Fitur 1 — Profil Skill & Eksplorasi Lowongan

Selesai seluruhnya:

- Tambah / hapus skill Kapten; duplikat ditolak case-insensitive; default `React`, `TypeScript`, `CSS`.
- Skill tersimpan di `localStorage` lewat `useLocalStorage`.
- Fetch lowongan memakai `useEffect` + `fetch()` + `AbortController`.
- State **Loading**, **Error + Coba Lagi + Fallback Lokal**, dan **Kosong**.
- Toggle sumber data **Remotive Live / Dataset Lokal**; memilih ulang sumber yang sama tetap memicu fetch ulang.
- Pencarian dengan debounce 400 ms, filter kategori, dan tombol sorting **Match Tertinggi / Terendah**.
- Badge Match Score: hijau `>= 70%`, kuning `40–69%`, merah `< 40%`.
- Skill cocok ditampilkan sebagai chip hijau, skill belum cocok sebagai chip merah.
- Tombol **Simpan ke Wishlist** berubah jadi **Sudah Dilamar** (disabled) bila company + role sudah ada.
- Anti-duplikat company + role (trim + lowercase) berlaku juga untuk form manual.

### 2.4 Tampilan final yang disepakati

- Konten dan navbar memakai lebar maksimal `1800px` agar ruang kosong kiri/kanan minimal.
- Kartu **Profil Skill Kapten** di tengah bagian atas.
- Grid lowongan **3 kartu per baris** di layar besar (2 di ≤1200px, 1 di ≤820px).
- Kartu eksplorasi bisa di-scroll sendiri di dalam kartu (`max-height: 70vh`).
- Tombol sorting sejajar dengan searchbar dan dropdown kategori; panah dropdown dan panah sorting sama-sama berjarak `0.85rem` dari tepi.
- Kartu lowongan terdiri dari 4 zona tanpa garis pemisah internal:
  1. Avatar + nama perusahaan + `Lokasi · Mode Kerja`, badge `% Match` di kanan.
  2. Judul posisi tebal satu baris (ellipsis).
  3. Chip skill cocok / belum cocok.
  4. Gaji di kiri, tombol **Simpan ke Wishlist** di kanan.
- Tema final: **dark profesional**, solid + satu gradasi radial biru halus. Tema Cyberpunk Neon sudah dibatalkan.
- Semua angka (match, gaji, timer nanti, statistik nanti) memakai **JetBrains Mono**; teks lain **Inter**.

### 2.5 Testcase yang sudah diuji manual

| Testcase | Hasil | Cara uji singkat |
| --- | --- | --- |
| **TC 1** — Loading → Error → Fallback | Lolos | DevTools → Command Menu (`Ctrl+Shift+P`) → `Network: Go offline`, klik **Retry**, lalu **Fallback Lokal**. Dataset lokal tetap tampil karena dibundle. Kembali online lewat `Network: Go online`. |
| **TC 2** — Skill baru menaikkan match | Lolos | Tambah `Docker` di Profil Skill Kapten; persentase match lowongan yang membutuhkan Docker naik. |
| **TC 3** — Debounce pencarian | Lolos | Mengetik cepat di kolom cari; filter baru jalan setelah ±400 ms. |

---

## 3. Keterkaitan dengan pengerjaan ANGGOTA 2

Yang sudah tersedia dan tidak perlu dibuat ulang:

- `src/components/PipelinePanel.tsx` — stub dengan prop `PipelinePanelProps` sudah terpasang di `App.tsx`.
- `src/components/DetailModal.tsx` — stub dengan prop `DetailModalProps`, sudah dirender ketika `selectedId` terisi.
- `src/types/index.ts` — kontrak prop sudah final; `Application`, `ChecklistItem`, dan `ActivityLog` sudah bisa dipakai.
- `src/App.tsx` — handler sudah tersedia dan tinggal dipanggil:
  - `onUpdateApplication(id, update)` untuk perubahan data lamaran,
  - `onSimulateGhosting(id)` (mundurkan `lastUpdatedAt` 15 hari),
  - `onRequestDelete(id)`,
  - `onOpenDetail(id)`.
- `src/utils/skillMatch.ts` — `getMatchScore()` tersedia untuk kebutuhan persentase di pipeline/detail.
- `src/services/jobService.ts` — `inferWorkMode()` dan `formatJobLocation()` tersedia.

Yang **belum ada** dan masuk cakupan Anggota 2 (tidak diisi Anggota 1): peta transisi status + validasinya, pengecekan bentrok jadwal, turunan status rawan ghosting, daftar/filter/sorting pipeline, banner bentrok, stepper status, input kondisional per status, dan activity log.

**Catatan penting:** di `PipelinePanel.tsx` ada dua tombol wiring sementara — **Buka detail pertama (uji wiring)** dan **Hapus lamaran pertama (uji wiring)**. Keduanya boleh diganti begitu tampilan pipeline final dibuat. Tombol hapus sementara ini sengaja ditambahkan supaya wishlist yang tersimpan bisa dihapus lewat UI sebelum Anggota 2 masuk.

---

## 4. Keterkaitan dengan pengerjaan ANGGOTA 3

**Diperbarui 25 November 2026 — progres Anggota 3 sudah mulai masuk repo.**

Yang sudah tersedia dan tidak perlu dibuat ulang:

- `src/components/ApplicationFormModal.tsx` — stub dengan `ApplicationFormModalProps`, sudah dirender dari tombol **+ Catat Lamaran**.
- `src/App.tsx` — `handleCreate(application)` sudah melakukan validasi duplikat company + role sebelum menyimpan dan menutup modal.
- Di tab **Bandingkan Offer** sudah ada placeholder dengan pesan kondisional: kurang dari 2 `OFFER` akan menampilkan jumlah offer saat ini.
- `src/utils/skillMatch.ts` — `getMatchScore()` bisa dipakai untuk statistik dan perhitungan bobot comparator.
- `src/hooks/useLocalStorage.ts` — pola persistence yang sama dipakai seluruh aplikasi.

### Progres ANGGOTA 3 (25 November 2026, branch `anggota-3`)

**Setup sebelum mengerjakan:**
- Semua file Anggota 2 yang semula di root repo sudah dipindah ke `src/utils/` dan `src/components/` (commit `3309ab0`), termasuk mengganti stub `PipelinePanel.tsx` dan `DetailModal.tsx` dengan versi final. `tsc --noEmit`, lint, dan build lolos setelah pemindahan.
- Pengembangan selanjutnya pindah ke branch `anggota-3` (main tidak disentuh sampai saat merge/PR).

**Fitur yang sudah selesai (SEMUA fitur Anggota 3 selesai):**

| Fitur | Commit | Catatan |
| --- | --- | --- |
| Fitur 2: Form Tambah Lamaran Manual | `d1bf4c4` | Form terkontrol penuh, input CV + tanggal kondisional untuk APPLIED, validasi kosong + anti-duplikat, auto-focus via callback ref. Bug fokus lompat sudah diperbaiki (`cd9c51c`). |
| Fitur 4B: Nested Checklist | `b924619` | `ChecklistPanel` (tambah/centang/hapus + progress bar X/Y), update immutable, terpasang di slot `children` milik DetailModal. Perubahan checklist sengaja tidak menyentuh `lastUpdatedAt` agar hitungan ghosting tidak ter-reset. |
| Fitur 5: Interview Prep Timer | `384c266` | `PrepTimerPanel`: 6 soal latihan, countdown 02:00, Start/Pause/Reset/Soal Berikutnya, cleanup `clearInterval` di `useEffect` (TC 9). |
| Fitur 6: Undo Delete 5 detik | `b68f828` | `UndoToast` global (tampil di semua tab, CSS di `index.css`), ID `setTimeout` di `useRef`, `clearTimeout` saat hapus 2x berturut, Undo mengembalikan objek utuh (checklist + log ikut). |
| Fitur 7: Dashboard + Comparator | `4fb560f` + `3e359a7` | `utils/compareStats.ts` (logika murni) + `CompareOffersPanel` (5 kartu derived + comparator berbobot gaji 50% / mode 25% / match 25%, badge Rekomendasi Terbaik, pesan kosong jika offer < 2). |

**Catatan verifikasi:** `npm run build` (yang menjalankan `tsc -b`) adalah cara cek tipe yang benar di repo ini — `tsc --noEmit` polos dengan tsconfig solution-style tidak mengecek apapun. Semua 7 fitur lolos `npm run build`, lint bersih (warning tersisa hanya `Date.now` purity milik Anggota 2 di `PipelinePanel.tsx`), dan uji logika murni 25/25 pass (state machine, ghosting, bentrok, match, dashboard, comparator). Uji interaksi browser (TC 1 offline test, klik-klik TC 9/10) dilakukan manual.

**Seluruh 7 fitur selesai dikerjakan di branch `anggota-3` — menunggu review/PR ke `main`.**

**Konvensi yang dipakai Anggota 3 di kode:** setiap bagian baru diberi penanda `// anggota 3 - fitur N: <nama>` di atas file/section, termasuk blok CSS (blok 4b dan 5 di `pipeline.css`, blok 6 di `index.css`).

**Poin yang perlu disepakati saat pembagian ulang:** komentar di `DetailModal.tsx` menyebut timer, tetapi daftar tugas resmi menempatkan **Interview Prep Timer di Anggota 3 (Fitur 5)** — sudah diputuskan: pemilik tunggalnya Anggota 3.

---

## 5. Kontrak data & aturan integrasi

Jangan diubah tanpa koordinasi ketiga anggota:

- `localStorage`
  - `applications`: array `Application`.
  - `kaptenSkills`: array `string`.
- `Application` fields: `id`, `company`, `role`, `workMode`, `status`, `requiredSkills`, `cvVersion?`, `appliedDate?`, `interviewDateTime?`, `salaryOffer?`, `lastUpdatedAt`, `checklist`, `activityLogs`.
- Status yang dikenal: `WISHLIST`, `APPLIED`, `SCREENING`, `INTERVIEW`, `OFFER`, `REJECTED`, `GHOSTED`.
- Lowongan yang disimpan dari eksplorasi berstatus awal **`WISHLIST`**.
- `interviewDateTime` berformat `YYYY-MM-DDTHH:mm`; timestamp lain ISO.
- Semua update data sebaiknya immutable (`map`/`filter`/spread), sesuai kontrak `onUpdateApplication`.
- Anti-duplikat memakai `company` + `role` yang di-trim dan di-lowercase.
- Formatted location bukan field baru — hanya cara tampil di kartu lowongan.
- Demo dinyatakan offline: Google Fonts punya fallback sistem, dan fallback lowongan sudah dibundle di JS.

---

## 6. Pembagian tugas untuk dibagikan ulang

Berikut ringkasan pembagian yang bisa langsung disalin ke grup. Fokusnya adalah **cakupan dan testcase**, bukan detail implementasi.

```text
==================================================
ANGGOTA 1: PONDASI & EKSPLORASI LOWONGAN
==================================================

Pondasi (kerjakan dan push paling awal, hari 1):
- Buat folder components/, hooks/, services/, types/, utils/ di dalam src/
- Taruh magang-fallback.json di public/
- Tulis semua interface di types/: Application, ApplicationStatus,
  WorkMode, ChecklistItem, ActivityLog, JobListing
- Buat kerangka App.tsx: navbar 3 tab (Eksplorasi, Pipeline, Bandingkan
  Offer), tombol "+ Catat Lamaran", state applications dan kaptenSkills
- Buat style global
- Buat komponen kosong (stub) untuk Anggota 2 dan 3

Hooks, util, dan service:
- useLocalStorage<T>
- useDebounce<T>
- utils/skillMatch.ts (rumus Match Score, case-insensitive)
- services/jobService.ts (Remotive API + fallback lokal)

Fitur 1: Profil Skill & Eksplorasi Lowongan
- Tambah/hapus skill Kapten, tolak duplikat, simpan di localStorage
- Fetch dengan useEffect + fetch() + AbortController
- State Loading, Error (tombol Coba Lagi / Fallback Lokal), dan Kosong
- Toggle sumber data (Remotive Live / Dataset Lokal)
- Search dengan useDebounce(keyword, 400), filter kategori, sort Match
  tertinggi
- Badge Match Score (hijau >= 70%, kuning 40-69%, merah < 40%),
  skill cocok vs missing
- Tombol Simpan ke Wishlist / "Sudah Dilamar" (disabled)

Testcase: 1, 2, 3


==================================================
ANGGOTA 2: WAR ROOM & STATE MACHINE
==================================================

Util (logika murni):
- utils/stateMachine.ts: peta transisi sah + validasi syarat pindah status
- utils/conflict.ts: cek bentrok interview (selisih < 60 menit, dari
  seluruh data)
- Util Rawan Ghosting (> 14 hari, derived state)

Fitur 3: Pipeline, Ghosting & Bentrok
- Daftar lamaran: status, versi CV, progress checklist, Skill Match %
- Filter gabungan: pencarian teks, filter status, toggle "Hanya Rawan
  Ghosting"
- Sorting: Terbaru / Jadwal Interview Terdekat / Offer Tertinggi
- Tombol "Simulasi +15 Hari" (APPLIED/SCREENING)
- Banner Bentrok di atas halaman, tetap tampil meski filter aktif

Fitur 4A: Detail Lamaran
- Kerangka modal detail lamaran
- Stepper status + opsi transisi yang sah saja
- Input kondisional: APPLIED (CV + tanggal), INTERVIEW (jadwal),
  OFFER (gaji > 0 + mode kerja)
- Activity Log otomatis + input catatan manual

Testcase: 5, 6, 7


==================================================
ANGGOTA 3: FORM, CHECKLIST, TIMER & DASHBOARD
==================================================

Fitur 2: Form Tambah Lamaran Manual
- Form terkontrol penuh: Perusahaan, Role, Mode Kerja, Status Awal,
  Required Skills
- Input CV + tanggal muncul otomatis jika status awal APPLIED
- Validasi input kosong dan anti-duplikat (company + role)
- Auto-focus ke input error pertama dengan useRef

Fitur 4B: Nested Checklist
- Tambah, centang, hapus item checklist
- Progress bar (X/Y selesai)
- Update wajib immutable (tanpa .push() atau mutasi langsung)

Fitur 5: Interview Prep Timer
- Minimal 5 pertanyaan latihan
- Countdown 02:00: Start/Pause, Reset, Soal Berikutnya
- Cleanup clearInterval di useEffect

Fitur 6: Undo Delete
- Toast Undo 5 detik
- ID setTimeout disimpan di useRef, clearTimeout jika hapus 2x berturut-turut
- Undo mengembalikan lamaran utuh (checklist + log)

Fitur 7: Dashboard & Offer Comparator
- 5 kartu statistik (derived state)
- Offer Comparator: pilih Offer A dan B, skor berbobot, badge
  "Rekomendasi Terbaik"
- Pesan kosong jika Offer < 2

Testcase: 4, 8, 9, 10
```

---

## 7. Cara verifikasi cepat sebelum demo

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run dev
```

Yang perlu dilihat saat demo Anggota 1:

1. Klik **Dataset Lokal**, pastikan 15 lowongan muncul.
2. Aktifkan offline di DevTools, klik **Retry**, lalu **Fallback Lokal**.
3. Tambah skill `Docker`, amati perubahan persentase match.
4. Ketik cepat di pencarian; hasil berubah setelah ±400 ms.
5. Klik **Simpan ke Wishlist** pada salah satu lowongan; tombol berubah jadi **Sudah Dilamar** dan badge tab pipeline bertambah.
6. Buka **Pipeline Lamaran** untuk melihat/hapus data wishlist yang tersimpan.
