function prosesFuzzy() {
  const penghasilan = parseFloat(document.getElementById("penghasilan").value);
  const tanggungan  = parseInt(document.getElementById("tanggungan").value);
  const rumah       = parseFloat(document.getElementById("rumah").value);

  if (isNaN(penghasilan) || isNaN(tanggungan) || isNaN(rumah)) {
    alert("Mohon isi semua data dengan benar.");
    return;
  }

  // Panggil fungsi utama fuzzy
  const hasil = hitungFuzzy(penghasilan, tanggungan, rumah);

  // Tampilkan hasil
  document.getElementById("skor").innerText = hasil.skor;
  document.getElementById("kategori").innerText = hasil.kategori;
}
