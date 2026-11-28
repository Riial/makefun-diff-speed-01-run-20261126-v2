# Diff Speed v2 — native N-API Myers diff

[![make.fun](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/Riial/makefun-diff-speed-01-run-20261126-v2/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/Riial/makefun-diff-speed-01-run-20261126-v2/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

A faster drop-in for makefun-diff 1.0.0: `solve.js` exports `run(input)`,
which returns exactly the patch makefun-diff returns for `{ old, new }`,
computed by a native N-API addon (`diff.node`, C++) instead of JavaScript.

## How it works

- Lines are cut after every `\n` (`\r` stays part of a line); the last line
  without `\n` is a line too. Two lines are equal iff they are the same
  code units, newline included.
- Lines are interned to integer ids with a hash table (equality always
  verified by full comparison, so a hash collision can never merge two
  distinct lines). The common prefix is kept, then the common suffix of
  what is left; between them runs Myers's greedy search with the
  deletion-preferred tie-break, no edge pruning, snakes following equal
  lines as far as they go; the first path to reach both ends is the script.
- The patch is assembled exactly as makefun-diff writes it: header
  `makefun-diff/1 old=N new=M hunks=H deleted=D inserted=I`, hunks
  `@ os ol ns nl` with 3 context lines, runs at most 6 kept lines apart
  sharing a hunk, `%` after a line with no newline, identical texts = the
  header line alone.
- Strings travel as UTF-16 code units end to end, so lone surrogates
  round-trip exactly. The addon links against libc alone (no C++
  standard library, no exceptions), so it loads on any glibc.

## Files

- `main.ts` — the harness driver (the kit baseline's driver, verbatim).
- `solve.js` — the ES module entrypoint; loads `./diff.node` and exports `run`.
- `diff.node` — the native addon (build with `../build.sh`, see `../src/diff.cc`).
- `README.md`, `LICENSE` — this file and the MIT licence.

## Measured on the practice set (local, Node 24, warm medians)

| case | makefun-diff 1.0.0 | this entry | speedup |
| ---- | ------------------ | ---------- | ------- |
| g-0001 | 319 ms | 48 ms | 6.65x |
| g-0002 | 343 ms | 52 ms | 6.62x |
| g-0003 | 314 ms | 43 ms | 7.28x |
| g-0004 | 300 ms | 46 ms | 6.57x |
| **total** | **1286 ms** | **188 ms** | **6.84x** |

Practice set: 4/4 answers byte-identical to the reference. Differential fuzz
vs the reference: 976 cases, 0 mismatches (14 edge cases, 600 random small,
350 tie-stress, 12 real-scale cases drawn with the kit's own generator).
Two runs of `main.ts` produce byte-identical `answers.json`.
