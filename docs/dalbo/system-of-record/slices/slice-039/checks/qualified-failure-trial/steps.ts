import { After, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
Given("a start that works", () => {});
Given("a start that breaks", () => {
  expect("not built: slice-020").toBe("made");
});
When("the program says {string}", (w, said) => {
  w.said = said;
});
When("the program crashes", (w) => {
  w.said = "not built: slice-020";
  throw new TypeError("crash");
});
Then("it says {string}", (w, want) => {
  expect(w.said).toBe(want);
});
Then("the helper breaks", (w) => {
  w.nothing.at(0);
});
Then("it waits for ever", () => new Promise(() => {}));
Given("the store is left wrong", (w) => {
  w.wrong = true;
});
After({
  weight: 0,
  f: (w) => {
    if (w.wrong) throw new Error("the stores differ");
  },
});
After({
  weight: 1000,
  f: (w) => {
    const tag = w.info.tags.map((t) => /^@not-built:(.*)$/.exec(t)?.[1]).find(Boolean);
    if (!tag) return;
    const e = w.info.errors.at(-1);
    if (!e) throw new Error(`it passes: take @not-built:${tag} off`);
    if (
      w.info.stepType !== "Outcome" ||
      e.name !== "AssertionError" ||
      e.actual !== `not built: ${tag}`
    )
      return;
    w.context.task.fails = true;
    w.context.task.meta.notBuilt = tag;
  },
});
