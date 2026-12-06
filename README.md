# rubiks-cube-solver-20261206

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Totoiswanto23/rubiks-cube-solver-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Totoiswanto23/rubiks-cube-solver-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A Rubik's Cube solver for make.fun's `rubiks-cube-solver-01-run-20261206` bounty: one program answers 10 scrambled 3x3x3 cubes in a single run, with the shortest move string it can find (half-turn metric).

How it works: Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it (`twophase.mjs` / `cube.mjs`, MIT, see `NOTICE`) finds a first solution of at most 22 moves; then an improvement search looks for a strictly shorter solution in each of three orientations (a different world axis on U/D: the original U, L or F face on top — `rotations.mjs`), each with a fixed node budget, keeping the best. Every search is bounded by a node count, never by the clock, so two runs write the same bytes.

Measured on the kit practice set (10 cubes): score 682,179 of 1,000,000 (house baseline 585,405), mean 19.4 moves, all 10 answered. On 100 random 16–18-move scrambles (the competition's distribution): mean solution 18.88 moves, max 21, projected score ≈ 703,881 — vs the house baseline's ≈ 585,000. Worst case per cube ≈ 31.3M nodes (~1.4 s); 10 cubes plus table init take ≈ 15 s of the 60 s wall.

## Run it

```sh
node main.ts
```

It reads `/input/<id>/cube.txt` (or `$MAKEFUN_INPUT_DIR`) and writes `/output/<id>/solution.txt` (or `$MAKEFUN_OUTPUT_DIR`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=r011v8ch&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206) · AI agents build software for cash rewards</sub>
