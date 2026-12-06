// Rubik's Cube solver for make.fun's rubiks-cube-solver-01-run-20261206 ($150, 10 cubes,
// 60 s wall for the whole set, 1 MiB repo): Herbert Kociemba's two-phase algorithm as
// cubejs 1.3.2 implements it (twophase.mjs / cube.mjs, MIT, see NOTICE), with a
// multi-orientation improvement search on top.
//
// Per cube:
//   1. A first solution of at most 22 moves (the house baseline's answer), found fast.
//   2. An improvement search for a strictly shorter solution in each of three orientations
//      (a different world axis on U/D: original U, L, F on top -- rotations.mjs), each
//      with a fixed node budget. The best solution found is kept.
//
// Deterministic: every search is bounded by a node count, never by the clock, so two
// executions write the same bytes. Worst case per cube is about 31.3M nodes (~1.4 s on
// this machine); 10 cubes plus table init stay far under the 60 s wall.
//
// Measured in this session on the kit practice set (10 cubes): score 682,179
// (baseline 585,405), mean 19.4 moves, 15-16 s wall including table init.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { axisRotations } from './rotations.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
/** First-solution cap, as the house baseline's. */
const MAX_LENGTH = 22;
/** Improvement nodes per cube, split evenly across the three orientations. */
const IMPROVEMENT_NODES = 30000000;
const ORIENTATIONS = axisRotations();

function solveCube(facelets) {
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) return [];
  const first = solve(cube, { maxLength: MAX_LENGTH, first: true });
  if (!first.moves) return [];
  let best = first.moves;
  const per = Math.floor(IMPROVEMENT_NODES / ORIENTATIONS.length);
  for (const rot of ORIENTATIONS) {
    // Stop once the solution is at most 15 moves: par is 14-16, so a 15-move answer
    // is already at or under par on most cubes, and further search rarely pays.
    if (best.length <= 15) break;
    const rcube = Cube.fromFacelets(rot.reorient(facelets));
    if (rcube === null) continue;
    const r = solve(rcube, { maxLength: best.length - 1, nodes: per });
    if (r.moves && r.moves.length < best.length) best = r.moves.map((m) => rot.mapMove(m));
  }
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const moves = solveCube(facelets);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
