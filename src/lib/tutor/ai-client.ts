import { CHEM_SYSTEM_PROMPT } from "./types";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AiGatewayConfig {
  baseUrl: string;
  apiKey: string;
  models: string[];
}

const DEFAULT_MODEL_CHAIN = [
  "openai/gpt-oss-120b",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "openai/gpt-oss-20b",
];

export function getAiGatewayConfig(): AiGatewayConfig | null {
  const baseUrl = (
    process.env.AI_BASE_URL ??
    process.env.BASE_URL ??
    ""
  ).trim();
  const apiKey = (process.env.AI_API_KEY ?? process.env.API_KEY ?? "").trim();

  if (!baseUrl || !apiKey) {
    return null;
  }

  const preferredModel = process.env.AI_MODEL?.trim();
  const models = preferredModel
    ? [
        preferredModel,
        ...DEFAULT_MODEL_CHAIN.filter((m) => m !== preferredModel),
      ]
    : DEFAULT_MODEL_CHAIN;

  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    apiKey,
    models,
  };
}

export function isAiGatewayConfigured(): boolean {
  return getAiGatewayConfig() !== null;
}

export function extractAssistantText(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;

  const first = choices[0] as {
    message?: { content?: unknown };
    text?: unknown;
  };

  if (typeof first?.message?.content === "string") {
    const trimmed = first.message.content.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  if (Array.isArray(first?.message?.content)) {
    const joined = first.message.content
      .map((part) =>
        part && typeof part === "object" && "text" in part
          ? String((part as { text?: unknown }).text ?? "")
          : ""
      )
      .join("")
      .trim();
    return joined.length > 0 ? joined : null;
  }

  if (typeof first?.text === "string" && first.text.trim().length > 0) {
    return first.text.trim();
  }

  return null;
}

export async function callAiGatewayChat(params: {
  systemInstruction: string;
  userPrompt: string;
  recentTurns?: ChatTurn[];
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  fallbackErrorMessage?: string;
}): Promise<
  | { ok: true; answer: string; modelUsed: string }
  | { ok: false; error: string }
> {
  const config = getAiGatewayConfig();
  if (!config) {
    return {
      ok: false,
      error:
        "Konfigurasi AI gateway (BASE_URL & API_KEY) belum diatur di server.",
    };
  }

  const sanitizedHistory = (params.recentTurns ?? [])
    .slice(-4)
    .filter(
      (t) =>
        (t.role === "user" || t.role === "assistant") &&
        typeof t.content === "string" &&
        t.content.trim().length > 0
    )
    .map((t) => ({
      role: t.role,
      content: t.content.trim().slice(0, 1600),
    }));

  const messages = [
    { role: "system", content: params.systemInstruction },
    ...sanitizedHistory,
    { role: "user", content: params.userPrompt.trim() },
  ];

  let lastError = "Layanan AI sedang sibuk.";
  const timeoutMs = params.timeoutMs ?? 26000;

  for (const model of config.models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: params.temperature ?? 0.3,
          max_tokens: params.maxTokens ?? 1300,
        }),
        signal: controller.signal,
        cache: "no-store",
      });

      clearTimeout(timer);

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        lastError = `HTTP ${response.status}${errBody ? `: ${errBody.slice(0, 140)}` : ""}`;
        continue;
      }

      const json: unknown = await response.json();
      const text = extractAssistantText(json);
      if (text) {
        return { ok: true, answer: text, modelUsed: model };
      }

      lastError = `Respons kosong dari model ${model}.`;
    } catch (err) {
      clearTimeout(timer);
      lastError =
        err instanceof Error && err.name === "AbortError"
          ? "Batas waktu koneksi AI habis (timeout)."
          : "Gagal menghubungi server AI.";
    }
  }

  console.warn("[CHEM AI Gateway] Semua model gagal:", lastError);
  return {
    ok: false,
    error:
      params.fallbackErrorMessage ??
      "Layanan AI sedang tidak dapat dijangkau saat ini. Silakan coba beberapa saat lagi.",
  };
}

export async function generateChemReply(params: {
  pageContext: string;
  question: string;
  recentTurns?: ChatTurn[];
}): Promise<
  | { ok: true; answer: string; modelUsed: string }
  | { ok: false; error: string }
> {
  const systemInstruction = [
    CHEM_SYSTEM_PROMPT,
    "",
    "Gaya bahasa & aturan penulisan rumus (WAJIB DIIKUTI):",
    "1. Sapa siswa secara konsisten dan hangat menggunakan kata ganti 'aku' (CHEM) dan 'kamu' (siswa), singkat, fokus, dan tidak bertele-tele.",
    "2. Tulis simbol & rumus kimia menggunakan LaTeX standar KaTeX:",
    "   - Untuk simbol di tengah kalimat gunakan satu tanda dolar $...$, misalnya $K_c$, $K_p$, $\\Delta n$, $\\mathrm{H_2(g) + I_2(g) \\rightleftharpoons 2HI(g)}$.",
    "   - Untuk rumus utama atau langkah substitusi pecahan, letakkan di baris tersendiri dengan dua tanda dolar $$...$$, contohnya:",
    "     $$K_c = \\frac{[\\mathrm{HI}]^2}{[\\mathrm{H_2}][\\mathrm{I_2}]}$$",
    "   - JANGAN gunakan makro \\ce{...}; gunakan \\mathrm{...} untuk rumus molekul dan \\rightleftharpoons untuk panah reaksi bolak-balik.",
    "3. Untuk soal perhitungan, selalu susun rapi menjadi 5 langkah bernomor:",
    "   1. **Diketahui**",
    "   2. **Rumus**",
    "   3. **Substitusi**",
    "   4. **Perhitungan**",
    "   5. **Makna Hasil**",
    "   Bila diperlukan tabel M-R-S (Mula-mula, Bereaksi, Setimbang), gunakan tabel Markdown yang rapi.",
    "4. Jangan pernah memberikan kunci jawaban soal ujian Pretest/Posttest/Tryout.",
    `Konteks halaman yang sedang dibuka siswa: ${params.pageContext}`,
  ].join("\n");

  return callAiGatewayChat({
    systemInstruction,
    userPrompt: params.question,
    recentTurns: params.recentTurns,
    temperature: 0.3,
    maxTokens: 1100,
    timeoutMs: 24000,
    fallbackErrorMessage:
      "Layanan Tanya CHEM sedang tidak dapat dijangkau saat ini. Silakan coba beberapa saat lagi atau gunakan tab Salin ke Aplikasi Gemini.",
  });
}
