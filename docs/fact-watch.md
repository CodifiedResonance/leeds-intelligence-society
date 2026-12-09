# Fact watch

Every Civic Paper is re-checked every week against its sources. This file is the procedure. The weekly scheduled task follows it, and anyone can run it by hand.

## What is watched

Each paper has a watch list at `src/papers/<subject>.watch.json`. Each claim records what the paper says, where it appears, the sources to check, what to look for, and a `mode`:

- `auto`: the fact is a status, date, stage, name or title, and the correction does not change the paper's argument or recommendation. Apply it and publish.
- `review`: a correction would change the model's figures, the recommendation or a decision sought. Prepare the change but do not publish it to `main`.

Claims may also have:

- `inputs`: the model values the claim feeds, as paths into the model module (`D.rates.leeds`, `PRICES`, `PRESETS.*.growth`, `SYSTEMS.daat`). A change to one of them moves the paper's figures, so a claim with inputs is always `review`.
- `next`: when the next update is expected, starting with a date where one is known (`2027-02-25 (about): Ofgem announces the April–June 2027 cap`).

A watch list may also have a `stable` list: sources behind the model that do not need checking every week, each with a reason (a past price cap, the census). Everything else behind a model input must be watched.

`npm run check` (and `npm run build`) runs `scripts/check-watch.mjs`, which fails if a claim is incomplete, names a source or input that does not exist, or if any source behind a model input (an evidence-register row, or a map entry's facts and evidence) is neither watched nor listed as stable. It also lists the claims whose `next` date has arrived.

A new paper is not finished until it has a watch list that passes this check. See `CLAUDE.md`.

## The weekly run

1. Clone the repo. Run `npm run build` to confirm it starts clean. Note the claims it lists as due: check those first.
2. For each `src/papers/*.watch.json`, and each claim in it:
   - Search for current information. Prefer primary sources: gov.uk, bills.parliament.uk, legislation.gov.uk, Hansard, the regulator, the company's own publications, ONS. Use news reports only to find the primary source.
   - Open the claim's own sources too. If one has moved or gone, find its new address or an archived copy and update `SOURCES` (an `auto` change).
   - Decide: **unchanged**, **changed**, or **uncertain** (sources conflict or nothing reliable found).
   - If the claim's `next` date has passed and nothing new has appeared, say so in the report and set `next` to the following expected date if one is known.
3. **Map papers:** run the searches in the `map-sweep` claim. A system not yet on the map is a `review` change: add it as a new entry in `SYSTEMS`, with its facts, ratings and evidence (`basis`) for every rating of shown or partly shown, by the rules in the paper's Annex A.2.
4. **Unchanged:** nothing to edit for that claim.
5. **Changed, mode `auto`:** edit the paper template (`src/papers/<subject>.html`) and, if needed, the model's `SOURCES` (add the new source; do not renumber by deleting old ones unless they are no longer cited). Keep the paper's style: plain British English, short sentences, every new fact cited.
6. **Changed, mode `review`, or any change that alters a figure, the recommendation, a decision sought or the summary's argument:** make the change on a branch named `fact-watch/YYYY-MM-DD`, push the branch, and do not merge it. Where the change moves a model input (listed in `inputs`), update the input in `model.js` and its evidence-register row with the new source, run `npm run build`, and put the diff of `public/<subject>/figures.json` in the run report: it lists every published figure that would move, old and new. Describe the branch in the run report.
7. **Uncertain:** change nothing. Say what was found in the run report.
8. If anything changed on `main`:
   - Bump `VERSION` in the paper's model module by 0.0.1 (0.9 → 0.9.1).
   - Add a line at the top of the paper's version history, under the `fact-watch` comment: version, date, and one sentence per change with what changed and why.
9. In every run, set `CHECKED` in the model module to today's date (for example `26 November 2026`), even if nothing else changed. The paper's "Facts checked" date is a promise to readers.
10. Run `npm run build`. It must report that all figures match, that all model tests pass and that the fact watch check passes. Then run `npm run pdf`. If the PDF cannot be rebuilt, push nothing to `main`; put everything on the branch instead and say why.
11. Append an entry to `docs/fact-watch-log.md`: date, papers checked, each claim's result, and links to any sources used for changes.
12. Commit to `main` with a message starting `Fact watch YYYY-MM-DD:` and push. Commit the log, the `CHECKED` date and any `auto` changes together.

## Rules

- Never invent a fact or a source. If it cannot be verified from a source that can be cited, it does not go in.
- Never change the paper's recommendation, decisions sought or conclusions on `main`. Those are the author's to change.
- A deadline that has passed is a `review` change, even if the claim is marked `auto`.
- Keep facts about people and parties neutral: state what was said or done, with a source.
- If the build or check fails for a reason unrelated to the watch, stop and report it. Do not try to fix unrelated code.

## Run report

End each run with a short report, newest first:

- What changed on `main` (if anything), with the new version number.
- Any branch to review, with what it changes, why it needs the author, and the figures that would move (from the `figures.json` diff).
- Any new system found for a map, and where it was found.
- Anything uncertain.
- The next dates to watch, from the claims' `next` fields (for example a bill's next stage, a price cap announcement or a statistics release).
