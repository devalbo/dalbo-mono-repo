# What came back in slice-012d, as a graph

A trial, 2026-12-22, by cl-albo1, for [the subslice's draft](plan-draft.md). Drawn from [`slice-012d.json`](slice-012d.json) by [`graph.py`](graph.py). **The words are worked out, not recorded:** cl-vk7, cl-rv1 and cl-rp1 each sorted their own history that day (msgs 301, 336, 235). I copied their answers and didn't check them against the messages they name.

**How to read it:** the ovals are what was made, in order. A red box is what somebody else found in it, by reason; a yellow one, what its own maker found.

```mermaid
flowchart TD
  design(["design"])
  build_plan(["build plan"])
  checks_plan(["checks plan"])
  build(["build"])
  checks(["checks"])
  landing(["landing"])
  design --> build_plan & checks_plan
  build_plan --> build
  checks_plan --> checks
  build & checks --> landing
  b0["cl-rp1<br/>26 design<br/>11 contract<br/>9 wording<br/>6 check"]:::back
  design -.-> b0
  b0 -.-> design
  b1["cl-albo1<br/>3 wording<br/>1 plan<br/>1 check<br/>1 contract"]:::back
  build_plan -.-> b1
  b1 -.-> build_plan
  b2["cl-rv1<br/>3 code<br/>1 check"]:::back
  build_plan -.-> b2
  b2 -.-> build_plan
  b3["cl-rp1<br/>3 check<br/>2 contract<br/>1 wording"]:::back
  checks_plan -.-> b3
  b3 -.-> checks_plan
  b4["cl-albo1<br/>1 check"]:::back
  checks_plan -.-> b4
  b4 -.-> checks_plan
  b5["cl-vk7<br/>3 check<br/>1 contract<br/>1 wording"]:::back
  checks_plan -.-> b5
  b5 -.-> checks_plan
  b6["cl-vk7, its own<br/>1 code"]:::own
  build -.-> b6
  b6 -.-> build
  b7["cl-rv1<br/>1 check"]:::back
  build -.-> b7
  b7 -.-> build
  b8["cl-rv1, its own, in cases<br/>52 check<br/>3 not said"]:::own
  checks -.-> b8
  b8 -.-> checks
  b9["cl-albo1<br/>5 check<br/>1 flake"]:::back
  checks -.-> b9
  b9 -.-> checks
  b10["cl-rp1<br/>2 wording<br/>1 design"]:::back
  landing -.-> b10
  b10 -.-> landing
  classDef back fill:#fee2e2,stroke:#b91c1c,color:#111
  classDef own fill:#fef3c7,stroke:#b45309,color:#111
```

## What it shows

- **85 findings, and 52 of them in the design's reviews,** before anything was built. That's where they cost least.
- **Of the 42 that were `design` or `contract`, 37 were found there too.** Five got through: four met in the halves' plans, one at the landing.
- **`code` was the reason for 4 of 85.** Leaving aside `wording`, the later trouble was mostly missing or wrong checks.
- **The biggest rework isn't in the 85:** 55 of cl-rv1's cases failed as the halves met, 52 by the checks' own fault. Those are cases, not findings, so they're drawn apart.

## What it can't show

- **One slice, one reader each.** It says nothing yet about slices in general.
- **It's short of some.** Reading a few of the messages after ([examples](examples.md)), four findings that ride in cl-rv1's msg 257 aren't in it. There may be more, so the 85 is a floor.
- **`blocks` or `rides`:** nobody was asked, though some of the messages say it.
- **Two readers differ already.** Of the same six findings on the checks' plan, cl-rv1 makes 2 `contract` and 3 `check`; cl-rp1 makes 1 and 4. The graph has cl-rv1's; both are in the data.
- **What cl-ops1 saw,** its answer to come.
- **How long each took to put right:** the messages' times would give it, and weren't gathered.
