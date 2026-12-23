export interface SessionLogItem {
  id: string;
  sessionId: string;
  pageSlug: string;
  question: string;
  answer: string;
  reported: boolean;
  createdAt: string;
}

export interface ChemChatSession {
  sessionId: string;
  title: string;
  pageSlug: string;
  startedAt: string;
  updatedAt: string;
  messages: SessionLogItem[];
}

const SESSION_PREFIX_REGEX = /^\[s:([a-zA-Z0-9_-]{4,36})\]\s*(.*)$/;
const LEGACY_GAP_MS = 30 * 60 * 1000; // 30 menit untuk menggabungkan log lama pada halaman yang sama
const TRIVIAL_GREETING_REGEX =
  /^(halo+|hai+|hi+|tes+|test+|p+|permisi|assalamualaikum|selamat\s+(pagi|siang|sore|malam))[!?. ]*$/i;

export function createChemSessionId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 7);
  return `${ts}-${rand}`;
}

export function encodePageSlugWithSession(
  sessionId: string,
  pageContext: string
): string {
  const cleanSession = sessionId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  const cleanContext =
    parseSessionFromPageSlug(pageContext).pageContext || "Umum";
  if (!cleanSession) {
    return cleanContext.slice(0, 140);
  }
  return `[s:${cleanSession}] ${cleanContext}`.slice(0, 160);
}

export function parseSessionFromPageSlug(rawPageSlug: string): {
  sessionId: string | null;
  pageContext: string;
} {
  const trimmed = (rawPageSlug ?? "").trim();
  const match = SESSION_PREFIX_REGEX.exec(trimmed);
  if (!match) {
    return {
      sessionId: null,
      pageContext: trimmed || "Umum",
    };
  }
  return {
    sessionId: match[1],
    pageContext: match[2].trim() || "Umum",
  };
}

/**
 * Merapikan judul sesi di sidebar agar simbol LaTeX/Markdown seperti $K_c$ atau **teks**
 * tampil bersih dan enak dibaca (misal: "apa Kc, Kp").
 */
export function cleanSessionPreviewTitle(rawQuestion: string): string {
  return (rawQuestion ?? "")
    .replace(/\$\$/g, "")
    .replace(/\$/g, "")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\rightleftharpoons/g, "⇌")
    .replace(/\\Delta\s*/g, "Δ")
    .replace(/_\{([^{}]*)\}/g, "$1")
    .replace(/_([a-zA-Z0-9])/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function pickBestSessionTitle(messages: { question: string }[]): string {
  if (messages.length === 0) return "Sesi Diskusi Kimia";
  const meaningful = messages.find(
    (m) => !TRIVIAL_GREETING_REGEX.test(m.question.trim())
  );
  const chosen = meaningful ? meaningful.question : messages[0].question;
  const cleaned = cleanSessionPreviewTitle(chosen);
  return cleaned || "Sesi Diskusi Kimia";
}

export interface RawLogRow {
  id: string;
  page_slug: string;
  question: string;
  answer: string;
  reported: boolean;
  created_at: string;
}

/**
 * Mengelompokkan baris-baris `ai_logs` menjadi daftar Sesi Percakapan:
 * - Baris baru dikelompokkan berdasarkan tag `[s:<sessionId>]`.
 * - Baris lama (sebelum fitur sesi ada) digabung otomatis ke dalam satu sesi
 *   apabila berada di halaman yang sama dengan jeda <= 30 menit.
 * Mengembalikan daftar sesi terurut dari aktivitas terbaru di atas, dengan
 * pesan di dalam tiap sesi terurut kronologis (lama -> baru).
 */
export function groupLogsIntoSessions(rawRows: RawLogRow[]): ChemChatSession[] {
  if (!Array.isArray(rawRows) || rawRows.length === 0) return [];

  // Urutkan kronologis (lama -> baru) untuk membangun alur percakapan tiap sesi
  const asc = [...rawRows].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  const sessionsById = new Map<string, ChemChatSession>();
  const lastLegacyByPage = new Map<
    string,
    { sessionId: string; lastTimeMs: number }
  >();

  for (const row of asc) {
    const parsed = parseSessionFromPageSlug(row.page_slug);
    const timeMs = new Date(row.created_at).getTime();
    let resolvedSessionId = parsed.sessionId;

    if (!resolvedSessionId) {
      const prevLegacy = lastLegacyByPage.get(parsed.pageContext);
      if (
        prevLegacy &&
        Number.isFinite(timeMs) &&
        timeMs - prevLegacy.lastTimeMs <= LEGACY_GAP_MS
      ) {
        resolvedSessionId = prevLegacy.sessionId;
        prevLegacy.lastTimeMs = timeMs;
      } else {
        const shortId = (row.id ?? "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 8);
        resolvedSessionId = `leg-${shortId || Math.abs(timeMs).toString(36)}`;
        lastLegacyByPage.set(parsed.pageContext, {
          sessionId: resolvedSessionId,
          lastTimeMs: Number.isFinite(timeMs) ? timeMs : 0,
        });
      }
    }

    const msg: SessionLogItem = {
      id: row.id,
      sessionId: resolvedSessionId,
      pageSlug: parsed.pageContext,
      question: row.question,
      answer: row.answer,
      reported: Boolean(row.reported),
      createdAt: row.created_at,
    };

    const existing = sessionsById.get(resolvedSessionId);
    if (existing) {
      existing.messages.push(msg);
      existing.updatedAt = row.created_at;
    } else {
      sessionsById.set(resolvedSessionId, {
        sessionId: resolvedSessionId,
        title: "",
        pageSlug: parsed.pageContext,
        startedAt: row.created_at,
        updatedAt: row.created_at,
        messages: [msg],
      });
    }
  }

  const sessions = Array.from(sessionsById.values()).map((s) => ({
    ...s,
    title: pickBestSessionTitle(s.messages),
  }));

  // Urutkan sesi berdasarkan pesan terakhir (paling baru di atas)
  sessions.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return sessions;
}
