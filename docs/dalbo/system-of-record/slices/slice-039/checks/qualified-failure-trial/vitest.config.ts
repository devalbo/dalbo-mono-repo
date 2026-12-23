import { quickpickle } from "quickpickle";
const count = {
  onTestRunEnd: (files) => {
    const by = {};
    for (const f of files)
      for (const t of f.children.allTests()) {
        const s = t.meta().notBuilt;
        if (s) by[s] = (by[s] ?? 0) + 1;
      }
    console.log("COUNT", JSON.stringify(by));
  },
};
export default {
  plugins: [quickpickle({ stepTimeout: 1500 })],
  test: {
    include: ["*.feature"],
    setupFiles: ["steps.ts"],
    reporters: ["default", ["json", { outputFile: "out.json" }], count],
  },
};
