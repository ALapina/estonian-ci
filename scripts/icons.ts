// Draws the app icons (DESIGN.md 9.3) from simple shapes and writes them as PNG and SVG, so the icons
// are reproducible without an image editor. Run: pnpm icons
//
// The design: a page with lines of text on a blue field. Everything sits inside the central 80% circle,
// so the same picture works as a maskable icon on Android and as the Home Screen icon on iOS.

import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

type RGB = [number, number, number];
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  color: RGB;
}

const BLUE: RGB = [0x0f, 0x5c, 0xa8];
const PAPER: RGB = [0xfb, 0xfa, 0xf7];
const INK: RGB = [0x1f, 0x23, 0x28];
const MARK: RGB = [0xf2, 0xc1, 0x2e];

/** Shapes in a 100 × 100 box, drawn in order. */
function shapes(): Rect[] {
  const page = { x: 28, y: 22, w: 44, h: 56, r: 5 };
  // Lines of words; the yellow word is the new word of the text.
  const rows: [number, RGB][][] = [
    [[11, INK], [17, INK]],
    [[8, INK], [11, MARK], [9, INK]],
    [[16, INK], [12, INK]],
    [[13, INK], [6, INK]],
  ];
  const words: Rect[] = [];
  rows.forEach((row, i) => {
    let x = page.x + 7;
    for (const [w, color] of row) {
      words.push({ x, y: page.y + 11 + i * 10, w, h: 4.6, r: 2.3, color });
      x += w + 2;
    }
  });
  return [{ x: 0, y: 0, w: 100, h: 100, r: 0, color: BLUE }, { ...page, color: PAPER }, ...words];
}

function inside(px: number, py: number, s: Rect): boolean {
  if (px < s.x || px > s.x + s.w || py < s.y || py > s.y + s.h) return false;
  const r = Math.min(s.r, s.w / 2, s.h / 2);
  const cx = Math.min(Math.max(px, s.x + r), s.x + s.w - r);
  const cy = Math.min(Math.max(py, s.y + r), s.y + s.h - r);
  return (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
}

/** RGBA pixels of the icon at `size` px, with 4 × 4 supersampling. */
function render(size: number): Buffer {
  const list = shapes();
  const out = Buffer.alloc(size * size * 4);
  const ss = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < ss; sy++) {
        for (let sx = 0; sx < ss; sx++) {
          const px = ((x + (sx + 0.5) / ss) / size) * 100;
          const py = ((y + (sy + 0.5) / ss) / size) * 100;
          let c: RGB = BLUE;
          for (const s of list) if (inside(px, py, s)) c = s.color;
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const i = (y * size + x) * 4;
      const n = ss * ss;
      out[i] = Math.round(r / n);
      out[i + 1] = Math.round(g / n);
      out[i + 2] = Math.round(b / n);
      out[i + 3] = 255;
    }
  }
  return out;
}

function png(size: number): Buffer {
  const rgba = render(size);
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function svg(): string {
  const hex = (c: RGB) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  const body = shapes()
    .map((s) => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r}" fill="${hex(s.color)}"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>\n`;
}

mkdirSync('public/icons', { recursive: true });
for (const size of [192, 512]) writeFileSync(`public/icons/icon-${size}.png`, png(size));
writeFileSync('public/icons/apple-touch-icon.png', png(180));
writeFileSync('public/icons/favicon-32.png', png(32));
writeFileSync('public/favicon.svg', svg());
console.log('public/icons: icon-192.png, icon-512.png, apple-touch-icon.png, favicon-32.png; public/favicon.svg');
