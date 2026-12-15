// Builds the two Shiki (TextMate) themes "horizon-dawn" and "horizon-night" from the --syntax-*
// and --bg-code tokens in tokens.css, so code colours have one source of truth and are covered
// by scripts/check-contrast.mjs. Used by astro.config.mjs (markdown.shikiConfig.themes).
import { fileURLToPath } from 'node:url';
import { readTokens, resolveToken } from './token-utils.mjs';

const tokensPath = fileURLToPath(new URL('./tokens.css', import.meta.url));

/** token name (without --syntax-) -> TextMate scopes */
const scopeMap = [
  ['punctuation', ['punctuation', 'meta.brace', 'keyword.operator', 'punctuation.separator', 'punctuation.terminator']],
  ['property', [
    'variable', 'variable.other', 'variable.parameter', 'variable.other.property', 'variable.other.object.property',
    'meta.object-literal.key', 'support.type.property-name', 'entity.name.tag.yaml', 'variable.other.readwrite',
    'punctuation.definition.variable', 'variable.other.normal.shell', 'variable.other.member', 'entity.name.variable',
  ]],
  ['keyword', [
    'keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new',
    'keyword.operator.expression', 'keyword.operator.logical.python', 'keyword.other', 'variable.language',
    'markup.heading', 'keyword.type', 'support.type.primitive',
  ]],
  ['string', [
    'string', 'string.quoted', 'string.template', 'string.unquoted', 'punctuation.definition.string',
    'string.regexp', 'markup.inline.raw', 'string.unquoted.plain.out.yaml', 'string.unquoted.block.yaml',
  ]],
  ['number', [
    'constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'support.constant',
    'variable.other.constant', 'constant.character.escape', 'variable.other.enummember',
  ]],
  ['function', [
    'entity.name.function', 'support.function', 'meta.function-call.generic', 'support.function.builtin.shell',
    'entity.name.command.shell', 'entity.name.function.decorator', 'meta.decorator', 'support.function.git',
  ]],
  ['type', [
    'entity.name.type', 'entity.name.class', 'support.class', 'support.type', 'entity.other.inherited-class',
    'entity.name.namespace', 'entity.other.attribute-name', 'storage.type.class.jsdoc', 'entity.name.type.namespace',
  ]],
  ['tag', ['entity.name.tag', 'punctuation.definition.tag', 'meta.tag.sgml', 'markup.underline.link']],
  ['inserted', ['markup.inserted', 'meta.diff.header.to-file', 'punctuation.definition.inserted']],
  ['deleted', ['markup.deleted', 'meta.diff.header.from-file', 'punctuation.definition.deleted', 'invalid']],
  ['comment', ['comment', 'punctuation.definition.comment', 'string.comment']],
];

const fontStyles = { comment: 'italic' };

export function buildTheme(mode) {
  const tokens = readTokens(tokensPath);
  const c = (name) => resolveToken(tokens, name, mode).toLowerCase();
  const tokenColors = scopeMap.map(([key, scope]) => ({
    name: key,
    scope,
    settings: { foreground: c(`--syntax-${key}`), ...(fontStyles[key] ? { fontStyle: fontStyles[key] } : {}) },
  }));
  tokenColors.push(
    { scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
    { scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
  );
  return {
    name: mode === 'light' ? 'horizon-dawn' : 'horizon-night',
    type: mode,
    colors: { 'editor.background': c('--bg-code'), 'editor.foreground': c('--syntax-text') },
    fg: c('--syntax-text'),
    bg: c('--bg-code'),
    tokenColors,
  };
}

export const horizonDawn = buildTheme('light');
export const horizonNight = buildTheme('dark');
