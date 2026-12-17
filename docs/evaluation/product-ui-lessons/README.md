# CSS census

Optional helper for [playbooks/product-ui-lessons.md](../../../skills/website-build-skill/playbooks/product-ui-lessons.md). Excluded from the npm package.

`css-census.mjs` reads one local stylesheet and lists how often it mentions modern CSS features, user-preference queries and design-token tiers. Use it to compare a built site's stylesheet against the playbook, or to study a reference site you are allowed to inspect.

## Run

```sh
node css-census.mjs path/to/built.css
```

The output names the file, its SHA-256 and byte size, raw occurrence counts per feature, and token counts by tier (numbered scale, semantic role, component-scoped, state variants).

## Read the numbers as leads

Counts are raw string matches. Escaped utility class names and `@supports` tests inflate them, so a count shows a feature is mentioned, not that a rule uses it. Confirm each construct by reading the rule, and test behaviour in a browser with the preference turned on.
