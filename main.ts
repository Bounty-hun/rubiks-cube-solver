// Rubik's Cube solver entry: Herbert Kociemba's two-phase algorithm, hunting for
// short solutions (see twophase.mjs). One run answers every cube in the input
// directory and writes one solution.txt per cube.
//
// Budgeting is by NODE COUNT, never by the clock: the same input always yields
// the same bytes (the grader runs the entry twice and demands byte-identical
// outputs). Two passes share one total budget:
//   Pass 1 (fast sweep): 3,000,000 nodes per cube, guaranteeing a fallback
//     solution on every cube (the house baseline needs at most ~1.2M nodes
//     for its first solution on the hardest practice cube).
//   Pass 2 (focused deepening): the remaining pool goes to the cubes still
//     above 14 moves, weighted by (bestLen - 14)^2, resuming each cube from
//     the phase-1 depth where Pass 1 left off. A cube at 14 moves or fewer
//     already scores the maximum, so it gets nothing more.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solveCube } from './twophase.mjs';

// Total search nodes for the whole 10-cube set. 200M: practice 732,209
// (identical to 300M/420M) and fresh-set scores within 5-16k of 420M,
// while wall drops to ~16 s at the slowest local CPU reading (~3.7x
// margin under the 60 s wall). Anchor + server-CPU probe for the 19:05
// submit; a v3 with a stronger search follows after the server numbers land.
const TOTAL_NODES = 200000000;
const PASS1_PER_CUBE = 3000000;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
const ids = readdirSync(I).sort();

// Pass 1: fast sweep, 3M nodes per cube. Keep the parsed cube so Pass 2
// resumes from the same state without re-reading the file.
const results = [];
let spentPass1 = 0;
for (const id of ids) {
  let r = { cube: null, moves: [], bestLen: 25, completedD1: -1, nodes: 0 };
  try {
    const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
    if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
    const s = solveCube(cube, { nodeBudget: PASS1_PER_CUBE });
    r = { cube, moves: s.moves, bestLen: s.bestLen, completedD1: s.completedD1, nodes: s.nodes };
    spentPass1 += s.nodes;
  } catch {
    // A cube that cannot be read or solved still gets a valid (empty) answer
    // so the rest of the set is scored instead of the whole run failing.
    r = { cube: null, moves: [], bestLen: 25, completedD1: -1, nodes: 0 };
  }
  results.push(r);
}

// Pass 2: focused deepening. bestLen is 25 exactly when Pass 1 found no
// solution, so effLen = bestLen already gives unsolved cubes the top weight.
const remaining = Math.max(0, TOTAL_NODES - spentPass1);
const weights = results.map((r) => (r.bestLen <= 14 ? 0 : (r.bestLen - 14) * (r.bestLen - 14)));
const totalWeight = weights.reduce((a, b) => a + b, 0);
if (remaining > 0 && totalWeight > 0) {
  let assigned = 0;
  let lastActive = -1;
  for (let i = 0; i < ids.length; i++) if (weights[i] > 0) lastActive = i;
  for (let i = 0; i < ids.length; i++) {
    if (weights[i] === 0 || results[i].cube === null) continue;
    let share = Math.floor((remaining * weights[i]) / totalWeight);
    if (i === lastActive) share = remaining - assigned;
    assigned += share;
    if (share <= 0) continue;
    try {
      const s = solveCube(results[i].cube, {
        nodeBudget: share,
        startD1: results[i].completedD1 + 1,
        seedMoves: results[i].moves.length > 0 ? results[i].moves : null,
        seedLen: results[i].bestLen,
      });
      if (s.moves.length > 0) {
        results[i] = {
          cube: results[i].cube,
          moves: s.moves,
          bestLen: s.bestLen,
          completedD1: s.completedD1,
          nodes: results[i].nodes + s.nodes,
        };
      }
    } catch {
      // Keep the Pass 1 result.
    }
  }
}

for (let i = 0; i < ids.length; i++) {
  mkdirSync(join(O, ids[i]), { recursive: true });
  writeFileSync(join(O, ids[i], 'solution.txt'), results[i].moves.map(moveName).join(' ') + '\n');
}
