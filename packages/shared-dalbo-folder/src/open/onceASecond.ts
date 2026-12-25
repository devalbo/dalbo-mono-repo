/**
 * Work that's wanted often and done once a second at the most (slice-031h2, Design 2): at once where none was done in this
 * second, or else as the second ends, or the process does.
 */
export interface OnceASecond {
  readonly wanted: () => void;
  readonly second: () => void;
  readonly atLast: () => void;
}

export const onceASecond = (work: () => void): OnceASecond => {
  const state = new Set<"done" | "wanted">();
  const atLast = () => {
    if (state.delete("wanted")) work();
  };
  return {
    atLast,
    wanted: () => {
      if (state.has("done")) {
        state.add("wanted");
        return;
      }
      state.add("done");
      work();
    },
    second: () => {
      if (!state.has("wanted")) state.delete("done");
      atLast();
    },
  };
};
