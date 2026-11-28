import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { CORE, ARCHIVE, ARCHIVE_SHA, digest, files, read, manifest, generated, owned, snapshotTree } from './bundle.mjs';

const roles = ['researcher', 'coordinator', 'designer', 'graphics', 'builder', 'optimizer', 'reviewer'];
const headings = ['IDENTITY', 'WHAT YOU OWN', 'BOUNDARIES', 'WHAT YOU NEED TO KNOW BEFORE YOU START', 'WHAT YOU MUST LEARN', 'WHAT YOU MUST RESEARCH', 'YOUR TOOLS', 'YOUR INPUTS', 'YOUR OUTPUTS', 'YOUR GATE', 'YOUR HANDOFF', 'HOW YOU FAIL'];
const publicName = ['Au', 'ny'].join('');
const company = `${publicName} LLC`;
const legalLines = {
  LICENSE: `Copyright (c) 2026 ${company} and contributors`,
  'CONTRIBUTING.md': `You keep the copyright in what you wrote and grant ${company} the licenses in [CLA.md](CLA.md).`,
  'CHANGELOG.md': `- LICENSE names ${company} as copyright holder; outside contributions now require the CLA in CLA.md.`,
};
const product = ['Claude', 'Code'].join(' ');
const productPattern = new RegExp(product, 'gi');
const productPathPattern = new RegExp(`(?:~|\\$HOME|%USERPROFILE%|[A-Za-z]:)?[\\\\/]${product}(?=[\\\\/ ]|$)`, 'i');
const localPathPattern = /\/home\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\{1,2}Users\\{1,2}/i;
const publicHomeUrlPattern = /\bhttps?:\/\/[A-Za-z0-9.-]+(?::\d+)?\/home\/[A-Za-z0-9._-]+\//gi;
const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
// Public brand is allowed; private-stack traces stay blocked.
const forbidden = [
  product,
  ['Vau', 'lts'].join(''),
  ['A', 'UN-'].join(''),
  ['R', 'ND-'].join(''),
  ['linear', '.app'].join(''),
  ['/', 'Users', '/'].join(''),
  ['@', 'gmail'].join(''),
  ['site', 'builder', 'skill'].join('-'),
  ['orchestra', '-a1'].join(''),
  ['insta', 'box'].join(''),
  ['with', '-infisical'].join(''),
  ['agent', '-ops'].join(''),
  ['cli', '-run'].join(''),
  ['web', 'jev'].join(''),
  ['cua', '-driver'].join(''),
  ['desk', '-runner'].join(''),
  ['browser_pick', '_guard'].join(''),
  ['retry', '_guard'].join(''),
  ['route', 'gate'].join(''),
  ['skill', 'eval'].join(''),
  ['05_how_we', '_build_repos'].join(''),
];
export const privacyPattern = new RegExp(forbidden.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');

export function privacyIssues(name, text) {
  const issues = [];
  if (privacyPattern.test(name) || localPathPattern.test(name)) issues.push(`PRIVACY_NAME:${name}`);
  const legal = legalLines[name];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const original = lines[i];
    if (original === legal) continue;
    const normalised = original.includes('\\') || original.includes('"') || original.includes("'")
      ? original.replace(/\\ /g, ' ').replace(/["']/g, '')
      : original;
    if (productPathPattern.test(normalised)) { issues.push(`PRIVACY:${name}:${i + 1}`); continue; }
    const line = productPattern.test(original) ? original.replace(productPattern, 'PUBLIC_PRODUCT') : original;
    productPattern.lastIndex = 0;
    const localPathTarget = line.includes('/home/') || line.includes('/HOME/')
      ? line.replace(publicHomeUrlPattern, 'PUBLIC_URL/')
      : line;
    if (privacyPattern.test(line) || localPathPattern.test(localPathTarget) || (line.includes('@') && emailPattern.test(line))) {
      issues.push(`PRIVACY:${name}:${i + 1}`);
    }
    if (line.includes('\u2014')) issues.push(`VOICE:${name}:${i + 1}`);
  }
  return issues;
}

// Fenced blocks, closed the way a Markdown reader closes them: same marker, at least as
// long, indented up to three spaces. Returns each block's body and the non-fenced text.
function scanFences(text) {
  const blocks = [], visible = [];
  let marker = null, body = [];
  for (const line of text.replace(/\r\n/g, '\n').split('\n')) {
    const open = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (!marker) {
      if (open) { marker = open[1]; body = []; visible.push(''); }
      else visible.push(line.includes('`') ? line.replace(/`[^`]*`/g, '') : line);
      continue;
    }
    if (open && open[1][0] === marker[0] && open[1].length >= marker.length && !line.slice(line.indexOf(open[1]) + open[1].length).trim()) {
      blocks.push(body.join('\n'));
      marker = null;
    } else body.push(line);
    visible.push('');
  }
  return { blocks, visible: visible.join('\n') };
}

const visibleMarkdown = text => scanFences(text).visible;
export const fenced = text => scanFences(text).blocks;

function computeAnchors(text, precomputedVisible = null) {
  const result = new Set(), counts = new Map();
  const vis = precomputedVisible ?? visibleMarkdown(text);
  for (const match of vis.matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)) {
    const base = match[1].toLowerCase().replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N}_\-\s]/gu, '').replace(/ /g, '-');
    const count = counts.get(base) || 0;
    result.add(count ? `${base}-${count}` : base); counts.set(base, count + 1);
  }
  for (const m of text.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) result.add(m[1]);
  return result;
}

export function linkIssues(root, name, text, cache = null) {
  const body = cache ? cache.fences(name, text).visible : visibleMarkdown(text);
  const urls = [], issues = [], refs = new Map();
  for (const m of body.matchAll(/^\s*\[([^\]]+)\]:\s*(<[^>]+>|\S+)/gm)) refs.set(m[1].toLowerCase(), m[2].replace(/^<|>$/g, ''));
  for (const m of body.matchAll(/!?\[[^\]\n]*\]\(\s*(<[^>]+>|[^\s)]+)(?:\s+["'][^\n]*?["'])?\s*\)/g)) urls.push(m[1].replace(/^<|>$/g, ''));
  for (const m of body.matchAll(/!?\[([^\]\n]+)\]\[([^\]\n]*)\]/g)) {
    const key = (m[2] || m[1]).toLowerCase();
    if (!refs.has(key)) issues.push(`LINK:${name}:undefined reference ${key}`);
    else urls.push(refs.get(key));
  }
  for (const m of body.matchAll(/(?:href|src)=["']([^"']+)["']/g)) urls.push(m[1]);
  urls.push(...refs.values());
  for (const url of urls) {
    if (/^(?:https?:|mailto:|data:|\/\/)/i.test(url)) continue;
    if (/^[a-z][a-z0-9+.-]*:/i.test(url)) { issues.push(`LINK:${name}:unsupported URI`); continue; }
    try {
      const [pathQuery, fragment] = url.split('#'), path = decodeURIComponent(pathQuery.split('?')[0]);
      const target = path ? (path.startsWith('/') ? path.slice(1) : posix.normalize(posix.join(posix.dirname(name), path))) : name;
      if (!cache || !cache.has(target)) owned(root, target);
      if (fragment && target.endsWith('.md')) {
        const targetAnchors = cache && cache.has(target) ? cache.anchors(target) : computeAnchors(read(root, target));
        if (!targetAnchors.has(decodeURIComponent(fragment))) throw Error('missing heading');
      }
    } catch { issues.push(`LINK:${name}:unresolved ${url}`); }
  }
  return issues;
}

export function installClaimIssues(name, text, published = false) {
  const issues = [];
  const command = /\b(?:npx|npm\s+(?:exec|install|i)|pnpm\s+(?:dlx|add)|yarn\s+(?:dlx|add)|bunx)\s+.*website-build-skill/;
  for (const [i, line] of text.split('\n').entries()) {
    const at = line.search(command);
    const labelled = /planned|unavailable/i.test(at < 0 ? line : line.slice(0, at));
    if (at >= 0 && !labelled && !published) issues.push(`INSTALL_CLAIM:${name}:${i + 1}`);
    if (at >= 0 && labelled && published) issues.push(`STALE_CLAIM:${name}:${i + 1}`);
    if (/\b(?:curl|wget)\b.*\|\s*(?:sh|bash)/.test(line) && !labelled) issues.push(`INSTALL_CLAIM:${name}:${i + 1}`);
  }
  return issues;
}

// Every pinned action SHA, mapped to the upstream tag it actually is. Verified against the
// action repository's own tag list on the date it was added. A pin absent here is unverified.
const PINNED_VERSIONS = {
  'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1': 'v7.0.1',
  'actions/setup-node@820762786026740c76f36085b0efc47a31fe5020': 'v7.0.0',
  'actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1': 'v7.1.0',
  'ossf/scorecard-action@fa7117db83c52d787ae5a89f350999701505d78e': 'v2.5.0',
  'ossf/scorecard-action@23f22cd43608bae7a1f1fa2603d7314dee9538a5': 'v2.6.0',
  'actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9': 'v7.0.2',
  'github/codeql-action/upload-sarif@24c54180a607b1449ed407dd24f251e4e9147c8d': 'v4.38.3',
  'github/codeql-action/upload-sarif@33d7b85da1a04171e211befe2c739303b9a4c066': 'v4.39.3',
};

export function workflowIssues(name, text) {
  const issues = [];
  let workflow;
  try { workflow = JSON.parse(text); }
  catch { return [`WORKFLOW_FORMAT:${name}:use the JSON subset of YAML for structural validation`]; }
  const publisher = name === '.github/workflows/release.yml';
  const scorecard = name === '.github/workflows/scorecard.yml';
  const checkPermissions = (permissions, location, job) => {
    if (!permissions || typeof permissions !== 'object' || Array.isArray(permissions)) issues.push(`WORKFLOW_PERMISSIONS:${location}`);
    else for (const [key, value] of Object.entries(permissions)) {
      if (key === 'contents' && value === 'read') continue;
      if (value === 'none') continue;
      if (key === 'id-token' && value === 'write' &&
          ((publisher && job === 'publish') || (scorecard && job === 'analysis'))) continue;
      if (scorecard && job === 'analysis' &&
          ((key === 'actions' && value === 'read') || (key === 'security-events' && value === 'write'))) continue;
      issues.push(`WORKFLOW_PERMISSIONS:${location}:${key}`);
    }
  };
  checkPermissions(workflow.permissions, name);
  if (!workflow.concurrency || workflow.concurrency['cancel-in-progress'] !== true) issues.push(`WORKFLOW_CONCURRENCY:${name}`);
  const triggers = workflow.on === undefined ? []
    : typeof workflow.on === 'string' ? [workflow.on]
    : Array.isArray(workflow.on) ? workflow.on.filter(t => typeof t === 'string')
    : Object.keys(workflow.on);
  const forbiddenTriggers = ['pull_request_target', 'workflow_run', 'issue_comment'];
  for (const trigger of triggers) if (forbiddenTriggers.includes(trigger)) issues.push(`WORKFLOW_TRIGGER:${name}:${trigger}`);
  const injectable = /\$\{\{\s*(?:github\.event\b|github\.head_ref\b|inputs\.|github\.actor\b)[^}]*\}\}/;
  const visitRun = obj => {
    if (!obj || typeof obj !== 'object') return;
    for (const [key, value] of Object.entries(obj)) {
      if (key === 'run' && typeof value === 'string' && injectable.test(value)) issues.push(`WORKFLOW_INJECTION:${name}`);
      visitRun(value);
    }
  };
  visitRun(workflow);
  const visitUses = obj => {
    if (!obj || typeof obj !== 'object') return;
    for (const [key, value] of Object.entries(obj)) {
      if (key === 'uses') {
        const pinned = typeof value === 'string' && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_./-]+@[a-f0-9]{40}$/.test(value);
        if (!pinned) issues.push(`ACTION_PIN:${name}`);
        if (typeof value === 'string' && value.startsWith('actions/checkout@') && obj.with?.['persist-credentials'] !== false) issues.push(`WORKFLOW_CREDENTIALS:${name}`);
        if (pinned && !PINNED_VERSIONS[value]) issues.push(`ACTION_PIN:${name}:unverified pin ${value}`);
        if (typeof value === 'string' && typeof obj.name === 'string') {
          const labelled = obj.name.match(/\bv\d+(?:\.\d+)*\b/);
          const action = value.split('@')[0].split('/').pop();
          if (labelled && !obj.name.includes(`${action} ${labelled[0]}`)) issues.push(`ACTION_LABEL:${name}:${obj.name}`);
          if (labelled && PINNED_VERSIONS[value] && PINNED_VERSIONS[value] !== labelled[0]) issues.push(`ACTION_LABEL:${name}:${obj.name} pins ${PINNED_VERSIONS[value]}`);
        }
      }
      visitUses(value);
    }
  };
  visitUses(workflow);
  for (const [jobName, job] of Object.entries(workflow.jobs || {})) {
    if (job.permissions !== undefined) checkPermissions(job.permissions, `${name}:${jobName}`, jobName);
    if (!job['timeout-minutes']) issues.push(`WORKFLOW_TIMEOUT:${name}:${jobName}`);
  }
  return issues;
}

export function claimIssues(root, names, cache = null) {
  const getText = name => (cache ? cache.text(name) : read(root, name));
  const getSha = name => (cache ? cache.sha256(name) : digest(readFileSync(owned(root, name))));
  const receiptCache = new Map();
  const getReceipt = path => {
    if (!receiptCache.has(path)) receiptCache.set(path, JSON.parse(getText(path)));
    return receiptCache.get(path);
  };
  const issues = [], ledger = JSON.parse(getText('docs/evidence/content-review.json'));
  for (const name of names.filter(n => n.endsWith('.md') && !n.startsWith(`${CORE}/`) && !n.startsWith('docs/bundles/') && !n.startsWith('test/fixtures/'))) {
    const entry = ledger.files[name];
    if (!entry || entry.sha256 !== getSha(name)) issues.push(`CLAIM_EVIDENCE:${name}:unreviewed prose change`);
    else if (entry.disposition !== 'instructions-and-qualified-status-only') {
      if (!Array.isArray(entry.claims) || !entry.claims.length) issues.push(`CLAIM_EVIDENCE:${name}:missing claims`);
      const docText = getText(name);
      for (const claim of entry.claims || []) {
        try {
          if (!claim.text || !docText.includes(claim.text) || !claim.evidence?.startsWith('docs/evidence/')) throw Error('claim not bound');
          const receipt = getReceipt(claim.evidence);
          if (!receipt.command || !receipt.environment || !receipt.date || receipt.exitCode !== 0 || !receipt.artifactSha256 || !receipt.observed) throw Error('incomplete receipt');
        } catch { issues.push(`CLAIM_EVIDENCE:${name}:missing evidence receipt`); }
      }
    }
  }
  return issues;
}

export function check(root) {
  const snap = snapshotTree(root);
  const fenceCache = new Map();
  const anchorCache = new Map();
  snap.fences = (name, text = snap.text(name)) => {
    let f = fenceCache.get(name);
    if (!f) { f = scanFences(text); fenceCache.set(name, f); }
    return f;
  };
  snap.anchors = name => {
    let a = anchorCache.get(name);
    if (!a) {
      const t = snap.text(name);
      a = computeAnchors(t, snap.fences(name, t).visible);
      anchorCache.set(name, a);
    }
    return a;
  };
  const issues = [], names = snap.names, nameSet = new Set(names);
  let published = false;
  try {
    const binEntry = JSON.parse(snap.text('package.json')).bin;
    const entry = typeof binEntry === 'string' ? binEntry : binEntry?.['website-build-skill'];
    published = Boolean(entry) && !/UNAVAILABLE/.test(snap.text(entry));
  } catch { published = false; }
  const protect = (name, fn) => { try { fn(); } catch (e) { issues.push(`${name}:${e.message}`); } };
  for (const name of names) {
    const text = /\.(?:gif|png)$/i.test(name) ? '' : snap.text(name);
    issues.push(...privacyIssues(name, text));
    if (name.endsWith('.md') || name === 'llms.txt') issues.push(...linkIssues(root, name, text, snap));
    if (name.endsWith('.md')) issues.push(...installClaimIssues(name, text, published));
    if (/^\.github\/workflows\/.*\.ya?ml$/.test(name)) issues.push(...workflowIssues(name, text));
  }
  protect('FLOOR', () => {
    for (const entry of JSON.parse(snap.text('docs/evidence/floor.json')).files) {
      if (!nameSet.has(entry.path) || !snap.text(entry.path).trim()) issues.push(`FLOOR:${entry.path}:missing or empty`);
    }
  });
  protect('MANIFEST', () => {
    const m = manifest(root, snap);
    if (m.schemaVersion !== 1 || m.skillName !== 'website-build-skill' || JSON.stringify(m.roleOrder) !== JSON.stringify(roles)) issues.push('MANIFEST:identity or role order');
    const assetNames = m.assets.map(a => a.path);
    const assetSet = new Set(assetNames);
    if (assetSet.size !== assetNames.length) issues.push('MANIFEST:duplicate asset');
    const activeByPath = new Map(m.assets.map(a => [a.path, a]));
    const corePrefix = `${CORE}/`;
    for (const name of names) {
      if (name.startsWith(corePrefix) && !assetSet.has(name.slice(corePrefix.length))) issues.push(`MANIFEST:unlisted asset ${name}`);
    }
    for (const a of m.assets) {
      if (!/^[a-zA-Z0-9_./-]+$/.test(a.path) || a.path.split('/').includes('..') || a.path.startsWith('/')) throw Error('invalid canonical asset path');
      if (a.path !== 'manifest.json' && snap.sha256(`${CORE}/${a.path}`) !== a.sha256) issues.push(`SOURCE_HASH:${a.path}`);
    }
    const archive = activeByPath.get(ARCHIVE);
    if (archive?.active !== false || archive?.bundles.length || snap.sha256(`${CORE}/${ARCHIVE}`) !== ARCHIVE_SHA) issues.push('ARCHIVE_BYTES:changed archive');
    for (const [name, members] of Object.entries(m.bundles)) {
      if (new Set(members).size !== members.length) issues.push(`BUNDLE_MEMBERSHIP:${name}:duplicate`);
      for (const member of members) if (!activeByPath.get(member)?.active || member === ARCHIVE) issues.push(`ARCHIVE_EXCLUSION:${name}`);
    }
    for (const route of m.stageRoutes) for (const member of route.assets) if (!activeByPath.get(member)?.active) issues.push(`ARCHIVE_EXCLUSION:route ${route.id}`);
    for (const role of roles) {
      const body = snap.text(`${CORE}/roles/${role}.md`);
      for (const title of headings) {
        const part = body.split(`## ${title}\n`)[1]?.split('\n## ')[0].trim();
        if (!part) issues.push(`ROLE_SECTIONS:${role}:${title}`);
      }
    }
    const question = snap.text(`${CORE}/templates/install-choice.txt`).trimEnd();
    if (!snap.text('docs/INSTALLER.md').includes(question)) issues.push('CHOICE_DRIFT:verbatim question missing from docs/INSTALLER.md');
    if (snap.text(`${CORE}/SKILL.md`).includes(question.split('\n')[0])) issues.push('CHOICE_DRIFT:install menu in SKILL.md');
    const prompts = snap.text('docs/bundles/prompts.md');
    if (prompts.includes(`BEGIN SOURCE: ${ARCHIVE}`) || prompts.includes(snap.text(`${CORE}/${ARCHIVE}`).split('\n').slice(8).join('\n').trim())) issues.push('ARCHIVE_EXCLUSION:active prompt bundle');
  });
  protect('STARTER', () => {
    const route = snap.text(`${CORE}/SKILL.md`).split('\nFollow Research')[1]?.split('.')[0];
    const stages = route === undefined ? [] : ['Research', ...route.split(/,|\band\b/)].map(stage => stage.trim()).filter(Boolean);
    if (stages.length < 8) { issues.push(`STARTER_ROUTE:${CORE}/SKILL.md:canonical route unreadable`); return; }
    const starters = new Map();
    for (const name of ['README.md', 'adapters/zero-install.md']) {
      const blocks = snap.fences(name).blocks.filter(block => block.startsWith('Use option 1'));
      if (blocks.length !== 1) { issues.push(`STARTER_ROUTE:${name}:${blocks.length ? 'ambiguous starter' : 'missing starter'}`); continue; }
      const [starter] = blocks;
      starters.set(name, starter);
      let cursor = 0;
      for (const stage of stages) {
        const at = starter.indexOf(stage, cursor);
        if (at < 0) { issues.push(`STARTER_ROUTE:${name}:${stage}`); break; }
        cursor = at + stage.length;
      }
    }
    if (starters.size === 2 && new Set(starters.values()).size !== 1) issues.push('STARTER_DRIFT:README and zero-install starters differ');
  });
  protect('BUNDLE_DRIFT', () => {
    for (const [name, body] of Object.entries(generated(root, snap))) if (snap.text(name) !== body) issues.push(`BUNDLE_DRIFT:${name}`);
  });
  protect('CLAIM_EVIDENCE', () => issues.push(...claimIssues(root, names, snap)));
  protect('PACKAGE', () => {
    const p = JSON.parse(snap.text('package.json'));
    if (p.private) issues.push('PACKAGE_HONESTY:private package cannot be published');
    for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepublishOnly', 'prepack'])
      if (p.scripts?.[hook]) issues.push(`PACKAGE_HONESTY:${hook} runs outside the test that approved these bytes`);
    const binEntry = typeof p.bin === 'string' ? p.bin : p.bin?.[p.name];
    if (binEntry !== 'bin/website-build-skill.mjs') issues.push('PACKAGE_HONESTY:bin must name the real entry point');
    else if (/UNAVAILABLE/.test(snap.text(binEntry))) issues.push('PACKAGE_HONESTY:bin is still the unavailable sentinel');
    const published = (p.files ?? []).map(entry => String(entry).replace(/\/+$/, ''));
    const exclusions = ['!docs/*.gif', '!docs/showcase/**', '!docs/evidence/**', '!docs/evaluation/**'];
    if (published.some(entry => entry.startsWith('!') && !exclusions.includes(entry))) issues.push('PACKAGE_FILES:a negated entry can empty a published path');
    for (const needed of ['bin', 'src', 'skills', 'docs', 'README.md', 'LICENSE'])
      if (!published.includes(needed)) issues.push(`PACKAGE_FILES:${needed} is not published`);
    for (const exclusion of exclusions)
      if (published.includes(exclusion) && published.indexOf(exclusion) < published.indexOf('docs'))
        issues.push(`PACKAGE_FILES:${exclusion} must come after the docs entry or it excludes nothing`);
    const floor = p.engines?.node?.match(/(\d+)/)?.[1];
    const checks = JSON.parse(snap.text('.github/workflows/check.yml')).jobs?.checks;
    const matrix = checks?.strategy?.matrix?.node;
    if (!floor) issues.push('PACKAGE_HONESTY:no engine floor declared');
    else if (!Array.isArray(matrix) || !matrix.some(version => String(version).split('.')[0] === floor)) issues.push(`ENGINE_UNTESTED:node ${floor} is claimed but not in the check matrix`);
    else if (!(checks.steps ?? []).some(step => typeof step.uses === 'string' && step.uses.startsWith('actions/setup-node@') && step.with?.['node-version'] === '${{ matrix.node }}'))
      issues.push('ENGINE_UNTESTED:the runtime step does not select the matrix version');
    const choice = snap.text(`${CORE}/templates/install-choice.txt`).replace(/\s+/g, ' ');
    if (/they are ready/i.test(choice)) issues.push('CHOICE_HONESTY:no installer creates a running worker');
    if (!p.bin && !/one-command install is planned/i.test(choice)) issues.push('CHOICE_HONESTY:manual-setup statement missing');
    const settings = snap.text('REPO_SETTINGS.md');
    const description = settings.split(/^## Description\r?$/m)[1]?.split(/^## /m)[0]
      .split(/\r?\n/).filter(line => line.trim() && !/^- \[[ x]\] /.test(line)).join('\n');
    if (description !== p.description) issues.push('DESCRIPTION_DRIFT:REPO_SETTINGS.md');
    const plugin = JSON.parse(snap.text('.claude-plugin/plugin.json'));
    const marketplace = JSON.parse(snap.text('.claude-plugin/marketplace.json'));
    if (plugin.description !== p.description || marketplace.description !== p.description) issues.push('DESCRIPTION_DRIFT:plugin metadata');
    const topics = settings.split('## Topics')[1].split('## Creation')[0].split(/\r?\n/).filter(s => /^- [a-z0-9-]+$/.test(s)).map(s => s.slice(2));
    const validSlug = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length < 50;
    const keywords = Array.isArray(p.keywords) ? p.keywords : [];
    if (
      topics.length === 0 ||
      topics.length > 20 ||
      new Set(topics).size !== topics.length ||
      topics.some(t => !validSlug(t)) ||
      keywords.length < topics.length ||
      new Set(keywords).size !== keywords.length ||
      keywords.some(k => !validSlug(k)) ||
      topics.some(t => !keywords.includes(t)) ||
      JSON.stringify(plugin.keywords) !== JSON.stringify(keywords)
    ) {
      issues.push('TOPICS:invalid or mismatched keywords');
    }
    if (p.description.length >= 350) issues.push('DESCRIPTION:too long');
    if (plugin.version !== p.version || p.version !== manifest(root, snap).packageVersion) issues.push('VERSION:metadata drift');
  });
  return [...new Set(issues)];
}
