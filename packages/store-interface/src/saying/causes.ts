/** An error and each it was caused by, the outermost first. */
export const causesOf = (thrown: Error): readonly Error[] =>
  thrown.cause instanceof Error ? [thrown, ...causesOf(thrown.cause)] : [thrown];
