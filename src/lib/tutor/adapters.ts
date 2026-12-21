import {
  CHEM_SYSTEM_PROMPT,
  type TutorAdapterMode,
  type TutorProvider,
  type TutorRequest,
  type TutorResponse,
} from "./types";

const DEFAULT_GEMINI_APP_URL = "https://gemini.google.com/app";

export function buildChemPrompt(request: TutorRequest): string {
  return [
    CHEM_SYSTEM_PROMPT,
    "",
    `Konteks halaman: ${request.pageContext}`,
    `Pertanyaan siswa: ${request.question.trim()}`,
  ].join("\n");
}

export const geminiLinkAdapter: TutorProvider = {
  mode: "gemini-link",
  prepare(request: TutorRequest): TutorResponse {
    const externalUrl =
      process.env.NEXT_PUBLIC_GEMINI_GEM_URL?.trim() || DEFAULT_GEMINI_APP_URL;

    return {
      mode: "gemini-link",
      preparedPrompt: buildChemPrompt(request),
      externalUrl,
    };
  },
};

export const mockTutorAdapter: TutorProvider = {
  mode: "mock",
  prepare(request: TutorRequest): TutorResponse {
    const q = request.question.trim();
    const isCalculation = /hitung|kc|kp|konsentrasi|tekanan|mol|atm|molar/i.test(
      q
    );

    const mockAnswer = isCalculation
      ? [
          "Mode Pengembangan (Mock CHEM) — tidak terhubung ke API eksternal.",
          "",
          `Konteks: ${request.pageContext}`,
          `Pertanyaan: "${q}"`,
          "",
          "Alur penyelesaian bertahap yang diikuti CHEM:",
          "1. Diketahui: tuliskan persamaan reaksi setara, fasa tiap zat (ingat: padat (s) dan cair murni (l) tidak masuk ke K), dan data konsentrasi/tekanan parsial.",
          "2. Konsep/Persamaan: tuliskan rumus Kc = [produk]^koefisien / [pereaksi]^koefisien atau Kp = (P produk)^koefisien / (P pereaksi)^koefisien, atau Kp = Kc(RT)^Δn.",
          "3. Substitusi: masukkan angka yang diketahui dengan teliti.",
          "4. Perhitungan: hitung langkah demi langkah.",
          "5. Penjelasan hasil: tafsirkan apakah kesetimbangan cenderung ke produk atau pereaksi.",
          "",
          "Coba tuliskan langkah 1 dan 2 terlebih dahulu. Jika masih ragu, gunakan mode Gemini Link atau tanyakan langsung kepada guru.",
        ].join("\n")
      : [
          "Mode Pengembangan (Mock CHEM) — tidak terhubung ke API eksternal.",
          "",
          `Konteks: ${request.pageContext}`,
          `Pertanyaan: "${q}"`,
          "",
          "Panduan singkat CHEM:",
          "- Kesetimbangan kimia bersifat dinamis: laju reaksi maju sama dengan laju reaksi balik pada sistem tertutup.",
          "- Zat padat murni (s) dan cairan murni (l) tidak dimasukkan ke dalam persamaan tetapan kesetimbangan.",
          "- Katalis mempercepat tercapainya kesetimbangan, tetapi tidak menggeser posisi kesetimbangan dan tidak mengubah nilai K.",
          "",
          "Gunakan mode Gemini Link untuk melanjutkan diskusi di aplikasi Gemini, atau diskusikan bersama guru di kelas.",
        ].join("\n");

    return {
      mode: "mock",
      preparedPrompt: buildChemPrompt(request),
      mockAnswer,
    };
  },
};

export function getTutorProvider(mode: TutorAdapterMode): TutorProvider {
  return mode === "mock" ? mockTutorAdapter : geminiLinkAdapter;
}
