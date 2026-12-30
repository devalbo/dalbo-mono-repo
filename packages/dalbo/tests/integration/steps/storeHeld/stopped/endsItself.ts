/**
 * Loaded before dalbo by `NODE_OPTIONS` (noteSteps.ts): ends it, exit 70, once it has gone on for `TEST_ENDED_AFTER_MS`. So one that waits for itself for ever
 * fails its scenario by its exit, and isn't left running, with the folder's lock, after the scenario has gone. One that ends sooner isn't kept by it.
 */
const { TEST_ENDED_AFTER_MS: after = "" } = process.env;

if (after !== "") {
  const ending = setTimeout(() => {
    process.stderr.write(`ended by its scenario: still going after ${after} ms\n`);
    process.exit(70);
  }, Number(after));
  ending.unref();
}
