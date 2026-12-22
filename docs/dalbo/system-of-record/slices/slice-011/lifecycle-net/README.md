# A slice's life, as a Petri net

Drawn from [`net.json`](net.json) by [`net.py`](net.py), cl-albo1's trial of 2026-12-22, for the slice in [plan-draft.md](plan-draft.md). Put together by hand from the three flows in the guide ([planning](../../../../../guide/processes/planning.md), [building](../../../../../guide/processes/building.md), [merging](../../../../../guide/processes/merging.md)), so where they differ the guide is right.

**How to read it:** a circle is something waiting to be done. A box is a step, and who takes it. A slice is a token sitting in a circle; a step takes the token from each circle that points at it, and puts one in each circle it points to. Red boxes are rework.

**What a flowchart can't say:** approving the design and contract makes two tokens, the code's and the checks', which move by themselves. Bringing them together needs both. When only the code is wrong, only its token goes back.

```mermaid
flowchart TD
  subgraph idea_ph["Idea"]
    p_idea(("An idea"))
  end
  subgraph design_ph["Design"]
    p_designing(("Design to write"))
    p_design_written(("Design to review"))
    p_design_reviewed(("Design agreed"))
  end
  subgraph contract_ph["Contract"]
    p_contract_written(("Contract to agree"))
    p_contract_agreed(("Both to approve"))
  end
  subgraph build_ph["Implementation and rework"]
    p_to_build(("Code to build or rework"))
    p_to_check(("Checks to write or rework"))
    p_built(("Code handed off"))
    p_checks_written(("Checks handed off"))
    p_alone(("Small slice to build"))
    p_reconciled(("Halves together, to sign off"))
  end
  subgraph merge_ph["Merge into the parent or main"]
    p_signed_off(("Signed off"))
    p_handed_off(("To review for landing"))
    p_reviewed(("To check as a candidate"))
    p_fixing(("A fix to make"))
    p_ready(("Ready to land"))
    p_landed(("Landed"))
  end
  t_start["Start<br/>(user)"]:::step
  p_idea --> t_start
  t_start --> p_designing
  t_design["Write the design<br/>(planner)"]:::step
  p_designing --> t_design
  t_design --> p_design_written
  t_design_changes["Ask for changes<br/>(plan reviewer)"]:::rework
  p_design_written --> t_design_changes
  t_design_changes --> p_designing
  t_review_design["Agree the design<br/>(plan reviewer)"]:::step
  p_design_written --> t_review_design
  t_review_design --> p_design_reviewed
  t_small_refused["Too small for halves: say what to change<br/>(user)"]:::rework
  p_design_reviewed --> t_small_refused
  t_small_refused --> p_designing
  t_approve_small["Approve: too small for halves<br/>(user)"]:::step
  p_design_reviewed --> t_approve_small
  t_approve_small --> p_alone
  t_contract["Write the contract and its stubs<br/>(planner)"]:::step
  p_design_reviewed --> t_contract
  t_contract --> p_contract_written
  t_contract_changes["Ask for changes<br/>(reviewer, builder, verifier)"]:::rework
  p_contract_written --> t_contract_changes
  t_contract_changes --> p_design_reviewed
  t_agree["Agree the contract<br/>(reviewer, builder, verifier)"]:::step
  p_contract_written --> t_agree
  t_agree --> p_contract_agreed
  t_refused["Say what to change<br/>(user)"]:::rework
  p_contract_agreed --> t_refused
  t_refused --> p_designing
  t_approve["Approve both, and split in two<br/>(user)"]:::step
  p_contract_agreed --> t_approve
  t_approve --> p_to_build
  t_approve --> p_to_check
  t_build["Build<br/>(builder)"]:::step
  p_to_build --> t_build
  t_build --> p_built
  t_check["Write the checks<br/>(verifier)"]:::step
  p_to_check --> t_check
  t_check --> p_checks_written
  t_reconcile["Bring both together<br/>(reconciler)"]:::step
  p_built --> t_reconcile
  p_checks_written --> t_reconcile
  t_reconcile --> p_reconciled
  t_rework_code["The code is wrong<br/>(reconciler or verifier)"]:::rework
  p_reconciled --> t_rework_code
  t_rework_code --> p_to_build
  t_rework_code --> p_checks_written
  t_rework_check["A check is wrong<br/>(reconciler or verifier)"]:::rework
  p_reconciled --> t_rework_check
  t_rework_check --> p_built
  t_rework_check --> p_to_check
  t_amend["The design is wrong<br/>(slice owner)"]:::rework
  p_reconciled --> t_amend
  t_amend --> p_design_reviewed
  t_sign_off["Sign off<br/>(verifier)"]:::step
  p_reconciled --> t_sign_off
  t_sign_off --> p_signed_off
  t_hand_off["Merge into the slice's branch, hand off<br/>(reconciler)"]:::step
  p_signed_off --> t_hand_off
  t_hand_off --> p_handed_off
  t_build_alone["Build, hand off<br/>(builder)"]:::step
  p_alone --> t_build_alone
  t_build_alone --> p_handed_off
  t_review["Approve for landing<br/>(reviewers, user)"]:::step
  p_handed_off --> t_review
  t_review --> p_reviewed
  t_review_changes["Ask for changes<br/>(reviewers, user)"]:::rework
  p_handed_off --> t_review_changes
  t_review_changes --> p_fixing
  t_candidate["pnpm check passes<br/>(scribe)"]:::step
  p_reviewed --> t_candidate
  t_candidate --> p_ready
  t_candidate_fails["It fails, or conflicts<br/>(scribe)"]:::rework
  p_reviewed --> t_candidate_fails
  t_candidate_fails --> p_fixing
  t_fix["Fix, nothing it does changed<br/>(builder)"]:::rework
  p_fixing --> t_fix
  t_fix --> p_handed_off
  t_fix_behaviour["Fix, what it does changed<br/>(builder)"]:::rework
  p_fixing --> t_fix_behaviour
  t_fix_behaviour --> p_reconciled
  t_land_parent["Land on the parent<br/>(user)"]:::step
  p_ready --> t_land_parent
  t_land_parent --> p_landed
  t_land_main["Land on main<br/>(user)"]:::step
  p_ready --> t_land_main
  t_land_main --> p_landed
  classDef step fill:#dbeafe,stroke:#1e40af,color:#111
  classDef rework fill:#fee2e2,stroke:#b91c1c,color:#111
```

## What the check found

| Asked                                        | Answer                                   |
| -------------------------------------------- | ---------------------------------------- |
| Different states a slice can be in           | 18                                       |
| Can a slice get stuck?                       | no: landed can be reached from every one |
| Does anything get left behind when it lands? | no                                       |
| Is any step impossible?                      | no                                       |
| Where two people can work at once            | one place: the code and the checks       |

This says the net is sound, not that it's what we do: rework can also go round for ever, which a net allows.

## What it leaves out

- **Dropping a slice,** from anywhere: a plain net can't say "take every token away" without an arc of its own kind.
- **Subslices:** a parent can't land until its subslices have. slice-033 waits on two now. It needs tokens that know which slice they are.
- **The two halves' plans,** and their reconciliation, between the contract and the build; and the retro after landing.
- **Messages and polls:** a request between clankers can be the token (the plan, The net, 4); when it's acted on is devalbo's poll (slice-011's question).
- **Who's busy and who's free:** [busy.md](busy.md), a net of its own for now; the spike asks whether the two can be one.
