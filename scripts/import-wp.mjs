#!/usr/bin/env node
// A1 content pipeline: WordPress.com REST API export (_import/api) -> Markdown + comments + uploads.
// Idempotent: the output tree (src/content/posts, src/content/comments, public/wp-content/uploads) is
// deleted and rebuilt deterministically on every run.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IN_API = path.join(ROOT, '_import/api');
const IN_MEDIA = path.join(ROOT, '_import/media/wp-content/uploads');
const OUT_POSTS = path.join(ROOT, 'src/content/posts');
const OUT_COMMENTS = path.join(ROOT, 'src/content/comments');
const OUT_UPLOADS = path.join(ROOT, 'public/wp-content/uploads');
const REPORT_JSON = path.join(ROOT, 'migration/a1_import_log.json');

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(IN_API, f), 'utf8'));
const rawPosts = readJson('posts.json');
const posts = (Array.isArray(rawPosts) ? rawPosts : rawPosts.posts).filter((p) => p.type === 'post' && p.status === 'publish');
const rawComments = readJson('comments.json');
const comments = Array.isArray(rawComments) ? rawComments : rawComments.comments;

const log = {
  remoteImages: [], missingImages: [], unknownShortcodes: [], unknownMarkup: {}, emptyAlt: {},
  droppedBlocks: {}, internalUnmapped: [], germanPosts: [], notes: [],
};
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };

// ---------- helpers ----------
const decode = (s) => cheerio.load(`<p>${s}</p>`, null, false)('p').text();
const q = (s) => JSON.stringify(s);
const UP_RE = /^https?:\/\/(?:i\d\.wp\.com\/)?(?:mkaufmannblog\.wordpress\.com|writeabout\.net)\/wp-content\/uploads\/([^?#]*)(?:[?#].*)?$/i;
const FILES_RE = /^https?:\/\/mkaufmannblog\.files\.wordpress\.com\/(\d{4}\/\d\d\/[^?#]*)(?:[?#].*)?$/i;
const WPPROXY_RE = /^https?:\/\/i\d\.wp\.com\/((?!mkaufmannblog\.wordpress\.com|writeabout\.net)[^/]+\/.*)$/i;
const INTERNAL_RE = /^https?:\/\/(?:www\.)?(?:mkaufmannblog\.wordpress\.com|writeabout\.net)(\/[^]*)?$/i;

const byId = new Map(posts.map((p) => [p.ID, p]));
const postPath = (p) => new URL(p.URL).pathname; // /YYYY/MM/DD/slug/
const shortMap = new Map(posts.map((p) => [p.short_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''), postPath(p)]));

const usedUploads = new Set(); // decoded relative paths
const webUpload = (rel) => '/wp-content/uploads/' + rel.split('/').map((s) => encodeURIComponent(s).replace(/[()]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())).join('/');

/** Rewrite an uploads URL to a local path. preferOriginal: map "-1024x576" variants back to the original if it exists. */
function localUpload(url, preferOriginal) {
  const m = url.match(UP_RE) || url.match(FILES_RE);
  if (!m) return null;
  let rel = decodeURIComponent(m[1]);
  if (preferOriginal) {
    const orig = rel.replace(/-\d+x\d+(\.[A-Za-z0-9]+)$/, '$1');
    if (orig !== rel && fs.existsSync(path.join(IN_MEDIA, orig))) rel = orig;
  }
  usedUploads.add(rel);
  return webUpload(rel);
}

function rewriteHref(href) {
  const px = href.match(WPPROXY_RE);
  if (px) href = 'https://' + px[1].replace(/\?.*$/, '');
  const up = localUpload(href, false);
  if (up) return up;
  const sm = href.match(/^https?:\/\/wp\.me\/([^?#]*)(#.*)?$/i);
  if (sm) {
    const hit = shortMap.get('wp.me/' + sm[1].replace(/\/$/, ''));
    if (hit) return hit + (sm[2] || '');
    log.internalUnmapped.push(href);
    return href;
  }
  const m = href.match(INTERNAL_RE);
  if (m) {
    const rest = m[1] || '/';
    const pm = rest.match(/^\/\?p=(\d+)(#.*)?$/);
    if (pm) {
      const t = byId.get(Number(pm[1]));
      if (t) return postPath(t) + (pm[2] || '');
      log.internalUnmapped.push(href);
      return href;
    }
    return rest.replace(/\/comment-page-\d+\/?(#comment-\d+)/, '/$1');
  }
  return href;
}

// ---------- code languages ----------
const LANG = { csharp: 'csharp', 'c#': 'csharp', cs: 'csharp', powershell: 'powershell', ps: 'powershell', ps1: 'powershell', bash: 'bash', shell: 'bash', sh: 'bash',
  yaml: 'yaml', yml: 'yaml', xml: 'xml', html: 'html', js: 'javascript', jscript: 'javascript', javascript: 'javascript', json: 'json', plain: 'text', text: 'text',
  python: 'python', latex: 'latex', sql: 'sql', css: 'css', ts: 'typescript', typescript: 'typescript', java: 'java', diff: 'diff', vb: 'vb', cpp: 'cpp' };
const unknownLang = new Set();
function langOf(cls) {
  const m = (cls || '').match(/brush:\s*([\w#+-]+)/);
  if (!m) return 'text';
  const k = m[1].toLowerCase();
  if (!LANG[k]) unknownLang.add(k);
  return LANG[k] || 'text';
}

// ---------- HTML cleanup (cheerio) ----------
const DROP_SEL = ['script', 'style', 'noscript', '.sharedaddy', '.sd-sharing-enabled', '.jp-relatedposts', '#jp-post-flair', '.wpcnt',
  '.wp-block-jetpack-related-posts', '.wp-block-post-author', '.twitter-share', 'a.twitter-share-button', 'a.twitter-follow-button', 'a.twitter-hashtag-button', 'a.twitter-mention-button'];
const UNWRAP_CLASS = /(^|\s)(wlWriterEditableSmartContent|wp-block-syntaxhighlighter-code|wp-block-embed__wrapper|wp-block-image|wp-block-post-author-biography|wp-block-embed|embed-twitter|embed-x|wp-block-group|wp-block-columns|wp-block-column)(\s|$)/;

function cleanHtml(post) {
  const $ = cheerio.load(post.content, null, false);
  for (const sel of DROP_SEL) $(sel).each((_, el) => { bump(log.droppedBlocks, sel); $(el).remove(); });

  // VideoPress iframe -> local <video> from attachments
  $('iframe').each((_, el) => {
    const src = $(el).attr('src') || '';
    if (/video\.wordpress\.com\/embed/.test(src)) {
      const atts = Object.values(post.attachments || {});
      const vid = atts.find((a) => /^video\//.test(a.mime_type || ''));
      if (vid) {
        const poster = atts.find((a) => /^image\//.test(a.mime_type || '') && /first_frame/.test(a.URL));
        const v = localUpload(vid.URL, false);
        const pu = poster ? localUpload(poster.URL, false) : null;
        $(el).replaceWith(`<video controls preload="metadata"${pu ? ` poster="${pu}"` : ''} src="${v}"></video>`);
        return;
      }
      log.notes.push(`${post.slug}: VideoPress iframe without local attachment`);
    }
    const yt = src.match(/(?:youtube(?:-nocookie)?\.com\/embed\/|youtu\.be\/)([\w-]{6,})/);
    if (yt) { $(el).replaceWith(`<p><a href="https://www.youtube.com/watch?v=${yt[1]}">https://www.youtube.com/watch?v=${yt[1]}</a></p>`); return; }
    log.notes.push(`${post.slug}: unhandled iframe ${src}`);
    $(el).remove();
  });

  // code blocks
  $('pre').each((_, el) => {
    const $el = $(el);
    if ($el.find('pre').length) { $el.replaceWith($el.html()); return; } // wrapper pre of the Live Writer code plugin
  });
  // WordPress "preformatted" blocks that contain links are boxed prose, not code: render as a quote, keep links.
  $('pre.wp-block-preformatted').each((_, el) => {
    const $el = $(el);
    if ($el.find('a').length) $el.replaceWith($('<blockquote></blockquote>').append($('<p></p>').html($el.html())));
  });
  $('pre').each((_, el) => {
    const $el = $(el);
    const lang = langOf($el.attr('class'));
    let text = $el.text().replace(/\r\n?/g, '\n').replace(/^\n+/, '').replace(/\s+$/, '');
    $el.replaceWith($('<pre></pre>').attr('data-lang', lang).append($('<code></code>').text(text)));
  });

  // unwrap structural wrappers (repeat: they nest)
  for (let i = 0; i < 4; i++) {
    $('div,figure').each((_, el) => {
      const cls = $(el).attr('class') || '';
      if (el.tagName === 'figure' && /wp-block-(image|table|pullquote)|align|size-/.test(cls) && !UNWRAP_CLASS.test(cls)) return;
      if (UNWRAP_CLASS.test(cls) || (el.tagName === 'div' && !cls) ) $(el).replaceWith($(el).contents());
    });
  }
  $('div,figure').each((_, el) => {
    const cls = $(el).attr('class') || '';
    if (el.tagName === 'div') { bump(log.unknownMarkup, `div.${cls}`); $(el).replaceWith($(el).contents()); }
  });
  $('figure.wp-block-pullquote').each((_, el) => { $(el).replaceWith($('<blockquote></blockquote>').append($(el).find('p, cite').length ? $(el).find('blockquote').length ? $(el).find('blockquote').contents() : $(el).contents() : $(el).contents())); });

  // images: choose original over resized variant, rewrite URLs, drop srcset/sizes
  $('img').each((_, el) => {
    const $i = $(el);
    let src = $i.attr('src') || '';
    const alt = $i.attr('alt') || '';
    const px = src.match(WPPROXY_RE);
    if (px) { src = 'https://' + px[1].replace(/\?.*$/, ''); $i.attr('src', src); log.remoteImages.push({ post: post.slug, url: src }); }
    if (UP_RE.test(src) || FILES_RE.test(src)) $i.attr('src', localUpload(src, true));
    else if (/user-images\.githubusercontent\.com/.test(src)) log.remoteImages.push({ post: post.slug, url: src });
    else if (/^https?:/.test(src) && /(wp\.com|wordpress\.com)/.test(src)) log.notes.push(`${post.slug}: unhandled wp image ${src}`);
    if (!alt.trim()) bump(log.emptyAlt, post.slug);
    for (const a of ['srcset', 'sizes', 'loading', 'width', 'height', 'class', 'style']) $i.removeAttr(a);
    for (const a of Object.keys(el.attribs)) if (a.startsWith('data-')) $i.removeAttr(a);
  });
  $('a[href]').each((_, el) => {
    const h = $(el).attr('href');
    if (/[<>]|%3[CE]/i.test(h)) { $(el).replaceWith($(el).contents()); return; } // placeholder URL such as http://<siteurl>/x is not a link
    if (/^(https?:\/\/[^/]*)?\/mentions\/[^/]+\/?$/.test(h)) { $(el).replaceWith($(el).contents()); return; } // WordPress @-mention: plain text
    $(el).attr('href', rewriteHref(h));
    for (const a of ['rel', 'target', 'class', 'style']) $(el).removeAttr(a);
  });
  // tables: gfm needs a header row
  $('table').each((_, el) => {
    const $t = $(el);
    if (!$t.find('th').length) {
      const first = $t.find('tr').first();
      first.find('td').each((__, td) => { td.tagName = 'th'; td.name = 'th'; });
    }
  });
  // empty paragraphs
  $('p').each((_, el) => { if (!$(el).text().replace(/ /g, ' ').trim() && !$(el).find('img,video,iframe').length) $(el).remove(); });
  return $.html();
}

// Remote images that no longer load at their origin (copy fetched from web.archive.org, 2026-12-15).
const ARCHIVED_IMAGES = {
  'https://alm-days.de/assets/img/sponsor/alegri-logo.jpg': '/images/archive/alegri-logo.jpg',
};

// ---------- turndown ----------
function makeTurndown() {
  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*', strongDelimiter: '**', hr: '---', linkStyle: 'inlined' });
  td.use(gfm);
  // Literal text such as <siteurl>, Resolve<T> or <string> in prose and link text must not become raw HTML (code is not escaped by turndown).
  const baseEscape = td.escape.bind(td);
  td.escape = (s) => baseEscape(s).replace(/<(?=[A-Za-z\/!?])/g, '\\<');
  td.addRule('fencedCodeLang', {
    filter: (n) => n.nodeName === 'PRE',
    replacement: (_c, n) => {
      let lang = n.getAttribute('data-lang') || 'text';
      const code = n.textContent.replace(/\n+$/, '');
      // Unlabelled blocks of shell commands ("$ git …"): label them bash so they get highlighting and a label.
      if (lang === 'text') {
        const lines = code.split('\n').filter((l) => l.trim());
        if (lines.length && lines.filter((l) => /^\$ /.test(l)).length / lines.length >= 0.5) lang = 'bash';
      }
      const runs = code.match(/`{3,}/g) || [];
      const fence = '`'.repeat(Math.max(3, ...runs.map((r) => r.length + 1)));
      return `\n\n${fence}${lang}\n${code}\n${fence}\n\n`;
    },
  });
  td.addRule('video', {
    filter: 'video',
    replacement: (_c, n) => `\n\n<video controls preload="metadata"${n.getAttribute('poster') ? ` poster="${n.getAttribute('poster')}"` : ''} src="${n.getAttribute('src')}"></video>\n\n`,
  });
  td.addRule('figcaption', { filter: 'figcaption', replacement: (c) => `\n\n*${c.trim()}*\n\n` });
  return td;
}
const turndown = makeTurndown();

function detectShortcodes(post, md) {
  const body = md.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
  const noLinks = body.replace(/\\?\[[^\]\n]*\\?\]\([^)\n]*\)/g, '');
  for (const m of noLinks.matchAll(/(?<!\\)\[\/?([a-z_][\w-]*)(?:[ =][^\]\n]*)?\](?!\()/g)) log.unknownShortcodes.push({ post: post.slug, text: m[0].slice(0, 80) });
}

// ---------- language ----------
const DE = new Set('der die das und ist nicht ein eine einen einem einer mit für auf von zu den dem des im auch sich wie es als wir sie ich aber oder wenn bei nach nur noch kann können werden wird sind war haben hat dass diese dieser einfach mehr aus über um zum zur dann schon wurde man mich mein meine uns'.split(' '));
const EN = new Set('the and is not a an with for on of to in that this it as we you i but or if at from only can will are was have has be been more about then just by which what your our they there their into than so also these those do does when how'.split(' '));
function detectLang(title, md) {
  const text = (title + ' ' + md.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ').replace(/\(\/?[^)\s]*\)/g, ' ')).toLowerCase();
  let de = 0, en = 0;
  for (const w of text.match(/[a-zäöüß]+/g) || []) { if (DE.has(w)) de++; if (EN.has(w)) en++; }
  return { lang: de > en ? 'de' : 'en', de, en };
}

// ---------- excerpt ----------
function makeExcerpt(post) {
  let t = decode(post.excerpt.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  t = t.replace(/\s*\[(…|\.\.\.)\]\s*$/, '').replace(/…$/, '').trim();
  if (t.length > 200) {
    t = t.slice(0, 199);
    const sp = t.lastIndexOf(' ');
    if (sp > 120) t = t.slice(0, sp);
    t = t.replace(/[\s,;:.\-–]+$/, '') + '…';
  }
  return t;
}

// ---------- clean output dirs ----------
for (const d of [OUT_POSTS, OUT_COMMENTS, OUT_UPLOADS]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }

// ---------- posts ----------
const sorted = [...posts].sort((a, b) => a.ID - b.ID);
const slugSeen = new Set();
const meta = [];
for (const p of sorted) {
  const u = new URL(p.URL);
  const m = u.pathname.match(/^\/(\d{4})\/(\d\d)\/(\d\d)\/([^/]+)\/$/);
  if (!m) throw new Error('unexpected URL ' + p.URL);
  const [, Y, M, D, slug] = m;
  if (p.slug !== slug) log.notes.push(`slug field differs from URL slug for ${p.ID}: ${p.slug} vs ${slug}; URL wins`);
  const key = `${Y}/${M}/${D}/${slug}`;
  if (slugSeen.has(key)) throw new Error('duplicate ' + key);
  slugSeen.add(key);

  const html = cleanHtml({ ...p, slug });
  let md = turndown.turndown(html).replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  detectShortcodes({ slug }, md);
  const { lang, de, en } = detectLang(decode(p.title), md);
  if (lang === 'de') log.germanPosts.push({ slug, url: p.URL, de, en });

  const cats = Object.values(p.categories || {}).map((c) => c.slug).sort();
  const tags = Object.values(p.tags || {}).map((c) => c.slug).sort();
  let cover = null;
  if (p.featured_image) cover = localUpload(p.featured_image, true) || (log.notes.push(`${slug}: cover not local ${p.featured_image}`), null);

  const fm = [
    '---',
    `title: ${q(decode(p.title))}`,
    `date: ${q(p.date)}`,
    `updated: ${q(p.modified)}`,
    `slug: ${q(slug)}`,
    `wpId: ${p.ID}`,
    `wpGuid: ${q(p.guid)}`,
    `author: ${q(p.author.name)}`,
    `lang: ${q(lang)}`,
    `categories: ${JSON.stringify(cats)}`,
    `tags: ${JSON.stringify(tags)}`,
    `excerpt: ${q(makeExcerpt(p))}`,
    ...(cover ? [`cover: ${q(cover)}`] : []),
    '---',
    '',
  ].join('\n');
  const file = path.join(OUT_POSTS, Y, M, D, slug + '.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Remote images whose origin is gone: served from an archived copy in public/images/archive/.
  for (const [remote, local] of Object.entries(ARCHIVED_IMAGES)) md = md.split(remote).join(local);
  fs.writeFileSync(file, fm + md + '\n');
  meta.push({ wpId: p.ID, slug, key });
}

// ---------- comments ----------
const ALLOWED = new Set(['p', 'a', 'code', 'pre', 'em', 'strong', 'ul', 'ol', 'li', 'blockquote', 'br']);
const ALIAS = { b: 'strong', i: 'em' };
function cleanComment(html) {
  const $ = cheerio.load(html || '', null, false);
  $('script,style,iframe,object,embed,img,form,input,button,textarea,select,svg').remove();
  const walk = (node) => {
    $(node).contents().each((_, el) => {
      if (el.type !== 'tag') return;
      let t = ALIAS[el.tagName] || el.tagName;
      const href = el.tagName === 'a' ? el.attribs.href : null;
      walk(el);
      if (!ALLOWED.has(t)) { $(el).replaceWith($(el).contents()); return; }
      el.tagName = t; el.name = t;
      for (const a of Object.keys(el.attribs)) $(el).removeAttr(a);
      if (t === 'a') {
        if (href && /\/mentions\/[^/]+\/?$/.test(href)) $(el).replaceWith($(el).contents());
        else if (href && /^(https?:|mailto:|\/)/i.test(href)) { $(el).attr('href', rewriteHref(href)); $(el).attr('rel', 'nofollow ugc'); }
        else $(el).replaceWith($(el).contents());
      }
    });
  };
  walk($.root());
  return $.html().trim().replace(/https?:\/\/mkaufmannblog\.files\.wordpress\.com\/(\d{4}\/\d\d\/[^\s"<?#]*)/g, (_m, rel) => localUpload(_m, false));
}
const byPost = new Map();
let commentsSkipped = 0;
for (const c of comments) {
  if (c.status && c.status !== 'approved') { commentsSkipped++; continue; }
  if (!byId.has(c.post.ID) || c.post.type !== 'post') { commentsSkipped++; continue; }
  const arr = byPost.get(c.post.ID) || [];
  arr.push({ id: c.ID, parent: c.parent ? c.parent.ID : 0, author: ((c.author && c.author.name) || 'Anonymous') === 'mkaufmannblog' ? 'Michael Kaufmann' : (c.author && c.author.name) || 'Anonymous', date: c.date, html: cleanComment(c.content) });
  byPost.set(c.post.ID, arr);
}
let commentCount = 0;
for (const [id, arr] of [...byPost].sort((a, b) => a[0] - b[0])) {
  arr.sort((a, b) => a.id - b.id);
  commentCount += arr.length;
  fs.writeFileSync(path.join(OUT_COMMENTS, `${id}.json`), JSON.stringify(arr, null, 2) + '\n');
}

// ---------- copy uploads ----------
// Large files: PDFs (conference handouts, up to 49 MB) exceed the 25 MiB Workers asset limit and bloat git,
// so they are not copied to public/; they are listed in migration/handouts.json and served elsewhere (see
// MIGRATION_PLAN.md, "Handouts"). PNG/JPEG over OPT_MIN_BYTES are scaled to at most OPT_MAX_PX on the long edge
// with macOS `sips` (same file name and format); results are cached in _import/optimized so reruns are identical.
const OPT_MIN_BYTES = 800 * 1024;
const OPT_MAX_PX = 2000;
const OPT_CACHE = path.join(ROOT, '_import/optimized');
const { execFileSync } = await import('node:child_process');
const missing = [];
const handouts = [];
let copied = 0;
let optimized = 0;
// Unreferenced attachments: media attached to posts in WordPress but not used in any body. Copied (never PDFs)
// so old hotlinks and image-search hits to writeabout.net/wp-content/uploads/... keep working.
const unreferenced = new Set();
const pagesJson = fs.existsSync(path.join(ROOT, '_import/api/pages.json')) ? readJson('pages.json') : [];
for (const post of [...posts, ...(Array.isArray(pagesJson) ? pagesJson : [])]) {
  for (const att of Object.values(post.attachments || {})) {
    const m = String(att.URL || '').match(UP_RE);
    if (!m) continue;
    const rel = decodeURIComponent(m[1]);
    if (usedUploads.has(rel) || path.extname(rel).toLowerCase() === '.pdf') continue;
    if (fs.existsSync(path.join(IN_MEDIA, rel))) unreferenced.add(rel);
  }
}
let copiedUnreferenced = 0;
for (const rel of [...new Set([...usedUploads, ...unreferenced])].sort()) {
  let src = path.join(IN_MEDIA, rel);
  if (!fs.existsSync(src)) { missing.push(rel); continue; }
  const ext = path.extname(rel).toLowerCase();
  if (ext === '.pdf') {
    handouts.push({ path: '/wp-content/uploads/' + rel, bytes: fs.statSync(src).size });
    continue;
  }
  if (['.png', '.jpg', '.jpeg'].includes(ext) && fs.statSync(src).size > OPT_MIN_BYTES) {
    const cached = path.join(OPT_CACHE, rel);
    if (!fs.existsSync(cached)) {
      fs.mkdirSync(path.dirname(cached), { recursive: true });
      execFileSync('sips', ['-Z', String(OPT_MAX_PX), src, '--out', cached], { stdio: 'ignore' });
    }
    if (fs.statSync(cached).size < fs.statSync(src).size) { src = cached; optimized++; }
  }
  const dst = path.join(OUT_UPLOADS, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  copied++;
  if (unreferenced.has(rel)) copiedUnreferenced++;
}
fs.writeFileSync(path.join(ROOT, 'migration/handouts.json'), JSON.stringify(handouts, null, 2) + '\n');
log.missingImages = missing;
log.handouts = handouts.length;
log.optimizedImages = optimized;
log.unreferencedAttachmentsCopied = copiedUnreferenced;

const uniq = (a, f = JSON.stringify) => [...new Map(a.map((x) => [f(x), x])).values()];
fs.writeFileSync(REPORT_JSON, JSON.stringify({
  posts: sorted.length, commentFiles: byPost.size, comments: commentCount, commentsSkipped, uploadsReferenced: usedUploads.size, uploadsCopied: copied,
  unknownLanguages: [...unknownLang], remoteImages: uniq(log.remoteImages), missingImages: missing, unknownShortcodes: uniq(log.unknownShortcodes),
  unknownMarkup: log.unknownMarkup, emptyAltPosts: log.emptyAlt, emptyAltTotal: Object.values(log.emptyAlt).reduce((a, b) => a + b, 0),
  droppedBlocks: log.droppedBlocks, internalUnmapped: uniq(log.internalUnmapped, String), germanPosts: log.germanPosts, notes: log.notes,
}, null, 2) + '\n');
console.log(`posts=${sorted.length} comments=${commentCount} in ${byPost.size} files; uploads copied=${copied} (unreferenced attachments ${copiedUnreferenced}) missing=${missing.length}; log: migration/a1_import_log.json`);
