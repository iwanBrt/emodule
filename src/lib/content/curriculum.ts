export interface SubmateriMeta {
  slug: "konsep-dasar" | "kc" | "kp" | "pergeseran";
  order: number;
  title: string;
  shortTitle: string;
  indicator: string;
  summary: string;
  estimatedMinutes: number;
  lkpdNo?: 1 | 2 | 3;
}

export const SUBMATERI_LIST: SubmateriMeta[] = [
  {
    slug: "konsep-dasar",
    order: 1,
    title: "Konsep Dasar Kesetimbangan Kimia",
    shortTitle: "Konsep Dasar",
    indicator: "11.4.1",
    summary:
      "Pengertian kesetimbangan kimia, reaksi reversibel dan irreversibel, serta karakteristik kesetimbangan dinamis.",
    estimatedMinutes: 20,
    lkpdNo: 1,
  },
  {
    slug: "kc",
    order: 2,
    title: "Tetapan Kesetimbangan Konsentrasi (Kc)",
    shortTitle: "Tetapan Kc",
    indicator: "11.4.3",
    summary:
      "Persamaan tetapan kesetimbangan konsentrasi (Kc), aturan fasa padat dan cair murni, contoh perhitungan, dan makna nilai Kc.",
    estimatedMinutes: 25,
    lkpdNo: 2,
  },
  {
    slug: "kp",
    order: 3,
    title: "Tetapan Kesetimbangan Tekanan (Kp)",
    shortTitle: "Tetapan Kp",
    indicator: "11.4.4",
    summary:
      "Persamaan tetapan kesetimbangan tekanan parsial gas (Kp) dan hubungannya dengan Kc melalui Kp = Kc(RT)^Δn.",
    estimatedMinutes: 25,
    lkpdNo: 2,
  },
  {
    slug: "pergeseran",
    order: 4,
    title: "Pergeseran Kesetimbangan & Industri",
    shortTitle: "Pergeseran & Industri",
    indicator: "11.4.2 & 11.4.5",
    summary:
      "Asas Le Chatelier, pengaruh konsentrasi, tekanan, volume, suhu, katalis, dan penerapan proses Haber-Bosch.",
    estimatedMinutes: 30,
    lkpdNo: 3,
  },
];

export const MODULE_NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/petunjuk", label: "Petunjuk" },
  { href: "/tujuan", label: "CP & TP" },
  { href: "/peta-konsep", label: "Peta Konsep" },
  { href: "/materi/konsep-dasar", label: "Materi" },
  { href: "/lkpd/2", label: "LKPD" },
  { href: "/latihan/konsep-dasar", label: "Latihan" },
  { href: "/kuis", label: "Kuis" },
  { href: "/evaluasi", label: "Evaluasi" },
  { href: "/rangkuman", label: "Rangkuman" },
  { href: "/refleksi", label: "Refleksi" },
  { href: "/tes/pretest", label: "Pretest" },
  { href: "/tes/posttest", label: "Posttest" },
  { href: "/angket", label: "Angket" },
] as const;

export const PROGRESS_SLUGS = [
  "materi:konsep-dasar",
  "materi:kc",
  "materi:kp",
  "materi:pergeseran",
  "lkpd:2",
  "rangkuman",
  "refleksi",
] as const;

export function getSubmateriBySlug(slug: string): SubmateriMeta | undefined {
  return SUBMATERI_LIST.find((item) => item.slug === slug);
}
