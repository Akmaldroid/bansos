/**************************************************
 * FUZZY LOGIC SPK PENERIMA BANTUAN SOSIAL
 * Metode : Fuzzy Mamdani (Stabil & Aman)
 * Output : Skor 0.0 - 1.0 + kategori kelayakan
 **************************************************/

/* ==============================
   FUNGSI KEANGGOTAAN
   ============================== */

// Fungsi linear turun
function turun(x, a, b) {
  if (x <= a) return 1;
  if (x >= b) return 0;
  return (b - x) / (b - a);
}

// Fungsi linear naik
function naik(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  return (x - a) / (b - a);
}

// Fungsi segitiga
function segitiga(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

/* ==============================
   FUZZIFIKASI INPUT
   ============================== */

// Penghasilan (Rp)
function fuzzyPenghasilan(x) {
  return {
    rendah: turun(x, 1000000, 3000000),
    sedang: segitiga(x, 2000000, 3500000, 5000000),
    tinggi: naik(x, 4000000, 6000000)
  };
}

// Jumlah tanggungan
function fuzzyTanggungan(x) {
  return {
    sedikit: turun(x, 1, 3),
    sedang: segitiga(x, 2, 4, 6),
    banyak: naik(x, 5, 7)
  };
}

// Kondisi rumah (0–100)
function fuzzyRumah(x) {
  return {
    buruk: turun(x, 30, 50),
    sedang: segitiga(x, 40, 60, 80),
    baik: naik(x, 70, 90)
  };
}

/* ==============================
   RULE BASE (ANTI BOLONG)
   ============================== */

function inferensi(p, t, r) {
  let rules = [];

  // ===== PRIORITAS TINGGI (SANGAT LAYAK) =====
  rules.push(Math.min(p.rendah, t.banyak, r.buruk));  // R1
  rules.push(Math.min(p.rendah, t.sedang, r.buruk));  // R2 (FIX KRITIS)
  rules.push(Math.min(p.rendah, t.banyak, r.sedang)); // R3

  // ===== PRIORITAS MENENGAH (LAYAK) =====
  rules.push(Math.min(p.rendah, t.sedang, r.sedang)); // R4
  rules.push(Math.min(p.sedang, t.banyak, r.buruk));  // R5

  // ===== PRIORITAS RENDAH =====
  rules.push(Math.min(p.sedang, t.sedang, r.sedang)); // R6
  rules.push(Math.min(p.tinggi, r.baik));             // R7

  return rules;
}

/* ==============================
   DEFUZZIFIKASI (AMAN)
   ============================== */

function defuzzifikasi(rules) {
  // Bobot sesuai tingkat prioritas bansos
  const bobot = [
    1.0, // R0 sangat layak
    0.9, // R1 sangat layak
    0.8, // R2 sangat layak
    0.7, // R3 layak
    0.6, // R4 layak
    0.5, // R5 cukup
    0.4, // R6 cukup
    0.3, // R7 tidak layak
    0.2, // R8 tidak layak
    0.1  // R9 sangat tidak layak
  ];

  let pembilang = 0;
  let penyebut = 0;

  for (let i = 0; i < rules.length; i++) {
    pembilang += rules[i] * bobot[i];
    penyebut += rules[i];
  }

  /**
   * SAFETY NET:
   * Kalau tidak ada rule aktif,
   * fallback ke logika sosial minimum
   */
  if (penyebut === 0) return 0.6;

  return pembilang / penyebut;
}

/* ==============================
   KATEGORI KELAYAKAN
   ============================== */

function kategoriKelayakan(skor) {
  if (skor >= 0.8) return "Sangat Layak";
  if (skor >= 0.6) return "Layak";
  if (skor >= 0.4) return "Cukup Layak";
  if (skor >= 0.2) return "Kurang Layak";
  return "Sangat Tidak Layak";
}

/* ==============================
   FUNGSI UTAMA
   ============================== */

function hitungFuzzy(penghasilan, tanggungan, kondisiRumah) {

  // 1. Fuzzifikasi
  const p = fuzzyPenghasilan(penghasilan);
  const t = fuzzyTanggungan(tanggungan);
  const r = fuzzyRumah(kondisiRumah);

  // 2. Inferensi
  const rules = inferensi(p, t, r);

  // 3. Defuzzifikasi
  const skor = defuzzifikasi(rules);

  // 4. Kategori
  const kategori = kategoriKelayakan(skor);

  return {
    skor: skor.toFixed(2),
    kategori: kategori
  };
}
