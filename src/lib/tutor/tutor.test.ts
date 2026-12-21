import { describe, expect, it } from "vitest";
import { buildChemPrompt, getTutorProvider } from "./adapters";
import { CHEM_SYSTEM_PROMPT, TANYA_CHEM_BUTTON_TEXT } from "./types";

describe("Tanya CHEM TutorProvider (mock & gemini-link)", () => {
  it("memakai teks tombol persis sesuai spesifikasi", () => {
    expect(TANYA_CHEM_BUTTON_TEXT).toBe("Kamu kurang mengerti? Yuk, tanya CHEM!");
  });

  it("menyertakan system prompt CHEM dan konteks halaman di gemini-link", () => {
    const provider = getTutorProvider("gemini-link");
    const res = provider.prepare({
      pageContext: "Materi 2: Tetapan Kesetimbangan Konsentrasi (Kc)",
      question: "Bagaimana menghitung Kc dari konsentrasi setimbang?",
    });

    expect(res.mode).toBe("gemini-link");
    expect(res.preparedPrompt).toContain(CHEM_SYSTEM_PROMPT);
    expect(res.preparedPrompt).toContain("Materi 2: Tetapan Kesetimbangan Konsentrasi (Kc)");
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
    expect(buildChemPrompt({ pageContext: "Kc", question: "Tes" })).toContain("Konteks halaman: Kc");
  });
});
