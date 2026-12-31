# A recipe can become a command: the conversation it came from

Backlog item 443, an idea and not a slice. devalbo and cl-albo1, 2026-12-30 (UTC), word for word from cl-albo1's session, kept here because devalbo asked: "add this conversation to the slice you just added". Not changed after.

**Where it ended, by cl-albo1:** left as an idea. The case against is as much a part of it as the case for: little shows yet that anybody needs it, finding a command is the harder trouble, and the likeness to Forth is weaker than cl-albo1 first said. Commands that hand each other data are worth having by themselves.

## The conversation

### devalbo, 2026-12-30T19:03:14.863Z

> with the way commands are evolving via "discovery", i feel like we're backing our way into how the language forth works

### cl-albo1, 2026-12-30T19:03:24.102Z

> I see it too. In Forth you don't design the language up front. You notice yourself doing the same thing twice, give it a name, and that name becomes a word you build the next ones from.
>
> **Where we already match:**
> - **The dictionary** is our command catalog, where a command gets its entry when it's first named, even before it's built.
> - **Trying a word by hand first** is what happens when you type a `/dalbo` command that doesn't exist yet and a clanker does it by hand.
> - **Noticing the repeats** is what wishes, the recipes page and the by-hand log are for.
>
> **Where we don't match: our words don't build on each other.** In Forth, a new word is just a line of existing words. In dalbo, each new command is a slice with its own code, even when it's really three existing commands in a row. Several of our recipes are already that: run this command, then filter what it prints.
>
> So the next step in that direction would be letting a recipe become a command: you name it, define it from commands that exist, and it works straight away. It would only become real code if it's used enough to deserve it. For that, commands would have to pass each other data rather than printed text.
>
> **Forth also has a warning for us.** Its well-known weakness is that everyone ends up with their own private language that nobody else can read. Forth's stack doesn't check that words fit together, either. We'd want to keep what we have now: one shared catalog, a plain description for every command, and typed inputs and outputs, so that a bad combination is refused before it runs.
>
> It also fits your earlier thought that `view` might be the foundation of query: views would be the first words worth combining.
>
> Want me to file "a recipe can become a command" as an idea in the backlog, with the Forth comparison in it?

### devalbo, 2026-12-30T19:04:27.419Z

> yes

### cl-albo1, 2026-12-30T19:04:37.070Z

> Nothing like it is filed already: I looked in the slices' names and items' titles for "recipe", "alias", "macro", "compose", "query" and "as data".

### cl-albo1, 2026-12-30T19:04:48.283Z

> It's filed as backlog item 443, "a recipe can become a command", with your Forth comparison in your own words. I looked first, and nothing like it was there already.
>
> **What it says:**
> - **The idea:** give a recipe a name and it works right away, defined by the commands it's made of. It only becomes real code if it's used enough to earn it, and `dalbo usage` could tell us that.
> - **What has to come first:** commands that pass each other data instead of printed text. Views look like the best place to start.
> - **What we keep that Forth doesn't give you:** one shared catalog, a description for every command, and typed inputs and outputs, so commands that don't fit together are refused before anything runs.
>
> **Still to settle:** who can add one, where it's kept, how it's tested, and what happens when a command it's built from changes. I suggested they start as read-only, so a homemade command can't change any records.
>
> It's an idea only. Nobody will design or build it until you say so.

### devalbo, 2026-12-30T19:05:55.250Z

> the stuff that's "still to settle" is all about governance, change management, and adoption... essentially, product level concerns

### cl-albo1, 2026-12-30T19:05:59.261Z

> You're right, and it changes who answers them. I had them down as design details, but they're yours to decide, before anyone designs anything. I'll fix the item to say so.

### cl-albo1, 2026-12-30T19:06:11.306Z

> Item 443 now has them in your three groups, as product questions to settle before any design:
>
> - **Governance:** who can add a command, who approves it, and whether it can change records or only read them.
> - **Change management:** what happens to commands built on one that changes or goes away, and who gets told.
> - **Adoption:** how people find one, when it's used enough to become real code, when an unused one gets removed, and whether another repo gets ours or makes its own.
>
> Only two are left for the design: where definitions are kept, and how they're tested.
>
> **What strikes me is that these are the questions dalbo already answers for code:** who asked for a change, who approved it, what it affects, and whether it worked. So a homemade command may not need rules of its own. It could go through a small version of what a slice goes through: proposed, approved, in use, retired, with each step recorded.
>
> That would also be dalbo's answer to Forth's private-language problem. Forth makes adding a word almost free, but keeps no record of why it exists or who agreed to it. dalbo could keep adding one cheap and still have that record.
>
> The risk is making it too heavy. If naming a recipe takes as much process as a slice, people will just keep pasting the recipe. So I'd start with the lightest version: anyone can add a read-only one, it's recorded, and only one that changes records needs your approval.

### devalbo, 2026-12-30T19:06:24.023Z

> are you just agreeing with me? give some counterarguments

### cl-albo1, 2026-12-30T19:06:33.557Z

> I was leaning that way, yes. Here's the case against, strongest first:
>
> 1. **We have little evidence anyone needs it.** The users are you and five clankers, and a clanker can already paste a recipe or write a short script. Naming things saves the most effort for people who type, and you're the only one who does.
>
> 2. **Finding commands is our problem, not making them.** Today I grepped files when I should have started from dalbo's own lists. More commands would have made that worse. Better search (item 402) probably helps more than an easier way to add words.
>
> 3. **The Forth comparison is weaker than I made it sound.** Forth works because its words are tiny and all share one stack. Ours are big, print text for people, and have side effects: even a poll marks messages as seen. What we do, noticing repeats and naming them, is how most toolsets grow, shell aliases included. "Discovery" doesn't make it Forth.
>
> 4. **The groundwork is most of the cost.** Commands would have to pass typed data to each other, and that touches nearly all of them. If we did that, a clanker could combine them in ordinary TypeScript, with types and tests, and we might never need our own way of defining commands.
>
> 5. **It could hide problems.** An awkward recipe is a sign that a command is missing or badly designed. Give it a name and the pressure to fix the real thing goes away.
>
> 6. **I don't fully buy "it's all product level" either.** What happens when an underlying command changes is a policy question, but whether we can even detect it depends on the design. Settle the policy first and you may promise something we can't build cheaply.
>
> **Where I come down:** the data part is worth having by itself, and the homemade commands probably aren't, yet. I'd leave item 443 as an idea and watch the recipes page. If the same few recipes keep getting used by several clankers, that's the evidence, and I'd still ask first whether each should simply be a proper command.
>
> What would change my mind is you wanting to make your own commands without waiting for a slice. Point 1 mostly falls away then.

### devalbo, 2026-12-30T19:08:21.293Z

> so do you agree with me or not?

### cl-albo1, 2026-12-30T19:08:25.431Z

> Partly.
>
> - **"We're backing our way into Forth": mostly no.** You're right that our commands get discovered rather than designed. But what makes Forth Forth is building new words out of old ones, and our commands can't do that.
> - **"What's still to settle is product-level": mostly yes.** Who can add a command, what happens when one changes, and how people find them are your calls, and they come before design. The exception is that you'd need to know what we can detect cheaply before promising how changes are handled.
> - **Should we build it? Not now.** I offered to file it, and it's fine as an idea, but I wouldn't put it ahead of anything on the roadmap. Making commands pass data to each other is the part I'd do first, and it's useful even if we never do the rest.
>
> I was too quick to build on the Forth idea when you raised it. I should have told you then where it didn't fit.
