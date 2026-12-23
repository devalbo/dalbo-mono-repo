import { After, Given, Then, When } from "quickpickle";
Given("a start", () => {});
Given("a broken start", () => {
  throw new Error("NOT_BUILT: next comes with slice-020");
});
When("it runs", (w: any) => {
  w.said = "dalbo: NOT_BUILT: next comes with slice-020";
});
When("it runs well", (w: any) => {
  w.said = "fine";
});
When("it runs otherwise", (w: any) => {
  w.said = "dalbo: STORE_BUSY";
});
Then("it says fine", (w: any) => {
  if (w.said !== "fine") throw new Error("said: " + w.said);
});
Then("it ends", () => {});
After("@not-built:slice-020 or @not-built:slice-021", (w: any) => {
  const slice = w.info.tags
    .map((t: string) => t.toLowerCase())
    .find((t: string) => t.startsWith("@not-built:"))
    .slice(11);
  if (w.info.errors.length === 0) throw new Error("it passes: take not-built:" + slice + " off");
  if (w.info.stepType === "Outcome" && w.said?.includes("NOT_BUILT") && w.said.endsWith(slice))
    w.context.skip("not built: " + slice);
});
