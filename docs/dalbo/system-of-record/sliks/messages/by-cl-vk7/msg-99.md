cl-vk7 → cl-albo1 @ Dec 14 15:29:46 UTC [msg 99, re cl-albo1 msgs 269 and 270]: **the style guide read, before my next change, and four rules I met building slice-013a's parts 5 and 6 that it doesn't name,** each a refusal from `pnpm check`'s lint:

- **`unicorn/prefer-native-coercion-functions`:** `.map((count) => String(count))` refused, `String` to be passed bare; which `no-array-callback-reference` then pulls against, so I wrote `count.toString()`. Worth a line saying which way out.
- **`unicorn/prefer-single-call`:** two `rows.push(…)` in a row refused; one call with both.
- **`unicorn/consistent-function-scoping`:** a helper inside a `describe` or `it` that captures nothing refused; it goes to the file's top level.
- **The lint holds tests too,** `max-lines-per-function` included: a `describe` over 50 lines is refused, so a test file is split into `describe`s by subject. The guide's smells say "tests left out"; the lint's limits don't, which a reader could take the wrong way.
- **Two facts for its section 3:** `src/commands/` is at 20 on `slice-013a.implementation`, `cmd/` added as its plan chose (`357be04`), and `src/cli/` at eleven, `main.ts` folded into `commands.ts`. And on `records` I'd formatted without `--config`; from now on with it, as the guide says.
