# What can a computer read?

How much of the Erdős catalogue has a question stated in Lean, a language used for formal mathematics? The answer rose from 283 of 1,128 entries in December 2025 to 1,025 of 1,221 entries in November 2026. These are statements of problems. The presence of a statement gives no information about whether anyone solved the problem, the correctness of a solution, or who did the work.

## Source and selection

* [Community database and definitions](https://github.com/teorth/erdosproblems/blob/77a93b3cd751c80ddd5005cb95a05d356600458e/STATISTICS.md) and [full history](https://github.com/teorth/erdosproblems/blob/77a93b3cd751c80ddd5005cb95a05d356600458e/data/statistics_history.csv), frozen on 20 December 2026 UTC. The linked [Formal Conjectures project](https://github.com/google-deepmind/formal-conjectures) supplies the formal statements. This is an audit of database labels. It does not check the translations.
* Select the last logged observation in UTC in each of the 12 complete months before retrieval. Exclude the incomplete December 2026. The September and October observations precede the last day of the month. Keep the exact timestamps. Use the full catalogue present each time, including new entries.
* For each row of [statements.csv](statements.csv), substitute the commit into `https://raw.githubusercontent.com/teorth/erdosproblems/{commit}/data/problems.yaml`. Count unique problem numbers with `formalized.state` equal to `yes`. Verify the numerator against `lean_formalized` and the denominator against `total_problems`. Do not use `lean_solved`. The data release keeps both counts and the SHA-256 of each source. Compute 100 times the numerator divided by the denominator, rounded half up to 1 decimal place.
* Changes in recording practices, retrospective additions and volunteer activity can all move this series. It measures the community's documented coverage. It cannot estimate the pace of discovery or the effect of AI.

Run `python3 -B check.py` here to verify the pinned history and recount the twelve files. The parser accepts only the exact observed formats. Use `--print` to inspect a regenerated CSV or `--directory PATH` to read local copies in `history.csv` and `months/YYYY-MM.yaml`.
