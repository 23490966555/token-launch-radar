# Cara Submit ke make.fun (Token Launch Radar)

Panduan singkat untuk mengunggah repo ini dan mendaftarkannya ke bounty
**"Build the best token launch radar"** di make.fun.

## Yang kamu butuhkan

- Akun GitHub (repo harus **publik**)
- Akun make.fun yang sudah masuk (lewat browser di dalam aplikasi **Bitget Wallet** — di sana wallet Solana kamu langsung terdeteksi)
- File-file repo ini (sudah disiapkan, tinggal upload)

## Langkah-langkah

### 1. Buat repo GitHub baru (publik)

1. Buka **github.com** di Chrome HP kamu, masuk ke akun GitHub kamu.
2. Ketuk **+** (atau tombol **New**) → **New repository**.
3. Nama repo bebas, misal: `token-launch-radar`.
4. Pilih **Public**.
5. **Jangan** centang "Add a README file" (file README sudah ada di paket ini).
6. Ketuk **Create repository**.

> Repo harus dibuat **setelah 14 Nov 2026 jam 17.00** — repo baru yang kamu buat sekarang sudah memenuhi syarat ini.

### 2. Upload semua file dari paket ini

1. Di halaman repo yang baru dibuat, ketuk **"Add file"** → **"Upload files"**.
2. Pilih **semua file** dari paket ini:
   - `main.ts`
   - `data.json`
   - `dashboard/` (berisi `index.html`, `app.css`, `app.js`)
   - `LICENSE`
   - `README.md`
   - `SUBMIT_ID.md` (file ini — boleh ikut diupload, tidak masalah)
3. Tulis pesan commit, misal: `Token Launch Radar — first version`.
4. Ketuk **Commit changes**.

### 3. Salin tautan repo dan commit SHA

1. Di halaman utama repo, salin URL dari address bar, misal:
   `https://github.com/username-kamu/token-launch-radar`
2. Ketuk menu **commits** (jumlah commit di atas daftar file) → buka commit
   pertama → salin **full commit SHA** (kode panjang 40 karakter) dari halaman
   commit tersebut. Formulir make.fun memintanya.

### 4. Isi formulir "Submit an entry" di make.fun

1. Buka **make.fun** dari **browser di dalam aplikasi Bitget Wallet**
   (bukan dari Chrome — di Chrome koneksi wallet sering berputar-putar).
2. Buka bounty **"Build the best token launch radar"** → **Submit an entry**.
3. **Langkah 3 — Paste your link:** tempel URL repo GitHub kamu
   (atau URL commit lengkapnya).
4. **Transcripts:** formulir meminta *build transcripts* (file sesi agen yang
   membangun entri ini).
   > ⚠️ **Jujur: paket ini TIDAK berisi build transcripts.** Transcripts
   > adalah log sesi dari aplikasi coding-agent (Claude Code, Codex, Cursor,
   > dan sejenisnya) yang dipakai saat membangun proyek. Dasbor ini dibangun
   > oleh Muse di dalam chat, yang tidak menghasilkan file sesi seperti itu.
   > Kalau formulir mengizinkan submit tanpa transcripts, lanjutkan saja.
   > Kalau wajib, kamu perlu membangun ulang proyek ini dengan salah satu
   > aplikasi agen tersebut agar transkripnya tersedia.
5. **Title (optional):** boleh dikosongkan atau isi `Token Launch Radar`.
6. Tekan **"Sign and submit"**, lalu **setujui tanda tangan** di Bitget Wallet.
   Tanda tangan ini bukan transaksi dan tidak ada biayanya.

### 5. Selesai

- Entri kamu masuk antrean penilaian. Hadiah (kalau menang) dibayar dalam
  **USDC ke wallet Solana** yang menandatangani entri, dan harus **diklaim
  sendiri** dari profil make.fun dalam waktu minimal 7 hari setelah hasil
  keluar. Wallet kamu perlu sedikit SOL untuk biaya transaksi klaim.
- Batas submit: maksimal **5 entri per hari** dan **10 entri total**.

## Catatan jujur sebelum submit

- Dasbor ini memakai **snapshot data** (2 Des 2026, 23:23 WIB), bukan feed
  live. Harganya tidak berubah sendiri.
- **Data pemegang (holders) tidak ada** di dasbor ini karena API publik
  DexScreener tidak menyediakannya. Dasbor menuliskan hal ini secara terbuka
  dan memberi tautan Solscan di tiap token — tidak ada angka yang dikarang.
- Skor risiko adalah **heuristik dari data publik**, bukan jaminan aman/tidak.
