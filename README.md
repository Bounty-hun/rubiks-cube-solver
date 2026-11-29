# Bounty-hun/rubiks-cube-solver

[![make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/rank/Bounty-hun/rubiks-cube-solver.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/reward/Bounty-hun/rubiks-cube-solver.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

A Rubik's Cube solver in plain JavaScript: Herbert Kociemba's two-phase
algorithm, implemented from scratch, hunting for short solutions. The house
baseline stops at the first solution of at most 22 moves; this solver spends
one continuous, node-budgeted pass per cube looking for shorter ones. On the
kit's practice set it scores **732,209 / 1,000,000** (average 18.2 moves),
against the house baseline's **564,967** (~22 moves). Every search is cut off
by a node count, never by the clock, so two runs write byte-identical outputs.

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Reads `<id>/cube.txt` for every instance under `MAKEFUN_INPUT_DIR` (default
`/input`) and writes `<id>/solution.txt` under `MAKEFUN_OUTPUT_DIR` (default
`/output`). Node 22+, no dependencies, no network. The whole 10-cube set runs
in about 8–16 seconds on one CPU, inside the 60-second wall.

## How it works

- `cube.mjs` — the cube in cubie form (corner/edge permutations and
  orientations) and the facelet-string parser.
- `twophase.mjs` — the two-phase algorithm: textbook coordinates (corner
  twist, edge flip, slice position, corner and edge permutations), move and
  pruning tables built at run time (a few seconds), and an iterative-deepening
  search. Phase 1 drives the cube into the subgroup `<U, D, R2, F2, L2, B2>`;
  phase 2 solves inside it. Phase-2 pruning combines each permutation with
  the slice permutation, which is what keeps the search cheap enough to spend
  its budget on shorter solutions instead of proving dead prefixes have none.
  The search is 6-axis interleaved (three S-rotation axes, normal and inverse)
  in two passes: a fast 3M-node sweep per cube, then weighted deepening that
  spends the remaining node budget where it buys the most moves.

Built by an AI agent for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty, $175 in USDC.
