# Product UI lessons: x.com inspection

Evidence for [playbooks/product-ui-lessons.md](../../../skills/website-build-skill/playbooks/product-ui-lessons.md).
Read on 2026-12-16. Excluded from the npm package.

## What was read

- The live x.com home page in a signed-in desktop Chrome session: document head, root attributes, landmarks, image attributes and button sizes, read with page scripts only. No account action was taken.
- The public stylesheet `https://abs.twimg.com/x-web/x-web/assets/styles-cdd74c9e1fc7e.css` (SHA-256 `eec71c0a36fc90f0aca1a1100719c51b81a36e4ae861eea64d1de0496ec654c5`), downloaded once and counted with `css-census.mjs`. The stylesheet itself is not stored here.
- The public client entry `entry-client-c7d08ac81cc3d.js` (SHA-256 `dc27dfc41abd5f95d4cc169c90e2c210b5f137cc94c15541fe0918a8fa3b08f0`), searched for framework markers only.

## Reproduce

```sh
curl -sSL -o styles.css https://abs.twimg.com/x-web/x-web/assets/styles-cdd74c9e1fc7e.css
node css-census.mjs styles.css
```

Hashed asset names change with each X release; a newer file gives different counts.
Counts are raw string occurrences: escaped utility class names and `@supports` tests inflate them. A review on 2026-12-16 parsed fewer real rules (for example 17 container queries, 81 rules with `:focus-visible`).

## Observed

| Item | Result |
|---|---|
| Stylesheet | 459,784 bytes, Tailwind v4 layers (properties, theme, base, components, utilities) |
| Custom properties | 549 in total; 133 numbered scale steps, 108 semantic roles, 44 component-scoped, 24 state variants (census heuristics) |
| Type scale | Named scale tokens use `calc(15 / var(--x-root-font-size,16) * 1rem * var(--x-font-scale,1))` style formulas; some fixed pixel sizes remain |
| Preference queries (raw occurrences) | reduced motion 10, reduced transparency 3, forced colors 11, hover 27, coarse pointer 4, prefers-contrast 0 |
| Modern CSS (raw occurrences) | `@supports` 193, `:has()` 129, `color-mix()` 329, view transitions 29, scroll timelines 19, container 26 (17 real `@container` at-rules when escaped class names are excluded), `@starting-style` 8, `corner-shape` 12 |
| Focus (raw occurrences) | 108 `:focus-visible` matches; a 2 px ring with 2 px offset, removed on non-editable elements that carry a pointer input-modality attribute |
| Client | React with `hydrateRoot`, Vite module chunks, Relay, a service worker |
| Head | Three preloaded subset font weights, preconnect to API and media hosts, `fetchpriority=high` on one image |
| Viewport meta | `maximum-scale=1,user-scalable=0` |
| Page structure | 1 `main`, 2 `nav`, 1 `h1`, 3 `aria-live` regions, no skip link found, 0 of 91 images without `alt` |
| Targets | 27 of 145 measured visible buttons under 24 px on their shorter side |

## User reaction sources

Press: TechCrunch and Fortune (link cards, 2023 to 2024), TechCrunch (block change, 2024), Android Central and The Verge (account labels, 2025), PiunikaWeb (dislike placement, 2026), TechIssuesToday (action-row test, 2026). URLs are in the playbook.

Public posts on X, collected 2026-12-16 through a search of posts, used only for the 2026 reactions:

- https://x.com/luciascarlet/status/2082718662482420223 (cards flatten hierarchy)
- https://x.com/NiohBerg/status/2076998147675447669 (image grid to carousel)
- https://x.com/Yoush_Fur/status/2131042033250775325 (post button moved)
- https://x.com/Sean_Doc_16/status/2133313594783887543 (AI button replaces view count)
- https://x.com/echoine_/status/2133167969769533925 (stutter after the mobile update)
- https://x.com/benjitaylor/status/2077863669283922094 (profile redesign, uncropped banners)
- https://x.com/Iorel_X/status/2114137439879008700 (reply field keeps the draft)

## Limits

- One page, one signed-in desktop session, one date. Logged-out, mobile and other routes were not read.
- Button sizes come from bounding boxes of visible buttons in the first 300; hit areas larger than the box were not measured.
- Speed figures in the playbook are X's own reported lab numbers, quoted from secondary write-ups; we did not reproduce them.
- Post reactions are a sample, not a survey.
