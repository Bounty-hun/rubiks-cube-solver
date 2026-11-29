// Herbert Kociemba's two-phase algorithm, v2 Stage 2: 6-axis interleaved
// search (facelet-level rotation S, 3 axes x normal/inverse) with fair
// per-axis node caps, three separate stop flags, and resumable Pass 2
// deepening. Stage 1's hot-path speedups (leaf pruning, phase-boundary fix,
// per-call phase-2 cap, lazy short-circuit pruning, compact typed-array
// tables, zero-alloc phase-2 setup) are all in here too. Ablations and
// TOTAL_NODES calibration come in Stage 3.
//
// Phase 1 drives a cube into the subgroup <U, D, R2, F2, L2, B2> (corners and
// edges oriented, the four middle-slice edges in the slice). Phase 2 solves
// inside that subgroup with the ten moves U, U2, U', D, D2, D', R2, L2, F2, B2.
// The house baseline stops at the FIRST solution of at most 22 moves; this
// solver instead spends one continuous, node-budgeted pass hunting for SHORTER
// ones: phase 1 is enumerated by increasing depth, every phase-1 solution gets
// a phase-2 attempt, and the shortest total found is kept. The first solution
// the pass finds is the fallback (so the instance is always answered), and the
// pass keeps improving it until the budget is spent.
//
// Determinism: every search is cut off by a NODE COUNT, never by the clock, and
// every iteration order is fixed. The same input always yields the same bytes.

import { BASIC, Cube, FACE_S, rotateFacelets } from './cube.mjs';

// ---------------------------------------------------------------- combinatorics

const Cnk = (n, k) => {
  if (n < k || k < 0) return 0;
  if (k > n / 2) k = n - k;
  let s = 1;
  for (let i = n, j = 1; i !== n - k; i--, j++) {
    s *= i;
    s /= j;
  }
  return s;
};
const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
const POW3 = [1, 3, 9, 27, 81, 243, 729];
const POW2 = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];

/** Lehmer code of a permutation p[0..n-1] of 0..n-1. */
function permIndex(p, n) {
  let idx = 0;
  for (let i = 0; i < n; i++) {
    let k = 0;
    for (let j = i + 1; j < n; j++) if (p[j] < p[i]) k++;
    idx += k * FACT[n - 1 - i];
  }
  return idx;
}

/**
 * Lehmer code of a slice of an array: a[start..start+n-1] with each value
 * shifted down by `off`. Zero allocations.
 */
function permIndexRange(a, start, n, off) {
  let idx = 0;
  for (let i = 0; i < n; i++) {
    const vi = a[start + i] - off;
    let k = 0;
    for (let j = i + 1; j < n; j++) if (a[start + j] - off < vi) k++;
    idx += k * FACT[n - 1 - i];
  }
  return idx;
}

/** Scratch for permFromIndex: the still-unused values, compacted in place. */
const AVAIL = new Int8Array(8);

/** The permutation with Lehmer code idx, written into out[0..n-1]. */
function permFromIndex(idx, n, out) {
  let availLen = n;
  for (let i = 0; i < n; i++) AVAIL[i] = i;
  for (let i = 0; i < n; i++) {
    const f = FACT[n - 1 - i];
    const k = (idx / f) | 0;
    idx %= f;
    out[i] = AVAIL[k];
    availLen--;
    for (let j = k; j < availLen; j++) AVAIL[j] = AVAIL[j + 1];
  }
  return out;
}

// ---------------------------------------------------------------- coordinates

const N_TWIST = 2187; // 3^7 corner orientations
const N_FLIP = 2048; // 2^11 edge orientations
const N_SLICE = 495; // C(12,4) positions of the four middle-slice edges
const N_CP = 40320; // 8! corner permutations
const N_EP = 40320; // 8! permutations of the eight U/D edges
const N_SLICE2 = 24; // 4! permutations of the four slice edges

function toSolved(c) {
  c.cp = [0, 1, 2, 3, 4, 5, 6, 7];
  c.co = [0, 0, 0, 0, 0, 0, 0, 0];
  c.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  c.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  return c;
}

const twistGet = (c) => {
  let v = 0;
  for (let i = 0; i < 7; i++) v += c.co[i] * POW3[i];
  return v;
};
const twistSet = (c, t) => {
  toSolved(c);
  let s = 0;
  for (let i = 0; i < 7; i++) {
    c.co[i] = t % 3;
    s += c.co[i];
    t = (t / 3) | 0;
  }
  c.co[7] = (3 - (s % 3)) % 3;
  return c;
};
const flipGet = (c) => {
  let v = 0;
  for (let i = 0; i < 11; i++) v += c.eo[i] * POW2[i];
  return v;
};
const flipSet = (c, t) => {
  toSolved(c);
  let s = 0;
  for (let i = 0; i < 11; i++) {
    c.eo[i] = t % 2;
    s += c.eo[i];
    t = (t / 2) | 0;
  }
  c.eo[11] = (2 - (s % 2)) % 2;
  return c;
};

/**
 * The slice coordinate: the combination index of the positions holding the four
 * middle-slice edges (FR, FL, BL, BR = edges 8..11). Positions are mirrored so
 * the solved cube (slice edges in positions 8, 9, 10, 11) is index 0.
 */
const sliceGet = (c) => {
  const pos = [];
  for (let j = 0; j < 12; j++) if (c.ep[j] >= 8) pos.push(j);
  const m1 = 11 - pos[3];
  const m2 = 11 - pos[2];
  const m3 = 11 - pos[1];
  const m4 = 11 - pos[0];
  return Cnk(m1, 1) + Cnk(m2, 2) + Cnk(m3, 3) + Cnk(m4, 4);
};
const sliceSet = (c, r) => {
  toSolved(c);
  let m4 = 0;
  while (Cnk(m4 + 1, 4) <= r) m4++;
  r -= Cnk(m4, 4);
  let m3 = 0;
  while (Cnk(m3 + 1, 3) <= r) m3++;
  r -= Cnk(m3, 3);
  let m2 = 0;
  while (Cnk(m2 + 1, 2) <= r) m2++;
  r -= Cnk(m2, 2);
  const m1 = r;
  const pos = [11 - m4, 11 - m3, 11 - m2, 11 - m1];
  const rest = [];
  for (let j = 0; j < 12; j++) if (!pos.includes(j)) rest.push(j);
  for (let k = 0; k < 4; k++) c.ep[pos[k]] = 8 + k;
  for (let k = 0; k < 8; k++) c.ep[rest[k]] = k;
  return c;
};

const cpGet = (c) => permIndex(c.cp, 8);
const cpSet = (c, idx) => {
  toSolved(c);
  permFromIndex(idx, 8, c.cp);
  return c;
};
const ep8Get = (c) => permIndexRange(c.ep, 0, 8, 0);
const ep8Set = (c, idx) => {
  toSolved(c);
  permFromIndex(idx, 8, c.ep);
  return c;
};
const slice2Get = (c) => permIndexRange(c.ep, 8, 4, 8);
const slice2Set = (c, idx) => {
  toSolved(c);
  const p = permFromIndex(idx, 4, [0, 0, 0, 0]);
  for (let k = 0; k < 4; k++) c.ep[8 + k] = 8 + p[k];
  return c;
};

// ---------------------------------------------------------------- move tables

/** Phase 2's moves: U, U2, U', R2, F2, D, D2, D', L2, B2. */
const MOVES2 = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const IS_P2 = new Uint8Array(18);
for (const m of MOVES2) IS_P2[m] = 1;

/**
 * Builds a coordinate move table: table[i * ncols + col] is the coordinate
 * after applying the move in column col to a cube with coordinate i.
 * `colOf` maps move numbers to columns (-1 when the move is not wanted).
 * A face turn is applied four times in a row (quarter, half, counter, back to
 * identity), so each entry is read off the same cube without cloning.
 */
function buildMoveTable(size, setFn, getFn, colOf, ncols, Ctor = Uint16Array) {
  const table = new Ctor(size * ncols);
  const cube = new Cube();
  for (let i = 0; i < size; i++) {
    setFn(cube, i);
    for (let face = 0; face < 6; face++) {
      for (let p = 0; p < 3; p++) {
        cube.cornerMultiply(BASIC[face]).edgeMultiply(BASIC[face]);
        const col = colOf[face * 3 + p];
        if (col >= 0) table[i * ncols + col] = getFn(cube);
      }
      cube.cornerMultiply(BASIC[face]).edgeMultiply(BASIC[face]);
    }
  }
  return table;
}

const COL_ALL = Array.from({ length: 18 }, (_, m) => m);
const COL_P2 = Array.from({ length: 18 }, () => -1);
MOVES2.forEach((m, col) => {
  COL_P2[m] = col;
});
/** MOVE_FACE[m]: the face of move m, so hot loops avoid integer division. */
const MOVE_FACE = Array.from({ length: 18 }, (_, m) => (m / 3) | 0);

/**
 * EP_MOVE[m][j]: the edge position a move m pulls into position j, so an edge
 * permutation can be replayed in place: newEp[j] = oldEp[EP_MOVE[m][j]].
 * Same convention as BASIC[].ep in cube.mjs.
 */
const EP_MOVE = (() => {
  const tables = [];
  for (let m = 0; m < 18; m++) {
    const face = BASIC[MOVE_FACE[m]];
    let arr = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    for (let k = 0; k <= m % 3; k++) {
      const next = new Array(12);
      for (let j = 0; j < 12; j++) next[j] = arr[face.ep[j]];
      arr = next;
    }
    tables.push(Uint8Array.from(arr));
  }
  return tables;
})();

// ---------------------------------------------------------------- pruning tables

/** Breadth-first distances over a pair of coordinates (index = a * sizeB + b).
 * One packed queue holds (a * sizeB + b) instead of two parallel queues. */
function bfsPair(sizeA, sizeB, moveA, moveB, nMoves) {
  const size = sizeA * sizeB;
  const table = new Uint8Array(size).fill(255);
  const q = new Int32Array(size);
  table[0] = 0;
  q[0] = 0;
  let head = 0;
  let tail = 1;
  while (head < tail) {
    const j = q[head];
    head++;
    const a = (j / sizeB) | 0;
    const b = j % sizeB;
    const d = table[j] + 1;
    const aBase = a * nMoves;
    const bBase = b * nMoves;
    for (let k = 0; k < nMoves; k++) {
      const idx = moveA[aBase + k] * sizeB + moveB[bBase + k];
      if (table[idx] === 255) {
        table[idx] = d;
        q[tail] = idx;
        tail++;
      }
    }
  }
  return table;
}

const T = {};

export function initTables() {
  if (T.ready) return T;
  T.twistMove = buildMoveTable(N_TWIST, twistSet, twistGet, COL_ALL, 18);
  T.flipMove = buildMoveTable(N_FLIP, flipSet, flipGet, COL_ALL, 18);
  T.sliceMove = buildMoveTable(N_SLICE, sliceSet, sliceGet, COL_ALL, 18);
  T.cpMove = buildMoveTable(N_CP, cpSet, cpGet, COL_P2, 10);
  T.epMove = buildMoveTable(N_EP, ep8Set, ep8Get, COL_P2, 10);
  T.slice2Move = buildMoveTable(N_SLICE2, slice2Set, slice2Get, COL_P2, 10, Uint8Array);
  T.twistFlip = bfsPair(N_TWIST, N_FLIP, T.twistMove, T.flipMove, 18);
  T.sliceFlip = bfsPair(N_SLICE, N_FLIP, T.sliceMove, T.flipMove, 18);
  T.sliceTwist = bfsPair(N_SLICE, N_TWIST, T.sliceMove, T.twistMove, 18);
  // Phase 2's pruning combines a permutation with the slice permutation, which
  // bounds the remaining moves far tighter than either coordinate alone: a
  // single-coordinate bound lets the phase-2 search burn the whole node budget
  // proving one prefix has no short completion.
  T.cpSlice2 = bfsPair(N_CP, N_SLICE2, T.cpMove, T.slice2Move, 10);
  T.epSlice2 = bfsPair(N_EP, N_SLICE2, T.epMove, T.slice2Move, 10);
  // cpMove18: corner permutation after any of the 18 moves, for the
  // tryPhase2 fast-reject; cpMinDist[cp] is the smallest phase-2 distance
  // over all slice permutations, a lower bound on the remaining phase-2
  // length for that corner permutation.
  T.cpMove18 = buildMoveTable(N_CP, cpSet, cpGet, COL_ALL, 18);
  T.cpMinDist = new Uint8Array(N_CP);
  for (let cp = 0; cp < N_CP; cp++) {
    let best = 255;
    const base = cp * N_SLICE2;
    for (let s2 = 0; s2 < N_SLICE2; s2++) {
      const d = T.cpSlice2[base + s2];
      if (d < best) best = d;
    }
    T.cpMinDist[cp] = best;
  }
  T.ready = true;
  return T;
}

// ---------------------------------------------------------------- move order

/**
 * The moves allowed after a move of face `last` (6 = no previous move): never
 * the same face twice running, and opposite faces only in the order U then D,
 * R then L, F then B, so no two sequences spell the same cube. Phase 1 lists
 * move numbers; phase 2 lists columns into MOVES2.
 */
function allowedAfter(last) {
  const out = [];
  for (let face = 0; face < 6; face++) {
    if (last !== 6 && (face === last || (last === 3 && face === 0) || (last === 4 && face === 1) || (last === 5 && face === 2))) continue;
    for (let p = 0; p < 3; p++) out.push(face * 3 + p);
  }
  return out;
}
const NEXT1 = Array.from({ length: 7 }, (_, last) => Int8Array.from(allowedAfter(last)));
const NEXT2 = Array.from({ length: 7 }, (_, last) =>
  Int8Array.from(MOVES2.map((m, col) => col).filter((col) => {
    const face = MOVE_FACE[MOVES2[col]];
    if (last === 6) return true;
    return !(face === last || (last === 3 && face === 0) || (last === 4 && face === 1) || (last === 5 && face === 2));
  })),
);
/** Phase-1 leaf moves only: non-phase-2 moves (R, R', F, F', L, L', B, B'). */
const NEXT1_LAST = Array.from({ length: 7 }, (_, last) => Int8Array.from(NEXT1[last].filter((m) => !IS_P2[m])));
/**
 * Phase-2 depth-0 moves only: forbid just the same face as the last phase-1
 * move, so L -> R2 and B -> F2 stay reachable across the phase boundary.
 */
const NEXT2_BOUNDARY = Array.from({ length: 7 }, (_, last) =>
  Int8Array.from(MOVES2.map((m, col) => col).filter((col) => last === 6 || MOVE_FACE[MOVES2[col]] !== last)),
);

// ---------------------------------------------------------------- 6-axis variants

/** The face of move m after `steps` S-steps (steps mod 3; negative allowed). */
function remapMove(m, steps) {
  let f = MOVE_FACE[m];
  const n = ((steps % 3) + 3) % 3;
  for (let i = 0; i < n; i++) f = FACE_S[f];
  return f * 3 + (m % 3);
}

/** Invert one move number: quarter <-> counter-quarter, half stays. */
const invMove = (m) => (m % 3 === 1 ? m : m % 3 === 0 ? m + 2 : m - 2);

/**
 * Map a variant-frame move list back to the original frame: relabel each
 * move by -axis S-steps, then (for inverse variants) reverse the sequence
 * and invert each move. Exported for the Stage 2 invariant test.
 */
export function mapBackMoves(moves, axis, inverse) {
  const back = moves.map((m) => remapMove(m, -axis));
  if (!inverse) return back;
  const out = [];
  for (let i = back.length - 1; i >= 0; i--) out.push(invMove(back[i]));
  return out;
}

/**
 * The 6 variants of a cube: 3 axes (S^0, S^1, S^2 via the facelet-level
 * rotation) x normal/inverse. Each carries its phase-1 start coordinates
 * and start permutations, precomputed once per cube.
 */
function buildVariants(cube) {
  const s = cube.toFacelets();
  const variants = [];
  for (let axis = 0; axis < 3; axis++) {
    const base = Cube.fromFacelets(rotateFacelets(s, axis));
    if (base === null) throw new Error('rotation produced no cube');
    for (let inv = 0; inv < 2; inv++) {
      const vc = inv === 0 ? base : base.inverse();
      variants.push({
        twist0: twistGet(vc),
        flip0: flipGet(vc),
        slice0: sliceGet(vc),
        cp0: vc.cp.slice(),
        ep0: vc.ep.slice(),
        axis,
        inverse: inv === 1,
      });
    }
  }
  return variants;
}

// ---------------------------------------------------------------- the search

/**
 * Solves one cube with a 6-axis interleaved search: phase 1 is enumerated
 * by increasing depth, and at every depth all 6 variants (3 axes x
 * normal/inverse) get a fair share of the remaining budget. For every
 * phase-1 solution phase 2 is tried with increasing depth, keeping the
 * shortest total found (mapped back to the original frame). The search
 * never restarts: the budget is spent on one pass that keeps improving, and
 * the first solution the pass finds is the fallback (so the instance is
 * always answered when the budget covers that). The bound on phase-1 depth
 * tightens as better solutions are found, since a phase-1 prefix alone
 * cannot beat the best total.
 *
 * opts: { nodeBudget, startD1, seedMoves, seedLen } — startD1/seedMoves/
 * seedLen resume a Pass 1 result (Pass 2): the search continues from
 * startD1 with the seeded best already in place. Returns
 * { moves, nodes, completedD1, bestLen }; completedD1 is the last d1 level
 * finished across all 6 axes (-1 when none finished yet).
 */
export function solveCube(cube, { nodeBudget = 20000000, startD1 = 0, seedMoves = null, seedLen = 25 } = {}) {
  initTables();
  // The 6 variants share one bestLen and one node budget (see buildVariants).
  const variants = buildVariants(cube);

  const path = new Int8Array(32);
  let best = seedMoves === null ? null : seedMoves.slice();
  let bestLen = seedLen;
  let spent = 0;
  let cubeStop = false;
  let axisStop = false;
  let p2Stop = false;
  // Per-(d1, axis) pass state: the fair-share cap and the active variant.
  let axisLimit = Infinity;
  let curCp0 = null;
  let curEp0 = null;
  let curAxis = 0;
  let curInverse = false;
  let completedD1 = startD1 - 1;
  // Reusable edge scratch buffers for tryPhase2 (never allocated in search).
  const epScratch = new Uint8Array(12);
  const epTmp = new Uint8Array(12);

  const dist2 = (cp, ep, s2) => Math.max(T.cpSlice2[cp * N_SLICE2 + s2], T.epSlice2[ep * N_SLICE2 + s2]);

  function phase2(base, depth, togo, cp, ep, s2, lastFace, p2Limit) {
    if (++spent > nodeBudget) {
      cubeStop = true;
      return false;
    }
    if (spent >= axisLimit) {
      axisStop = true;
      return false;
    }
    if (spent >= p2Limit) {
      p2Stop = true;
      return false;
    }
    if (togo === 0) return cp === 0 && ep === 0 && s2 === 0;
    const cpBase = cp * 10;
    const epBase = ep * 10;
    const s2Base = s2 * 10;
    const next = depth === 0 ? NEXT2_BOUNDARY[lastFace] : NEXT2[lastFace];
    if (togo === 1) {
      // Inline leaf: the move must solve all three coordinates at once.
      for (let k = 0; k < next.length; k++) {
        const col = next[k];
        if (++spent > nodeBudget) {
          cubeStop = true;
          return false;
        }
        if (spent >= axisLimit) {
          axisStop = true;
          return false;
        }
        if (spent >= p2Limit) {
          p2Stop = true;
          return false;
        }
        if (T.cpMove[cpBase + col] === 0 && T.slice2Move[s2Base + col] === 0 && T.epMove[epBase + col] === 0) {
          path[base + depth] = MOVES2[col];
          return true;
        }
      }
      return false;
    }
    const rem = togo - 1;
    for (let k = 0; k < next.length; k++) {
      const col = next[k];
      // Every candidate evaluated costs a node, pruned or not: in v1 the
      // recursive entry counted it, and the budget must scale with real work.
      if (++spent > nodeBudget) {
        cubeStop = true;
        return false;
      }
      if (spent >= axisLimit) {
        axisStop = true;
        return false;
      }
      if (spent >= p2Limit) {
        p2Stop = true;
        return false;
      }
      const ns2 = T.slice2Move[s2Base + col];
      const ncp = T.cpMove[cpBase + col];
      if (T.cpSlice2[ncp * 24 + ns2] > rem) continue;
      const nep = T.epMove[epBase + col];
      if (T.epSlice2[nep * 24 + ns2] > rem) continue;
      path[base + depth] = MOVES2[col];
      if (phase2(base, depth + 1, togo - 1, ncp, nep, ns2, MOVE_FACE[MOVES2[col]], p2Limit)) return true;
      if (cubeStop || axisStop || p2Stop) return false;
    }
    return false;
  }

  function tryPhase2(d1) {
    const maxD2 = Math.min(bestLen - 1 - d1, best === null ? 12 : 10);
    // Corner permutation after the d1 phase-1 moves, via cpMove18.
    let cpIdx = permIndex(curCp0, 8);
    for (let i = 0; i < d1; i++) cpIdx = T.cpMove18[cpIdx * 18 + path[i]];
    // Fast-reject: the remaining phase-2 length is at least cpMinDist[cp].
    if (d1 + T.cpMinDist[cpIdx] >= bestLen || T.cpMinDist[cpIdx] > maxD2) return false;
    // Replay the edges in place on the reusable scratch buffer.
    for (let j = 0; j < 12; j++) epScratch[j] = curEp0[j];
    for (let i = 0; i < d1; i++) {
      const mv = EP_MOVE[path[i]];
      for (let j = 0; j < 12; j++) epTmp[j] = epScratch[mv[j]];
      for (let j = 0; j < 12; j++) epScratch[j] = epTmp[j];
    }
    const ep = permIndexRange(epScratch, 0, 8, 0);
    const s2 = permIndexRange(epScratch, 8, 4, 8);
    const lastFace = d1 === 0 ? 6 : MOVE_FACE[path[d1 - 1]];
    const d2min = dist2(cpIdx, ep, s2);
    // No per-call cap before the first solution exists: the fallback must
    // always be reachable. Once a best exists, one stubborn prefix can no
    // longer hijack the cube's budget.
    const p2Limit = best === null ? Infinity : spent + 50000;
    p2Stop = false;
    for (let d2 = d2min; d2 <= maxD2; d2++) {
      if (d1 + d2 >= bestLen) break;
      if (phase2(d1, 0, d2, cpIdx, ep, s2, lastFace, p2Limit)) {
        // The path is in the variant's frame: map it back before keeping it.
        best = mapBackMoves(Array.from(path.subarray(0, d1 + d2)), curAxis, curInverse);
        bestLen = d1 + d2;
        if (bestLen <= 14) cubeStop = true;
        return true;
      }
      if (cubeStop || axisStop || p2Stop) return false;
    }
    return false;
  }

  function phase1(depth, togo, twist, flip, slice, lastFace) {
    if (++spent > nodeBudget) {
      cubeStop = true;
      return;
    }
    if (spent >= axisLimit) {
      axisStop = true;
      return;
    }
    if (togo === 0) {
      // In the subgroup, and the last phase-1 move is not itself a phase-2
      // move (that boundary would spell the same solution twice).
      if (twist === 0 && flip === 0 && slice === 0 && (depth === 0 || !IS_P2[path[depth - 1]])) {
        tryPhase2(depth);
      }
      return;
    }
    const tBase = twist * 18;
    const fBase = flip * 18;
    const sBase = slice * 18;
    if (togo === 1) {
      // Leaf: no non-phase-2 move can keep an already-solved G1 in G1.
      if (twist === 0 && flip === 0 && slice === 0) return;
      const next = NEXT1_LAST[lastFace];
      for (let k = 0; k < next.length; k++) {
        const m = next[k];
        if (++spent > nodeBudget) {
          cubeStop = true;
          return;
        }
        if (spent >= axisLimit) {
          axisStop = true;
          return;
        }
        if (T.sliceMove[sBase + m] === 0 && T.flipMove[fBase + m] === 0 && T.twistMove[tBase + m] === 0) {
          path[depth] = m;
          tryPhase2(depth + 1);
          if (cubeStop || axisStop) return;
        }
      }
      return;
    }
    // togo > 1: lazy coordinate reads, short-circuit pruning, then recurse.
    const rem = togo - 1;
    const next = NEXT1[lastFace];
    for (let k = 0; k < next.length; k++) {
      const m = next[k];
      // Every candidate evaluated costs a node, pruned or not: in v1 the
      // recursive entry counted it, and the budget must scale with real work.
      if (++spent > nodeBudget) {
        cubeStop = true;
        return;
      }
      if (spent >= axisLimit) {
        axisStop = true;
        return;
      }
      const ns = T.sliceMove[sBase + m];
      const nf = T.flipMove[fBase + m];
      if (T.sliceFlip[(ns << 11) | nf] > rem) continue;
      const nt = T.twistMove[tBase + m];
      if (T.sliceTwist[ns * 2187 + nt] > rem) continue;
      if (T.twistFlip[(nt << 11) | nf] > rem) continue;
      path[depth] = m;
      phase1(depth + 1, togo - 1, nt, nf, ns, MOVE_FACE[m]);
      if (cubeStop || axisStop) return;
    }
  }

  // Interleaved by phase-1 depth: every d1 level runs all 6 variants, each
  // capped at a fair share of the remaining budget. Phase 1 needs at most
  // 12 moves (Kociemba's bound). A d1 level counts as completed only when
  // all 6 variants finished it, so Pass 2 can resume from completedD1 + 1.
  for (let d1 = startD1; d1 < bestLen && d1 <= 12 && !cubeStop; d1++) {
    let allAxesFinished = true;
    for (let ax = 0; ax < 6 && !cubeStop; ax++) {
      const v = variants[ax];
      axisLimit = spent + Math.floor((nodeBudget - spent) / (6 - ax));
      axisStop = false;
      curCp0 = v.cp0;
      curEp0 = v.ep0;
      curAxis = v.axis;
      curInverse = v.inverse;
      phase1(0, d1, v.twist0, v.flip0, v.slice0, 6);
      if (axisStop || cubeStop) allAxesFinished = false;
    }
    if (allAxesFinished && !cubeStop) completedD1 = d1;
  }

  return { moves: best === null ? [] : best, nodes: spent, completedD1, bestLen };
}
