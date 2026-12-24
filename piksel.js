const operasiDua = {
  tambah: (a, b) => Math.min(255, a + b),
  kurang: (a, b) => Math.max(0, a - b),
  kali:   (a, b) => Math.round(a * b / 255),
  bagi:   (a, b) => Math.min(255, Math.round(a / Math.max(b, 1) * 255)),
  and:    (a, b) => a & b,
  or:     (a, b) => a | b,
  xor:    (a, b) => a ^ b,
  not:    a => 255 - a
};