function prosesGeo(nama) {
  if (!$('berkas').files.length) return alert('Pilih gambar dulu.');
  const w = asli.width, h = asli.height;
  const sumber = ctxAsli.getImageData(0, 0, w, h);
  const hasilData = ctxHasil.createImageData(w, h);

  const tx = Number($('geserX').value), ty = Number($('geserY').value);
  const rad = Number($('sudut').value) * Math.PI / 180;
  const s = Number($('skala').value) || 1;
  const cx = (w - 1) / 2, cy = (h - 1) / 2;

  // Untuk tiap piksel hasil, cari asal pikselnya (inverse mapping)
  const peta = {
    translasi: (x, y) => [x - tx, y - ty],
    rotasi: (x, y) => [
      Math.cos(rad) * (x - cx) + Math.sin(rad) * (y - cy) + cx,
      -Math.sin(rad) * (x - cx) + Math.cos(rad) * (y - cy) + cy
    ],
    scaling: (x, y) => [(x - cx) / s + cx, (y - cy) / s + cy],
    flipH: (x, y) => [w - 1 - x, y],
    flipV: (x, y) => [x, h - 1 - y]
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [u, v] = peta[nama](x, y).map(Math.round); // nearest neighbor
      if (u < 0 || u >= w || v < 0 || v >= h) continue;
      const i = (y * w + x) * 4, j = (v * w + u) * 4;
      for (let k = 0; k < 4; k++) hasilData.data[i + k] = sumber.data[j + k];
    }
  }

  aktif = null;
  ctxHasil.putImageData(hasilData, 0, 0);
  $('judulHasil').textContent = 'Hasil: ' + nama;
}

document.querySelectorAll('[data-geo]').forEach(btn =>
  btn.addEventListener('click', () => prosesGeo(btn.dataset.geo)));