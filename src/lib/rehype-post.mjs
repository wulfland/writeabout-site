// Rehype plugins for post bodies (kept out of src/content on purpose).
//  1. rehypeDemoteHeadings: the post title is the only h1; if the body uses h1, shift every heading down one level.
//  2. rehypeImages: width/height for /wp-content/uploads images (read from public/) and for remote images (static map in
//     src/data/remote-image-sizes.json), alt text from src/data/alt-text.json where the WordPress alt is empty ("" there = decorative),
//     lazy loading except the first image.
import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import { imageSize } from 'image-size';
import ALT from '../data/alt-text.json' with { type: 'json' };
import REMOTE_SIZES from '../data/remote-image-sizes.json' with { type: 'json' };

const HEADING = /^h([1-6])$/;

export function rehypeDemoteHeadings() {
  return (tree) => {
    let min = 7;
    visit(tree, 'element', (n) => {
      const m = HEADING.exec(n.tagName);
      if (m) min = Math.min(min, Number(m[1]));
    });
    if (min !== 1) return;
    visit(tree, 'element', (n) => {
      const m = HEADING.exec(n.tagName);
      if (m) n.tagName = `h${Math.min(6, Number(m[1]) + 1)}`;
    });
  };
}

// Heading levels never skip (WCAG 1.3.1 / Lighthouse heading-order): the title is the h1, so the body starts at h2 and
// each heading is at most one level below the previous one.
export function rehypeHeadingOrder() {
  return (tree) => {
    let prev = 1;
    visit(tree, 'element', (n) => {
      const m = HEADING.exec(n.tagName);
      if (!m) return;
      const level = Math.min(Number(m[1]), prev + 1);
      n.tagName = `h${level}`;
      prev = level;
    });
  };
}

// A t.co link used as an image source is a tracking redirect that sets third-party cookies; show it as a plain link instead.
export function rehypeTcoImages() {
  return (tree) => {
    visit(tree, 'element', (n, i, parent) => {
      if (n.tagName !== 'img' || !parent || i === undefined || !/^https?:\/\/t\.co\//.test(String(n.properties?.src ?? ''))) return;
      const href = String(n.properties.src);
      parent.children[i] = { type: 'element', tagName: 'a', properties: { href }, children: [{ type: 'text', value: href.replace(/^https?:\/\//, '') }] };
    });
  };
}

const dimCache = new Map();
export function localImageSize(src) {
  if (!src || !src.startsWith('/')) return undefined;
  const clean = decodeURI(src.split(/[?#]/)[0]);
  if (dimCache.has(clean)) return dimCache.get(clean);
  const file = path.resolve('public', '.' + clean);
  let r;
  try {
    const { width, height } = imageSize(fs.readFileSync(file));
    if (width && height) r = { width, height };
  } catch {
    r = undefined;
  }
  dimCache.set(clean, r);
  return r;
}

export function rehypeImages() {
  return (tree) => {
    visit(tree, 'element', (n) => {
      if (n.tagName !== 'img') return;
      const p = (n.properties ??= {});
      const known = ALT[String(p.src ?? '')];
      if (known !== undefined && !String(p.alt ?? '').trim()) p.alt = known;
      else if (p.alt === undefined) p.alt = '';
    });
    let first = true;
    visit(tree, 'element', (n) => {
      // A link whose only content is an image with empty alt needs a name (WCAG H30).
      if (n.tagName === 'a' && n.children.length === 1 && n.children[0].tagName === 'img' && !String(n.children[0].properties?.alt ?? '').trim()) {
        (n.properties ??= {})['ariaLabel'] = 'Open image in full size';
      }
      if (n.tagName !== 'img') return;
      const props = (n.properties ??= {});
      const dims = localImageSize(String(props.src ?? '')) ?? REMOTE_SIZES[String(props.src ?? '')];
      if (dims && props.width === undefined) {
        props.width = dims.width;
        props.height = dims.height;
      }
      if (first) {
        first = false;
      } else {
        props.loading = 'lazy';
        props.decoding = 'async';
      }
    });
  };
}
