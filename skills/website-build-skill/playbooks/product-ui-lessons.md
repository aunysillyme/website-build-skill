# Apply interface lessons from large product rebuilds

Date rule: [establish ASK DATE and revalidate claims](research-and-memory.md#ask-date-rule).
Source status: these are working rules distilled from how large consumer products rebuilt their web interfaces and how their users reacted. Check each rule against current platform documentation for the engagement before relying on it.

Question: which interface practices hold up at scale, which changes do users reject, and how does an agent apply both to the site it is building?

## Show readable content before the script runs

Large products that moved from client-only rendering to streamed server rendering cut the wait for the first readable content on slow connections by large factors.
The pages left client-rendered improved far less, and server work raised time to first byte.

- Put the words a visitor came for in the first HTML response. Any architecture can still ship an empty shell or hidden content, so check: primary content is readable with scripts disabled, and again with external bundles delayed.
- Measure time to first useful content on a throttled slow connection and a slow CPU, not only on fast office Wi-Fi.
- Count the requests and bytes needed before first paint. Group startup chunks only when measurement shows the request count is the slow step.
- Start scripts after the stylesheet has loaded so the first paint is styled.
- Record time to first byte beside first paint whenever you add server work.

## Build tokens in three tiers

Write design tokens as a numbered scale, then semantic roles, then component states.

- Scale: numbered steps per hue (for example `blue-100` to `blue-1000`). Never used directly by components.
- Roles: named by job, not color (`bg-primary`, `fg-secondary`, `border-divider`, `ring`). A theme swaps roles only.
- Component states: each interactive token gets its hover, pressed and disabled values up front (`btn-primary`, `btn-primary-hover`, `btn-primary-pressed`).
- Type scale: define each named size as a formula on a root size and a scale factor, for example `calc(15 / var(--root-font-size, 16) * 1rem * var(--font-scale, 1))`, so text zoom and a user text-size setting resize the whole scale.
- Layout clearances (safe areas, a bottom bar, a cookie banner, a sticky header height) live in one variable each that content padding reads, set at runtime when they change.

## Treat user preferences as part of the design

Give each preference a real alternative, written at the same time as the effect.

| Preference | What to ship |
|---|---|
| Reduced motion | Put entry animations inside `@media (prefers-reduced-motion: no-preference)` and drop transitions to zero under `reduce`. Then test with the preference on, because ungated animations slip in. |
| Reduced transparency | Replace blurred or translucent surfaces with a solid role color under `prefers-reduced-transparency: reduce`. |
| Forced colors | Where an outline is hidden, set a 2 px transparent outline instead, which forced-colors mode paints visibly. |
| Touch pointer | Keep input text at 16 px or larger (1rem at default settings) on coarse pointers, which avoids iOS Safari's zoom on focus at normal scale. |
| Hover capable | Wrap hover-only styling in `@media (hover: hover)`, keep every essential action reachable without hover, and test a touchscreen laptop. |
| Theme change | Cancel transitions with one root attribute while the theme switches, so colors do not animate one by one. |

## Keep focus visible

Style `:focus-visible` with a ring token, a 2 px width and a 2 px offset.
Do not add custom rules that remove the outline for pointer users: `:focus-visible` already decides when a ring helps, and some users ask the browser to show focus always.
Never remove outlines globally.

Common gaps even in large products, to check on every build:

- A viewport meta with `maximum-scale=1` or `user-scalable=0`. Never ship either; pinch zoom must work.
- No skip link or other bypass for repeated navigation.
- Icon buttons under 24 px. Bounding boxes alone do not prove a WCAG failure (hit areas, spacing and exceptions count), so meet checklists/build.md B08 by default.

## Enhance with new CSS, keep a plain fallback

Scroll-driven header fades, squircle corners (`corner-shape`), animated `height: auto` (`interpolate-size`), view transitions, `@starting-style` entry states and container queries are all usable today when each sits behind `@supports` or degrades to a plain style.

- Gate each new property behind `@supports` and confirm the page reads well without it.
- Reserve space for anything that changes weight, size or content after load. For tabs, reserve the bold label width with an invisible bold copy so neighbours do not shift on selection.
- Keep a stable scrollbar gutter where content length varies.
- `content-visibility: hidden` skips rendering a closed panel's contents but the box can still take space and clicks; use `hidden` or `display: none` when the panel must disappear entirely.
- Use container queries for components that appear in more than one column width.

## Avoid the changes users reject

These patterns drew sustained public backlash when large products shipped them. Each becomes a rule.

| Change that failed | Rule for the site you build |
|---|---|
| Link cards shipped as bare images with the headline removed; the headline later had to come back. | Every clickable card keeps a visible text label and an accessible name. |
| A safety control kept its name while its effect was weakened. | When a control's effect changes, rename it and explain the change on the control itself. |
| A profile showed an inferred attribute (such as location) that was often wrong. | Show an inferred fact only with its source and a way to correct it. |
| A negative reaction button sat where people tapped by accident. | Keep negative or destructive actions away from the most-tapped targets. |
| A promoted new feature took the slot of information people already used. | New features get their own place and an off switch; never take the slot of something people already use. |
| The primary action moved, a familiar media grid became a carousel, every surface became an equal-weight card. | Keep primary actions where they are. Vary visual weight so the main content leads. |
| Heavy blur and decorative motion arrived in a mobile redesign. | Budget blur and motion, and test on a mid-range phone. |

Changes users praised point the same way: faster first content, images shown whole instead of cropped, and an input that keeps the draft when collapsed.
In short: speed, show content whole, and never lose what someone typed.

## Verify

Check: content readable with scripts off, reduced-motion and reduced-transparency fallbacks tested with the preference on, hover gated, input text 16 px on touch, `:focus-visible` never removed, pinch zoom allowed, a skip link or bypass present, no layout shift on tab or state change.
Throttle network and CPU, record first content and time to first byte, five runs, medians and ranges.
Optionally, from a clone of this repository, run `docs/evaluation/product-ui-lessons/css-census.mjs` on the built stylesheet to list which features and preference queries it uses; it counts raw string occurrences, so read them as leads, not proof.
Apply checklists/build.md B08 and B09, checklists/accessibility.md and checklists/performance-seo.md.

## Failure modes

- Copying a large product's look without its fallbacks: the effect ships, the reduced-motion and forced-colors branches do not.
- Taking another company's reported lab number as your own measurement.
- Moving a familiar control to make room for a new one.
- Locking zoom to keep a layout tidy.

Open the current specifications before relying on a rule: https://www.w3.org/TR/WCAG22/, https://www.w3.org/TR/mediaqueries-5/, https://www.w3.org/TR/selectors-4/#the-focus-visible-pseudo and https://www.w3.org/TR/css-contain-2/#content-visibility.
