# dalbo-brands

Branded types for dAlbo, and for any repo that installs them from here: bfg-mono-repo is the next.

- **Making a brand:** `defaultBranded("SliceId", z.string().regex(…)).schema()` registers the name
  in a registry, which refuses one name defined two ways. The schema keeps its own Zod type, and its
  output is branded. Zod's own `.brand()` brands the type only, so at run time nothing could tell
  the value from a plain string. `branded(name, schema, registry)` does the same on a registry you
  name.
- **A plain value on purpose:** `freeText("why")` for prose and `counted("why", z.number()…)` for a
  plain quantity. Each says why at the field. Every other string or number is a brand, an enum or a
  literal.
- **A schema's type:** `Inferred<typeof schema>`, which is readonly all the way down.
- **Checks at run time:** `brandOfSchema`, `brandsOf`, `sharedBrandsOf`.

## Where it came from

Copied from bfg-mono-repo's `packages/foundation/brands` (`@brute-force-games/brands`) on
2026-12-05, and renamed (devalbo, 2026-12-05: "it's OK to implement brands here and then have bfg
consume them from here"; the name: "dalbo-brands is good"). The comments keep their history, so
the slice numbers, paths and people they name (`slice-206`, `docs/principles/…`, "the user") are
bfg's. Its principles are bfg's `docs/principles/architecture/BRANDED_TYPES.md` and
`docs/design-notes/closed-set-checks.md`.
