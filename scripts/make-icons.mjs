// Genera los íconos PNG de la PWA (mismo dibujo que public/icon.svg), sin dependencias.
// Uso: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const BG = [0x0d, 0x5c, 0x63], RING = [0xff, 0x5a, 0x3c], FG = [0xfa, 0xf6, 0xf1];
// "F" en coordenadas de 512
const F = [[196, 176, 328, 216], [196, 176, 240, 356], [196, 256, 312, 296]];

function shade(x, y, { round, pad }) {
  // x, y en 0..512 (área segura reducida en los íconos maskable)
  const X = (x - 256) / pad + 256, Y = (y - 256) / pad + 256;
  const r = 112;
  if (round) {
    const cx = Math.min(Math.max(x, r), 512 - r), cy = Math.min(Math.max(y, r), 512 - r);
    if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) return null;
  }
  if (F.some(([a, b, c, d]) => X >= a && X <= c && Y >= b && Y <= d)) return FG;
  const dist = Math.hypot(X - 256, Y - 256);
  if (Math.abs(dist - 150) <= 22) return RING;
  return BG;
}

function png(size, opts) {
  const S = 4, raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const c = shade(((x + (sx + 0.5) / S) * 512) / size, ((y + (sy + 0.5) / S) * 512) / size, opts);
        if (c) { r += c[0]; g += c[1]; b += c[2]; a++; }
      }
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = a ? r / a : 0; raw[o + 1] = a ? g / a : 0; raw[o + 2] = a ? b / a : 0; raw[o + 3] = (255 * a) / (S * S);
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc32(b) { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

const out = new URL('../public/', import.meta.url);
writeFileSync(new URL('icon-192.png', out), png(192, { round: true, pad: 1 }));
writeFileSync(new URL('icon-512.png', out), png(512, { round: true, pad: 1 }));
writeFileSync(new URL('icon-maskable-512.png', out), png(512, { round: false, pad: 1.25 }));
writeFileSync(new URL('apple-touch-icon.png', out), png(180, { round: false, pad: 1.1 }));
console.log('Íconos generados en public/');
