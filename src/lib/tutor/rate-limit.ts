import type { UserRole } from "@/lib/auth/constants";

export interface QuotaConfig {
  quotaLimit: number;
}

export interface QuotaStatus {
  allowed: boolean;
  quotaLimit: number;
  quotaUsed: number;
  quotaRemaining: number;
  reason?: string;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Mengambil konfigurasi kuota pertanyaan per akun.
 * Tidak menggunakan batasan per jam — setiap siswa memiliki kuota pertanyaan
 * yang jelas (default 25 pertanyaan per siswa, dapat diubah via CHEM_STUDENT_QUOTA).
 */
export function getQuotaConfigForRole(role: UserRole): QuotaConfig {
  const baseQuota = parsePositiveInt(
    process.env.CHEM_STUDENT_QUOTA ?? process.env.CHEM_DAILY_LIMIT,
    25
  );

  if (role === "admin" || role === "validator") {
    return {
      quotaLimit: Math.max(baseQuota * 4, 100),
    };
  }

  return {
    quotaLimit: baseQuota,
  };
}

/**
 * Mengevaluasi sisa kuota pertanyaan siswa berdasarkan total pertanyaan
 * yang tercatat pada `ai_logs` milik siswa tersebut.
 */
export function evaluateStudentQuota(
  usedCount: number,
  config: QuotaConfig
): QuotaStatus {
  const safeUsed = Math.max(0, Math.floor(usedCount));
  const quotaRemaining = Math.max(0, config.quotaLimit - safeUsed);

  if (safeUsed >= config.quotaLimit) {
    return {
      allowed: false,
      quotaLimit: config.quotaLimit,
      quotaUsed: safeUsed,
      quotaRemaining: 0,
      reason: `Kuota pertanyaan Tanya CHEM kamu sudah habis (${config.quotaLimit}/${config.quotaLimit} pertanyaan). Kamu tetap dapat membuka seluruh Riwayat Tanya sebelumnya atau menggunakan tab Salin ke Aplikasi Gemini.`,
    };
  }

  return {
    allowed: true,
    quotaLimit: config.quotaLimit,
    quotaUsed: safeUsed,
    quotaRemaining,
  };
}
