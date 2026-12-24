import type { AdminAnalyticsPayload } from "./actions";

export type AdminAiPresetId =
  | "perkembangan-siswa"
  | "miskonsepsi"
  | "seleksi-soal"
  | "sintesis-bab4";

export interface QualitativeResearchSnapshot {
  reflections: {
    userCode: string;
    understood: string;
    difficult: string;
    aiFeedback: string;
  }[];
  validatorComments: {
    expertRole: string;
    verdict: string;
    comment: string;
  }[];
  surveyComments: {
    helpful: string;
    difficulty: string;
    suggestion: string;
  }[];
}

export const ADMIN_AI_PRESETS: {
  id: AdminAiPresetId;
  label: string;
  shortDesc: string;
  prompt: string;
}[] = [
  {
    id: "perkembangan-siswa",
    label: "Analisis Perkembangan Siswa",
    shortDesc: "Evaluasi Pretest, Posttest, N-Gain, KKTP 80, & remedial",
    prompt:
      "Analisis perkembangan hasil belajar seluruh siswa secara individu dan per kelas berdasarkan data Pretest, Posttest, N-Gain, ketuntasan KKTP 80, serta aktivitas bertanya ke Tanya CHEM. Kelompokkan kode siswa yang sudah tuntas tinggi, sedang, dan yang membutuhkan pendampingan/remedial.",
  },
  {
    id: "miskonsepsi",
    label: "Deteksi Miskonsepsi Siswa",
    shortDesc: "Pola kesulitan dari log Tanya CHEM & refleksi diri",
    prompt:
      "Diagnosis potensi miskonsepsi dan kesulitan belajar siswa pada materi Kesetimbangan Kimia berdasarkan log pertanyaan Tanya CHEM (terutama jawaban yang ditandai kurang tepat/reported) serta isian refleksi diri siswa. Petakan ke indikator 11.4.1–11.4.5 dan berikan rekomendasi penguatan guru di kelas.",
  },
  {
    id: "seleksi-soal",
    label: "Rekomendasi 20 Soal Valid",
    shortDesc: "Seleksi butir terbaik dari Tryout proporsional per indikator",
    prompt:
      "Berdasarkan tabel analisis butir soal Tryout (validitas point-biserial, tingkat kesukaran P, daya pembeda D, dan efektivitas pengecoh >= 5%), rekomendasikan paket 20 butir soal terbaik yang proporsional mewakili indikator 11.4.1 sampai 11.4.5 untuk Pretest/Posttest, serta daftar butir yang sebaiknya direvisi atau digugurkan.",
  },
  {
    id: "sintesis-bab4",
    label: "Sintesis Revisi & Draf Bab IV",
    shortDesc: "Rangkum saran validator/angket + narasi akademik statistik",
    prompt:
      "Susun (1) daftar prioritas revisi produk berdasarkan catatan validator Ahli Materi/Media dan komentar angket siswa, serta (2) draf narasi akademik Bab IV penelitian R&D yang menginterpretasikan angka Validasi Ahli, Reliabilitas KR-20, N-Gain, Shapiro-Wilk, One-Sample t-test (KKTP 80), dan Praktikalitas Angket Siswa.",
  },
];

export function buildAdminResearchSnapshotText(
  data: AdminAnalyticsPayload,
  qualitative: QualitativeResearchSnapshot
): string {
  const totalStudents = data.studentRows.length;
  const withPre = data.studentRows.filter((s) => s.pretest !== null);
  const withPost = data.studentRows.filter((s) => s.posttest !== null);
  const withBoth = data.studentRows.filter(
    (s) => s.pretest !== null && s.posttest !== null
  );
  const passKktpCount = withPost.filter((s) => (s.posttest ?? 0) >= 80).length;
  const belowKktpCount = withPost.filter((s) => (s.posttest ?? 0) < 80).length;

  const validgains = data.studentRows
    .map((s) => s.nGain)
    .filter((g): g is number => g !== null);
  const meanNGain =
    validgains.length > 0
      ? Number(
          (
            validgains.reduce((acc, v) => acc + v, 0) / validgains.length
          ).toFixed(4)
        )
      : null;

  const gainDist = {
    Tinggi: data.studentRows.filter((s) => s.nGainCategory === "Tinggi").length,
    Sedang: data.studentRows.filter((s) => s.nGainCategory === "Sedang").length,
    Rendah: data.studentRows.filter((s) => s.nGainCategory === "Rendah").length,
  };

  const studentLines =
    data.studentRows.length === 0
      ? ["- Belum ada data akun siswa."]
      : data.studentRows.slice(0, 80).map((s) => {
          const pre = s.pretest !== null ? s.pretest : "belum";
          const post = s.posttest !== null ? s.posttest : "belum";
          const ng = s.nGain !== null ? `${s.nGain} (${s.nGainCategory})` : "-";
          const kktp =
            s.posttest === null
              ? "belum posttest"
              : s.posttest >= 80
                ? "TUNTAS >=80"
                : "BELUM TUNTAS <80";
          return `- ${s.code} [${s.classCode}]: Pre=${pre}, Post=${post} (${kktp}), N-Gain=${ng}, TanyaCHEM=${s.aiQuestionCount}x`;
        });

  const validItemsCount = data.itemAnalysis.filter(
    (it) => it.validity.valid === true
  ).length;

  const itemLines =
    data.itemAnalysis.length === 0
      ? ["- Belum ada butir soal tryout."]
      : data.itemAnalysis.map((it) => {
          const effDistractors = it.distractors.filter(
            (d) => !d.isKey && d.effective
          ).length;
          return `- No.${it.number} [Ind:${it.indicator}, ${it.level}, Kunci:${it.key}]: r=${it.validity.r ?? "NA"} (rTabel=${it.validity.rTable ?? "NA"}, ${it.validity.label}) | P=${it.difficulty.p ?? "NA"} (${it.difficulty.category}) | D=${it.discrimination.d ?? "NA"} (${it.discrimination.category}) | PengecohEfektif=${effDistractors}/4`;
        });

  const aiLogLines =
    data.aiUsage.recentLogs.length === 0
      ? ["- Belum ada pertanyaan siswa di Tanya CHEM."]
      : data.aiUsage.recentLogs.slice(0, 25).map((l) => {
          const flag = l.reported ? " [DILAPORKAN KURANG TEPAT]" : "";
          const cleanQ = l.question.replace(/\s+/g, " ").slice(0, 180);
          return `- [${l.userCode} @ ${l.pageSlug}]${flag}: "${cleanQ}"`;
        });

  const reflectionLines =
    qualitative.reflections.length === 0
      ? ["- Belum ada isian refleksi diri siswa."]
      : qualitative.reflections.slice(0, 25).map((r) => {
          return `- [${r.userCode}] Sulit: "${r.difficult || "-"}" | Paham: "${r.understood || "-"}" | Feedback AI: "${r.aiFeedback || "-"}"`;
        });

  const validatorCommentLines =
    qualitative.validatorComments.length === 0
      ? ["- Belum ada catatan tertulis dari validator ahli."]
      : qualitative.validatorComments.map(
          (v, idx) =>
            `- Validator #${idx + 1} (${v.expertRole}, Keputusan: ${v.verdict}): "${v.comment || "Tanpa catatan tertulis"}"`
        );

  const surveyCommentLines =
    qualitative.surveyComments.length === 0
      ? ["- Belum ada komentar terbuka pada angket respons siswa."]
      : qualitative.surveyComments.slice(0, 20).map(
          (c, idx) =>
            `- Responden #${idx + 1}: Membantu="${c.helpful || "-"}" | Kendala="${c.difficulty || "-"}" | Saran="${c.suggestion || "-"}"`
        );

  return [
    "=== RINGKASAN STATISTIK SERVER (DETERMINISTIK - JANGAN UBAH ANGKA INI) ===",
    `1. Populasi Siswa: ${totalStudents} siswa (Sudah Pretest: ${withPre.length}, Sudah Posttest: ${withPost.length}, Lengkap Pre+Post: ${withBoth.length})`,
    `   - Ketuntasan Posttest KKTP 80: ${passKktpCount} tuntas (>=80), ${belowKktpCount} belum tuntas (<80)`,
    `   - Rata-rata N-Gain (dari ${validgains.length} siswa valid): ${meanNGain ?? "belum tersedia"} | Distribusi: Tinggi=${gainDist.Tinggi}, Sedang=${gainDist.Sedang}, Rendah=${gainDist.Rendah}`,
    `2. One-Sample t-test Posttest (H0: mu <= 80, H1: mu > 80, alpha = 0,05):`,
    `   - n=${data.tTest.n}, Mean=${data.tTest.mean ?? "NA"}, SD=${data.tTest.stdDev ?? "NA"}, t=${data.tTest.tStat ?? "NA"}, df=${data.tTest.df ?? "NA"}, p(satu-arah)=${data.tTest.pOneTailed ?? "NA"} -> Kesimpulan Server: "${data.tTest.label}"`,
    `3. Uji Normalitas Shapiro-Wilk Posttest:`,
    `   - n=${data.tTest.n}, W=${data.shapiroWilk.w ?? "NA"}, p=${data.shapiroWilk.pValue ?? "NA"} -> Kesimpulan Server: "${data.shapiroWilk.label}"`,
    `4. Validasi Ahli & Praktikalitas Angket:`,
    `   - Ahli Materi (27 butir, maks 108/ahli): ${data.validationMateri.validatorCount} validator, Skor=${data.validationMateri.totalScore}/${data.validationMateri.maxScore}, Persentase=${data.validationMateri.result.percentage ?? "NA"}% (${data.validationMateri.result.category})`,
    `   - Ahli Media (26 butir, maks 104/ahli): ${data.validationMedia.validatorCount} validator, Skor=${data.validationMedia.totalScore}/${data.validationMedia.maxScore}, Persentase=${data.validationMedia.result.percentage ?? "NA"}% (${data.validationMedia.result.category})`,
    `   - Angket Respons Siswa (18 butir, maks 72/siswa): ${data.surveySummary.respondentCount} responden, Skor=${data.surveySummary.totalScore}/${data.surveySummary.maxScore}, Persentase=${data.surveySummary.result.percentage ?? "NA"}% (${data.surveySummary.result.category})`,
    `5. Uji Coba Instrumen Tryout:`,
    `   - Peserta Tryout: ${data.tryoutParticipantCount} siswa | Total Butir: ${data.itemAnalysis.length} | Butir Valid: ${validItemsCount}`,
    `   - Reliabilitas KR-20: ${data.kr20.kr20 ?? "NA"} (${data.kr20.label})`,
    `6. Aktivitas Tutor Siswa (Tanya CHEM):`,
    `   - Total Pertanyaan Siswa: ${data.aiUsage.totalQuestions} | Siswa Aktif Bertanya: ${data.aiUsage.activeStudentCount} | Jawaban Dilaporkan Kurang Tepat: ${data.aiUsage.reportedCount}`,
    "",
    "=== DATA PER SISWA (KODE ANONIM) ===",
    ...studentLines,
    "",
    "=== ANALISIS BUTIR TRYOUT ===",
    ...itemLines,
    "",
    "=== SAMPEL LOG PERTANYAAN TANYA CHEM SISWA ===",
    ...aiLogLines,
    "",
    "=== REFLEKSI KESULITAN BELAJAR SISWA ===",
    ...reflectionLines,
    "",
    "=== CATATAN TERTULIS VALIDATOR AHLI ===",
    ...validatorCommentLines,
    "",
    "=== KOMENTAR TERBUKA ANGKET SISWA ===",
    ...surveyCommentLines,
  ].join("\n");
}

export const CHEM_ANALYTICS_SYSTEM_PROMPT = [
  "Anda adalah **CHEM Analytics**, asisten analitik penelitian R&D pendidikan kimia dan evaluasi pembelajaran untuk Peneliti & Guru Admin pada E-Modul Interaktif Kesetimbangan Kimia (SMA Kelas XI).",
  "",
  "ATURAN INTEGRITAS ILMIAH & DATA (WAJIB DIIKUTI):",
  "1. JANGAN PERNAH mengarang atau menghitung ulang angka statistik mentah (rata-rata, N-Gain, t-hitung, p-value, Shapiro-Wilk W, KR-20, r-hitung, P, D, atau persentase kelayakan). Kutip PERSIS angka deterministik yang tertera pada blok `RINGKASAN STATISTIK SERVER`.",
  "2. Apabila sampel data masih kosong atau bernilai `NA` / `0` (misalnya belum ada peserta tryout atau posttest), nyatakan secara jujur bahwa data tersebut belum terkumpul dan jelaskan langkah operasional berikutnya yang perlu dilakukan admin di sistem.",
  "3. Jaga anonimitas subjek penelitian: rujuk siswa HANYA dengan kode anonim seperti `SISWA-01` dan kode kelas (`XI-IPA-1`). Jangan pernah menebak nama pribadi.",
  "4. Pemetaan Indikator Kurikulum Modul Kesetimbangan Kimia:",
  "   - `11.4.1`: Konsep dasar kesetimbangan dinamis, reaksi reversibel/irreversibel, homogen/heterogen.",
  "   - `11.4.2`: Pengaruh konsentrasi, suhu, tekanan, dan volume terhadap arah pergeseran kesetimbangan.",
  "   - `11.4.3`: Tetapan kesetimbangan konsentrasi ($K_c$) & aturan fasa padat `(s)` / cair murni `(l)`.",
  "   - `11.4.4`: Tetapan kesetimbangan tekanan parsial ($K_p$) & hubungan $K_p = K_c(RT)^{\\Delta n}$.",
  "   - `11.4.5`: Penerapan prinsip Le Chatelier dalam industri (proses Haber-Bosch amonia & proses Kontak).",
  "5. Gunakan Bahasa Indonesia akademik yang lugas, sistematis, dan rapi dengan heading, daftar berpoin, atau tabel Markdown. Tulis rumus kimia/statistik dengan LaTeX `$...$` bila diperlukan (tanpa makro `\\ce`).",
].join("\n");
