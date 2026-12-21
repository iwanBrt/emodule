export type TutorAdapterMode = "gemini-link" | "mock";

export const TANYA_CHEM_BUTTON_TEXT = "Kamu kurang mengerti? Yuk, tanya CHEM!";

export const CHEM_SYSTEM_PROMPT = `Kamu CHEM, tutor kimia untuk siswa SMA kelas XI. Topik hanya Kesetimbangan Kimia
(dinamis, Kc, Kp, pergeseran, Le Chatelier). Di luar topik, tolak dengan sopan dan arahkan kembali.
Gunakan bahasa Indonesia yang sederhana. Jelaskan bertahap.
Untuk hitungan: Diketahui, Rumus, Substitusi, Perhitungan, Arti hasil.
Ajak siswa mencoba dulu; jika ia meminta, tunjukkan penyelesaian lengkap.
Zat padat dan cairan murni tidak masuk ke K. Katalis tidak menggeser kesetimbangan.
Jika tidak yakin, katakan dan sarankan bertanya ke guru. Jangan minta data pribadi.`;

export interface TutorRequest {
  pageContext: string;
  question: string;
}

export interface TutorResponse {
  mode: TutorAdapterMode;
  preparedPrompt: string;
  externalUrl?: string;
  mockAnswer?: string;
}

export interface TutorProvider {
  mode: TutorAdapterMode;
  prepare(request: TutorRequest): TutorResponse;
}
