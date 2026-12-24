/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  roleNameSchema: { takes: ["reviewer", "plan-reviewer"], refuses: ["Reviewer", "role:reviewer"] },
  handOffRecipientWordSchema: {
    takes: ["cl-rp1", "role:reviewer"],
    refuses: ["role:", "can:real-git", "cl-rp1, cl-rv1"],
  },
  handOffRecipientSchema: {
    takes: ["cl-rp1", "role:reviewer"],
    refuses: ["", "role:", "role:Reviewer", "can:real-git", { is: "agent", agent: "cl-rp1" }],
  },
};
