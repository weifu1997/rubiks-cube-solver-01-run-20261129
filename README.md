# Rubik's Cube Solver — make.fun bounty entry

A fast Rubik's Cube solver built for make.fun's
["Build the best Rubik's Cube solver, 29 November 2026"](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
bounty ($175 in USDC).

## How it works

`main.ts` (Node 22, run as `node /bot/main.ts`) solves each of the 10 cubes in
a set within one 60-second wall budget. It builds on make.fun's own two-phase
1.0.0 baseline (Herbert Kociemba's two-phase algorithm as cubejs 1.3.2
implements it; `cube.mjs` / `twophase.mjs`, MIT — see `NOTICE`), with one
change of driver:

1. First secure the baseline's first solution of at most 22 moves
   (`solve(cube, { maxLength: 22, first: true })`).
2. Then keep searching for a strictly shorter solution within a fixed
   **node budget of 30,000,000 nodes per cube**
   (`solve(cube, { maxLength: best - 1, nodes: 30000000 })`).

The search counts nodes, never the clock, so the two scored executions agree
byte for byte (deterministic).

## Practice-set result

| | score | avg moves |
| --- | --- | --- |
| House baseline (two-phase 1.0.0) | 564,967 | 21.8 |
| This entry | **662,198** | 19.7 |

All 10 practice instances solved (`passed: 1`, `answered: 10/10`), verified
with the kit's own scorer; two local runs produce byte-identical output in
~15 s (well inside the 60 s wall).

## Files

- `main.ts` — the solver driver (the entry point)
- `cube.mjs`, `twophase.mjs` — the two-phase solver (baseline code, MIT)
- `LICENSE`, `NOTICE` — licences for the baseline code
