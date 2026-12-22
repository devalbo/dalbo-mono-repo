import { B, openerAt, outcome, SETS, slice } from "./shared.ts";
const [top, name, ms] = process.argv.slice(2) as [string, keyof typeof SETS, string];
const store = await (await openerAt(top, SETS[name], false))(B, Number(ms));
process.on("message", (m: { do: "write" | "list" | "end"; n: number }) => {
  if (m.do === "end") {
    void store.close().then(() => {
      process.disconnect();
    });
    return;
  }
  process.send?.({ began: true });
  const doing: Promise<unknown> =
    m.do === "write"
      ? store.write([slice(m.n)]).then(() => "wrote")
      : store.list("sliceAdded").then((r) => r.length);
  void doing.then(
    (got) => {
      process.send?.({ got });
    },
    (e: unknown) => {
      process.send?.({ got: (e as Error).constructor.name });
    },
  );
});
process.send?.({ ready: true });
