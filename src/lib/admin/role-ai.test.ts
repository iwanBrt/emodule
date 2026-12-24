import { describe, expect, it } from "vitest";
import {
  ADMIN_AI_PRESETS,
  buildAdminResearchSnapshotText,
} from "@/lib/admin/ai-analytics-utils";
import { sanitizeCsvCell, sanitizeCsvRows } from "@/lib/admin/csv-utils";
import type { AdminAnalyticsPayload } from "@/lib/admin/actions";
import {
  buildModuleManifestForValidator,
  buildRevisionDraftPrompt,
  extractActionableScoredItems,
  TUTOR_STRESS_TEST_SCENARIOS,
} from "@/lib/instruments/ai-validator-utils";
import {
  calculateFeasibilityOrResponse,
  calculateKR20,
  calculateOneSampleTTest,
  calculateShapiroWilk,
} from "@/lib/stats";

describe("CHEM Analytics & CHEM Inspector Role-Specific AI Helpers", () => {
  it("formats deterministic server stats and anonymous student codes for Admin CHEM Analytics", () => {
    const samplePayload: AdminAnalyticsPayload = {
      configured: true,
      itemAnalysis: [],
      kr20: calculateKR20([]),
      tryoutParticipantCount: 0,
      studentRows: [
        {
          code: "SISWA-01",
          classCode: "XI-IPA-1",
          pretest: 50,
          posttest: 85,
          nGain: 0.7,
          nGainCategory: "Sedang",
          aiQuestionCount: 4,
        },
        {
          code: "SISWA-02",
          classCode: "XI-IPA-1",
          pretest: 45,
          posttest: 70,
          nGain: 0.4545,
          nGainCategory: "Sedang",
          aiQuestionCount: 1,
        },
      ],
      tTest: calculateOneSampleTTest([85, 70], 80, 0.05),
      shapiroWilk: calculateShapiroWilk([85, 70]),
      validationMateri: {
        validatorCount: 2,
        totalScore: 196,
        maxScore: 216,
        result: calculateFeasibilityOrResponse(196, 216, "Valid"),
      },
      validationMedia: {
        validatorCount: 2,
        totalScore: 188,
        maxScore: 208,
        result: calculateFeasibilityOrResponse(188, 208, "Valid"),
      },
      surveySummary: {
        respondentCount: 2,
        totalScore: 130,
        maxScore: 144,
        result: calculateFeasibilityOrResponse(130, 144, "Praktis"),
      },
      aiUsage: {
        totalQuestions: 5,
        activeStudentCount: 2,
        reportedCount: 1,
        recentLogs: [
          {
            id: "log-1",
            userCode: "SISWA-02",
            pageSlug: "Materi 2: Tetapan Kc",
            question: "Mengapa padatan tidak masuk rumus Kc?",
            answer: "Karena konsentrasi padatan murni konstan.",
            reported: true,
            createdAt: "2026-12-24T10:00:00Z",
          },
        ],
      },
    };

    const text = buildAdminResearchSnapshotText(samplePayload, {
      reflections: [
        {
          userCode: "SISWA-02",
          understood: "Konsep dinamis",
          difficult: "Menghitung Kp dari Kc",
          aiFeedback: "Cukup membantu",
        },
      ],
      validatorComments: [
        {
          expertRole: "Ahli Materi",
          verdict: "revisi",
          comment: "Perjelas contoh soal Kp.",
        },
      ],
      surveyComments: [],
    });

    expect(ADMIN_AI_PRESETS).toHaveLength(4);
    expect(text).toContain("SISWA-01 [XI-IPA-1]: Pre=50, Post=85 (TUNTAS >=80)");
    expect(text).toContain("SISWA-02 [XI-IPA-1]: Pre=45, Post=70 (BELUM TUNTAS <80)");
    expect(text).toContain("[DILAPORKAN KURANG TEPAT]");
    expect(text).toContain("Menghitung Kp dari Kc");
    expect(text).toContain("Perjelas contoh soal Kp.");
  });

  it("extracts low-scored items and builds non-intrusive revision prompt for Validator CHEM Inspector", () => {
    const scores: Record<number, number> = {
      1: 4,
      6: 2,
      13: 1,
      23: 3,
    };

    const extracted = extractActionableScoredItems("materi", scores);
    expect(extracted.filledCount).toBe(4);
    expect(extracted.totalItems).toBe(27);
    expect(extracted.lowItems.map((i) => i.no)).toEqual([6, 13]);
    expect(extracted.moderateItems.map((i) => i.no)).toEqual([23]);

    const prompt = buildRevisionDraftPrompt({
      type: "materi",
      verdict: "revisi",
      scores,
    });
    expect(prompt).toContain("Butir 6 [Kesesuaian] (Skor 2/4)");
    expect(prompt).toContain("Butir 13 [Penyajian] (Skor 1/4)");
    expect(prompt).toContain("JANGAN mengubah atau mendikte skor angka validator");

    const manifest = buildModuleManifestForValidator();
    expect(manifest).toContain("11.4.1");
    expect(manifest).toContain("11.4.5");
    expect(TUTOR_STRESS_TEST_SCENARIOS.length).toBeGreaterThanOrEqual(4);
  });

  it("neutralizes CSV formula injection payloads in exported research logs", () => {
    expect(sanitizeCsvCell("=CMD('calc')")).toBe("'=CMD('calc')");
    expect(sanitizeCsvCell("+1+1")).toBe("'+1+1");
    expect(sanitizeCsvCell("-2+3")).toBe("'-2+3");
    expect(sanitizeCsvCell("@SUM(A1:A2)")).toBe("'@SUM(A1:A2)");
    expect(sanitizeCsvCell("  =HYPERLINK()")).toBe("'  =HYPERLINK()");
    expect(sanitizeCsvCell("Mengapa Kc hanya untuk gas?")).toBe(
      "Mengapa Kc hanya untuk gas?"
    );

    const rows = sanitizeCsvRows([
      { kode: "SISWA-01", tanya: "=1+1", nilai: 85 },
    ]);
    expect(rows).toEqual([
      { kode: "SISWA-01", tanya: "'=1+1", nilai: 85 },
    ]);
  });
});
