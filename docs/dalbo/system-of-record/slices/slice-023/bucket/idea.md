# What a check finds can be counted for later, without failing anything

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-27. slice-023k, `HL864iVe`, under slice-023.

## In devalbo's words

- 2026-12-27, to cl-rp1, of four lint rules that refuse `Given`, `When` and `Then` (its ask 47): "i think gherkin/features/steps haven't really been considered for these rules before, so i'm OK with considering them differently... i don't want typescript code styles to really be different, but i think the patterns you've listed make sense"
- the same day, right after: "but don't turn the rules off, just put them into a different bucket for later analysis"

## Definition of done

1. **What can somebody do then that they can't now?** Add a scenario step without `lint-counts` failing for it. And read, whenever they like, what's in the bucket: how many, by which rule, in which files.
2. **How would we see that it's so?**
   - A new `Given` in a step file passes `pnpm check`, and the bucket is one more.
   - A function of ours called with a capital still fails it, and so does everything else the four rules find.
   - The bucket is named and counted each day in the history, so nobody has to work it out by taking one number from another.
   - What goes in it is on a list, each line with devalbo's words. Nothing goes in unlisted.
3. **What isn't part of it?**
   - Deciding whether what's in it is a fault: that's for later, with the style for scenario code (backlog item 333).
   - Letting any folder off.

**Two things would use it at once:** the four rules' steps, about 1,050 finds by cl-rp1's count; and `folder-reach`, once slice-051 lets it see the imports it misses today, about 2,217, till a slice brings them down. The first is in `lint-counts` and the second in `code-smells`, so it's one way for both.

## Agreed

devalbo, 2026-12-27: "yes", asked whether this is the right definition of done, shown as five points. They were told that `folder-reach` going in is brought to them apart, with slice-051's plan.

## Changed since

Nothing.
