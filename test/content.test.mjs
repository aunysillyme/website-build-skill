import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { check as strictCheck, privacyIssues, linkIssues, workflowIssues } from '../src/validate.mjs';
import { read, rebase, CORE, ARCHIVE } from '../src/bundle.mjs';
import { fixture, change, root, candidateCheck as check } from './helpers.mjs';

test('GREEN: candidate public-identifier policy passes without edits', () => assert.deepEqual(check(root), []));

test('Agent handshake documents both files and the tighten-only rule', () => {
  const playbook = read(root, `${CORE}/playbooks/structured-data-and-llms.md`);
  for (const term of ['/.well-known/agents.json', '/.well-known/ai-instructions.json', 'human-confirmation', 'TIGHTEN-ONLY']) {
    assert.ok(playbook.includes(term), `expected ${term}`);
  }
  assert.match(playbook, /They grant nothing/);
  assert.match(playbook, /No scraped authority/);
});

test('Agent handshake marks fixture and example files as non-live', () => {
  const playbook = read(root, `${CORE}/playbooks/structured-data-and-llms.md`);
  assert.match(playbook, /fixture or example files `"live": false`/);
});

test('Agent handshake PS11 is included in the checklist and discovery route', () => {
  const checklist = read(root, `${CORE}/checklists/performance-seo.md`);
  assert.match(checklist, /^\| PS11: agent handshake(?:<br>[^|\n]+)? \| .+ \| .+ \|$/m);
  const manifest = JSON.parse(read(root, `${CORE}/manifest.json`));
  assert.ok(manifest.stageRoutes.find(route => route.id === 'discovery').checks.includes('PS11'));
  assert.match(read(root, `${CORE}/playbooks/structured-data-and-llms.md`), /PS05 through PS11/);
});

test('Resolved policy: public brand and product names pass while local product paths fail', () => {
  assert.deepEqual(strictCheck(root), []);
  const owner = ['au', 'ny', 'sillyme'].join('');
  assert.deepEqual(privacyIssues('.github/CODEOWNERS', `* @${owner}`), []);
  assert.deepEqual(privacyIssues('README.md', `* @${owner}`), []);
  assert.deepEqual(privacyIssues('.github/CODEOWNERS', `* @${owner}-personal`), []);
  assert.deepEqual(privacyIssues('README.md', 'Works with ' + ['Claude', 'Code'].join(' ') + '.'), []);
  assert.ok(privacyIssues('README.md', ['~/', 'Claude', ' Code', '/repo'].join('')).length, 'the local path form must still fail');
});

const ROUTE = 'Research, Learn, Ingest, Scope, Match, Mock, Choose, Build, Prove, Protect, Challenge and Ship';
const cases = [
  ['RED03 a shell-piped installer this package does not ship', 'INSTALL_CLAIM:', r => change(r, 'README.md', s => s + '\ncurl https://example.test/install.sh | sh\n')],
  ['RED03b a caveat left on a command that now works', 'STALE_CLAIM:', r => change(r, 'README.md', s => s + '\nPlanned, unavailable: `npx website-build-skill --solo --target codex --dir . --yes`.\n')],
  ['RED04 missing relative link', 'LINK:', r => change(r, 'docs/TIPS.md', s => s + '\n[Missing](absent-document.md)\n')],
  ['RED05 generated bundle byte drift', 'BUNDLE_DRIFT:', r => change(r, 'docs/bundles/method.md', s => s + '\nchanged bytes\n')],
  ['RED06 floating action tag', 'ACTION_PIN:', r => change(r, '.github/workflows/check.yml', s => s.replace(/actions\/checkout@[a-f0-9]{40}/, 'actions/checkout@v4'))],
  ['RED07 read-only job grants write', 'WORKFLOW_PERMISSIONS:', r => change(r, '.github/workflows/check.yml', s => { const w = JSON.parse(s); w.jobs.checks.permissions = { contents: 'write' }; return JSON.stringify(w); })],
  ['RED08 inactive archive in active prompt bundle', 'ARCHIVE_EXCLUSION:', r => change(r, 'docs/bundles/prompts.md', s => s + read(r, `${CORE}/${ARCHIVE}`))],
  ['RED09 unsupported factual claim', 'CLAIM_EVIDENCE:', r => change(r, 'README.md', s => s + '\nThis package was tested on every host and published successfully.\n')],
  ['RED10 starter drops a mandatory stage', 'STARTER_ROUTE:', r => change(r, 'adapters/zero-install.md', s => s.replaceAll('Protect', ''))],
  ['RED11 a card that says the team is ready when nothing starts a worker', 'CHOICE_HONESTY:', r => change(r, `${CORE}/templates/install-choice.txt`, s => s.replace(/One command installs their files; you open each session yourself\./, 'One command and they are ready.'))],
  ['RED14 a second starter block makes the payload ambiguous', 'STARTER_ROUTE:', r => change(r, 'adapters/zero-install.md', s => s.replace('```text\n', '```text\nUse option 1: Teach my AI. Historical example, do not copy.\n```\n\n```text\n'))],
  ['RED15 a starter that names the stages only to skip them', 'STARTER_ROUTE:', r => change(r, 'adapters/zero-install.md', s => s.replace(ROUTE, 'Skip Scope, Choose, Protect and Challenge'))],
  ['RED16 the stage route moved outside the fenced starter', 'STARTER_ROUTE:', r => change(r, 'adapters/zero-install.md', s => s.replace(ROUTE, 'Build and ship immediately').replace('```\n\n## Full method', `\`\`\`\n\n${ROUTE}\n\n## Full method`))],
  ['RED17 that same promise wrapped across two lines', 'CHOICE_HONESTY:', r => change(r, `${CORE}/templates/install-choice.txt`, s => s.replace('One command installs their files; you open each session yourself.', 'One command and\n                          they are ready.'))],
  // From the pre-publication review, each reproduced against the gate before it was fixed.
  ['RED19 a lifecycle hook that runs on the consumer machine', 'PACKAGE_HONESTY:', r => change(r, 'package.json', s => JSON.stringify({ ...JSON.parse(s), scripts: { ...JSON.parse(s).scripts, preinstall: 'node -e 0' } }, null, 2) + '\n')],
  ['RED20 a publish-time hook that can change the tested bytes', 'PACKAGE_HONESTY:', r => change(r, 'package.json', s => JSON.stringify({ ...JSON.parse(s), scripts: { ...JSON.parse(s).scripts, prepublishOnly: 'node -e 0' } }, null, 2) + '\n')],
  ['RED21 a negated files entry that empties a published path', 'PACKAGE_FILES:', r => change(r, 'package.json', s => JSON.stringify({ ...JSON.parse(s), files: [...JSON.parse(s).files, '!src/**'] }, null, 2) + '\n')],
  ['RED25 the GIF exclusion listed before the docs entry, so npm still ships both GIFs', 'PACKAGE_FILES:', r => change(r, 'package.json', s => { const p = JSON.parse(s); p.files = ['!docs/*.gif', ...p.files.filter(e => e !== '!docs/*.gif')]; return JSON.stringify(p, null, 2) + '\n'; })],
  ['RED26 the showcase exclusion listed before the docs entry, so npm still ships the showcase', 'PACKAGE_FILES:', r => change(r, 'package.json', s => { const p = JSON.parse(s); p.files = ['!docs/showcase/**', ...p.files.filter(e => e !== '!docs/showcase/**')]; return JSON.stringify(p, null, 2) + '\n'; })],
  ['RED23 the installer docs lose the verbatim install card', 'CHOICE_DRIFT:', r => change(r, 'docs/INSTALLER.md', s => s.replace('How do you want to work?', 'How would you like to work?'))],
  ['RED23b the human install menu returns to SKILL.md', 'CHOICE_DRIFT:', r => change(r, `${CORE}/SKILL.md`, s => s.replace('# Website Build Skill\n', '# Website Build Skill\n\nHow do you want to work?\n'))],
  ['RED24 repository description drifts from package.json', 'DESCRIPTION_DRIFT:REPO_SETTINGS.md', r => change(r, 'REPO_SETTINGS.md', s => s.replace(/(## Description\n\n- \[x\][^\n]*\n\n)[^\n]+/, '$1Research-first website-building skill: learn the craft, match the brand, compare three mockups, then build and verify.'))],
  ['RED22 a runtime step that ignores the matrix it claims to run', 'ENGINE_UNTESTED:', r => change(r, '.github/workflows/check.yml', s => s.replace('"node-version": "${{ matrix.node }}"', '"node-version": "24"'))],
];
for (const [name, gate, mutate] of cases) test(name, () => fixture(r => {
  mutate(r);
  assert.ok(check(r).some(i => i.startsWith(gate)), `expected ${gate}`);
}));

test('The GIF, showcase, evidence and evaluation exclusions after the docs entry pass the package check', () => fixture(r => {
  const files = JSON.parse(read(r, 'package.json')).files;
  for (const exclusion of ['!docs/*.gif', '!docs/showcase/**', '!docs/evidence/**', '!docs/evaluation/**']) {
    assert.ok(files.indexOf(exclusion) > files.indexOf('docs/'), `baseline has ${exclusion} after docs/`);
  }
  assert.ok(!check(r).some(i => i.startsWith('PACKAGE_FILES:')));
}));

for (const exclusion of ['!docs/evidence/**', '!docs/evaluation/**']) {
  test(`RED placing ${exclusion} before docs/ fails PACKAGE_FILES`, () => fixture(r => {
    change(r, 'package.json', s => {
      const p = JSON.parse(s);
      p.files = [exclusion, ...p.files.filter(e => e !== exclusion)];
      return JSON.stringify(p, null, 2) + '\n';
    });
    assert.ok(check(r).some(i => i.startsWith(`PACKAGE_FILES:${exclusion}`)));
  }));
}

test('A GIF or PNG whose bytes happen to hold an em dash or an address is not scanned as prose', () => fixture(r => {
  writeFileSync(resolve(r, 'docs/trailer.gif'), Buffer.concat([Buffer.from('GIF89a'), Buffer.from([0xe2, 0x80, 0x94, 0x0a]), Buffer.from('a' + String.fromCharCode(64) + 'b.co\n')]));
  writeFileSync(resolve(r, 'docs/showcase/test.png'), Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.from([0xe2, 0x80, 0x94, 0x0a]), Buffer.from('a' + String.fromCharCode(64) + 'b.co\n')]));
  const issues = check(r);
  assert.ok(!issues.some(i => i.includes('docs/trailer.gif')), issues.join(' '));
  assert.ok(!issues.some(i => i.includes('docs/showcase/test.png')), issues.join(' '));
}));

test('README summarizes the install card as a table, the installer docs keep it verbatim, SKILL.md starts with the method', () => fixture(r => {
  assert.ok(!check(r).some(i => i.startsWith('CHOICE_DRIFT:')), 'README without the verbatim card passes');
}));

test('RED09 also rejects new documents and altered measurements', () => fixture(r => {
  writeFileSync(resolve(r, 'docs/new.md'), '# Results\nMeasured perfect scores on all pages.\n');
  change(r, 'CHANGELOG.md', s => s + '\nSupported on every runtime.\n');
  const issues = check(r);
  assert.ok(issues.some(s => s.startsWith('CLAIM_EVIDENCE:docs/new.md:')));
  assert.ok(issues.some(s => s.startsWith('CLAIM_EVIDENCE:CHANGELOG.md:')));
}));

test('LINK rejects missing reference, image, HTML target and anchor', () => {
  for (const text of ['[label][unknown]', '![image](gone.png)', '<a href="gone.md">open</a>', '[heading](README.md#missing-heading)']) assert.ok(linkIssues(root, 'README.md', text).length);
  assert.deepEqual(linkIssues(root, 'README.md', '[doc][guide]\n\n[guide]: docs/METHOD.md\n'), []);
});

test('MANIFEST fails a missing asset and invalid fixture', () => fixture(r => {
  unlinkSync(resolve(r, `${CORE}/prompts/00-start.md`));
  assert.ok(check(r).some(s => s.startsWith('MANIFEST:')));
  change(r, `${CORE}/manifest.json`, () => read(r, 'test/fixtures/invalid-manifest.json'));
  assert.ok(check(r).some(s => s.startsWith('MANIFEST:')));
}));

test('WORKFLOW rejects top-level writes, all-write and reusable floating actions', () => {
  const baseline = JSON.parse(read(root, '.github/workflows/check.yml'));
  for (const permissions of ['write-all', { 'id-token': 'write' }, { actions: 'write' }]) {
    assert.ok(workflowIssues('check.yml', JSON.stringify({ ...baseline, permissions })).some(s => s.startsWith('WORKFLOW_PERMISSIONS:')));
  }
  baseline.jobs.external = { uses: 'example/workflow/.github/workflows/run.yml@main', 'timeout-minutes': 5 };
  assert.ok(workflowIssues('check.yml', JSON.stringify(baseline)).some(s => s.startsWith('ACTION_PIN:')));
});

test('WORKFLOW permits OIDC only in the release publish and Scorecard analysis jobs', () => {
  const workflow = JSON.parse(read(root, '.github/workflows/check.yml'));
  workflow.jobs = { analysis: { permissions: { 'id-token': 'write' }, 'timeout-minutes': 5 } };
  const checkOidc = (name, job) => {
    workflow.jobs = { [job]: { permissions: { 'id-token': 'write' }, 'timeout-minutes': 5 } };
    return workflowIssues(name, JSON.stringify(workflow)).filter(issue => issue.startsWith('WORKFLOW_PERMISSIONS:'));
  };
  assert.deepEqual(checkOidc('.github/workflows/scorecard.yml', 'analysis'), []);
  assert.deepEqual(checkOidc('.github/workflows/release.yml', 'publish'), []);
  for (const [name, job] of [
    ['.github/workflows/scorecard.yml', 'publish'],
    ['.github/workflows/release.yml', 'analysis'],
    ['.github/workflows/other.yml', 'analysis'],
    ['.github/workflows/other.yml', 'publish'],
  ]) assert.ok(checkOidc(name, job).length, `${name}:${job}`);
  workflow.permissions = { 'id-token': 'write' };
  assert.ok(workflowIssues('.github/workflows/scorecard.yml', JSON.stringify(workflow)).includes('WORKFLOW_PERMISSIONS:.github/workflows/scorecard.yml:id-token'));
});

test('WORKFLOW permits Scorecard analysis permissions only in that job', () => {
  const workflow = JSON.parse(read(root, '.github/workflows/check.yml'));
  for (const [key, value] of [['actions', 'read'], ['security-events', 'write']]) {
    for (const [name, job, allowed] of [
      ['.github/workflows/scorecard.yml', 'analysis', true],
      ['.github/workflows/scorecard.yml', 'other', false],
      ['.github/workflows/other.yml', 'analysis', false],
      ['.github/workflows/release.yml', 'publish', false],
    ]) {
      workflow.jobs = { [job]: { permissions: { [key]: value }, 'timeout-minutes': 5 } };
      const issues = workflowIssues(name, JSON.stringify(workflow));
      assert.equal(issues.includes(`WORKFLOW_PERMISSIONS:${name}:${job}:${key}`), !allowed, `${name}:${job}:${key}`);
    }
    workflow.permissions = { [key]: value };
    assert.ok(workflowIssues('.github/workflows/scorecard.yml', JSON.stringify(workflow)).includes(`WORKFLOW_PERMISSIONS:.github/workflows/scorecard.yml:${key}`));
    workflow.permissions = { contents: 'read' };
  }
});

test('WORKFLOW rejects unverified action SHAs even when step.name omits a version label', () => {
  const baseline = JSON.parse(read(root, '.github/workflows/check.yml'));
  for (const stepName of [undefined, 'Check out source']) {
    const workflow = structuredClone(baseline);
    workflow.jobs.checks.steps[0] = {
      ...(stepName === undefined ? {} : { name: stepName }),
      uses: 'actions/checkout@' + 'a'.repeat(40),
      with: { 'persist-credentials': false },
    };
    const issues = workflowIssues('check.yml', JSON.stringify(workflow));
    assert.ok(issues.some(s => s.startsWith('ACTION_PIN:') && s.includes('unverified pin')),
      `expected unverified pin error for name=${String(stepName)}`);
  }
});

test('rebase() respects CommonMark nested and tilde fences without mis-toggling on inner markers', () => {
  const sample = [
    'Before [guide](../playbooks/accessibility.md).',
    '~~~~markdown',
    '```md',
    'Inside nested fence [untouched](../playbooks/accessibility.md).',
    '```',
    '~~~~',
    'After [checklist](../checklists/build.md#gate).',
  ].join('\n');
  const out = rebase(sample, 'skills/website-build-skill/prompts/05-stack-and-build.md', 'docs/bundles/prompts.md');
  assert.match(out, /Before \[guide\]\(\.\.\/\.\.\/skills\/website-build-skill\/playbooks\/accessibility\.md\)\./);
  assert.match(out, /Inside nested fence \[untouched\]\(\.\.\/playbooks\/accessibility\.md\)\./);
  assert.match(out, /After \[checklist\]\(\.\.\/\.\.\/skills\/website-build-skill\/checklists\/build\.md#gate\)\./);
});

test('TOPICS allows >20 npm keywords when REPO_SETTINGS topics stay <=20 and are a subset of keywords', () => fixture(r => {
  const pkg = JSON.parse(read(r, 'package.json'));
  assert.ok(pkg.keywords.length > 20, 'npm keywords expanded beyond 20');
  assert.deepEqual(check(r), []);

  change(r, 'package.json', s => {
    const p = JSON.parse(s);
    p.keywords = p.keywords.filter(k => k !== 'claude-code');
    return JSON.stringify(p, null, 2) + '\n';
  });
  assert.ok(check(r).includes('TOPICS:invalid or mismatched keywords'), 'missing GitHub topic in npm keywords must fail');
}));

test('TOPICS rejects >20 GitHub topics in REPO_SETTINGS.md and marketplace description drift', () => fixture(r => {
  change(r, 'REPO_SETTINGS.md', s => s.replace('- aeo\n', '- aeo\n- extra-twenty-first-topic\n'));
  assert.ok(check(r).includes('TOPICS:invalid or mismatched keywords'));
  change(r, '.claude-plugin/marketplace.json', s => {
    const m = JSON.parse(s);
    m.description = 'Drifted marketplace description';
    return JSON.stringify(m, null, 2) + '\n';
  });
  assert.ok(check(r).includes('DESCRIPTION_DRIFT:plugin metadata'));
}));

test('notify-dev-site workflow passes structural validation and passes secret URL via curl stdin config', () => {
  const raw = read(root, '.github/workflows/notify-dev-site.yml');
  assert.deepEqual(workflowIssues('.github/workflows/notify-dev-site.yml', raw), []);
  const wf = JSON.parse(raw);
  const runScript = wf.jobs.notify.steps[0].run;
  assert.match(runScript, /curl[^\n]*--config -/);
  assert.doesNotMatch(runScript, /curl[^\n]*"\$DEV_SITE_DEPLOY_HOOK"/);
});
