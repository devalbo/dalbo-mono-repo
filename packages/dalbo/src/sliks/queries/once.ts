/** `make`'s answer, made the first time it's asked for and kept. */
export const once = <T>(make: () => T): (() => T) => {
  let made: { readonly answer: T } | null = null;
  return () => {
    made ??= { answer: make() };
    return made.answer;
  };
};
