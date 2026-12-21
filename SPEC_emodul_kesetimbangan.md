# SPEC: E-Modul Kesetimbangan Kimia + Tanya AI (CHEM)

Dokumen ini adalah instruksi kerja untuk AI agent. Sumber: proposal skripsi Elisabet Magdalena Manurung (Pendidikan Kimia, Unimed, Nov 2026).
Label: **[P]** = tertulis di proposal. **[K]** = keputusan teknis tambahan (boleh diubah pemilik proyek). **[?]** = perlu konfirmasi.

## 0. Aturan kerja agent
1. Jangan mengarang materi kimia, soal, atau kunci. Pakai lampiran di dokumen ini. Konten yang belum ada diberi tanda `TODO-KONTEN`.
2. Semua teks antarmuka berbahasa Indonesia.
3. Kerjakan per fase (bagian 12). Fase berikutnya dimulai setelah kriteria terimanya lolos.
4. Kunci jawaban dan perhitungan skor hanya di server.

## 1. BLOKIR: aturan usia Gemini API (baca sebelum Fase 4)
**[P]** Gemini terintegrasi langsung lewat fitur Tanya AI, untuk siswa kelas XI.
**Fakta:** Gemini API Additional Terms (berlaku 23 Mar 2026, https://aistudio.google.com/docs/terms) mensyaratkan pengguna API 18+ dan melarang API dipakai di situs/aplikasi yang ditujukan atau kemungkinan diakses oleh anak di bawah 18 tahun. Siswa kelas XI umumnya di bawah 18.
**Keputusan:** jangan hubungkan Gemini API ke akun siswa.

| Opsi | Cara | Sesuai proposal | Catatan |
|---|---|---|---|
| A. `gemini-link` **[K, default]** | Tombol menyalin prompt CHEM + konteks submateri, lalu membuka aplikasi Gemini (atau Gem buatan peneliti) | Gemini tetap dipakai, tetapi di luar halaman | Siswa login akun Google; batas usia aplikasi Gemini 13+ atau sesuai negara; akun sekolah harus diaktifkan admin. Indikator media 22 dan 24-26 tidak terpenuhi di dalam e-modul |
| B. `embedded` | Chat di dalam e-modul memakai model lain yang syaratnya mengizinkan pengguna di bawah 18 | Fitur tertanam, tetapi bukan Gemini | Perlu persetujuan pembimbing dan perubahan judul; syarat model wajib diverifikasi dulu |

Pemilik proyek dan dosen pembimbing harus memilih sebelum instrumen divalidasi. Agent membuat antarmuka `TutorProvider` dengan adapter `mock` (untuk pengembangan) dan `gemini-link`; adapter `embedded` hanya setelah disetujui.

## 2. Ringkasan produk dan penelitian [P]
- Judul: Pengembangan E-Modul Kesetimbangan Kimia Terintegrasi dengan Gemini AI untuk Meningkatkan Hasil Belajar Peserta Didik Kelas XI SMA.
- Bentuk: bahan ajar digital berbasis website, responsif (laptop dan HP).
- Lokasi: SMA Negeri 2 Percut Sei Tuan, satu kelas, TA 2026/2027, Des 2026 - Feb 2027.
- Model: R&D 4D (Define, Design, Develop, Disseminate).
- Validator: 3 ahli materi, 3 ahli media.
- Desain uji: One-Group Pretest-Posttest (O1 X O2), 20 soal yang sama.
- Target: layak (validasi), respons siswa (angket), peningkatan (N-Gain), rata-rata posttest > KKTP 80 (one-sample t-test, satu arah, α 0,05).
- Masalah dari analisis kebutuhan: belum ada e-modul; siswa sulit di tetapan kesetimbangan, pergeseran, dan hitungan.

### Tujuan pembelajaran (isi halaman `/tujuan`) [P]
CP fase F (bagian terkait): menganalisis kesetimbangan kimia dan penerapannya.
TP 11.4: Murid mampu menganalisis pergerakan partikel zat sebelum dan sesudah reaksi untuk memahami konsep kesetimbangan kimia.
- 11.4.1 Menjelaskan konsep dasar kesetimbangan kimia.
- 11.4.2 Menganalisis pengaruh perubahan konsentrasi, suhu, dan tekanan terhadap posisi kesetimbangan.
- 11.4.3 Menghitung Kc dari data.
- 11.4.4 Menghitung Kp dari data.
- 11.4.5 Menganalisis faktor pergeseran kesetimbangan dan penerapan prinsip Le Chatelier dalam industri.

## 3. Peran [K]
- **Siswa**: belajar, LKPD, latihan, kuis, evaluasi, pretest, posttest, angket, Tanya CHEM.
- **Peneliti/Guru (admin)**: kelola kelas dan akun, buka/tutup tes, lihat dan ekspor data, analisis.
- **Validator**: mengisi lembar validasi (materi atau media) dan mencoba semua halaman.

Akun siswa: kode kelas + kode siswa + PIN, dibuat admin. Tanpa email, NIS, atau data pribadi lain. Peta kode ke nama disimpan peneliti di luar sistem.

## 4. Halaman dan komponen
Gabungan bagian 2.2.2 dan Lampiran 9 [P].

| Route | Halaman | Isi |
|---|---|---|
| `/` | Sampul + beranda | judul, materi, kelas, identitas pengembang, pengantar, menu |
| `/petunjuk` | Petunjuk | fungsi setiap menu |
| `/tujuan` | CP dan TP | CP fase F, TP 11.4, indikator 11.4.1-11.4.5 |
| `/peta-konsep` | Peta konsep | diagram hubungan antarkonsep |
| `/materi/[slug]` | 4 submateri | penjelasan, gambar, contoh soal + penyelesaian |
| `/lkpd/[1-3]` | LKPD | identitas kelompok, jawaban tersimpan, refleksi |
| `/latihan/[slug]` | Latihan per submateri | soal uraian singkat/hitungan dengan pembahasan |
| `/kuis` | Kuis interaktif | pilihan ganda, benar/salah, jawaban benar + penjelasan, skor, efek suara (bisa dimatikan) |
| `/evaluasi` | Evaluasi akhir | skor muncul setelah dikirim |
| `/rangkuman`, `/refleksi` | Penutup | poin penting; 4 pertanyaan refleksi siswa |
| `/tes/pretest`, `/tes/posttest` | Tes penelitian | hanya saat dibuka admin |
| `/angket` | Angket respons | setelah posttest |
| `/admin/*`, `/validasi` | Admin, validator | |

Submateri [P]: (1) `konsep-dasar`: pengertian, reversibel/ireversibel, dinamis. (2) `kc`: tetapan kesetimbangan dan perhitungan Kc. (3) `kp`: Kp, hubungan persamaan reaksi, Kp = Kc(RT)^Δn. (4) `pergeseran`: konsentrasi, tekanan, volume, suhu, katalis, Le Chatelier, Haber-Bosch.

Alur siswa [K, mengikuti Lampiran 9 E dan 3.7.4]: pretest → petunjuk dan tujuan → materi berurutan (+ LKPD, latihan, Tanya CHEM) → kuis → evaluasi → rangkuman dan refleksi → posttest → angket.

Aturan tes [K]: pretest/posttest satu kali kirim, timer opsional, jawaban tersimpan otomatis, urutan soal boleh diacak, tanpa umpan balik dan tanpa kunci, Tanya CHEM disembunyikan. Soal tes tidak boleh muncul di kuis, latihan, atau evaluasi.

## 5. Tanya AI (CHEM)
- Nama fitur: CHEM. Teks tombol persis [P]: "Kamu kurang mengerti? Yuk, tanya CHEM!"
- Muncul di materi, LKPD, dan latihan. Fitur pendukung, bukan pengganti materi [P].
- Untuk soal hitungan, jawaban berurutan [P]: diketahui → konsep/persamaan → substitusi → perhitungan → penjelasan hasil.

System prompt [K], dipakai untuk Gem atau adapter:
```
Kamu CHEM, tutor kimia untuk siswa SMA kelas XI. Topik hanya Kesetimbangan Kimia
(dinamis, Kc, Kp, pergeseran, Le Chatelier). Di luar topik, tolak dengan sopan dan arahkan kembali.
Gunakan bahasa Indonesia yang sederhana. Jelaskan bertahap.
Untuk hitungan: Diketahui, Rumus, Substitusi, Perhitungan, Arti hasil.
Ajak siswa mencoba dulu; jika ia meminta, tunjukkan penyelesaian lengkap.
Zat padat dan cairan murni tidak masuk ke K. Katalis tidak menggeser kesetimbangan.
Jika tidak yakin, katakan dan sarankan bertanya ke guru. Jangan minta data pribadi.
```
Untuk adapter `embedded`: kunci API hanya di server, batasi panjang dan jumlah pertanyaan, render Markdown + rumus (KaTeX), tombol laporkan jawaban, log tanpa identitas asli, tampilkan peringatan bahwa AI bisa salah.

## 6. Stack dan desain [K]
- Next.js (App Router) + TypeScript, Tailwind CSS, Supabase (Postgres, Auth, RLS), KaTeX, Vercel.
- Konten materi sebagai MDX di repo; soal di database.
- Mobile-first, huruf isi minimal 16px, kontras WCAG AA, navigasi konsisten, ikon berlabel, penanda progres.
- Halaman materi yang sudah dibuka tetap terbaca saat jaringan putus (cache ringan).

## 7. Model data [K]
```
users(id, role: siswa|admin|validator, code, class_id, expert_type: materi|media|null)
classes(id, name, code, school_year)
progress(user_id, item_slug, completed_at)
questions(id, bank: tryout|kuis|latihan|evaluasi, number, indicator, level, stem, options jsonb, key, explanation)
test_sets(id, type: tryout|pretest|posttest, question_ids, is_open, duration_min)
attempts(id, user_id, test_set_id, started_at, submitted_at, score)   -- unik (user_id, test_set_id)
answers(attempt_id, question_id, choice, is_correct)
lkpd_answers(user_id, lkpd_no, group_name, members, data jsonb, updated_at)
reflections(user_id, data jsonb)
survey_responses(user_id, item_no, score 1..4)
survey_comments(user_id, helpful, difficulty, suggestion)
validations(validator_id, type, item_no, score 1..4)
validation_summaries(validator_id, comment, verdict: tanpa_revisi|revisi|belum_layak)
ai_logs(id, user_id, page_slug, question, answer, reported, created_at)  -- hanya mode embedded
```
RLS: siswa hanya membaca/menulis datanya sendiri; `questions.key` tidak pernah dikirim ke klien.

## 8. Alur data tes [P]
40 soal (bank `tryout`) → diujicobakan → analisis butir → dipilih 20 → pretest = posttest.
[?] Proposal tidak menyebut peserta uji coba; sistem menyediakan set `tryout` yang bisa dikerjakan kelas lain.

## 9. Rumus analisis (fungsi murni di `lib/stats`, wajib ada unit test)
p = proporsi benar; q = 1 - p; St = simpangan baku skor total; k = jumlah butir.

| Analisis | Rumus | Kriteria |
|---|---|---|
| Validitas | r = ((Mp - Mt)/St) × √(p/q) | valid jika r > r tabel (5%) |
| Reliabilitas | KR-20 = k/(k-1) × (1 - Σpq/St²) | [?] batas tidak disebut; [K] ≥ 0,70 |
| Kesukaran | P = B/JS | <0,30 sukar; 0,30-0,70 sedang; >0,70 mudah |
| Daya pembeda | D = BA/JA - BB/JB | ≤0,20 jelek; 0,21-0,40 cukup; 0,41-0,70 baik; >0,70 sangat baik; <0 tidak baik |
| Pengecoh | pemilih/N × 100% | berfungsi jika ≥ 5% |
| Kelayakan, respons | ΣX/ΣXmaks × 100% | 81-100; 61-80; 41-60; 21-40; 0-20 (sangat valid/praktis s.d. tidak) |
| N-Gain per siswa | (post - pre)/(100 - pre) | >0,70 tinggi; 0,30-0,70 sedang; <0,30 rendah |
| t-test | t = (rata2 post - 80)/(s/√n), df = n-1 | tolak H0 jika p satu arah < 0,05 |

[K] Nilai tes = benar/20 × 100. Bulatkan persentase 2 desimal; batas kategori: >80, >60, >40, >20. Pre = 100: N-Gain tidak dihitung, beri tanda. St atau q bernilai 0: tampilkan "tidak dapat dihitung". Kelompok atas/bawah: [?] [K] 27%. St memakai simpangan baku populasi (N) untuk validitas dan KR-20, sampel (n-1) untuk t-test.
Skor maksimum: ahli materi 27 × 4 = 108 per validator; ahli media 26 × 4 = 104; angket 18 × 4 = 72 per siswa.
Uji normalitas tidak disebut di proposal [?]; sediakan Shapiro-Wilk sebagai informasi tambahan.

Admin: tabel dan rekap tiap analisis, ekspor CSV (per siswa, per butir).

## 10. Keamanan dan privasi
Data siswa di bawah umur: kumpulkan seminimal mungkin, HTTPS, RLS, tanpa analitik pihak ketiga, tombol hapus data setelah penelitian. [?] Izin sekolah dan persetujuan orang tua diurus peneliti.

## 11. Ketidakkonsistenan proposal yang perlu dikonfirmasi [?]
1. 2.2.2 memuat 12 komponen (termasuk peta konsep, rangkuman, refleksi); Lampiran 9 hanya 8 (menambah kuis dan efek suara, tanpa LKPD). Spec ini memakai gabungannya.
2. Modul ajar menyebut LKPD 1, 2, 3, tetapi hanya satu LKPD (Kc dan Kp) yang tersedia. LKPD 1 dan 3 = TODO-KONTEN.
3. Soal latihan, kuis, dan evaluasi belum tersedia = TODO-KONTEN (disusun peneliti, lalu diperiksa ahli).
4. Gambar materi dan peta konsep belum tersedia = TODO-KONTEN.
5. Soal 16 dan 35 hampir sama, begitu juga 8 dan 33.
6. Lampiran 12 (kebutuhan siswa) masih formulir kosong, padahal rumusan masalah 1 menanyakan hasilnya.
7. Batas N-Gain tepat 0,30 dan 0,70 tidak terdefinisi.

## 12. Fase kerja dan kriteria terima
1. **Fondasi**: proyek, skema, RLS, login 3 peran. Terima: siswa A tidak bisa membaca data siswa B.
2. **Konten**: semua halaman bagian 4 dengan materi Lampiran A. Terima: navigasi penuh di layar 360px.
3. **Aktivitas**: LKPD, latihan, kuis, evaluasi, progres. Terima: jawaban bertahan setelah refresh; kuis memberi umpan balik dan suara.
4. **Tanya CHEM**: sesuai keputusan bagian 1. Terima: tombol ada di halaman yang ditentukan dan hilang saat tes.
5. **Instrumen**: tryout, pretest, posttest, angket, validasi. Terima: kirim ganda ditolak; kunci tidak terlihat di network tab.
6. **Analisis**: bagian 9 + ekspor. Terima: unit test cocok dengan hitungan manual.
7. **Uji dan rilis**: uji HP, uji 36 pengguna serentak [K], deploy, panduan admin. Revisi dari validator dikerjakan di sini.

## Lampiran A. Materi sumber dan LKPD 2 [P]
Rapikan menjadi MDX; rumus ditulis ulang dengan KaTeX. Isi diverifikasi ahli materi.

```text
A. PENDAHULUAN
Kesetimbangan kimia merupakan salah satu konsep penting dalam ilmu kimia yang
menjelaskan keadaan suatu reaksi ketika reaksi maju dan reaksi balik berlangsung dengan laju
yang sama. Kesetimbangan kimia banyak ditemukan dalam proses alam maupun kegiatan
industri, seperti pembentukan amonia, proses dalam tubuh manusia, dan berbagai reaksi kimia
lainnya.
Melalui bahan ajar ini, peserta didik diharapkan dapat memahami konsep kesetimbangan
kimia, menentukan nilai tetapan kesetimbangan, menganalisis faktor-faktor yang memengaruhi
pergeseran kesetimbangan, serta menerapkan prinsip kesetimbangan dalam kehidupan sehari-
hari dan industri.
B. URAIAN MATERI
1. Konsep Kesetimbangan Kimia
a. Pengertian Kesetimbangan Kimia
Kesetimbangan kimia adalah keadaan dalam suatu reaksi bolak-balik ketika laju reaksi
maju sama dengan laju reaksi balik. Pada keadaan ini, konsentrasi zat-zat yang terlibat dalam
reaksi tetap terhadap waktu. Kesetimbangan kimia hanya dapat terjadi pada reaksi reversibel,
yaitu reaksi yang dapat berlangsung ke arah produk maupun kembali ke arah pereaksi. Contoh
reaksi reversibel:
N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
Tanda panah dua arah (⇌) menunjukkan bahwa reaksi dapat berlangsung ke arah kanan dan kiri.
b. Reaksi Reversibel dan Irreversibel
1. Reaksi reversibel merupakan reaksi yang dapat berlangsung dua arah, yaitu dari pereaksi
menjadi produk dan dari produk kembali menjadi pereaksi. Contoh:
N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
2. Reaksi irreversibel merupakan reaksi yang berlangsung satu arah sehingga produk yang
terbentuk tidak kembali menjadi pereaksi dalam kondisi reaksi tersebut.Contoh:
CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)
c. Kesetimbangan Dinamis
Kesetimbangan kimia disebut kesetimbangan dinamis karena reaksi maju dan reaksi balik tetap
berlangsung secara terus-menerus. Meskipun demikian, kedua reaksi memiliki laju yang sama
sehingga konsentrasi masing-masing zat tetap. Karakteristik kesetimbangan dinamis:
 Terjadi dalam sistem tertutup.
 Reaksi maju dan reaksi balik tetap berlangsung.
 Laju reaksi maju sama dengan laju reaksi balik.
 Konsentrasi pereaksi dan produk tetap terhadap waktu.
 Secara makroskopis tidak terlihat adanya perubahan.
2. Tetapan Kesetimbangan
Tetapan kesetimbangan merupakan nilai yang menunjukkan perbandingan konsentrasi produk
terhadap konsentrasi pereaksi pada keadaan setimbang, dengan setiap konsentrasi dipangkatkan
koefisien reaksinya.
a. Tetapan Kesetimbangan Konsentrasi (Kc)
Untuk reaksi umum: aA + bB ⇌ cC + Dd
Persamaan tetapan kesetimbangan konsentrasi adalah: Kc = [C]ᶜ [D]ᵈ / [A]ᵃ [B]ᵇ
Keterangan:
 Kc = tetapan kesetimbangan berdasarkan konsentrasi.
 [A] dan [B] = konsentrasi pereaksi pada keadaan setimbang.
 [C] dan [D] = konsentrasi produk pada keadaan setimbang.
 a, b, c, dan d = koefisien reaksi.
Zat padat murni dan cairan murni tidak dimasukkan ke dalam persamaan tetapan kesetimbangan
karena aktivitasnya dianggap tetap.
b. Contoh Perhitungan Kc
Diketahui reaksi: H₂(g) + I₂(g) ⇌ 2HI(g)
Pada keadaan setimbang diperoleh:
 [H₂] = 0,2 M
 [I₂] = 0,2 M
 [HI] = 0,8 M
Tentukan nilai Kc!
Penyelesaian:
Persamaan tetapan kesetimbangan:
Kc = [HI]² / ([H₂] × [I₂])
Masukkan nilai konsentrasi:
Kc = (0,8)² / (0,2 × 0,2)
Kc = 0,64 / 0,04
Kc = 16
Jadi, nilai tetapan kesetimbangan konsentrasi (Kc) adalah 16.
c. Makna Nilai Tetapan Kesetimbangan
Nilai tetapan kesetimbangan dapat memberikan gambaran mengenai komposisi zat pada keadaan
setimbang.
 Jika Kc bernilai besar, kesetimbangan cenderung menghasilkan lebih banyak produk.
 Jika Kc bernilai kecil, kesetimbangan cenderung mengandung lebih banyak pereaksi.
 Jika Kc mendekati 1, jumlah relatif pereaksi dan produk bergantung pada persamaan
reaksi dan kondisi sistem.
3. Tetapan Kesetimbangan Tekanan (Kp)
Tetapan kesetimbangan tekanan (Kp) merupakan tetapan kesetimbangan yang dinyatakan
berdasarkan tekanan parsial gas pada keadaan setimbang.
Untuk reaksi:
aA(g) + bB(g) ⇌ cC(g) + dD(g)
Persamaan Kp adalah:
Kp = (PᶜC × PᵈD) / (PᵃA × PᵇB)
Keterangan:
 Kp = tetapan kesetimbangan tekanan.
 PA dan PB = tekanan parsial pereaksi.
 PC dan PD = tekanan parsial produk.
 a, b, c, dan d = koefisien reaksi.
Hubungan Kp dan Kc
Hubungan antara Kp dan Kc dinyatakan dengan persamaan:
Kp = Kc(RT)Δn
Keterangan:
 R = tetapan gas.
 T = suhu mutlak dalam Kelvin.
 Δn = jumlah koefisien gas produk dikurangi jumlah koefisien gas pereaksi.
Δn = jumlah koefisien gas produk − jumlah koefisien gas pereaksi.
Contoh:
N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
Δn = 2 − (1 + 3)
Δn = −2
Dengan demikian, hubungan Kp dan Kc untuk reaksi tersebut adalah:
Kp = Kc(RT)⁻²
4. Faktor-Faktor yang Memengaruhi Pergeseran Kesetimbangan
Pergeseran kesetimbangan merupakan perubahan posisi kesetimbangan akibat adanya perubahan
kondisi pada sistem. Menurut asas Le Chatelier, apabila suatu sistem kesetimbangan diberikan
gangguan, sistem akan memberikan respons yang cenderung mengurangi pengaruh gangguan
tersebut. Faktor-faktor yang memengaruhi pergeseran kesetimbangan meliputi konsentrasi,
tekanan, volume, dan suhu.
a. Pengaruh Konsentrasi
Perubahan konsentrasi salah satu zat dapat menyebabkan kesetimbangan bergeser untuk
mengurangi pengaruh perubahan tersebut. Contoh:
N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
 Penambahan konsentrasi N₂ menyebabkan kesetimbangan bergeser ke kanan.
 Penambahan konsentrasi H₂ menyebabkan kesetimbangan bergeser ke kanan.
 Penambahan konsentrasi NH₃ menyebabkan kesetimbangan bergeser ke kiri.
 Pengurangan konsentrasi NH₃ menyebabkan kesetimbangan bergeser ke kanan.
b. Pengaruh Tekanan dan Volume
Perubahan tekanan dan volume terutama memengaruhi kesetimbangan yang melibatkan zat
berwujud gas. Prinsipnya:
 Jika tekanan diperbesar atau volume diperkecil, kesetimbangan bergeser ke arah jumlah mol
gas yang lebih sedikit.
 Jika tekanan diperkecil atau volume diperbesar, kesetimbangan bergeser ke arah jumlah mol
gas yang lebih banyak.
 Jika jumlah mol gas pada kedua sisi sama, perubahan tekanan atau volume tidak
menyebabkan pergeseran kesetimbangan.
c. Pengaruh Suhu
Pengaruh suhu terhadap pergeseran kesetimbangan bergantung pada sifat reaksi, yaitu eksoterm
atau endoterm.
1. Reaksi eksoterm adalah reaksi yang melepaskan kalor. Kalor dianggap sebagai produk.
2. Reaksi endoterm adalah reaksi yang menyerap kalor. Kalor dianggap sebagai pereaksi.
Prinsip perubahan suhu:
 Suhu dinaikkan: kesetimbangan bergeser ke arah reaksi endoterm.
 Suhu diturunkan: kesetimbangan bergeser ke arah reaksi eksoterm.
Contoh reaksi eksoterm: N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + kalor
 Suhu dinaikkan: bergeser ke kiri.
 Suhu diturunkan: bergeser ke kanan.
d. Pengaruh Katalis
Katalis merupakan zat yang mempercepat laju reaksi tanpa ikut habis bereaksi. Dalam sistem
kesetimbangan, katalis mempercepat reaksi maju dan reaksi balik dengan tingkat percepatan
yang sama. Oleh karena itu:
 Katalis tidak menggeser posisi kesetimbangan.
 Katalis tidak mengubah nilai tetapan kesetimbangan.
 Katalis hanya mempercepat tercapainya keadaan setimbang.
5. Penerapan Kesetimbangan Kimia dalam Industri
Salah satu penerapan prinsip kesetimbangan kimia dalam industri adalah proses Haber-Bosch,
yaitu proses pembuatan amonia (NH₃). Persamaan reaksinya: N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + kalor
Reaksi tersebut bersifat eksoterm. Beberapa kondisi yang diperhatikan dalam proses produksi
amonia adalah:
1. Tekanan: Tekanan tinggi mendukung pembentukan amonia karena jumlah mol gas
produk lebih sedikit daripada pereaksi.
2. Suhu: Suhu yang lebih rendah mendukung pembentukan amonia karena reaksi ke arah
kanan bersifat eksoterm. Namun, suhu juga harus dipertimbangkan agar laju reaksi tetap
memadai.
3. Katalis: Katalis besi digunakan untuk mempercepat tercapainya kesetimbangan.
4. Pengeluaran amonia: Amonia yang terbentuk dapat dipisahkan dari campuran sehingga
kesetimbangan terdorong menghasilkan produk kembali.
Penerapan asas Le Chatelier membantu industri menentukan kondisi operasi agar proses
produksi berlangsung lebih efektif.
C. RANGKUMAN
1. Kesetimbangan kimia merupakan keadaan ketika laju reaksi maju sama dengan laju
reaksi balik.
2. Kesetimbangan kimia bersifat dinamis karena kedua reaksi tetap berlangsung.
3. Tetapan kesetimbangan konsentrasi dinyatakan dengan Kc, sedangkan tetapan
kesetimbangan tekanan dinyatakan dengan Kp.
4. Hubungan Kp dan Kc dinyatakan dengan persamaan Kp = Kc(RT)Δn.
5. Pergeseran kesetimbangan dipengaruhi oleh perubahan konsentrasi, tekanan, volume, dan
suhu.
6. Katalis mempercepat tercapainya kesetimbangan, tetapi tidak mengubah posisi
kesetimbangan.
7. Prinsip kesetimbangan kimia diterapkan dalam industri, salah satunya pada proses
pembuatan amonia.
LKPD
Identitas Kelompok
Nama Kelompok :
Anggota kelompok :
Kelas :
A. Tujuan Pembelajaran
Melalui kegiatan pemecahan masalah, peserta didik mampu menghitung tetapan kesetimbangan
berdasarkan konsentrasi (Kc) dan tekanan (Kp) dari data yang diberikan.
B. Orientasi Masalah
Dalam suatu reaksi kesetimbangan, konsentrasi zat-zat yang terlibat dapat digunakan untuk
menentukan nilai tetapan kesetimbangan. Untuk reaksi gas, tekanan parsial juga dapat digunakan
dalam menentukan tetapan kesetimbangan.
Bagaimana cara menentukan nilai Kc dan Kp berdasarkan data yang tersedia?
C. Kegiatan Penyelidikan
Permasalahan 1: Menghitung Kc
Diketahui reaksi kesetimbangan: H₂(g) + I₂(g) ⇌ 2HI(g)
Pada keadaan setimbang diperoleh data konsentrasi:
 [H₂] = 0,2 M
 [I₂] = 0,2 M
 [HI] = 0,8 M
Pertanyaan:
1. Tuliskan persamaan tetapan kesetimbangan Kc untuk reaksi tersebut.
2. Masukkan data konsentrasi ke dalam persamaan.
3. Hitung nilai Kc.
4. Jelaskan makna nilai Kc yang diperoleh.
Permasalahan 2: Menghitung Kp
Diketahui reaksi kesetimbangan: N₂(g) + 3H₂(g) ⇌ 2NH₃(g)
Tekanan parsial pada keadaan setimbang:
 P N₂ = 2 atm
 P H₂ = 3 atm
 P NH₃ = 4 atm
Pertanyaan:
1. Tuliskan persamaan tetapan kesetimbangan Kp.
2. Masukkan data tekanan parsial ke dalam persamaan.
3. Hitung nilai Kp.
4. Tentukan perubahan jumlah mol gas (Δn) pada reaksi tersebut.
D. Analisis dan Penyajian Hasil
Tuliskan langkah penyelesaian perhitungan Kc dan Kp secara sistematis.
Penyelesaian Kc:
Penyelesaian Kp:
E. Kesimpulan
Jelaskan perbedaan tetapan kesetimbangan Kc dan Kp berdasarkan kegiatan yang telah
dilakukan.
F. Refleksi
1. Apakah kamu dapat membedakan Kc dan Kp?
2. Bagian perhitungan mana yang masih sulit dipahami?
3. Apakah fitur Tanya AI membantu menjelaskan langkah perhitungan?
```
Pemeriksaan untuk agent: contoh Kc = 16; LKPD Kp = 4²/(2×3³) = 16/54 ≈ 0,296; Δn = -2.

## Lampiran B. Bank tryout 40 soal [P] (seed ke database; JANGAN masuk bundle klien)
Format: nomor | indikator | level | kunci.

**1** | 11.4.1 | C1 | kunci C
Kesetimbangan kimia merupakan keadaan ketika ....
- A. seluruh pereaksi telah berubah menjadi produk
- B. reaksi kimia berhenti secara permanen
- C. laju reaksi maju sama dengan laju reaksi balik
- D. konsentrasi pereaksi selalu sama dengan konsentrasi produk
- E. jumlah pereaksi lebih besar daripada jumlah produk

**2** | 11.4.1 | C1 | kunci B
Reaksi reversibel adalah reaksi yang ....
- A. hanya berlangsung ke arah produk
- B. dapat berlangsung ke arah maju dan balik
- C. selalu menghasilkan gas
- D. tidak dapat mencapai kesetimbangan
- E. berlangsung hanya pada suhu tinggi

**3** | 11.4.1 | C1 | kunci D
Ciri utama kesetimbangan dinamis adalah ....
- A. tidak terjadi reaksi kimia
- B. konsentrasi semua zat selalu sama
- C. reaksi maju berlangsung lebih cepat daripada reaksi balik
- D. reaksi maju dan balik tetap berlangsung dengan laju yang sama
- E. seluruh pereaksi telah habis

**4** | 11.4.1 | C2 | kunci D
Pada keadaan setimbang, laju reaksi maju dan laju reaksi balik adalah ....
- A. selalu berbeda
- B. sama dengan nol
- C. tidak dapat ditentukan
- D. sama besar
- E. selalu meningkat

**5** | 11.4.1 | C2 | kunci C
Ketika suatu sistem telah mencapai kesetimbangan kimia, konsentrasi pereaksi dan produk ....
- A. selalu sama
- B. terus meningkat
- C. tetap terhadap waktu
- D. selalu menurun
- E. menjadi nol

**6** | 11.4.1 | C4 | kunci D
Perhatikan data pengamatan reaksi kesetimbangan berikut! A(g) ⇌ B(g). Konsentrasi A dan B tidak berubah terhadap waktu; reaksi pembentukan B tetap berlangsung; reaksi pembentukan A juga tetap berlangsung; dan laju reaksi pembentukan A sama dengan laju reaksi pembentukan B. Kesimpulan yang paling tepat adalah ....
- A. Reaksi telah berhenti karena konsentrasi zat tidak berubah.
- B. Reaksi hanya berlangsung ke arah pembentukan B.
- C. Sistem telah mencapai kesetimbangan statis.
- D. Sistem mencapai kesetimbangan dinamis karena reaksi maju dan balik tetap berlangsung dengan laju yang sama.
- E. Konsentrasi A dan B harus memiliki nilai yang sama.

**7** | 11.4.2 | C3 | kunci B
Perhatikan reaksi berikut: N₂(g) + 3H₂(g) ⇌ 2NH₃(g). Jika konsentrasi N₂ ditambahkan ke dalam sistem yang telah mencapai kesetimbangan, arah pergeseran kesetimbangan adalah ....
- A. Ke kiri, karena konsentrasi pereaksi bertambah.
- B. Ke kanan, karena sistem berusaha mengurangi penambahan N₂.
- C. Ke kiri, karena sistem berusaha menambah jumlah N₂.
- D. Tidak mengalami pergeseran karena suhu tetap.
- E. Reaksi berhenti karena konsentrasi N₂ berubah.

**8** | 11.4.2 | C3 | kunci A
Perhatikan reaksi: 2SO₂(g) + O₂(g) ⇌ 2SO₃(g). Jika sebagian SO₃ dikeluarkan dari sistem yang telah mencapai kesetimbangan, arah pergeseran kesetimbangan adalah ....
- A. Ke kanan, karena sistem berusaha membentuk kembali SO₃.
- B. Ke kiri, karena konsentrasi produk berkurang.
- C. Ke kiri, karena sistem berusaha menambah jumlah SO₃.
- D. Tidak mengalami pergeseran karena suhu tetap.
- E. Reaksi berhenti karena sebagian produk dikeluarkan.

**9** | 11.4.2 | C3 | kunci B
Perhatikan reaksi: H₂(g) + I₂(g) ⇌ 2HI(g). Jika konsentrasi H₂ ditambah, kesetimbangan akan bergeser ke ....
- A. kiri
- B. kanan
- C. tidak bergeser
- D. arah pembentukan I₂ saja
- E. arah penguraian seluruh zat

**10** | 11.4.2 | C3 | kunci B
Perhatikan reaksi: 2NO₂(g) ⇌ N₂O₄(g). Jika konsentrasi N₂O₄ ditambah, kesetimbangan akan bergeser ke ....
- A. kanan
- B. kiri
- C. tidak bergeser
- D. arah pembentukan N₂O₄
- E. tidak dapat ditentukan

**11** | 11.4.2 | C3 | kunci B
Perhatikan reaksi berikut: N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + kalor. Jika suhu sistem dinaikkan, arah pergeseran kesetimbangan adalah ....
- A. Ke kanan, karena reaksi ke kanan bersifat eksoterm
- B. Ke kiri, karena sistem menyerap kalor
- C. Tidak mengalami pergeseran
- D. Ke kanan, karena jumlah produk bertambah
- E. Tidak dapat ditentukan

**12** | 11.4.2 | C3 | kunci B
Perhatikan reaksi: A(g) + B(g) ⇌ C(g) + kalor. Jika suhu diturunkan, kesetimbangan akan bergeser ke ....
- A. Kiri, karena reaksi ke kiri melepaskan kalor
- B. Kanan, karena sistem cenderung menghasilkan kalor
- C. Kiri, karena jumlah pereaksi bertambah
- D. Kanan, karena jumlah mol gas bertambah
- E. Tidak mengalami perubahan

**13** | 11.4.2 | C3 | kunci B
Perhatikan reaksi: N₂(g) + 3H₂(g) ⇌ 2NH₃(g). Jika tekanan diperbesar dengan cara memperkecil volume wadah, kesetimbangan akan bergeser ke ....
- A. Kiri, karena jumlah mol gas di kiri lebih banyak
- B. Kanan, karena jumlah mol gas di kanan lebih sedikit
- C. Kiri, karena jumlah mol gas di kanan lebih sedikit
- D. Kanan, karena jumlah mol gas di kiri lebih sedikit
- E. Tidak mengalami pergeseran

**14** | 11.4.2 | C3 | kunci C
Perhatikan reaksi: 2SO₂(g) + O₂(g) ⇌ 2SO₃(g). Jika volume wadah diperbesar pada suhu tetap, arah pergeseran kesetimbangan adalah ....
- A. Ke kanan, karena jumlah mol gas di kanan lebih sedikit
- B. Ke kanan, karena tekanan bertambah
- C. Ke kiri, karena jumlah mol gas di kiri lebih banyak
- D. Ke kiri, karena jumlah mol gas di kanan lebih sedikit
- E. Tidak mengalami pergeseran

**15** | 11.4.2 | C3 | kunci B
Perhatikan reaksi: H₂(g) + I₂(g) ⇌ 2HI(g). Jika konsentrasi HI dikurangi pada keadaan setimbang, sistem akan ....
- A. Bergeser ke kiri untuk membentuk H₂ dan I₂
- B. Bergeser ke kanan untuk membentuk kembali HI
- C. Tidak mengalami pergeseran
- D. Menghentikan reaksi ke kanan
- E. Menghentikan reaksi ke kiri

**16** | 11.4.2 | C5 | kunci C
Perhatikan reaksi: 2NO₂(g) ⇌ N₂O₄(g) + kalor. Seorang siswa menyatakan bahwa kenaikan suhu akan meningkatkan jumlah N₂O₄ pada keadaan setimbang. Penilaian yang tepat adalah ....
- A. Benar, karena kenaikan suhu selalu meningkatkan produk
- B. Benar, karena suhu tidak memengaruhi kesetimbangan
- C. Salah, karena kenaikan suhu menggeser kesetimbangan ke arah reaksi endoterm
- D. Salah, karena kenaikan suhu menghentikan reaksi maju
- E. Benar, karena kenaikan suhu memperbesar tekanan

**17** | 11.4.3 | C3 | kunci B
Perhatikan reaksi: N₂(g) + 3H₂(g) ⇌ 2NH₃(g). Persamaan Kc yang benar adalah ....
- A. ([N₂][H₂]³) / ([NH₃]²)
- B. ([NH₃]²) / ([N₂][H₂]³)
- C. ([NH₃]) / ([N₂][H₂])
- D. ([N₂][H₂]) / ([NH₃])
- E. ([NH₃]²) / ([N₂]²[H₂])

**18** | 11.4.3 | C3 | kunci B
Diketahui reaksi: 2SO₂(g) + O₂(g) ⇌ 2SO₃(g). Bentuk persamaan Kc yang tepat adalah ....
- A. ([SO₂]²[O₂]) / ([SO₃]²)
- B. ([SO₃]²) / ([SO₂]²[O₂])
- C. ([SO₃]) / ([SO₂][O₂])
- D. ([SO₂][O₂]) / ([SO₃])
- E. ([SO₃]²) / ([SO₂][O₂]²)

**19** | 11.4.3 | C3 | kunci C
Dalam wadah berlangsung H₂(g) + I₂(g) ⇌ 2HI(g). Pada keadaan setimbang [H₂] = 0,2 M, [I₂] = 0,2 M, dan [HI] = 0,8 M. Nilai Kc adalah ....
- A. 4
- B. 8
- C. 16
- D. 20
- E. 32

**20** | 11.4.3 | C3 | kunci B
Diketahui Reaksi I: A(g) + B(g) ⇌ C(g), dengan Kc = K. Reaksi II: 2A(g) + 2B(g) ⇌ 2C(g). Hubungan Kc reaksi II terhadap reaksi I adalah ....
- A. 2K
- B. K²
- C. K/2
- D. √K
- E. K

**21** | 11.4.3 | C3 | kunci C
Dalam wadah berlangsung A₂(g) + B₂(g) ⇌ 2AB(g). Pada keadaan setimbang [A₂] = 0,4 M, [B₂] = 0,2 M, dan [AB] = 0,8 M. Nilai Kc adalah ....
- A. 2
- B. 4
- C. 8
- D. 12
- E. 16

**22** | 11.4.3 | C3 | kunci C
Perhatikan reaksi N₂O₄(g) ⇌ 2NO₂(g). Jika [N₂O₄] = 0,5 M dan [NO₂] = 1 M pada keadaan setimbang, nilai Kc adalah ....
- A. 0,5
- B. 1
- C. 2
- D. 4
- E. 8

**23** | 11.4.3 | C3 | kunci D
Diketahui reaksi 2A(g) ⇌ B(g). Pada keadaan setimbang [A] = 0,5 M dan [B] = 0,2 M. Nilai Kc adalah ....
- A. 0,2
- B. 0,4
- C. 0,5
- D. 0,8
- E. 1,0

**24** | 11.4.3 | C5 | kunci C
Perhatikan reaksi H₂(g) + I₂(g) ⇌ 2HI(g). Seorang siswa menuliskan Kc = [H₂][I₂] / [HI]². Penilaian yang tepat adalah ....
- A. Benar, karena konsentrasi pereaksi selalu berada di pembilang
- B. Benar, karena koefisien reaksi tidak memengaruhi Kc
- C. Salah, karena konsentrasi produk seharusnya berada di pembilang
- D. Salah, karena semua konsentrasi harus dipangkatkan dua
- E. Benar, karena konsentrasi produk dan pereaksi dapat ditukar

**25** | 11.4.4 | C3 | kunci B
Perhatikan reaksi N₂(g) + 3H₂(g) ⇌ 2NH₃(g). Persamaan Kp yang benar adalah ....
- A. (PN₂ × PH₂³) / (PNH₃²)
- B. (PNH₃²) / (PN₂ × PH₂³)
- C. (PNH₃) / (PN₂ × PH₂)
- D. (PN₂ × PH₂) / (PNH₃)
- E. (PNH₃²) / (PN₂² × PH₂³)

**26** | 11.4.4 | C3 | kunci B
Diketahui reaksi 2SO₂(g) + O₂(g) ⇌ 2SO₃(g). Bentuk persamaan Kp yang tepat adalah ....
- A. (PSO₂² × PO₂) / (PSO₃²)
- B. (PSO₃²) / (PSO₂² × PO₂)
- C. (PSO₃) / (PSO₂ × PO₂)
- D. (PSO₂ × PO₂) / (PSO₃)
- E. (PSO₃²) / (PSO₂ × PO₂²)

**27** | 11.4.4 | C3 | kunci B
Perhatikan reaksi H₂(g) + I₂(g) ⇌ 2HI(g). Persamaan untuk menentukan Kp adalah ....
- A. (PH₂ × PI₂) / (PHI²)
- B. (PHI²) / (PH₂ × PI₂)
- C. (PHI) / (PH₂ × PI₂)
- D. (PH₂ × PI₂) / (PHI)
- E. (PHI²) / (PH₂² × PI₂²)

**28** | 11.4.4 | C3 | kunci D
Dalam reaksi H₂(g) + I₂(g) ⇌ 2HI(g), tekanan parsial H₂ = 0,2 atm, I₂ = 0,2 atm, dan HI = 0,8 atm. Nilai Kp adalah ....
- A. 4
- B. 8
- C. 12
- D. 16
- E. 20

**29** | 11.4.4 | C3 | kunci C
Perhatikan reaksi N₂O₄(g) ⇌ 2NO₂(g). Jika tekanan parsial N₂O₄ = 0,25 atm dan NO₂ = 0,5 atm, nilai Kp adalah ....
- A. 0,25
- B. 0,5
- C. 1
- D. 2
- E. 4

**30** | 11.4.4 | C3 | kunci D
Diketahui reaksi 2A(g) ⇌ B(g). Pada keadaan setimbang, tekanan parsial A = 0,5 atm dan B = 0,2 atm. Nilai Kp adalah ....
- A. 0,2
- B. 0,4
- C. 0,6
- D. 0,8
- E. 1,0

**31** | 11.4.4 | C3 | kunci C
Perhatikan reaksi 2A(g) + B(g) ⇌ 2C(g). Pada keadaan setimbang P(A) = 0,2 atm, P(B) = 0,5 atm, dan P(C) = 0,4 atm. Nilai Kp adalah ....
- A. 2
- B. 4
- C. 8
- D. 10
- E. 16

**32** | 11.4.5 | C3 | kunci B
Perhatikan reaksi N₂(g) + 3H₂(g) ⇌ 2NH₃(g). Jika konsentrasi H₂ ditambah, sistem akan merespons dengan cara ....
- A. Menggeser kesetimbangan ke kiri
- B. Menggeser kesetimbangan ke kanan
- C. Menghentikan reaksi pembentukan NH₃
- D. Mengurangi laju reaksi maju hingga nol
- E. Tidak mengalami perubahan

**33** | 11.4.5 | C3 | kunci B
Pada reaksi 2SO₂(g) + O₂(g) ⇌ 2SO₃(g), jika sebagian SO₃ dikeluarkan dari sistem, kesetimbangan akan bergeser ....
- A. Ke kiri, untuk membentuk SO₂ dan O₂
- B. Ke kanan, untuk menghasilkan kembali SO₃
- C. Tidak mengalami pergeseran
- D. Ke kiri, karena jumlah produk berkurang
- E. Reaksi berhenti sementara

**34** | 11.4.5 | C6 | kunci B
Dalam suatu sistem reaksi, gas amonia (NH₃) terbentuk melalui reaksi kesetimbangan berikut: N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + kalor. Strategi paling tepat untuk meningkatkan jumlah NH₃ berdasarkan prinsip Le Chatelier adalah ....
- A. Menaikkan suhu, menurunkan tekanan, dan menambahkan NH₃.
- B. Menurunkan suhu, meningkatkan tekanan, dan mengeluarkan NH₃ yang terbentuk.
- C. Menaikkan suhu, meningkatkan tekanan, dan mengeluarkan N₂.
- D. Menurunkan tekanan, meningkatkan suhu, dan menambahkan NH₃.
- E. Menaikkan suhu, memperbesar volume, dan mengurangi H₂.

**35** | 11.4.5 | C5 | kunci C
Perhatikan reaksi 2NO₂(g) ⇌ N₂O₄(g) + kalor. Seorang siswa menyatakan bahwa peningkatan suhu akan memperbanyak N₂O₄ pada keadaan setimbang. Penilaian yang tepat adalah ....
- A. Benar, karena peningkatan suhu selalu memperbanyak produk
- B. Benar, karena reaksi ke kanan membutuhkan kalor
- C. Salah, karena peningkatan suhu menggeser kesetimbangan ke kiri
- D. Salah, karena suhu tidak memengaruhi kesetimbangan
- E. Benar, karena peningkatan suhu menurunkan energi sistem

**36** | 11.4.5 | C3 | kunci C
Perhatikan reaksi H₂(g) + I₂(g) ⇌ 2HI(g). Jika volume wadah diperbesar pada suhu tetap, pengaruhnya terhadap posisi kesetimbangan adalah ....
- A. Bergeser ke kanan karena jumlah mol gas di kanan lebih banyak.
- B. Bergeser ke kiri karena jumlah mol gas di kiri lebih banyak.
- C. Tidak mengalami pergeseran karena jumlah mol gas pada kedua sisi reaksi sama.
- D. Bergeser ke kanan karena tekanan sistem meningkat.
- E. Bergeser ke kiri karena konsentrasi HI bertambah.

**37** | 11.4.5 | C3 | kunci B
Perhatikan reaksi kesetimbangan berikut:, N₂(g) + 3H₂(g) ⇌ 2NH₃(g) + kalor. Kombinasi tindakan yang paling sesuai untuk memperoleh NH₃ lebih banyak adalah ....
- A. Menaikkan suhu dan menurunkan tekanan
- B. Menurunkan suhu dan menaikkan tekanan
- C. Menaikkan suhu dan menaikkan tekanan
- D. Menurunkan suhu dan menurunkan tekanan
- E. Menambah NH₃ dan menaikkan suhu

**38** | 11.4.5 | C4 | kunci B
Perhatikan reaksi 2SO₂(g) + O₂(g) ⇌ 2SO₃(g) + kalor. Untuk meningkatkan pembentukan SO₃, siswa mengusulkan penurunan suhu dan peningkatan tekanan. Analisis yang tepat adalah ....
- A. Kedua tindakan menggeser kesetimbangan ke kiri
- B. Kedua tindakan menggeser kesetimbangan ke kanan
- C. Penurunan suhu menggeser ke kiri, sedangkan kenaikan tekanan menggeser ke kanan
- D. Penurunan suhu menggeser ke kanan, sedangkan kenaikan tekanan tidak memengaruhi arah pergeseran
- E. Kedua tindakan tidak memengaruhi kesetimbangan

**39** | 11.4.5 | C2 | kunci B
Dalam suatu sistem kesetimbangan, perubahan konsentrasi salah satu zat menyebabkan sistem bergeser untuk mengurangi pengaruh perubahan tersebut. Kesimpulan yang paling tepat berdasarkan prinsip Le Chatelier adalah ....
- A. Sistem kesetimbangan selalu bergeser ke arah pereaksi
- B. Sistem kesetimbangan berusaha menentang perubahan yang diberikan
- C. Sistem kesetimbangan akan menghentikan seluruh reaksi
- D. Sistem kesetimbangan selalu menghasilkan jumlah produk yang sama
- E. Sistem kesetimbangan tidak dipengaruhi perubahan konsentrasi

**40** | 11.4.5 | C6 | kunci B
Perhatikan reaksi kesetimbangan berikut: A(g) + B(g) ⇌ C(g) + kalor Suatu sistem reaksi digunakan untuk menghasilkan produk C. Rancangan tindakan yang paling tepat untuk meningkatkan pembentukan C dengan mempertimbangkan suhu dan konsentrasi adalah ....
- A. Menaikkan suhu, menambahkan C, dan mengurangi A.
- B. Menurunkan suhu, menambahkan A, dan mengeluarkan C yang terbentuk.
- C. Menaikkan suhu, menambahkan B, dan mengeluarkan A.
- D. Menurunkan suhu, menambahkan C, dan mengurangi B.
- E. Menaikkan suhu, mengurangi A, dan menambahkan C.

## Lampiran C. Instrumen [P]
Skala validasi: 4 Sangat Baik, 3 Baik, 2 Kurang Baik, 1 Tidak Baik. Kesimpulan: layak tanpa revisi / dengan revisi / belum layak. Identitas validator: nama, NIP, tanggal; ada kolom komentar.

### Ahli materi (27)
Kesesuaian: 1 sesuai CP; 2 sesuai TP; 3 sesuai ATP kelas XI; 4 mencakup konsep penting; 5 sesuai perkembangan siswa; 6 konsep dan prinsip benar; 7 contoh dan penerapan sesuai konsep.
Penyajian: 8 sistematis; 9 urutan memudahkan; 10 penjelasan jelas; 11 bahasa sesuai kaidah; 12 gambar/tabel/ilustrasi mendukung; 13 contoh soal dengan penyelesaian tepat; 14 ada latihan penguat.
Pembelajaran: 15 mendukung tujuan; 16 LKPD sesuai materi; 17 kegiatan LKPD mendorong pemahaman; 18 latihan sesuai materi; 19 evaluasi sesuai tujuan; 20 tingkat kesulitan sesuai; 21 materi, LKPD, latihan, evaluasi, Tanya AI saling mendukung.
Gemini: 22 Tanya AI terintegrasi dengan materi; 23 respons sesuai konsep; 24 bahasa jelas; 25 langkah penyelesaian runtut; 26 respons sesuai materi dan tujuan; 27 membantu saat kesulitan.

### Ahli media (26)
Tampilan: 1 halaman awal menarik; 2 warna nyaman; 3 konsisten; 4 gambar sesuai materi; 5 tata letak baik.
Desain: 6 sesuai karakter siswa XI; 7 huruf mudah dibaca; 8 ikon sesuai fungsi; 9 halaman materi/LKPD/latihan/evaluasi teratur; 10 nyaman untuk belajar.
Navigasi: 11 petunjuk jelas; 12 tombol berfungsi; 13 menu dan fitur mudah ditemukan; 14 perpindahan halaman baik; 15 struktur menu memudahkan.
Keterbacaan: 16 teks jelas; 17 ukuran dan jarak baris; 18 kontras; 19 gambar dan tabel jelas.
Penggunaan: 20 mudah diakses; 21 materi, LKPD, latihan, evaluasi berfungsi.
Gemini: 22 Tanya AI terintegrasi; 23 tombol mudah ditemukan; 24 kolom pertanyaan mudah dipakai; 25 menampilkan respons; 26 respons teratur dan terbaca.

### Angket siswa (SS=4, S=3, TS=2, STS=1)
Tampilan: 1 tampilan menarik; 2 warna nyaman; 3 tulisan mudah dibaca; 4 gambar membantu pemahaman.
Penyajian: 5 materi sistematis; 6 penjelasan mudah dipahami; 7 contoh soal membantu; 8 LKPD membantu; 9 latihan mengukur pemahaman; 10 evaluasi sesuai materi.
Kemudahan: 11 petunjuk mudah dipahami; 12 menu dan tombol mudah; 13 materi dan fitur mudah ditemukan; 14 membantu belajar kimia.
Tanya AI: 15 mudah bertanya; 16 memberi penjelasan tambahan; 17 membantu memahami langkah; 18 melengkapi belajar.
Isian: bagian paling membantu; kesulitan; saran.

Catatan: butir di atas diringkas. Sebelum divalidasi, salin redaksi persis dari Lampiran 5-8 proposal.

## Lampiran D. Modul ajar (ringkas) [P]
6 JP = 3 × 90 menit, model PBL. P1: konsep dasar (LKPD 1). P2: Kc dan Kp (LKPD 2). P3: pergeseran dan Le Chatelier, industri amonia (LKPD 3).
Refleksi siswa: (1) pengetahuan baru apa? (2) materi termudah? (3) materi yang masih sulit? (4) apakah Tanya AI membantu?
Pertanyaan pemantik: mengapa reaksi tidak selalu habis; mengapa suhu dan tekanan memengaruhi posisi kesetimbangan; cara menentukan tetapan dari data.
