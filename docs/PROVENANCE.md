# Provenance

The method's research prompts originate in two public posts by the repository's author:

- [Research, learn, ingest, then execute](https://x.com/i/status/2095267280053735464): graphics research and evidence-led site review.
- [Current design research and three brand-matched mockups](https://x.com/i/status/2097418846282145946): browser exploration, brand inputs and design selection before code.

Attribution comes from the supplied source record; live post retrieval is UNVERIFIED here.
The [inactive graphics original](https://github.com/aunysillyme/website-build-skill/blob/main/skills/website-build-skill/archive/graphics-design-original.md) retains its bytes and historical save instruction.
It is provenance reading only and is excluded from active bundles and stage routes.
The website research and site audit prompts are adaptations. They are not a recovered historical audit transcript.
Reported historical measurements are not repeated as package evidence.
Original package work uses [MIT](../LICENSE). The conduct text retains its own attribution and license.
No third-party site screenshots, fonts or brand kits are included.

## Structural inspiration

[Anatomy](https://github.com/wheresryan22/anatomy) inspired the structure only:
leading with results, real times and limits. No code or text was copied.
MIT licence per its `LICENSE` file and SKILL.md `license: MIT`, verified by
Claude on 2026-10-18. This attribution uses that supplied verification;
the sources were not fetched again during this offline correction.

## Design review techniques

Two techniques adapted (own wording, not copied text) into checklists/brand-and-mockups.md (BM05),
checklists/code-quality.md (CQ06), checklists/build.md (B08) and prompts/04-three-mockups.md:

- Design Read (recording page type, audience and intended visual direction before judging a design)
  and contextual landing-page layout defaults: adapted from Taste Skill,
  [github.com/Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill), commit
  `ce26fc25c0e5e8cab638f883de62d9a86ee5e45b`, MIT licence.
- A named template-tell check (signs of generic AI-template output) and separating measurable
  findings from visual judgment with in-context verification: adapted from Impeccable,
  [github.com/pbakaus/impeccable](https://github.com/pbakaus/impeccable), commit
  `9d715cc4f5564a990ca8345abfdd5df6dc9b41c8`, Apache-2.0 licence.

## Interface finish pass

One technique adapted (own wording, not copied text) into checklists/build.md (B08):

- The finish pass on a built page (concentric radii, text wrapping, tabular figures, explicit transition properties,
  press state, touch-target size, icon stroke weight, motion restraint): adapted from make-interfaces-feel-better,
  [github.com/jakubkrehel/make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better),
  commit `6d9f2f1df10e8ce2ae1708598a73b0506fb98794` (HEAD when read, 2026-11-18), MIT licence per its `LICENSE` file.
  Chosen after a one-page, four-way comparison graded on the design QA gate: the pack alone scored highest, and this
  skill's rules covered the finish details the pack's own build left out. No code or text was copied.

## Reference ledger

These links are research entrypoints, not evidence that this package was loaded in a client.
Open current sources and record real source/access dates before relying on a claim.

- [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- [Core Web Vitals](https://web.dev/articles/defining-core-web-vitals-thresholds).
- [Search and AI features](https://developers.google.com/search/docs/appearance/ai-features).
- [Browser examples](https://threejs.org/examples/).
- [Host sources and settling checks](COMPATIBILITY.md).

## Automation pin provenance

The checkout v7.0.1 tag points to commit `3d3c42e5aac5ba805825da76410c181273ba90b1`.
Source: [upstream tag](https://github.com/actions/checkout/releases/tag/v7.0.1), checked through the GitHub API in the baseline receipt.
This identifies the pin; it is not an audit of the action or a hosted workflow run.

The setup-node v7.1.0 tag points to commit `949feb2413d6458794dcd2491c4babbbce0c15c1`.
Source: [upstream tag](https://github.com/actions/setup-node/releases/tag/v7.1.0), checked against the repository workflow pins.
These tag checks identify pins only; they are not an audit of the actions. See the
[baseline receipt](https://github.com/aunysillyme/website-build-skill/blob/main/docs/evidence/audit-baseline.json) for the separate hosted-check observation.

The scorecard-action v2.6.0 tag points to commit `23f22cd43608bae7a1f1fa2603d7314dee9538a5` (via annotated tag `56eaeac26fc540dfface1f07f79b9426f1956b4d`).
Source: [upstream tag](https://github.com/ossf/scorecard-action/releases/tag/v2.6.0), checked through the GitHub API.
