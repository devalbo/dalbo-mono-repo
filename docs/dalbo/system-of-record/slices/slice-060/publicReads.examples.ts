/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  runBySchema: {
    takes: [{ is: "agent", agent: "cl-albo1" }, { is: "no-one" }],
    refuses: [
      { is: "agent" },
      { is: "agent", agent: "Not An Agent" },
      { is: "no-one", agent: "cl-albo1" },
      { is: "anonymous" },
    ],
  },
  publicReadSchema: {
    takes: [{ is: "yes" }, { is: "no", why: "marks messages seen" }],
    refuses: [undefined, true, { is: "no" }, { is: "no", why: "" }, { is: "yes", why: "it reads" }],
  },
};
