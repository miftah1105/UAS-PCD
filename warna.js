// Konversi warna. Menerima r, g, b (0-255), mengembalikan 3 nilai.
const batas = v => Math.max(0, Math.min(255, Math.round(v)));

// Luminansi (ITU-R BT.601)
const keGray = (r, g, b) => batas(0.299 * r + 0.587 * g + 0.114 * b);

function grayscale(r, g, b) {
  const y = keGray(r, g, b);
  return [y, y, y];
}

// Lebih terang atau sama dengan ambang t = putih, sisanya hitam
function biner(r, g, b, t) {
  const v = keGray(r, g, b) >= t ? 255 : 0;
  return [v, v, v];
}

// HSV, diskalakan ke 0-255 agar bisa ditampilkan
function hsv(r, g, b) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return [batas(h / 360 * 255), batas(s * 255), max];
}

// YCbCr (BT.601 full range)
function ycbcr(r, g, b) {
  return [
    keGray(r, g, b),
    batas(128 - 0.168736 * r - 0.331264 * g + 0.5 * b),
    batas(128 + 0.5 * r - 0.418688 * g - 0.081312 * b)
  ];
}