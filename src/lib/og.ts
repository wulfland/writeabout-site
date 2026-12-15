// Open Graph image: the dawn band (night sky, skyline silhouette, one amber horizon line) with the post title.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import wawoff from 'wawoff2';

let fonts: { name: string; data: Buffer; weight: 400 | 600; style: 'normal' }[] | undefined;
async function loadFonts() {
  if (fonts) return fonts;
  const load = async (file: string) => Buffer.from(await wawoff.decompress(fs.readFileSync(path.resolve('public/fonts', file))));
  fonts = [
    { name: 'Source Serif 4', data: await load('source-serif-4-latin-600-normal.woff2'), weight: 600, style: 'normal' },
    { name: 'Inter', data: await load('inter-latin-400-normal.woff2'), weight: 400, style: 'normal' },
    { name: 'Inter', data: await load('inter-latin-600-normal.woff2'), weight: 600, style: 'normal' },
  ];
  return fonts;
}

// Deterministic skyline (same generator idea as HorizonLine).
function skyline(width: number, base: number) {
  let seed = 20111121;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const out: { x: number; w: number; h: number }[] = [];
  let x = 0;
  while (x < width) {
    const w = 28 + Math.round(rand() * 80);
    const centre = 1 - Math.abs(x / width - 0.7) * 1.3;
    const h = Math.round(20 + rand() * 50 + Math.max(0, centre) * rand() * 70);
    out.push({ x, w, h });
    x += w;
  }
  return out.map((b) => ({
    type: 'div',
    props: { style: { position: 'absolute', left: b.x, top: base - b.h, width: b.w, height: b.h, background: '#070d18' } },
  }));
}

export async function ogImage(title: string, kicker = 'writeabout.net'): Promise<Buffer> {
  const t = title.length > 120 ? title.slice(0, 117).trimEnd() + '…' : title;
  const size = t.length > 90 ? 44 : t.length > 60 ? 52 : 62;
  const HORIZON = 520;
  const tree = {
    type: 'div',
    props: {
      style: { width: 1200, height: 630, position: 'relative', display: 'flex', background: 'linear-gradient(180deg, #0e1a2d 0%, #203047 82%)', fontFamily: 'Inter' },
      children: [
        { type: 'div', props: { style: { position: 'absolute', left: 0, top: HORIZON - 90, width: 1200, height: 90, background: 'linear-gradient(180deg, rgba(232,160,74,0) 0%, rgba(232,160,74,0.18) 100%)' } } },
        ...skyline(1200, HORIZON),
        { type: 'div', props: { style: { position: 'absolute', left: 0, top: HORIZON, width: 1200, height: 3, background: '#e8a04a', boxShadow: '0 0 18px rgba(232,160,74,0.8)' } } },
        { type: 'div', props: { style: { position: 'absolute', left: 0, top: HORIZON + 3, width: 1200, height: 107, background: '#070d18' } } },
        {
          type: 'div',
          props: {
            style: { position: 'absolute', left: 72, top: 64, width: 1056, height: 340, display: 'flex', flexDirection: 'column' },
            children: [
              { type: 'div', props: { style: { fontSize: 26, color: '#f0b977', letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600, marginBottom: 26 }, children: kicker } },
              { type: 'div', props: { style: { fontFamily: 'Source Serif 4', fontWeight: 600, fontSize: size, lineHeight: 1.14, color: '#f7f4ed' }, children: t } },
            ],
          },
        },
        { type: 'div', props: { style: { position: 'absolute', left: 72, top: HORIZON + 38, fontSize: 28, color: '#c0cada', display: 'flex' }, children: 'Michael Kaufmann · writeabout.net' } },
      ],
    },
  };
  const svg = await satori(tree as any, { width: 1200, height: 630, fonts: await loadFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
