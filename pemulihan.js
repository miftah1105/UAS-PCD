let citraNoise = null;
$('berkas').addEventListener('change', () => citraNoise = null);

function psnr(a, b) {
  let jumlah = 0, n = 0;
  for (let i = 0; i < a.length; i += 4)
    for (let k = 0; k < 3; k++) {
      jumlah += (a[i+k] - b[i+k]) ** 2;
      n++;
    }
  return (10 * Math.log10(255 * 255 / (jumlah / n))).toFixed(2);
}

function filter3x3(img, jenis) {
  const { width: w, height: h, data: p } = img;
  const out = new ImageData(new Uint8ClampedArray(p), w, h);
  for (let y = 1; y < h - 1; y++)       // piksel tepi dibiarkan
    for (let x = 1; x < w - 1; x++)
      for (let k = 0; k < 3; k++) {
        const t = [];
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            t.push(p[((y+dy) * w + x + dx) * 4 + k]);
        out.data[(y * w + x) * 4 + k] = jenis === 'median'
          ? t.sort((a, b) => a - b)[4]
          : t.reduce((a, b) => a + b) / 9;
      }
  return out;
}

function prosesPulih(nama) {
  if (!$('berkas').files.length) return alert('Pilih gambar dulu.');
  if (nama !== 'noise' && !citraNoise) return alert('Tambahkan noise dulu.');
  const bersih = ctxAsli.getImageData(0, 0, asli.width, asli.height);
  let hasilData;

  if (nama === 'noise') {
    citraNoise = ctxAsli.getImageData(0, 0, asli.width, asli.height);
    const p = citraNoise.data, peluang = Number($('kadar').value) / 100;
    for (let i = 0; i < p.length; i += 4)
      if (Math.random() < peluang)
        p[i] = p[i+1] = p[i+2] = Math.random() < 0.5 ? 0 : 255;
    hasilData = citraNoise;
  } else {
    hasilData = filter3x3(citraNoise, nama);
  }

  aktif = null;
  ctxHasil.putImageData(hasilData, 0, 0);
  $('judulHasil').textContent =
    `Hasil: ${nama} (PSNR ${psnr(bersih.data, hasilData.data)} dB)`;
}

document.querySelectorAll('[data-pulih]').forEach(btn =>
  btn.addEventListener('click', () => prosesPulih(btn.dataset.pulih)));