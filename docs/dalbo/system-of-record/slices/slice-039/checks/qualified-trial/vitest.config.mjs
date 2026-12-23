import { quickpickle } from "quickpickle";
export default {
  plugins: [quickpickle({})],
  test: { include: ["*.feature"], setupFiles: ["./steps.ts"] },
};
