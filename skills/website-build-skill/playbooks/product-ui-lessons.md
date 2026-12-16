# Learn from a large product's redesign and its users

Date rule: [establish ASK DATE and revalidate claims](research-and-memory.md#ask-date-rule).
Source status: the x.com observations below were read on 2026-12-16 from its live stylesheet and page, see [product UI lessons evaluation](https://github.com/aunysillyme/website-build-skill/blob/main/docs/evaluation/product-ui-lessons/README.md). Third-party speed figures are X's own reported lab numbers, not our measurements. Recheck anything you rely on for the current engagement.

Question: what did a large product's 2026 web rebuild do well, what did its users push back on, and which of those practices transfer to the sites we build?

## Show readable content before the script runs

X rebuilt x.com on streamed server rendering: the server sends the page shell, then post text as data arrives, and the browser shows posts before JavaScript loads.
X reported 0 KB of JavaScript before the first post on profiles and single posts, and first profile post on simulated slow 4G falling from 23.9 s to 2.7 s.
It also waits for the stylesheet before starting scripts, and cut startup files for logged-out visitors from 582 chunks to 10.
The pages that stayed client-rendered (the signed-in home feed) improved far less, and time to first byte rose: streaming moves cost to the server.

- Put the words a visitor came for in the first HTML response. A static or server-rendered page passes by default; a client-only page fails.
- Measure time to first useful content on a throttled slow connection and a slow CPU, not only on office Wi-Fi.
- Count the requests needed before first paint. Many tiny chunks lose to a few grouped ones.
- Record time to first byte beside first paint when you add server work.

## Build tokens in three tiers

The live stylesheet holds 549 custom properties: numbered color scales (for example blue 000 to 1100), semantic roles (primary background, secondary text, divider border, focus ring), and component states (primary button, its hover, its pressed state).
Components read roles, roles read the scale, and a theme swaps roles without touching components.
Every text size is a formula on two variables, a root size and a font-scale factor, so one user setting resizes all type.
Layout clearances (safe areas, a bottom bar, a cookie banner, the sticky header height) are variables the page sets at runtime, not numbers scattered through components.

- Write tokens as scale, then role, then component state. Name roles by job (`bg-primary`, `fg-secondary`, `border-divider`), never by color.
- Give every interactive token its hover, pressed and disabled values up front.
- Express type sizes through one scale factor so text zoom and a user text-size setting stay proportional.
- Store any overlay or fixed-bar height in one variable that content padding reads.

## Treat user preferences as part of the design

The stylesheet answers each preference with a real alternative:

| Preference | What the live CSS does |
|---|---|
| Reduced motion | Entry animations exist only inside a `no-preference` query, so the default is still. |
| Reduced transparency | The blurred sticky header becomes a solid surface. |
| Forced colors | Hidden outlines turn into a 2 px transparent outline, which forced-colors mode paints visibly. |
| Touch pointer | Form fields use 16 px text so mobile browsers do not zoom on focus. |
| Hover capable | Hover effects sit inside a `hover: hover` query, so touch taps do not stick. |
| Theme change | All transitions pause while the theme switches, so colors do not animate one by one. |

- Write the reduced-motion and reduced-transparency branch at the same time as the effect, not after review.
- Wrap hover-only styling in `@media (hover: hover)`.
- Set 16 px or larger text on inputs for coarse pointers.
- Suppress transitions during a theme swap with one attribute on the root.

## Keep focus visible for keyboards without boxing every click

X tags the last input type on the root and hides the focus ring only for pointer use; keyboard focus always shows a 2 px ring with a 2 px offset in a `ring` token color.
Do the same with `:focus-visible` plus, if needed, an input-modality attribute. Never remove outlines globally.

Two gaps are worth copying as warnings:

- The page sets `maximum-scale=1, user-scalable=0` in its viewport meta, which blocks pinch zoom where browsers honor it. Never ship either value.
- No skip link was found, and 27 of 145 measured buttons were under 24 px on one side. Keep a skip link and meet target size (checklists/build.md B08).

## Enhance with new CSS, keep a plain fallback

X uses scroll-driven fades on its sticky header, squircle corners, animated `height: auto`, view transitions for a share sheet, `@starting-style` entry states and container queries for the sidebar and posts. Each sits behind `@supports` or degrades to a plain style.
It reserves the bold width of tab labels with an invisible bold copy so tabs do not shift on selection, keeps a stable scrollbar gutter, and hides closed panels with `content-visibility: hidden`.

- Gate each new property behind `@supports` and confirm the page reads well without it.
- Reserve space for anything that changes weight, size or content after load.
- Use container queries for components that appear in more than one column width.

## Learn from what users rejected

These reactions repeat across press coverage and user posts. Each becomes a rule.

| Change | Reaction | Rule for our sites |
|---|---|---|
| Link cards lost their headlines (Oct 2023), then got titles back as an overlay (Jan 2024). | Users could not tell what a card linked to. | Every clickable card keeps a visible text label and an accessible name. |
| Block stopped hiding public posts from blocked accounts, under the same name (Oct to Nov 2024). | Strong backlash over safety and stalking. | When a control's effect changes, rename it and explain the change on the control itself. |
| "About this account" showed guessed countries (Nov 2025); VPNs produced wrong labels. | Confusion and distrust of the data. | Show a guessed fact only with its source and a way to correct it. |
| A dislike control was placed where people tapped it by accident (Mar 2026). | Complaints about accidental taps. | Keep negative or destructive actions away from the most-tapped targets. |
| A promoted AI button replaced the view count in the action row (Dec 2026 test). | Mis-taps and lost information. | New features get their own place and an off switch; never take the slot of something people already use. |
| The post button moved, a 2x2 image grid became a carousel, every surface became a card (2026). | Broken muscle memory, lost hierarchy, "stop changing it". | Keep primary actions where they are. Vary visual weight so the main content leads. |
| Heavy blur and decorative motion after a mobile redesign (2026). | Reports of stutter on phones. | Budget blur and motion, and test on a mid-range phone. |

Praised changes point the same way: the faster web app, uncropped profile banners, and a reply field that keeps the draft when collapsed. Speed, showing content whole, and never losing what someone typed.

## Verify

Run the census script on the built stylesheet and record the counts beside the page.
Check: content in first HTML, reduced-motion and reduced-transparency fallbacks, hover gated, input text 16 px on touch, keyboard focus visible, pinch zoom allowed, skip link present, no layout shift on tab or state change.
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
https://www.androidcentral.com/apps-software/twitter/xs-new-transparent-location-labels-for-accounts-have-people-questioning-everything for account labels,
https://piunikaweb.com/2026/03/24/x-users-complain-about-dislike-button-placement for the dislike control,
and https://techissuestoday.com/daily-x-digest-grok-button-views-liquid-glass-apple-watch for the action-row test.
The 2026 post button, carousel, card and blur reactions come from public posts on X collected on 2026-12-16; the evaluation README lists them.
