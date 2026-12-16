#!/usr/bin/env node
// Count raw string occurrences of modern CSS features, user-preference queries and token tiers
// in one stylesheet. Escaped utility class names and @supports tests are counted too, so read
// the numbers as leads and confirm a construct by reading the rule.
// Usage: node css-census.mjs <path-to-local.css>
// Reads a local copy only; fetch the stylesheet yourself and record its URL and digest.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const file = process.argv[2];
if (!file) {
  console.error('usage: node css-census.mjs <path-to-local.css>');
  process.exit(2);
}
const css = readFileSync(file, 'utf8');
const count = (re) => (css.match(re) || []).length;

const patterns = {
  layer: /@layer\b/g,
  supports: /@supports\b/g,
  container: /@container\b/g,
  has: /:has\(/g,
  colorMix: /color-mix\(/g,
  viewTransition: /view-transition/g,
  startingStyle: /@starting-style/g,
  contentVisibility: /content-visibility/g,
  scrollTimeline: /animation-timeline/g,
  interpolateSize: /interpolate-size/g,
  cornerShape: /corner-shape/g,
  dynamicViewport: /\d*dvh\b/g,
  safeArea: /safe-area/g,
  textWrapBalance: /text-wrap:\s*balance/g,
  textWrapPretty: /text-wrap:\s*pretty/g,
  tabularNums: /tabular-nums/g,
  focusVisible: /:focus-visible/g,
  reducedMotion: /prefers-reduced-motion/g,
  reducedTransparency: /prefers-reduced-transparency/g,
  forcedColors: /forced-colors/g,
  prefersContrast: /prefers-contrast/g,
  hoverHover: /hover:\s*hover/g,
  pointerCoarse: /pointer:\s*coarse/g,
  fontDisplaySwap: /font-display:\s*swap/g,
  unicodeRange: /unicode-range/g,
};

const rawOccurrences = Object.fromEntries(Object.entries(patterns).map(([k, re]) => [k, count(re)]));
const vars = [...new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))];
const scale = vars.filter((v) => /-(0\d\d|[1-9]\d{2,3})$/.test(v)).length;
const semantic = vars.filter((v) => /-(bg|fg|border|ring|overlay|shadow)-/.test(v)).length;
const component = vars.filter((v) => /-(btn|modal|carousel|sidebar|scrubber|dock)-/.test(v)).length;
const states = vars.filter((v) => /-(hover|pressed|active|disabled)(-|$)/.test(v)).length;

console.log(JSON.stringify({
  file,
  sha256: createHash('sha256').update(css).digest('hex'),
  bytes: Buffer.byteLength(css),
  method: 'raw regex occurrences, not parsed rules',
  rawOccurrences,
  tokens: { total: vars.length, numberedScale: scale, semanticRole: semantic, componentScoped: component, stateVariants: states },
}, null, 2));
