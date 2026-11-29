// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261129.
//
// Driver change on top of make.fun's own two-phase 1.0.0 baseline (cube.mjs /
// twophase.mjs, MIT, see NOTICE): instead of taking the baseline's first
// solution of at most 22 moves, this driver first secures that solution, then
// keeps searching for shorter ones within a fixed node budget. The search
// counts nodes, never the clock, so the two scored executions agree byte for
// byte. Node budget per cube: 30,000,000, chosen from a calibration sweep on
// the practice set (2M nodes: 634,497; 10M: 653,831; 20M: 658,015;
// 30M: 662,198; 50M: 670,078): 30M keeps the run at ~15 s locally, well
// inside the 60 s wall, while 50M buys only ~8k more points for materially
// more timeout risk. Multi-round improvement (e.g. 2x15M) scored worse than
// a single call at the same total budget, so the improvement is one call.
// Stage 1 also guards the entry: a single solve() with a node budget can
// spend it before finding any solution at all (seen at 500k nodes), so the
// baseline solution is secured first and only improved on, never replaced
// by an empty result.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_LENGTH = 22;
const NODES_PER_CUBE = 30000000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  // Stage 1: the baseline's first solution (fast, always <= 22 moves).
  const base = solve(cube, { maxLength: MAX_LENGTH, first: true });
  let best = base.moves ?? [];
  // Stage 2: keep searching for a strictly shorter solution within the budget.
  const improved = solve(cube, { maxLength: best.length - 1, nodes: NODES_PER_CUBE });
  if (improved.moves) best = improved.moves;
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
