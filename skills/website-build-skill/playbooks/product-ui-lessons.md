# Learn from a large product's redesign and its users

Date rule: [establish ASK DATE and revalidate claims](research-and-memory.md#ask-date-rule).
Source status: the x.com observations below were read on 2026-12-16 from its live stylesheet and page, see [product UI lessons evaluation](https://github.com/aunysillyme/website-build-skill/blob/main/docs/evaluation/product-ui-lessons/README.md). Third-party speed figures are X's own reported lab numbers, not our measurements. Recheck anything you rely on for the current engagement.

Question: what did a large product's 2026 web rebuild do well, what did its users push back on, and which of those practices transfer to the sites we build?

## Show readable content before the script runs

X rebuilt x.com on streamed server rendering: the server sends the page shell, then post text as data arrives, and the browser shows posts before JavaScript loads.
X's engineering post of 4 November 2026, as summarized by the sources below, reported 0 KB of compressed script downloaded before the first post on profiles and single posts (inline code still runs), and first profile post on a simulated slow 4G recording falling from 23.9 s to 2.7 s.
It also waits for the stylesheet before starting scripts, and cut startup files for logged-out visitors from 582 chunks to 10.
The pages that stayed client-rendered (the signed-in home feed) improved far less, and time to first byte on signed-in profiles and posts rose: streaming moves cost to the server.

- Put the words a visitor came for in the first HTML response. Any architecture can still ship an empty shell or hidden content, so check: primary content is readable with scripts disabled, and again with external bundles delayed.
- Measure time to first useful content on a throttled slow connection and a slow CPU, not only on office Wi-Fi.
- Count the requests and bytes needed before first paint. Group startup chunks only when measurement shows the request count is the slow step.
- Record time to first byte beside first paint when you add server work.

## Build tokens in three tiers

The live stylesheet holds 549 custom properties: numbered color scales (for example blue 000 to 1100), semantic roles (primary background, secondary text, divider border, focus ring), and component states (primary button, its hover, its pressed state).
Components read roles, roles read the scale, and a theme swaps roles without touching components.
Each named text-scale token is a formula on two variables, for example `calc(15 / var(--x-root-font-size,16) * 1rem * var(--x-font-scale,1))`, so one user setting resizes the type scale. Some fixed pixel sizes remain, such as 16 px form fields.
Layout clearances (safe areas, a bottom bar, a cookie banner, the sticky header height) are variables the page sets at runtime, not numbers scattered through components.

- Write tokens as scale, then role, then component state. Name roles by job (`bg-primary`, `fg-secondary`, `border-divider`), never by color.
- Give every interactive token its hover, pressed and disabled values up front.
- Express type sizes through one scale factor so text zoom and a user text-size setting stay proportional.
- Store any overlay or fixed-bar height in one variable that content padding reads.

## Treat user preferences as part of the design

The stylesheet answers several preferences with a real alternative:

| Preference | What the live CSS does |
|---|---|
| Reduced motion | Some entry states sit inside a `no-preference` query and some transitions drop to zero under `reduce`; other entry animations are not gated, so check behavior, not the stylesheet. |
| Reduced transparency | The blurred sticky header becomes a solid surface. |
| Forced colors | Hidden outlines turn into a 2 px transparent outline, which forced-colors mode paints visibly. |
| Touch pointer | Form fields use 16 px text on coarse pointers, which avoids iOS Safari's zoom on focus at normal scale. |
| Hover capable | Hover effects sit inside a `hover: hover` query, which reduces sticky hover on touch-first devices. |
| Theme change | Transitions are cancelled (`transition: none`) while the theme switches, so colors do not animate one by one. |

- Write the reduced-motion and reduced-transparency branch at the same time as each effect, and test it with the preference on.
- Wrap hover-only styling in `@media (hover: hover)`, keep every essential action reachable without hover, and test a touchscreen laptop.
- Keep input text at 16 px or larger (1rem at default settings) on coarse pointers.
- Cancel transitions during a theme swap with one attribute on the root.

## Keep focus visible

Keyboard focus on x.com shows a 2 px outline with a 2 px offset in a `ring` token color, styled through `:focus-visible`.
X also removes the outline on some non-editable elements focused by pointer. Do not copy that part: `:focus-visible` already decides when a ring helps, and some users ask the browser to show focus always.
Style `:focus-visible` with a ring token and an offset, and never remove outlines globally.

Two gaps are worth copying as warnings:

- The page sets `maximum-scale=1, user-scalable=0` in its viewport meta, which blocks pinch zoom where browsers honor it. Never ship either value.
- No skip link was found, and 27 of 145 measured visible buttons had a bounding box under 24 px on one side. Boxes alone do not prove a WCAG failure (hit areas, spacing and exceptions count), but the safe default is a skip link or other bypass and targets that meet checklists/build.md B08.

## Enhance with new CSS, keep a plain fallback

X uses scroll-driven fades on its sticky header, squircle corners, animated `height: auto`, view transitions for a share sheet, `@starting-style` entry states and container queries for the sidebar and posts. Each sits behind `@supports` or degrades to a plain style.
It reserves the bold width of tab labels with an invisible bold copy so tabs do not shift on selection, keeps a stable scrollbar gutter, and skips rendering the contents of closed panels with `content-visibility: hidden` (the panel box itself can still take space and clicks).

- Gate each new property behind `@supports` and confirm the page reads well without it.
- Use `hidden` or `display: none` when a closed panel must disappear entirely.
- Reserve space for anything that changes weight, size or content after load.
- Use container queries for components that appear in more than one column width.

## Learn from what users rejected

These reactions repeat across press coverage and user posts. Each becomes a rule.

| Change | Reaction | Rule for our sites |
|---|---|---|
| Link cards lost their headlines (Oct 2023), then got titles back as an overlay (Jan 2024). | Users could not tell what a card linked to. | Every clickable card keeps a visible text label and an accessible name. |
| Block stopped hiding public posts from blocked accounts, under the same name (Oct to Nov 2024). | Strong backlash over safety and stalking. | When a control's effect changes, rename it and explain the change on the control itself. |
| "About this account" showed guessed countries (Nov 2025); travel, VPNs and stale data were named as possible causes of wrong labels. | Confusion and distrust of the data. | Show a guessed fact only with its source and a way to correct it. |
| A dislike control was placed where people tapped it by accident (Mar 2026). | Complaints about accidental taps. | Keep negative or destructive actions away from the most-tapped targets. |
| A promoted AI button replaced the view count in the action row (Dec 2026, iOS). | Mis-taps and lost information. | New features get their own place and an off switch; never take the slot of something people already use. |
| The post button moved, a 2x2 image grid became a carousel, every surface became a card (2026). | Broken muscle memory and lost hierarchy. | Keep primary actions where they are. Vary visual weight so the main content leads. |
| Heavy blur and decorative motion after a mobile redesign (2026). | Reports of stutter on phones. | Budget blur and motion, and test on a mid-range phone. |

Changes users praised point the same way: the faster web app and a reply field that keeps the draft when collapsed. X also announced uncropped profile banners. Speed, showing content whole, and never losing what someone typed.

## Verify

Optionally, from a clone of this repository, run `docs/evaluation/product-ui-lessons/css-census.mjs` on the built stylesheet; it reports raw string occurrences, so read them as leads, not proof.
Check: content readable with scripts off, reduced-motion and reduced-transparency fallbacks, hover gated, input text 16 px on touch, `:focus-visible` never removed, pinch zoom allowed, skip link present, no layout shift on tab or state change.
Throttle network and CPU, record first content and time to first byte, five runs, medians and ranges.
Apply checklists/build.md B08 and B09, checklists/accessibility.md and checklists/performance-seo.md.

## Failure modes and sources

- Copying a big product's look without its fallbacks: the effect ships, the reduced-motion and forced-colors branches do not.
- Taking a reported lab number as your own measurement.
- Moving a familiar control to make room for a new one.
- Locking zoom to keep a layout tidy.

Open https://www.designstodeploy.dev/blog/x-rebuilt-its-website and https://theartcode.dev/en/articles/streaming-ssr-react-how-x-rebuilt-web-app for the rebuild,
https://dev.to/leonardoelias/12-css-tricks-i-found-in-the-new-xcom-stylesheet-9n7 for the stylesheet techniques,
https://techcrunch.com/2023/10/05/x-cuts-headlines-from-link-previews-as-musk-wants-users-posting-directly-on-the-platform and https://fortune.com/2024/01/04/elon-musk-reverses-course-on-twitter-x-headlines-news-articles for link cards,
https://techcrunch.com/2024/10/18/why-changes-to-the-block-on-elon-musks-x-are-driving-users-away for blocking,
https://www.androidcentral.com/apps-software/twitter/xs-new-transparent-location-labels-for-accounts-have-people-questioning-everything and https://www.theverge.com/news/827279/xs-messy-about-this-account-rollout-has-caused-utter-chaos for account labels,
https://piunikaweb.com/2026/03/24/x-users-complain-about-dislike-button-placement for the dislike control,
and https://techissuestoday.com/daily-x-digest-grok-button-views-liquid-glass-apple-watch for the action-row test.
The 2026 post button, carousel, card and blur reactions come from public posts on X collected on 2026-12-16; the evaluation README lists them.
