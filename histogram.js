function hitung(p, k) { // k = 0,1,2 (R,G,B) atau -1 (abu-abu)
  const h = new Array(256).fill(0);
  for (let i = 0; i < p.length; i += 4)
    h[k < 0 ? keGray(p[i], p[i+1], p[i+2]) : p[i+k]]++;
  return h;
}

function gambarGrafik(daftar, warna) {
  const g = $('grafik').getContext('2d');
  g.clearRect(0, 0, 256, 150);
  const maks = Math.max(...daftar.flat());
  daftar.forEach((h, n) => {
    g.fillStyle = warna[n];
    h.forEach((v, x) => g.fillRect(x, 150, 1, -v / maks * 145));
  });
}

function cdf(h) {
  const total = h.reduce((a, b) => a + b);
  let jumlah = 0;
  return h.map(v => (jumlah += v) / total);
}

function prosesHist(nama) {
  if (!$('berkas').files.length) return alert('Pilih gambar dulu.');
  if (nama === 'matching' && !gambar2) return alert('Pilih gambar kedua dulu.');

  const data = ctxAsli.getImageData(0, 0, asli.width, asli.height);
  const p = data.data;
  const abu = hitung(p, -1);

  if (nama === 'stretching') {
    const min = abu.findIndex(v => v > 0);
    const max = 255 - [...abu].reverse().findIndex(v => v > 0);
    for (let i = 0; i < p.length; i += 4)
      for (let k = 0; k < 3; k++)
        p[i+k] = batas((p[i+k] - min) * 255 / Math.max(1, max - min));
  }

  if (nama === 'matching') {
    const c = document.createElement('canvas');
    c.width = asli.width; c.height = asli.height;
    const x = c.getContext('2d');
    x.drawImage(gambar2, 0, 0, c.width, c.height);
    const asal = cdf(abu);
    const target = cdf(hitung(x.getImageData(0, 0, c.width, c.height).data, -1));
    const peta = asal.map(v => {
      const j = target.findIndex(t => t >= v);
      return j < 0 ? 255 : j;
    });
    for (let i = 0; i < p.length; i += 4)
      p[i] = p[i+1] = p[i+2] = peta[keGray(p[i], p[i+1], p[i+2])];
  }

  aktif = null;
  ctxHasil.putImageData(data, 0, 0);
  $('judulHasil').textContent = 'Hasil: ' + nama;
  $('infoHist').textContent = 'Histogram: ' + nama;

  if (nama === 'rgb') {
    gambarGrafik([hitung(p, 0), hitung(p, 1), hitung(p, 2)],
      ['rgba(220,0,0,.5)', 'rgba(0,160,0,.5)', 'rgba(0,0,220,.5)']);
  } else if (nama === 'normal') {
    const jumlahPiksel = p.length / 4;
    const n = abu.map(v => v / jumlahPiksel);
    gambarGrafik([n], ['#1f5f8b']);
    $('infoHist').textContent = 'Normalisasi, peluang tertinggi: ' + Math.max(...n).toFixed(4);
  } else {
    gambarGrafik([hitung(p, -1)], ['#333']);
  }
}

document.querySelectorAll('[data-hist]').forEach(btn =>
  btn.addEventListener('click', () => prosesHist(btn.dataset.hist)));