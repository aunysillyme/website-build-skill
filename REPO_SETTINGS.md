# Repository settings

Live read-back, not a plan. Security, description, topic and release settings were read back on 2026-11-28;
other dated rows retain their original read-back dates. Rerun the commands in [Read it back yourself](#read-it-back-yourself) before
trusting any row; a checklist is only as current as its last read.

## Description

- [x] Repository description set to this one line, identical to package.json, .claude-plugin/plugin.json and npm. Set 2026-09-25 in 0.1.7.

A skill pack that turns your AI into an expert website builder: current research, design, code, accessibility, speed, SEO and security, alone or as a team.

## Topics

- [ ] Apply the twenty-topic set below in GitHub repository settings (replaces `brand-design`, `llm-skills`, `research-workflow` and `skill-pack` from the 2026-11-28 read-back with `ai-agents`, `cursor`, `frontend` and `gemini-cli`). They describe adapter coverage and method scope, not verified host support.

- agent-skills
- ai-agents
- ai-skills
- claude-skills
- claude-code
- codex
- cursor
- gemini-cli
- antigravity
- chatgpt
- grok
- multi-agent
- frontend
- web-development
- web-design
- design-systems
- accessibility
- web-performance
- seo
- aeo

## Creation and access

- [x] Name: `website-build-skill`.
- [x] Visibility: public since 2026-09-21T17:49:06Z, after the privacy and content gates passed.
- [x] Default branch: `main`.
- [x] Issues: ON; blank issues OFF through the supplied template configuration.
- [x] Discussions: OFF. No maintainer is staffing one.
- [x] Private vulnerability reporting: ON. The API reports it enabled; the report form itself is UNVERIFIED.
- [x] Wiki: OFF. Applied 2026-09-21; the method and process documentation stays in this tree.
- [x] Repository link: https://github.com/aunysillyme/website-build-skill.

## Review and automation

Branch protection on `main` was applied 2026-09-21 in its administrator-bypassable form, so a
sole maintainer can still push directly. Force pushes and deletions are blocked for non-administrators; administrators are exempt.

- [x] Require the `Repository checks` status, strict, on `main`. The context was established by real runs before the rule.
- [x] Block force pushes and branch deletion.
- [x] Require resolved review conversations.
- [x] Read-only default workflow token permissions; workflows cannot create or approve pull requests.
- [x] Dependency alerts and automated security updates: ON, applied 2026-09-21. Action update proposals arrive as Dependabot pull requests.
- [x] Secret scanning and push protection: ON.
- [x] CodeQL default setup: configured.
- [x] Repository Actions settings require full commit SHA pinning.
- [x] The active `Protect release tags` ruleset applies to `refs/tags/v*` and blocks tag updates and deletion.
- [x] Every action in this tree is pinned to a full commit SHA, and `ACTION_PIN` fails the check when one floats.
- [ ] Administrator enforcement stays OFF by decision, because requiring review with one maintainer would block that maintainer's own work. Revisit when a second reviewer exists.
- [ ] Require pull requests and an approving review for `main`: not applied, same reason.
- [ ] Require code-owner review for source, workflow and publication changes: not applied.
- [ ] Restrict the repository to selected actions: not applied; `allowed_actions` is `all`.
- [x] Publication setup: release.yml publishes matching `v*` tags to npm through OIDC trusted publishing with SLSA provenance (`v0.1.0` through `v0.1.25` published on npm; `0.1.26` prepared on `main`). Only `release.yml` (`publish`) and `scorecard.yml` (`analysis`) receive `id-token: write`.
- [ ] Maintainer notifications for failed Actions runs: delivery UNVERIFIED, no intentional safe failure has been sent.

## Social preview

- [x] The repository uses GitHub's default generated preview card by decision. No custom social image is produced or uploaded.

## Community profile

- [x] Community profile health: 100 percent, read 2026-09-21, with README, LICENSE, CONTRIBUTING, CODE_OF_CONDUCT and a pull request template detected.
- [x] Issue forms live in `.github/ISSUE_TEMPLATE/`. The profile API reports `issue_template` absent because it looks for a single legacy file, not the forms directory.

## Read it back yourself

```bash
REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
gh api "repos/$REPO" --jq '{private,has_wiki,has_issues,has_discussions,default_branch,description,topics,security_and_analysis}'
gh api "repos/$REPO/branches/main/protection"
gh api "repos/$REPO/community/profile" --jq '.health_percentage'
gh api "repos/$REPO/actions/permissions/workflow"
```

Record the actual status and its date. Do not claim a setting this token cannot see.
