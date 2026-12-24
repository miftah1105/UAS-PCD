// Jumlah bit Huffman = total frekuensi semua gabungan simpul
function bitHuffman(hist) {
  const f = hist.filter(v => v > 0);
  if (f.length === 1) return f[0];
  let bit = 0;
  while (f.length > 1) {
    f.sort((a, b) => a - b);
    const gabung = f.shift() + f.shift();
    bit += gabung;
    f.push(gabung);
  }
  return bit;
}

function lapor(nama, asal, hasilByte, mutu) {
  $('judulHasil').textContent =
    `${nama}: ${(asal / 1024).toFixed(1)} KB → ${(hasilByte / 1024).toFixed(1)} KB, ` +
    `rasio ${(asal / hasilByte).toFixed(2)}:1, PSNR ${mutu}`;
}

function prosesMampat(nama) {
  if (!$('berkas').files.length) return alert('Pilih gambar dulu.');
  const w = asli.width, h = asli.height;

  // Kedua metode diuji pada citra grayscale yang sama
  const abu = ctxAsli.getImageData(0, 0, w, h);
  const p = abu.data;
  for (let i = 0; i < p.length; i += 4)
    p[i] = p[i+1] = p[i+2] = keGray(p[i], p[i+1], p[i+2]);
  aktif = null;
  ctxHasil.putImageData(abu, 0, 0);
  const asal = w * h; // 1 byte per piksel

  if (nama === 'huffman') {
    const byte = Math.ceil(bitHuffman(hitung(p, 0)) / 8);
    return lapor('Huffman', asal, byte, 'tak hingga (lossless)');
  }

  hasil.toBlob(blob => {
    const img = new Image();
    img.onload = () => {
      ctxHasil.drawImage(img, 0, 0);
      const q = ctxHasil.getImageData(0, 0, w, h).data;
      lapor('JPEG', asal, blob.size, psnr(p, q) + ' dB');
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(blob);
  }, 'image/jpeg', Number($('mutu').value));
}

document.querySelectorAll('[data-mampat]').forEach(btn =>
  btn.addEventListener('click', () => prosesMampat(btn.dataset.mampat)));