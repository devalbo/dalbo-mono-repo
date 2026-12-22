/**
 * Loaded before a bin by `NODE_OPTIONS` (pollHookSteps.ts): where the bin is `dalbo.ts`, it stands in
 * for it, exiting `TEST_POLL_STAND_IN`'s code at once, or never ending; the hook's own bin runs as it is.
 */
if (process.argv[1]?.endsWith("/dalbo.ts") === true) {
  const how = process.env["TEST_POLL_STAND_IN"];
  if (how === "never") Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0);
  process.exit(Number(how));
}
