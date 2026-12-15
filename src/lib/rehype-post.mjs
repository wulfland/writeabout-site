// Rehype plugins for post bodies (kept out of src/content on purpose).
//  1. rehypeDemoteHeadings: the post title is the only h1; if the body uses h1, shift every heading down one level.
//  2. rehypeImages: width/height for /wp-content/uploads images (read from public/), lazy loading except the first image.
import fs from 'node:fs';
import path from 'node:path';
import { visit } from 'unist-util-visit';
import { imageSize } from 'image-size';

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
    let first = true;
    visit(tree, 'element', (n) => {
      // A link whose only content is an image with empty alt needs a name (WCAG H30).
      if (n.tagName === 'a' && n.children.length === 1 && n.children[0].tagName === 'img' && !String(n.children[0].properties?.alt ?? '').trim()) {
        (n.properties ??= {})['ariaLabel'] = 'Open image in full size';
      }
      if (n.tagName !== 'img') return;
      const props = (n.properties ??= {});
      const dims = localImageSize(String(props.src ?? ''));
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

// Remark plugin: prose such as "http://<siteurl>/x" or "AreEqual<string>(...)" is parsed as raw HTML by Markdown.
// Turn raw tags that are not real HTML elements back into literal text (the source of truth stays untouched).
const KNOWN = new Set(('a abbr address article aside audio b blockquote br button caption cite code col colgroup dd del details dfn div dl dt em ' +
  'figcaption figure footer h1 h2 h3 h4 h5 h6 header hr i iframe img input ins kbd label li main mark nav ol p picture pre q s samp section small ' +
  'source span strong sub summary sup table tbody td tfoot th thead time tr u ul var video wbr center font tt strike big u embed object param ' +
  'script style noscript svg path').split(' '));
export function remarkLiteralUnknownTags() {
  return (tree) => {
    visit(tree, 'html', (node, index, parent) => {
      if (!parent || index === undefined) return;
      const m = /^<\/?([A-Za-z][A-Za-z0-9-]*)(\s[^>]*)?\/?>$/.exec(node.value.trim());
      if (m && !KNOWN.has(m[1].toLowerCase()) && !m[1].includes('-')) parent.children[index] = { type: 'text', value: node.value };
    });
  };
}
