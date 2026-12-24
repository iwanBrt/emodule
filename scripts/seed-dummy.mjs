import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(filename) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;

  const content = fs.readFileSync(fullPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const rawValue = line.slice(eqIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const secretKey = (
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
)?.trim();

if (!supabaseUrl || !secretKey) {
  console.error(
    "Gagal: NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SECRET_KEY wajib diisi di .env."
  );
  process.exit(1);
}

const admin = createClient(supabaseUrl, secretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const LATIHAN_DUMMY = [
  // 11.4.1 — Konsep Dasar Kesetimbangan Kimia
  {
    bank: "latihan",
    number: 1,
    indicator: "11.4.1",
    level: "C2",
    stem: "Jelaskan perbedaan antara reaksi irreversibel (berkesudahan) dan reaksi reversibel (bolak-balik) serta berikan masing-masing 1 contoh reaksi!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 2,
    indicator: "11.4.1",
    level: "C2",
    stem: "Mengapa kesetimbangan kimia disebut sebagai kesetimbangan dinamis? Jelaskan hubungannya dengan laju reaksi maju dan laju reaksi balik!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 3,
    indicator: "11.4.1",
    level: "C3",
    stem: "Pada reaksi N2(g) + 3H2(g) ⇌ 2NH3(g) dalam wadah tertutup, apakah reaksi berhenti ketika konsentrasi N2, H2, dan NH3 sudah tetap? Jelaskan alasanmu!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },

  // 11.4.3 — Tetapan Kesetimbangan Konsentrasi (Kc)
  {
    bank: "latihan",
    number: 4,
    indicator: "11.4.3",
    level: "C3",
    stem: "Tuliskan persamaan tetapan kesetimbangan konsentrasi (Kc) untuk reaksi heterogen: CaCO3(s) ⇌ CaO(s) + CO2(g). Zat mana saja yang tidak dimasukkan ke dalam Kc?",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 5,
    indicator: "11.4.3",
    level: "C3",
    stem: "Dalam wadah 2 L pada suhu tertentu, reaksi H2(g) + I2(g) ⇌ 2HI(g) mencapai setimbang dengan 0,4 mol H2, 0,4 mol I2, dan 1,6 mol HI. Hitunglah nilai Kc!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 6,
    indicator: "11.4.3",
    level: "C4",
    stem: "Jika diketahui Kc untuk reaksi 2SO2(g) + O2(g) ⇌ 2SO3(g) adalah 250 pada suhu T, jelaskan makna nilai Kc tersebut terhadap perbandingan jumlah produk dan reaktan saat setimbang!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },

  // 11.4.4 — Tetapan Kesetimbangan Tekanan (Kp)
  {
    bank: "latihan",
    number: 7,
    indicator: "11.4.4",
    level: "C3",
    stem: "Tuliskan persamaan tetapan kesetimbangan tekanan (Kp) dan tentukan nilai Δn untuk reaksi: PCl5(g) ⇌ PCl3(g) + Cl2(g).",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 8,
    indicator: "11.4.4",
    level: "C3",
    stem: "Pada suhu tertentu dalam keadaan setimbang, tekanan parsial gas N2O4 adalah 0,2 atm dan tekanan parsial gas NO2 adalah 0,6 atm untuk reaksi N2O4(g) ⇌ 2NO2(g). Hitunglah nilai Kp!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 9,
    indicator: "11.4.4",
    level: "C4",
    stem: "Suatu reaksi memiliki persamaan Kp = Kc(RT)^Δn. Dalam kondisi bagaimana nilai Kp akan sama persis dengan nilai Kc? Berikan contoh reaksinya!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },

  // 11.4.2 — Pergeseran Kesetimbangan & Asas Le Chatelier
  {
    bank: "latihan",
    number: 10,
    indicator: "11.4.2",
    level: "C3",
    stem: "Pada reaksi N2(g) + 3H2(g) ⇌ 2NH3(g) (ΔH = −92 kJ), ke arah mana kesetimbangan bergeser jika: (a) tekanan diperbesar, dan (b) suhu dinaikkan?",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 11,
    indicator: "11.4.2",
    level: "C3",
    stem: "Pada reaksi setimbang H2(g) + I2(g) ⇌ 2HI(g), apakah penambahan katalis akan meningkatkan jumlah gas HI yang terbentuk? Jelaskan alasanmu!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
  {
    bank: "latihan",
    number: 12,
    indicator: "11.4.2",
    level: "C4",
    stem: "Jelaskan mengapa dalam proses Haber-Bosch untuk pembuatan amonia digunakan tekanan tinggi, suhu optimum sekitar 450°C, dan katalis besi (Fe)!",
    options: [],
    key: "DUMMY",
    explanation: null,
  },
];

const KUIS_DUMMY = [
  {
    bank: "kuis",
    number: 1,
    indicator: "11.4.1",
    level: "C2",
    stem: "Suatu reaksi kimia dikatakan telah mencapai keadaan kesetimbangan dinamis apabila ...",
    options: [
      { label: "A", text: "Reaksi maju dan reaksi balik telah berhenti seluruhnya" },
      { label: "B", text: "Laju reaksi maju sama dengan laju reaksi balik" },
      { label: "C", text: "Konsentrasi reaktan sama dengan nol" },
      { label: "D", text: "Volume produk selalu sama dengan volume reaktan" },
      { label: "E", text: "Massa zat produk selalu dua kali massa reaktan" },
    ],
    key: "B",
    explanation:
      "Pada kesetimbangan dinamis, reaksi maju dan balik tetap berlangsung pada tingkat mikroskopis dengan laju yang sama (v_maju = v_balik), sehingga konsentrasi zat tetap konstan.",
  },
  {
    bank: "kuis",
    number: 2,
    indicator: "11.4.1",
    level: "C2",
    stem: "Syarat mutlak agar suatu reaksi reversibel dapat mencapai keadaan kesetimbangan kimia adalah berlangsung dalam ...",
    options: [
      { label: "A", text: "Sistem terbuka" },
      { label: "B", text: "Sistem tertutup" },
      { label: "C", text: "Tekanan vakum mutlak" },
      { label: "D", text: "Suhu di bawah 0°C" },
      { label: "E", text: "Kehadiran katalis padat" },
    ],
    key: "B",
    explanation:
      "Kesetimbangan kimia hanya dapat tercapai pada sistem tertutup sehingga tidak ada zat reaktan maupun produk yang keluar atau masuk.",
  },
  {
    bank: "kuis",
    number: 3,
    indicator: "11.4.3",
    level: "C3",
    stem: "Persamaan tetapan kesetimbangan konsentrasi (Kc) untuk reaksi 2NH3(g) ⇌ N2(g) + 3H2(g) adalah ...",
    options: [
      { label: "A", text: "Kc = [NH3]^2 / ([N2][H2]^3)" },
      { label: "B", text: "Kc = ([N2][H2]^3) / [NH3]^2" },
      { label: "C", text: "Kc = ([N2] + [H2]) / [NH3]" },
      { label: "D", text: "Kc = (2[NH3]) / ([N2] + 3[H2])" },
      { label: "E", text: "Kc = ([N2][H2]) / [NH3]" },
    ],
    key: "B",
    explanation:
      "Rumus Kc menempatkan konsentrasi produk di pembilang dan reaktan di penyebut, masing-masing dipangkatkan koefisien reaksinya: [N2][H2]^3 / [NH3]^2.",
  },
  {
    bank: "kuis",
    number: 4,
    indicator: "11.4.3",
    level: "C2",
    stem: "Zat yang berfasa berikut TIDAK dimasukkan ke dalam persamaan tetapan kesetimbangan Kc adalah ...",
    options: [
      { label: "A", text: "Gas (g) dan larutan (aq)" },
      { label: "B", text: "Padatan murni (s) dan cairan murni (l)" },
      { label: "C", text: "Gas (g) saja" },
      { label: "D", text: "Larutan (aq) saja" },
      { label: "E", text: "Semua zat berfasa gas dan padat" },
    ],
    key: "B",
    explanation:
      "Konsentrasi zat padat murni (s) dan cairan murni (l) dianggap tetap (bernilai 1 dalam aktivitas) sehingga tidak dituliskan dalam persamaan Kc maupun Kp.",
  },
  {
    bank: "kuis",
    number: 5,
    indicator: "11.4.3",
    level: "C3",
    stem: "Diketahui reaksi H2(g) + I2(g) ⇌ 2HI(g). Pada keadaan setimbang diperoleh [H2] = 0,2 M, [I2] = 0,2 M, dan [HI] = 0,8 M. Nilai Kc reaksi tersebut adalah ...",
    options: [
      { label: "A", text: "4" },
      { label: "B", text: "8" },
      { label: "C", text: "16" },
      { label: "D", text: "20" },
      { label: "E", text: "32" },
    ],
    key: "C",
    explanation:
      "Kc = [HI]^2 / ([H2][I2]) = (0,8)^2 / (0,2 × 0,2) = 0,64 / 0,04 = 16.",
  },
  {
    bank: "kuis",
    number: 6,
    indicator: "11.4.4",
    level: "C3",
    stem: "Nilai perubahan jumlah mol gas (Δn) pada reaksi N2(g) + 3H2(g) ⇌ 2NH3(g) adalah ...",
    options: [
      { label: "A", text: "+2" },
      { label: "B", text: "+1" },
      { label: "C", text: "0" },
      { label: "D", text: "-1" },
      { label: "E", text: "-2" },
    ],
    key: "E",
    explanation:
      "Δn = jumlah koefisien gas produk − jumlah koefisien gas reaktan = 2 − (1 + 3) = −2.",
  },
  {
    bank: "kuis",
    number: 7,
    indicator: "11.4.4",
    level: "C3",
    stem: "Pada reaksi setimbang H2(g) + Cl2(g) ⇌ 2HCl(g), hubungan antara nilai Kp dan Kc adalah ...",
    options: [
      { label: "A", text: "Kp = Kc × (RT)" },
      { label: "B", text: "Kp = Kc × (RT)^2" },
      { label: "C", text: "Kp = Kc" },
      { label: "D", text: "Kp = Kc / (RT)" },
      { label: "E", text: "Kp = Kc / (RT)^2" },
    ],
    key: "C",
    explanation:
      "Δn = 2 − (1 + 1) = 0. Karena (RT)^0 = 1, maka Kp = Kc.",
  },
  {
    bank: "kuis",
    number: 8,
    indicator: "11.4.2",
    level: "C3",
    stem: "Pada reaksi kesetimbangan eksoterm N2(g) + 3H2(g) ⇌ 2NH3(g) (ΔH = −92 kJ), apabila suhu dinaikkan maka kesetimbangan akan bergeser ke arah ...",
    options: [
      { label: "A", text: "Kanan (pembentukan NH3)" },
      { label: "B", text: "Kiri (reaksi endoterm, penguraian NH3)" },
      { label: "C", text: "Tidak bergeser" },
      { label: "D", text: "Ke arah jumlah mol gas lebih kecil" },
      { label: "E", text: "Menuju kesetimbangan homogen" },
    ],
    key: "B",
    explanation:
      "Menurut asas Le Chatelier, kenaikan suhu menggeser kesetimbangan ke arah reaksi endoterm (menyerap kalor), yaitu ke arah kiri.",
  },
  {
    bank: "kuis",
    number: 9,
    indicator: "11.4.2",
    level: "C3",
    stem: "Jika volume wadah reaksi 2SO2(g) + O2(g) ⇌ 2SO3(g) diperkecil (tekanan diperbesar) pada suhu tetap, kesetimbangan akan bergeser ke arah ...",
    options: [
      { label: "A", text: "Kanan, karena jumlah mol gas produk lebih kecil (2 < 3)" },
      { label: "B", text: "Kiri, karena jumlah mol gas reaktan lebih besar" },
      { label: "C", text: "Tidak bergeser karena suhu tetap" },
      { label: "D", text: "Kiri, karena reaksi bersifat endoterm" },
      { label: "E", text: "Nilai Kc akan bertambah besar" },
    ],
    key: "A",
    explanation:
      "Memperkecil volume sama dengan memperbesar tekanan, sehingga kesetimbangan bergeser ke arah jumlah koefisien gas yang lebih kecil (kiri = 3 mol, kanan = 2 mol → ke kanan).",
  },
  {
    bank: "kuis",
    number: 10,
    indicator: "11.4.5",
    level: "C2",
    stem: "Peran utama katalis besi (Fe) pada reaksi pembuatan amonia (proses Haber-Bosch) adalah ...",
    options: [
      { label: "A", text: "Menggeser kesetimbangan ke arah pembentukan NH3" },
      { label: "B", text: "Memperbesar nilai tetapan kesetimbangan Kp" },
      { label: "C", text: "Mempercepat tercapainya keadaan kesetimbangan tanpa mengubah posisi kesetimbangan" },
      { label: "D", text: "Mengurangi tekanan parsial gas nitrogen" },
      { label: "E", text: "Menurunkan energi total produk NH3" },
    ],
    key: "C",
    explanation:
      "Katalis mempercepat laju reaksi maju dan laju reaksi balik sama besar sehingga kesetimbangan lebih cepat tercapai, tetapi tidak menggeser posisi maupun mengubah nilai K.",
  },
];

const EVALUASI_DUMMY = [
  {
    bank: "evaluasi",
    number: 1,
    indicator: "11.4.1",
    level: "C2",
    stem: "Ciri utama bahwa suatu sistem reaksi telah mencapai kesetimbangan dinamis secara makroskopis adalah ...",
    options: [
      { label: "A", text: "Suhu sistem selalu turun menjadi 0°C" },
      { label: "B", text: "Tidak terjadi perubahan sifat yang dapat diamati seperti warna, tekanan, atau konsentrasi" },
      { label: "C", text: "Seluruh pereaksi berubah sempurna menjadi produk" },
      { label: "D", text: "Reaksi berlangsung hanya satu arah ke kanan" },
      { label: "E", text: "Jumlah mol pereaksi selalu dua kali jumlah mol produk" },
    ],
    key: "B",
    explanation:
      "Secara makroskopis tidak tampak perubahan karena laju reaksi maju sama dengan laju reaksi balik, meskipun secara mikroskopis reaksi tetap berlangsung.",
  },
  {
    bank: "evaluasi",
    number: 2,
    indicator: "11.4.1",
    level: "C2",
    stem: "Reaksi berikut yang termasuk reaksi irreversibel (berlangsung satu arah) adalah ...",
    options: [
      { label: "A", text: "N2(g) + 3H2(g) ⇌ 2NH3(g)" },
      { label: "B", text: "H2(g) + I2(g) ⇌ 2HI(g)" },
      { label: "C", text: "CH4(g) + 2O2(g) → CO2(g) + 2H2O(g)" },
      { label: "D", text: "PCl5(g) ⇌ PCl3(g) + Cl2(g)" },
      { label: "E", text: "N2O4(g) ⇌ 2NO2(g)" },
    ],
    key: "C",
    explanation:
      "Pembakaran metana (CH4) menghasilkan CO2 dan H2O berlangsung satu arah dan tidak kembali menjadi CH4 dan O2 pada kondisi reaksi tersebut.",
  },
  {
    bank: "evaluasi",
    number: 3,
    indicator: "11.4.3",
    level: "C3",
    stem: "Untuk reaksi heterogen CaCO3(s) ⇌ CaO(s) + CO2(g), rumusan tetapan kesetimbangan konsentrasi (Kc) yang benar adalah ...",
    options: [
      { label: "A", text: "Kc = ([CaO][CO2]) / [CaCO3]" },
      { label: "B", text: "Kc = [CaO][CO2]" },
      { label: "C", text: "Kc = [CO2]" },
      { label: "D", text: "Kc = 1 / [CO2]" },
      { label: "E", text: "Kc = [CO2] / [CaCO3]" },
    ],
    key: "C",
    explanation:
      "Zat padat murni CaCO3(s) dan CaO(s) tidak dimasukkan ke persamaan Kc, sehingga Kc = [CO2].",
  },
  {
    bank: "evaluasi",
    number: 4,
    indicator: "11.4.3",
    level: "C3",
    stem: "Dalam wadah 1 L pada keadaan setimbang terdapat 0,5 mol A, 0,4 mol B, dan 1,0 mol C sesuai reaksi A(g) + B(g) ⇌ C(g). Nilai Kc reaksi tersebut adalah ...",
    options: [
      { label: "A", text: "0,2" },
      { label: "B", text: "2,0" },
      { label: "C", text: "4,0" },
      { label: "D", text: "5,0" },
      { label: "E", text: "10,0" },
    ],
    key: "D",
    explanation:
      "Karena V = 1 L, maka [A]=0,5 M, [B]=0,4 M, [C]=1,0 M. Kc = [C]/([A][B]) = 1,0/(0,5 × 0,4) = 1,0/0,2 = 5,0.",
  },
  {
    bank: "evaluasi",
    number: 5,
    indicator: "11.4.3",
    level: "C4",
    stem: "Suatu reaksi kesetimbangan memiliki nilai Kc = 1,2 × 10^-5 pada suhu T. Kesimpulan yang paling tepat mengenai komposisi zat saat setimbang adalah ...",
    options: [
      { label: "A", text: "Jumlah produk jauh lebih banyak daripada pereaksi" },
      { label: "B", text: "Jumlah pereaksi jauh lebih banyak daripada produk" },
      { label: "C", text: "Reaksi tidak pernah terjadi" },
      { label: "D", text: "Konsentrasi pereaksi sama dengan nol" },
      { label: "E", text: "Katalis harus ditambahkan agar nilai Kc menjadi besar" },
    ],
    key: "B",
    explanation:
      "Nilai Kc yang sangat kecil (<< 1) menunjukkan pembilang (produk) jauh lebih kecil daripada penyebut (pereaksi) pada keadaan setimbang.",
  },
  {
    bank: "evaluasi",
    number: 6,
    indicator: "11.4.4",
    level: "C3",
    stem: "Pada suhu tertentu, reaksi PCl5(g) ⇌ PCl3(g) + Cl2(g) mencapai setimbang dengan P(PCl5) = 0,5 atm, P(PCl3) = 1 atm, dan P(Cl2) = 1 atm. Nilai Kp adalah ...",
    options: [
      { label: "A", text: "0,5" },
      { label: "B", text: "1,0" },
      { label: "C", text: "2,0" },
      { label: "D", text: "4,0" },
      { label: "E", text: "8,0" },
    ],
    key: "C",
    explanation:
      "Kp = (P(PCl3) × P(Cl2)) / P(PCl5) = (1 × 1) / 0,5 = 2,0.",
  },
  {
    bank: "evaluasi",
    number: 7,
    indicator: "11.4.4",
    level: "C3",
    stem: "Nilai Δn untuk persamaan hubungan Kp = Kc(RT)^Δn pada reaksi 2SO2(g) + O2(g) ⇌ 2SO3(g) adalah ...",
    options: [
      { label: "A", text: "+2" },
      { label: "B", text: "+1" },
      { label: "C", text: "0" },
      { label: "D", text: "-1" },
      { label: "E", text: "-2" },
    ],
    key: "D",
    explanation:
      "Δn = jumlah koefisien gas produk − jumlah koefisien gas pereaksi = 2 − (2 + 1) = −1.",
  },
  {
    bank: "evaluasi",
    number: 8,
    indicator: "11.4.2",
    level: "C3",
    stem: "Pada reaksi setimbang H2(g) + I2(g) ⇌ 2HI(g), apabila tekanan wadah diperbesar pada suhu tetap maka kesetimbangan akan ...",
    options: [
      { label: "A", text: "Bergeser ke kanan" },
      { label: "B", text: "Bergeser ke kiri" },
      { label: "C", text: "Tidak bergeser" },
      { label: "D", text: "Berhenti seketika" },
      { label: "E", text: "Memperbesar nilai Kc" },
    ],
    key: "C",
    explanation:
      "Jumlah mol gas di kiri (1 + 1 = 2) sama dengan jumlah mol gas di kanan (2), sehingga perubahan tekanan/volume tidak menggeser kesetimbangan.",
  },
  {
    bank: "evaluasi",
    number: 9,
    indicator: "11.4.2",
    level: "C3",
    stem: "Pada sistem setimbang N2(g) + 3H2(g) ⇌ 2NH3(g), jika gas NH3 yang terbentuk terus dikeluarkan dari sistem, maka kesetimbangan akan bergeser ke arah ...",
    options: [
      { label: "A", text: "Kanan, menghasilkan lebih banyak NH3" },
      { label: "B", text: "Kiri, menguraikan NH3" },
      { label: "C", text: "Tidak bergeser" },
      { label: "D", text: "Menurunkan suhu sistem secara permanen" },
      { label: "E", text: "Mengubah nilai Kp menjadi lebih kecil" },
    ],
    key: "A",
    explanation:
      "Pengurangan konsentrasi produk (NH3) membuat sistem berusaha mengganti NH3 yang hilang dengan bergeser ke kanan.",
  },
  {
    bank: "evaluasi",
    number: 10,
    indicator: "11.4.5",
    level: "C4",
    stem: "Dalam proses Haber-Bosch (N2 + 3H2 ⇌ 2NH3 + kalor), penggunaan suhu optimum sekitar 450°C (bukan suhu terlalu rendah) bertujuan agar ...",
    options: [
      { label: "A", text: "Nilai Kp menjadi nol" },
      { label: "B", text: "Reaksi tidak membutuhkan katalis besi" },
      { label: "C", text: "Laju reaksi tetap cukup cepat sehingga produksi amonia ekonomis" },
      { label: "D", text: "Kesetimbangan bergeser sepenuhnya ke arah reaktan" },
      { label: "E", text: "Tekanan parsial gas N2 menjadi nol" },
    ],
    key: "C",
    explanation:
      "Secara termodinamika suhu rendah menguntungkan hasil NH3, tetapi laju reaksinya sangat lambat. Suhu optimum dipilih agar laju reaksi tetap memadai bagi industri.",
  },
];

async function main() {
  console.log(
    "Menambahkan data dummy: Latihan, Kuis Interaktif, Evaluasi Akhir, & Pretest/Posttest..."
  );

  // 1. Seed bank latihan (12 soal)
  const { data: latihanRows, error: latihanErr } = await admin
    .from("questions")
    .upsert(LATIHAN_DUMMY, { onConflict: "bank,number" })
    .select("id");

  if (latihanErr) {
    throw new Error(`Gagal upsert soal latihan: ${latihanErr.message}`);
  }

  // 2. Seed bank kuis (10 soal)
  const { data: kuisRows, error: kuisErr } = await admin
    .from("questions")
    .upsert(KUIS_DUMMY, { onConflict: "bank,number" })
    .select("id");

  if (kuisErr) {
    throw new Error(`Gagal upsert soal kuis: ${kuisErr.message}`);
  }

  // 2b. Seed bank evaluasi akhir (10 soal)
  const { data: evaluasiRows, error: evaluasiErr } = await admin
    .from("questions")
    .upsert(EVALUASI_DUMMY, { onConflict: "bank,number" })
    .select("id");

  if (evaluasiErr) {
    throw new Error(`Gagal upsert soal evaluasi: ${evaluasiErr.message}`);
  }

  // 3. Isi pretest & posttest dengan 20 soal seimbang dari bank tryout
  const { data: tryoutRows, error: tryoutErr } = await admin
    .from("questions")
    .select("id, number, indicator")
    .eq("bank", "tryout")
    .order("number", { ascending: true });

  if (tryoutErr) {
    throw new Error(`Gagal membaca soal tryout: ${tryoutErr.message}`);
  }

  if (!tryoutRows || tryoutRows.length < 20) {
    console.warn(
      `Bank tryout hanya berisi ${tryoutRows?.length ?? 0} soal (<20). Jalankan "npm run seed" terlebih dahulu agar pretest/posttest dapat diisi 20 soal.`
    );
  } else {
    // Ambil 20 soal bernomor ganjil (1, 3, 5, ..., 39) agar tersebar merata di semua indikator
    const selected20Ids = tryoutRows
      .filter((_q, idx) => idx % 2 === 0)
      .slice(0, 20)
      .map((q) => q.id);

    const { error: setErr } = await admin.from("test_sets").upsert(
      [
        {
          type: "pretest",
          question_ids: selected20Ids,
          is_open: true,
          duration_min: 45,
        },
        {
          type: "posttest",
          question_ids: selected20Ids,
          is_open: true,
          duration_min: 45,
        },
      ],
      { onConflict: "type" }
    );

    if (setErr) {
      throw new Error(`Gagal mengisi pretest/posttest: ${setErr.message}`);
    }

    console.log(
      `- Pretest & Posttest : ${selected20Ids.length} soal ditetapkan & status TERBUKA (siap diuji)`
    );
  }

  console.log(`- Bank latihan       : ${latihanRows?.length ?? 0} soal (3 per submateri)`);
  console.log(`- Bank kuis          : ${kuisRows?.length ?? 0} soal interaktif dengan kunci & pembahasan`);
  console.log(`- Bank evaluasi      : ${evaluasiRows?.length ?? 0} soal evaluasi akhir`);
  console.log("Seed data dummy selesai!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
