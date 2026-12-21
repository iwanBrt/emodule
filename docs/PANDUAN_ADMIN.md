# Panduan Admin & Deployment — E-Modul Kesetimbangan Kimia + Tanya CHEM

Dokumen ini memandu peneliti/guru menyiapkan koneksi Supabase Cloud, menjalankan migrasi & seed, memverifikasi RLS, serta mengelola kelas, tes, dan analisis.

## 1. Isi File `.env.local`

Salin `.env.example` menjadi `.env.local` di root proyek, lalu isi dari **Supabase Dashboard → Project Settings → API Keys**:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<sb_publishable_atau_anon_key>
SUPABASE_SECRET_KEY=<sb_secret_atau_service_role_key>

# Opsional: tautan Gem CHEM buatan peneliti (default: https://gemini.google.com/app)
NEXT_PUBLIC_GEMINI_GEM_URL=https://gemini.google.com/app
```

> Jangan pernah menambahkan prefix `NEXT_PUBLIC_` pada `SUPABASE_SECRET_KEY`.

## 2. Terapkan Skema Database & RLS

1. Buka **Supabase Dashboard → SQL Editor → New query**.
2. Salin seluruh isi file `supabase/migrations/20261221000001_initial_schema.sql`, lalu klik **Run**.
   - Alternatif via CLI: `npx supabase link --project-ref <project-ref>` lalu `npx supabase db push`.

## 3. Jalankan Seed Awal (Akun 3 Peran + 40 Soal Tryout)

```powershell
npm run seed
```

Perintah ini akan membuat secara idempotent:
- Kelas contoh `XI-IPA-1` (TA 2026/2027)
- Admin: kode `ADMIN01` (sandi default `Admin#2026`)
- Validator: `VAL-MATERI-01` (ahli materi, sandi `ValMat#2026`) dan `VAL-MEDIA-01` (ahli media, sandi `ValMed#2026`)
- Siswa contoh: `SISWA-01` (PIN `112233`) dan `SISWA-02` (PIN `445566`) di kelas `XI-IPA-1`
- Bank `tryout` berisi 40 soal lengkap dari Lampiran B `SPEC_emodul_kesetimbangan.md`

> Segera ubah kata sandi default sebelum uji lapangan dengan mengisi variabel `SEED_ADMIN_PASSWORD`, `SEED_VALIDATOR_PASSWORD`, dst. atau melalui dashboard Supabase Auth.

## 4. Verifikasi Isolasi RLS & Jalankan Aplikasi

```powershell
npm run test:rls
npm run dev
```

`npm run test:rls` memverifikasi langsung terhadap Supabase Anda bahwa Siswa A hanya bisa membaca datanya sendiri, tidak bisa membaca/mengubah data Siswa B, dan tidak bisa membaca `questions.key`.

## 5. Alur Penggunaan untuk Peneliti / Guru

1. Masuk di `/masuk` pada tab **Admin** (`ADMIN01`).
2. **Kelola Kelas & Akun (`/admin/kelas`)**: buat kelas uji coba dan kelas penelitian, buat akun siswa (kode kelas, kode siswa, PIN minimal 6 karakter). Simpan peta kode siswa ke nama asli di luar sistem.
3. **Validasi Ahli (`/validasi`)**: berikan akun `VAL-MATERI-*` dan `VAL-MEDIA-*` kepada 3 ahli materi dan 3 ahli media.
4. **Uji Coba (Tryout) & Pemilihan 20 Soal (`/admin/tes` & `/admin/analisis`)**:
   - Buka set `tryout` untuk kelas uji coba.
   - Lihat hasil analisis validitas, KR-20, kesukaran, daya pembeda, dan pengecoh di `/admin/analisis`.
   - Pilih 20 butir soal valid di `/admin/tes` lalu klik **Simpan ke Pretest & Posttest** (otomatis identik).
5. **Pelaksanaan Penelitian**:
   - Buka `pretest` (O1) → tutup setelah selesai.
   - Siswa belajar seluruh e-modul (Materi, LKPD, Latihan, Kuis, Evaluasi, Rangkuman, Refleksi, Tanya CHEM).
   - Buka `posttest` (O2) → tutup setelah selesai.
   - Siswa mengisi `/angket`.
6. **Analisis & Ekspor CSV (`/admin/analisis`)**: ekspor CSV per siswa dan per butir, lihat N-Gain, one-sample t-test (KKTP 80, satu arah, α = 0,05), dan Shapiro-Wilk.
7. **Pascapenelitian (`/admin/kelas`)**: setelah data CSV diamankan, gunakan tombol **Hapus Seluruh Data Siswa Pascapenelitian**.

## 6. Deploy ke Vercel

1. Hubungkan repository ke Vercel.
2. Masukkan variabel lingkungan yang sama (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, dan opsional `NEXT_PUBLIC_GEMINI_GEM_URL`) di **Vercel Project Settings → Environment Variables**.
3. Deploy — Next.js 16 build akan berjalan otomatis.
