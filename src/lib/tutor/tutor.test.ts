import { describe, expect, it } from "vitest";
import {
  normalizeChemLatex,
  splitBlockMathSegments,
  tokenizeInline,
} from "@/components/tutor/chem-message-renderer";
import { buildChemPrompt, getTutorProvider } from "./adapters";
import { extractAssistantText } from "./ai-client";
import { evaluateStudentQuota, getQuotaConfigForRole } from "./rate-limit";
import {
  cleanSessionPreviewTitle,
  encodePageSlugWithSession,
  groupLogsIntoSessions,
  parseSessionFromPageSlug,
} from "./sessions";
import { CHEM_SYSTEM_PROMPT, TANYA_CHEM_BUTTON_TEXT } from "./types";

describe("Tanya CHEM TutorProvider (mock & gemini-link)", () => {
  it("memakai teks tombol persis sesuai spesifikasi", () => {
    expect(TANYA_CHEM_BUTTON_TEXT).toBe(
      "Kamu kurang mengerti? Yuk, tanya CHEM!"
    );
  });

  it("menyertakan system prompt CHEM dan konteks halaman di gemini-link", () => {
    const provider = getTutorProvider("gemini-link");
    const res = provider.prepare({
      pageContext: "Materi 2: Tetapan Kesetimbangan Konsentrasi (Kc)",
      question: "Bagaimana menghitung Kc dari konsentrasi setimbang?",
    });

    expect(res.mode).toBe("gemini-link");
    expect(res.preparedPrompt).toContain(CHEM_SYSTEM_PROMPT);
    expect(res.preparedPrompt).toContain(
      "Materi 2: Tetapan Kesetimbangan Konsentrasi (Kc)"
    );
    expect(res.externalUrl).toMatch(/^https:\/\//);
  });

  it("memberikan panduan bertahap untuk soal hitungan di adapter mock", () => {
    const provider = getTutorProvider("mock");
    const res = provider.prepare({
      pageContext: "LKPD 2: Menghitung Kc dan Kp",
      question: "Hitung nilai Kc jika [HI] = 0,8 M",
    });

    expect(res.mode).toBe("mock");
    expect(res.mockAnswer).toContain("Diketahui");
    expect(res.mockAnswer).toContain("Substitusi");
    expect(res.mockAnswer).toContain("Perhitungan");
    expect(
      buildChemPrompt({ pageContext: "Kc", question: "Tes" })
    ).toContain("Konteks halaman: Kc");
  });
});

describe("Kuota pertanyaan Tanya CHEM per siswa (tanpa batas per jam)", () => {
  const studentConfig = { quotaLimit: 25 };

  it("mengizinkan pertanyaan selama kuota siswa masih tersedia", () => {
    const first = evaluateStudentQuota(0, studentConfig);
    expect(first.allowed).toBe(true);
    expect(first.quotaRemaining).toBe(25);
    expect(first.quotaUsed).toBe(0);

    const mid = evaluateStudentQuota(12, studentConfig);
    expect(mid.allowed).toBe(true);
    expect(mid.quotaRemaining).toBe(13);
    expect(mid.quotaUsed).toBe(12);
  });

  it("menolak pertanyaan baru saat kuota siswa sudah habis, dengan pesan bahwa histori tetap dapat dibuka", () => {
    const exhausted = evaluateStudentQuota(25, studentConfig);
    expect(exhausted.allowed).toBe(false);
    expect(exhausted.quotaRemaining).toBe(0);
    expect(exhausted.reason).toContain("Riwayat Tanya");
  });

  it("memberikan kuota pengujian lebih besar untuk admin & validator dibanding siswa", () => {
    const siswa = getQuotaConfigForRole("siswa");
    const admin = getQuotaConfigForRole("admin");
    expect(admin.quotaLimit).toBeGreaterThan(siswa.quotaLimit);
  });
});

describe("Ekstraksi teks respons OpenAI-compatible AI gateway", () => {
  it("mengekstrak string message.content secara bersih", () => {
    expect(
      extractAssistantText({
        choices: [{ message: { content: "  Langkah 1: Diketahui...  " } }],
      })
    ).toBe("Langkah 1: Diketahui...");

    expect(
      extractAssistantText({
        choices: [{ message: { content: "" } }],
      })
    ).toBeNull();
  });
});

describe("Parser Markdown & KaTeX rumus kimia pada Tanya CHEM", () => {
  it("mengenali inline math ($K_c$, $K_p$) dan teks tebal (**Kesetimbangan Kimia**)", () => {
    const sample =
      "Topik **Kesetimbangan Kimia** membahas ($K_c$ dan $K_p$).";
    const tokens = tokenizeInline(sample);

    expect(
      tokens.some((t) => t.kind === "bold" && t.value === "Kesetimbangan Kimia")
    ).toBe(true);
    const mathTokens = tokens.filter((t) => t.kind === "math-inline");
    expect(mathTokens).toHaveLength(2);
    expect(mathTokens[0]).toEqual({ kind: "math-inline", tex: "K_c" });
    expect(mathTokens[1]).toEqual({ kind: "math-inline", tex: "K_p" });
  });

  it("memisahkan blok rumus $$...$$ dan menormalkan makro kimia \\ce{...}", () => {
    const sample = [
      "Persamaan tetapan kesetimbangan:",
      "$$K_c = \\frac{[\\mathrm{HI}]^2}{[\\mathrm{H_2}][\\mathrm{I_2}]}$$",
      "Untuk reaksi $\\ce{N2 + 3H2 <=> 2NH3}$.",
    ].join("\n");

    const segments = splitBlockMathSegments(sample);
    expect(segments).toHaveLength(3);
    expect(segments[1]).toEqual({
      type: "math-block",
      tex: "K_c = \\frac{[\\mathrm{HI}]^2}{[\\mathrm{H_2}][\\mathrm{I_2}]}",
    });

    const normalized = normalizeChemLatex("\\ce{N2 + 3H2 <=> 2NH3}");
    expect(normalized).toContain("\\rightleftharpoons");
    expect(normalized).toContain("N_{2}");
    expect(normalized).toContain("NH_{3}");
  });
});

describe("Pengelompokan riwayat Tanya CHEM per sesi percakapan", () => {
  it("menggabungkan pesan dengan sessionId yang sama serta menggabungkan log lama berdekatan menjadi 1 sesi", () => {
    const encoded = encodePageSlugWithSession(
      "sesi-abc123",
      "Materi 2: Tetapan Kc"
    );
    expect(parseSessionFromPageSlug(encoded)).toEqual({
      sessionId: "sesi-abc123",
      pageContext: "Materi 2: Tetapan Kc",
    });

    const rows = [
      // 3 pesan lama tanpa tag sesi di Materi 1 dalam rentang 3 menit -> harus jadi 1 sesi!
      {
        id: "old-1",
        page_slug: "Materi 1: Konsep Dasar",
        question: "halo",
        answer: "Halo!",
        reported: false,
        created_at: "2026-12-23T08:34:00.000Z",
      },
      {
        id: "old-2",
        page_slug: "Materi 1: Konsep Dasar",
        question: "apa $K_c$, $K_p$?",
        answer: "Penjelasan Kc dan Kp...",
        reported: false,
        created_at: "2026-12-23T08:36:00.000Z",
      },
      {
        id: "old-3",
        page_slug: "Materi 1: Konsep Dasar",
        question: "kalau diberi katalis bagaimana?",
        answer: "Katalis tidak menggeser...",
        reported: false,
        created_at: "2026-12-23T08:37:00.000Z",
      },
      // 2 pesan baru dalam sesi eksplisit sesi-abc123
      {
        id: "new-1",
        page_slug: encoded,
        question: "Mengapa zat padat tidak masuk $K_c$?",
        answer: "Karena konsentrasinya tetap.",
        reported: false,
        created_at: "2026-12-23T09:00:00.000Z",
      },
      {
        id: "new-2",
        page_slug: encoded,
        question: "Contoh reaksinya apa?",
        answer: "CaCO3(s) ⇌ CaO(s) + CO2(g)",
        reported: false,
        created_at: "2026-12-23T09:02:00.000Z",
      },
    ];

    const sessions = groupLogsIntoSessions(rows);
    expect(sessions).toHaveLength(2);

    // Sesi terbaru di urutan pertama (2 pesan)
    expect(sessions[0].sessionId).toBe("sesi-abc123");
    expect(sessions[0].messages).toHaveLength(2);
    expect(sessions[0].title).toBe("Mengapa zat padat tidak masuk Kc?");

    // 3 pesan lama bergabung menjadi 1 sesi utuh, dan judul melewati sapaan 'halo' serta membersihkan '$K_c$'
    expect(sessions[1].messages).toHaveLength(3);
    expect(sessions[1].title).toBe("apa Kc, Kp?");
    expect(cleanSessionPreviewTitle("Hitung $\\Delta n$ pada $K_p$")).toBe(
      "Hitung Δn pada Kp"
    );
  });
});
