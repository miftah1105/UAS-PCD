const $ = id => document.getElementById(id);
const asli = $('asli'), hasil = $('hasil');
const ctxAsli = asli.getContext('2d', { willReadFrequently: true });
const ctxHasil = hasil.getContext('2d');
const operasi = { grayscale, biner, hsv, ycbcr };
let aktif = null;

// Membaca gambar yang dipilih dan menampilkannya
$('berkas').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const skala = Math.min(1, 800 / Math.max(img.width, img.height));
    asli.width = hasil.width = Math.round(img.width * skala);
    asli.height = hasil.height = Math.round(img.height * skala);
    ctxAsli.drawImage(img, 0, 0, asli.width, asli.height);
    ctxHasil.drawImage(asli, 0, 0);
    URL.revokeObjectURL(img.src);
    if (aktif) proses();
  };
  img.src = URL.createObjectURL(file);
});

// Mengolah gambar piksel demi piksel (tiap piksel = R, G, B, A)
function proses() {
  if (!aktif || !asli.width || !$('berkas').files.length) return;
  const data = ctxAsli.getImageData(0, 0, asli.width, asli.height);
  const p = data.data;
  const t = Number($('ambang').value);
  const kanal = Number($('kanal').value);
  const pakaiKanal = (aktif === 'hsv' || aktif === 'ycbcr') && kanal >= 0;
  for (let i = 0; i < p.length; i += 4) {
    let c = operasi[aktif](p[i], p[i + 1], p[i + 2], t);
    if (pakaiKanal) c = [c[kanal], c[kanal], c[kanal]];
    [p[i], p[i + 1], p[i + 2]] = c;
  }
  ctxHasil.putImageData(data, 0, 0);
  $('judulHasil').textContent = 'Hasil: ' + aktif;
}

// Menghubungkan tombol, slider, dan pilihan kanal
document.querySelectorAll('[data-op]').forEach(btn =>
  btn.addEventListener('click', () => { aktif = btn.dataset.op; proses(); }));
$('ambang').addEventListener('input', e => { $('nilaiAmbang').value = e.target.value; proses(); });
$('kanal').addEventListener('change', proses);

let gambar2 = null;

$('berkas2').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => { gambar2 = img; };
  img.src = URL.createObjectURL(file);
});

function prosesDua(nama) {
  if (!$('berkas').files.length) return alert('Pilih gambar pertama dulu.');
  if (nama !== 'not' && !gambar2) return alert('Pilih gambar kedua dulu.');

  const data = ctxAsli.getImageData(0, 0, asli.width, asli.height);
  const p = data.data;

  // Samakan ukuran gambar kedua dengan gambar pertama
  const bantu = document.createElement('canvas');
  bantu.width = asli.width;
  bantu.height = asli.height;
  const ctx = bantu.getContext('2d');
  if (gambar2) ctx.drawImage(gambar2, 0, 0, bantu.width, bantu.height);
  const q = ctx.getImageData(0, 0, bantu.width, bantu.height).data;

  for (let i = 0; i < p.length; i += 4) {
    for (let k = 0; k < 3; k++) {
      p[i + k] = operasiDua[nama](p[i + k], q[i + k]);
    }
  }

  aktif = null;
  ctxHasil.putImageData(data, 0, 0);
  $('judulHasil').textContent = 'Hasil: ' + nama;
}

document.querySelectorAll('[data-dua]').forEach(btn =>
  btn.addEventListener('click', () => prosesDua(btn.dataset.dua)));