#!/usr/bin/env node
// Renders public/favicon.svg to public/favicon.ico (16 + 32 px, PNG-in-ICO) and public/apple-touch-icon.png (180 px).
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const svg = fs.readFileSync('public/favicon.svg', 'utf8');
const png = (size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

const sizes = [16, 32];
const images = sizes.map(png);
const head = Buffer.alloc(6);
head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
let offset = 6 + 16 * images.length;
const dir = images.map((img, i) => {
  const e = Buffer.alloc(16);
  e[0] = sizes[i]; e[1] = sizes[i]; e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
  e.writeUInt32LE(img.length, 8); e.writeUInt32LE(offset, 12);
  offset += img.length;
  return e;
});
fs.writeFileSync('public/favicon.ico', Buffer.concat([head, ...dir, ...images]));
fs.writeFileSync('public/apple-touch-icon.png', png(180));
console.log('wrote public/favicon.ico and public/apple-touch-icon.png');
