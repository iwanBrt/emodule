import { jStat } from "jstat";

export const UNCOMPUTABLE_LABEL = "tidak dapat dihitung";

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((acc, v) => acc + v, 0) / values.length;
}

/** Simpangan baku populasi (pembagi N) — untuk validitas & KR-20 */
export function populationStdDev(values: number[]): number {
  if (values.length === 0) return 0;
  const avg = mean(values);
  const variance =
    values.reduce((acc, v) => acc + (v - avg) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

/** Simpangan baku sampel (pembagi n - 1) — untuk t-test */
export function sampleStdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const avg = mean(values);
  const variance =
    values.reduce((acc, v) => acc + (v - avg) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/** Nilai kritis r tabel (dua arah, alpha = 0.05, df = n - 2) */
export function criticalRTable5Percent(n: number): number | null {
  if (n < 3) return null;
  const df = n - 2;
  const tCrit = jStat.studentt.inv(0.975, df);
  return tCrit / Math.sqrt(tCrit * tCrit + df);
}

export interface ItemValidityResult {
  r: number | null;
  rTable: number | null;
  valid: boolean;
  label: string;
}

/** Validitas butir (Point-Biserial): r = ((Mp - Mt) / St) * sqrt(p / q) */
export function calculatePointBiserialValidity(
  itemScores: (0 | 1)[],
  totalScores: number[]
): ItemValidityResult {
  const n = itemScores.length;
  if (n < 3 || n !== totalScores.length) {
    return { r: null, rTable: null, valid: false, label: UNCOMPUTABLE_LABEL };
  }

  const correctCount = itemScores.reduce<number>((acc, v) => acc + v, 0);
  const p = correctCount / n;
  const q = 1 - p;
  const st = populationStdDev(totalScores);
  const rTable = criticalRTable5Percent(n);

  if (st === 0 || p === 0 || q === 0 || rTable === null) {
    return {
      r: null,
      rTable: rTable === null ? null : roundTo(rTable, 4),
      valid: false,
      label: UNCOMPUTABLE_LABEL,
    };
  }

  const mpValues = totalScores.filter((_, idx) => itemScores[idx] === 1);
  const mp = mean(mpValues);
  const mt = mean(totalScores);
  const r = ((mp - mt) / st) * Math.sqrt(p / q);
  const valid = r > rTable;

  return {
    r: roundTo(r, 4),
    rTable: roundTo(rTable, 4),
    valid,
    label: valid ? "Valid" : "Tidak valid",
  };
}

export interface Kr20Result {
  kr20: number | null;
  reliable: boolean;
  label: string;
}

/** Reliabilitas KR-20: k/(k-1) * (1 - sum(pq)/St^2), kriteria >= 0.70 */
export function calculateKR20(matrix: (0 | 1)[][]): Kr20Result {
  const n = matrix.length;
  if (n < 2) {
    return { kr20: null, reliable: false, label: UNCOMPUTABLE_LABEL };
  }
  const k = matrix[0]?.length ?? 0;
  if (k < 2) {
    return { kr20: null, reliable: false, label: UNCOMPUTABLE_LABEL };
  }

  const totals = matrix.map((row) =>
    row.reduce<number>((acc, v) => acc + v, 0)
  );
  const st = populationStdDev(totals);
  const variance = st * st;

  if (variance === 0) {
    return { kr20: null, reliable: false, label: UNCOMPUTABLE_LABEL };
  }

  let sumPQ = 0;
  for (let j = 0; j < k; j++) {
    let correct = 0;
    for (let i = 0; i < n; i++) {
      correct += matrix[i][j] ?? 0;
    }
    const p = correct / n;
    const q = 1 - p;
    sumPQ += p * q;
  }

  const kr20 = (k / (k - 1)) * (1 - sumPQ / variance);
  const reliable = kr20 >= 0.7;

  return {
    kr20: roundTo(kr20, 4),
    reliable,
    label: reliable ? "Reliabel" : "Belum reliabel",
  };
}

export interface DifficultyResult {
  p: number | null;
  category: string;
}

/** Tingkat Kesukaran: P = B / JS */
export function calculateDifficulty(itemScores: (0 | 1)[]): DifficultyResult {
  if (itemScores.length === 0) {
    return { p: null, category: UNCOMPUTABLE_LABEL };
  }
  const correct = itemScores.reduce<number>((acc, v) => acc + v, 0);
  const p = correct / itemScores.length;

  let category = "Sedang";
  if (p < 0.3) category = "Sukar";
  else if (p > 0.7) category = "Mudah";

  return { p: roundTo(p, 4), category };
}

export interface DiscriminationResult {
  d: number | null;
  category: string;
}

/** Daya Pembeda (27% atas & bawah): D = BA/JA - BB/JB */
export function calculateDiscrimination(
  itemScores: (0 | 1)[],
  totalScores: number[]
): DiscriminationResult {
  const n = itemScores.length;
  if (n < 2 || n !== totalScores.length) {
    return { d: null, category: UNCOMPUTABLE_LABEL };
  }

  const paired = totalScores
    .map((total, index) => ({ total, item: itemScores[index] }))
    .sort((a, b) => b.total - a.total);

  const groupSize = Math.max(1, Math.round(n * 0.27));
  const upper = paired.slice(0, groupSize);
  const lower = paired.slice(n - groupSize);

  const ba = upper.reduce<number>((acc, row) => acc + row.item, 0);
  const bb = lower.reduce<number>((acc, row) => acc + row.item, 0);
  const d = ba / upper.length - bb / lower.length;

  let category: string;
  if (d < 0) category = "Tidak baik";
  else if (d <= 0.2) category = "Jelek";
  else if (d <= 0.4) category = "Cukup";
  else if (d <= 0.7) category = "Baik";
  else category = "Sangat baik";

  return { d: roundTo(d, 4), category };
}

export interface DistractorItem {
  option: string;
  count: number;
  percentage: number;
  isKey: boolean;
  effective: boolean;
}

/** Efektivitas Pengecoh: pemilih / N * 100% (berfungsi jika >= 5%) */
export function calculateDistractorEffectiveness(
  choices: (string | null | undefined)[],
  options: string[],
  answerKey: string
): DistractorItem[] {
  const n = choices.length;
  const normalizedKey = answerKey.trim().toUpperCase();

  return options.map((opt) => {
    const normalizedOpt = opt.trim().toUpperCase();
    const count = choices.filter(
      (c) => (c ?? "").trim().toUpperCase() === normalizedOpt
    ).length;
    const percentage = n === 0 ? 0 : roundTo((count / n) * 100, 2);
    const isKey = normalizedOpt === normalizedKey;
    return {
      option: normalizedOpt,
      count,
      percentage,
      isKey,
      effective: isKey ? true : percentage >= 5,
    };
  });
}

export interface PercentageCategoryResult {
  percentage: number | null;
  category: string;
}

/** Kelayakan validasi & respons angket: sumX / sumXmaks * 100% (batas >80, >60, >40, >20) */
export function calculateFeasibilityOrResponse(
  totalScore: number,
  maxScore: number,
  noun: "Valid" | "Praktis" = "Valid"
): PercentageCategoryResult {
  if (maxScore <= 0) {
    return { percentage: null, category: UNCOMPUTABLE_LABEL };
  }

  const pct = roundTo((totalScore / maxScore) * 100, 2);
  let category: string;
  if (pct > 80) category = `Sangat ${noun}`;
  else if (pct > 60) category = noun;
  else if (pct > 40) category = `Cukup ${noun}`;
  else if (pct > 20) category = `Kurang ${noun}`;
  else category = `Tidak ${noun}`;

  return { percentage: pct, category };
}

export interface NGainResult {
  nGain: number | null;
  category: string;
}

/** N-Gain per siswa: (post - pre) / (100 - pre); pre = 100 tidak dihitung */
export function calculateNGain(pre: number, post: number): NGainResult {
  if (pre >= 100) {
    return { nGain: null, category: UNCOMPUTABLE_LABEL };
  }

  const g = (post - pre) / (100 - pre);
  let category: string;
  if (g > 0.7) category = "Tinggi";
  else if (g >= 0.3) category = "Sedang";
  else category = "Rendah";

  return { nGain: roundTo(g, 4), category };
}

export interface OneSampleTTestResult {
  n: number;
  mean: number | null;
  stdDev: number | null;
  tStat: number | null;
  df: number | null;
  pOneTailed: number | null;
  rejectH0: boolean;
  label: string;
}

/** One-sample t-test satu arah (H1: mu > target, default KKTP = 80, alpha = 0.05) */
export function calculateOneSampleTTest(
  scores: number[],
  targetMean = 80,
  alpha = 0.05
): OneSampleTTestResult {
  const n = scores.length;
  if (n < 2) {
    return {
      n,
      mean: n === 1 ? roundTo(scores[0], 2) : null,
      stdDev: null,
      tStat: null,
      df: null,
      pOneTailed: null,
      rejectH0: false,
      label: UNCOMPUTABLE_LABEL,
    };
  }

  const avg = mean(scores);
  const s = sampleStdDev(scores);
  const df = n - 1;

  if (s === 0) {
    return {
      n,
      mean: roundTo(avg, 2),
      stdDev: 0,
      tStat: null,
      df,
      pOneTailed: null,
      rejectH0: false,
      label: UNCOMPUTABLE_LABEL,
    };
  }

  const tStat = (avg - targetMean) / (s / Math.sqrt(n));
  const pOneTailed = 1 - jStat.studentt.cdf(tStat, df);
  const rejectH0 = pOneTailed < alpha;

  return {
    n,
    mean: roundTo(avg, 2),
    stdDev: roundTo(s, 4),
    tStat: roundTo(tStat, 4),
    df,
    pOneTailed: roundTo(pOneTailed, 6),
    rejectH0,
    label: rejectH0
      ? `Tolak H0 (rata-rata signifikan > ${targetMean})`
      : `Gagal tolak H0 (belum signifikan > ${targetMean})`,
  };
}

export interface ShapiroWilkResult {
  w: number | null;
  pValue: number | null;
  normal: boolean | null;
  label: string;
}

/** Uji normalitas Shapiro-Wilk (informasi tambahan, berbasis skor Blom/Royston) */
export function calculateShapiroWilk(values: number[]): ShapiroWilkResult {
  const n = values.length;
  if (n < 3) {
    return {
      w: null,
      pValue: null,
      normal: null,
      label: UNCOMPUTABLE_LABEL,
    };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const avg = mean(sorted);
  const ss = sorted.reduce((acc, v) => acc + (v - avg) ** 2, 0);

  if (ss === 0) {
    return {
      w: null,
      pValue: null,
      normal: null,
      label: UNCOMPUTABLE_LABEL,
    };
  }

  // Pendekatan bobot Blom untuk vektor m
  const m = sorted.map((_, idx) =>
    jStat.normal.inv((idx + 1 - 0.375) / (n + 0.25), 0, 1)
  );
  const mNorm = Math.sqrt(m.reduce((acc, v) => acc + v * v, 0));
  const a = m.map((v) => v / mNorm);

  const numerator = a.reduce((acc, coeff, idx) => acc + coeff * sorted[idx], 0);
  const w = Math.min(1, Math.max(0, (numerator * numerator) / ss));

  // Transformasi Royston (1992) untuk estimasi p-value
  const lnN = Math.log(n);
  const mu = -1.5861 - 0.31082 * lnN - 0.083751 * lnN * lnN + 0.0038915 * lnN ** 3;
  const sigma = Math.exp(-0.4803 - 0.082676 * lnN + 0.0030302 * lnN * lnN);
  const y = Math.log(Math.max(1e-12, 1 - w));
  const z = (y - mu) / sigma;
  const pValue = Math.min(1, Math.max(0, 1 - jStat.normal.cdf(z, 0, 1)));
  const normal = pValue >= 0.05;

  return {
    w: roundTo(w, 4),
    pValue: roundTo(pValue, 4),
    normal,
    label: normal ? "Berdistribusi normal (p ≥ 0,05)" : "Tidak normal (p < 0,05)",
  };
}
