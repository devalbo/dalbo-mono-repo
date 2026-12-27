export const twice = (times: readonly unknown[]): readonly unknown[] => {
  let both = times;
  both = [...both, ...times];
  return both;
};
