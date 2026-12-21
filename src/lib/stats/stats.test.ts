import { describe, expect, it } from "vitest";
import {
  calculateDifficulty,
  calculateDiscrimination,
  calculateDistractorEffectiveness,
  calculateFeasibilityOrResponse,
  calculateKR20,
  calculateNGain,
  calculateOneSampleTTest,
  calculatePointBiserialValidity,
  calculateShapiroWilk,
  populationStdDev,
  sampleStdDev,
  UNCOMPUTABLE_LABEL,
} from "./index";

describe("lib/stats — Verifikasi rumus analisis dengan hitungan manual", () => {
  it("menghitung simpangan baku populasi dan sampel dengan tepat", () => {
    const data = [2, 4, 4, 4, 5, 5, 7, 9];
    // mean = 5, sum((x-5)^2) = 32 -> pop var = 4 (sd=2), sample var = 32/7 (~2.1381)
    expect(populationStdDev(data)).toBeCloseTo(2, 6);
    expect(sampleStdDev(data)).toBeCloseTo(Math.sqrt(32 / 7), 6);
  });

  it("menghitung validitas point-biserial sesuai rumus r = ((Mp - Mt)/St) * sqrt(p/q)", () => {
    // 5 siswa, item = [1, 1, 1, 0, 0], total = [10, 8, 9, 4, 4]
    // Mt = 7, Mp = 9, p = 0.6, q = 0.4, St = sqrt(((9+1+4+9+9)/5)) = sqrt(6.4)
    // r = ((9 - 7) / sqrt(6.4)) * sqrt(0.6 / 0.4) = (2 / 2.529822) * 1.224745 = 0.968246
    const res = calculatePointBiserialValidity(
      [1, 1, 1, 0, 0],
      [10, 8, 9, 4, 4]
    );
    expect(res.r).toBeCloseTo(0.9682, 3);
    expect(res.valid).toBe(true);
  });

  it("menangani edge case St = 0 atau q = 0 dengan pesan tidak dapat dihitung", () => {
    const allCorrect = calculatePointBiserialValidity(
      [1, 1, 1, 1],
      [4, 3, 2, 1]
    );
    expect(allCorrect.r).toBeNull();
    expect(allCorrect.label).toBe(UNCOMPUTABLE_LABEL);

    const flatTotal = calculatePointBiserialValidity(
      [1, 0, 1, 0],
      [5, 5, 5, 5]
    );
    expect(flatTotal.r).toBeNull();
    expect(flatTotal.label).toBe(UNCOMPUTABLE_LABEL);
  });

  it("menghitung reliabilitas KR-20 sesuai hitungan manual", () => {
    // 4 siswa, 4 soal: skor total = [4, 3, 1, 0], mean = 2, St^2 = (4+1+1+4)/4 = 2.5
    // p tiap soal: [0.75, 0.5, 0.5, 0.25] -> pq = [0.1875, 0.25, 0.25, 0.1875] -> sumPQ = 0.875
    // KR-20 = (4/3) * (1 - 0.875 / 2.5) = (4/3) * 0.65 = 0.8667
    const matrix: (0 | 1)[][] = [
      [1, 1, 1, 1],
      [1, 1, 1, 0],
      [1, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    const res = calculateKR20(matrix);
    expect(res.kr20).toBeCloseTo(0.8667, 3);
    expect(res.reliable).toBe(true);
  });

  it("menghitung tingkat kesukaran P = B/JS dan kategorinya", () => {
    expect(calculateDifficulty([1, 0, 0, 0, 0])).toEqual({
      p: 0.2,
      category: "Sukar",
    });
    expect(calculateDifficulty([1, 1, 1, 0, 0])).toEqual({
      p: 0.6,
      category: "Sedang",
    });
    expect(calculateDifficulty([1, 1, 1, 1, 0])).toEqual({
      p: 0.8,
      category: "Mudah",
    });
  });

  it("menghitung daya pembeda 27% kelompok atas & bawah", () => {
    // 10 siswa -> 27% = 3 atas, 3 bawah
    const totals = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    const item: (0 | 1)[] = [1, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    // BA/JA = 3/3 = 1, BB/JB = 0/3 = 0 -> D = 1.0 (Sangat baik)
    const res = calculateDiscrimination(item, totals);
    expect(res.d).toBe(1);
    expect(res.category).toBe("Sangat baik");
  });

  it("menghitung efektivitas pengecoh (>= 5% berfungsi)", () => {
    const choices = ["B", "B", "B", "B", "B", "B", "A", "C", "C", "D"];
    const res = calculateDistractorEffectiveness(
      choices,
      ["A", "B", "C", "D", "E"],
      "B"
    );
    expect(res.find((x) => x.option === "A")).toMatchObject({
      percentage: 10,
      effective: true,
    });
    expect(res.find((x) => x.option === "E")).toMatchObject({
      percentage: 0,
      effective: false,
    });
  });

  it("menghitung kelayakan validasi & respons angket dengan batas >80, >60, >40, >20", () => {
    // Ahli materi: 90 / 108 = 83.33% -> Sangat Valid
    expect(calculateFeasibilityOrResponse(90, 108, "Valid")).toEqual({
      percentage: 83.33,
      category: "Sangat Valid",
    });
    // Respons angket: 54 / 72 = 75% -> Praktis
    expect(calculateFeasibilityOrResponse(54, 72, "Praktis")).toEqual({
      percentage: 75,
      category: "Praktis",
    });
  });

  it("menghitung N-Gain per siswa dan menandai pre = 100 sebagai tidak dapat dihitung", () => {
    // (85 - 50) / (100 - 50) = 35 / 50 = 0.70 (Sedang)
    expect(calculateNGain(50, 85)).toEqual({
      nGain: 0.7,
      category: "Sedang",
    });
    // (90 - 50) / 50 = 0.80 (Tinggi)
    expect(calculateNGain(50, 90)).toEqual({
      nGain: 0.8,
      category: "Tinggi",
    });
    expect(calculateNGain(100, 100)).toEqual({
      nGain: null,
      category: UNCOMPUTABLE_LABEL,
    });
  });

  it("menghitung one-sample t-test satu arah terhadap KKTP 80", () => {
    const postScores = [85, 90, 88, 92, 85, 90, 86, 84, 90, 90];
    // mean = 88, n = 10, df = 9 -> jelas tolak H0 (p < 0.05)
    const res = calculateOneSampleTTest(postScores, 80, 0.05);
    expect(res.mean).toBe(88);
    expect(res.df).toBe(9);
    expect(res.tStat).toBeGreaterThan(5);
    expect(res.pOneTailed).toBeLessThan(0.001);
    expect(res.rejectH0).toBe(true);
  });

  it("menghitung uji normalitas Shapiro-Wilk sebagai informasi tambahan", () => {
    const normalSample = [72, 76, 79, 80, 81, 82, 84, 85, 88, 91];
    const res = calculateShapiroWilk(normalSample);
    expect(res.w).not.toBeNull();
    expect(res.w!).toBeGreaterThan(0.9);
    expect(res.normal).toBe(true);
  });
});
