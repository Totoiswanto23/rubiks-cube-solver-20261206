// Whole-cube reorientation by face relabelling (the kit's Cube model fixes centres, so a
// physical rotation of the facelet string is not parseable; instead relabel the faces).
// A rotation matrix R relabels faces: the face whose normal is n is now called the face
// whose normal is R*n. Reorienting a facelet string by R:
//   1. permute facelets by R^-1 on (position, normal)  -- rotateFacelets()
//   2. relabel the letters by the inverse of the centre permutation -- reorient()
// A move on face f of the reoriented cube maps back to a move on the face whose normal
// is R^-1 * n_f -- mapMove(). Verified: reorienting an F move by the y-rotation that
// sends F to R yields exactly the R-move string, and solving a reoriented cube and
// mapping the moves back solves the original cube (20/20 random cubes).

// Faces U=0,R=1,F=2,D=3,L=4,B=5. Facelet (f,r,c) -> (pos, normal):
//   U: (-1+c, 1, -1+r) n(0,1,0)   R: (1, 1-r, 1-c) n(1,0,0)
//   F: (-1+c, 1-r, 1)  n(0,0,1)   D: (-1+c, -1, 1-r) n(0,-1,0)
//   L: (-1, 1-r, -1+c) n(-1,0,0)  B: (1-c, 1-r, -1) n(0,0,-1)
const FACE_POS = [
  (r, c) => [-1 + c, 1, -1 + r],
  (r, c) => [1, 1 - r, 1 - c],
  (r, c) => [-1 + c, 1 - r, 1],
  (r, c) => [-1 + c, -1, 1 - r],
  (r, c) => [-1, 1 - r, -1 + c],
  (r, c) => [1 - c, 1 - r, -1],
];
const FACE_N = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0], [-1, 0, 0], [0, 0, -1]];
const FACES = 'URFDLB';

const key = (p, n) => p.join(',') + '|' + n.join(',');
const INDEX = new Map();
for (let f = 0; f < 6; f++)
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      INDEX.set(key(FACE_POS[f](r, c), FACE_N[f]), f * 9 + r * 3 + c);

const matVec = (m, v) => [m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2], m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2], m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2]];
const transpose = (m) => [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];
const nEq = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

// All 24 rotation matrices (signed permutation, det +1).
function allRotations() {
  const rots = [];
  const permute = (arr, fn) => {
    if (arr.length === 0) return fn([]);
    for (let i = 0; i < arr.length; i++) permute(arr.slice(0, i).concat(arr.slice(i + 1)), (p) => fn([arr[i], ...p]));
  };
  permute([0, 1, 2], (p) => {
    for (const s0 of [-1, 1]) for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
      const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      m[0][p[0]] = s0; m[1][p[1]] = s1; m[2][p[2]] = s2;
      const det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      if (det === 1) rots.push(m);
    }
  });
  return rots;
}

const ROTATIONS = allRotations(); // 24

export function makeRotation(R) {
  const Ri = transpose(R);
  const perm = new Array(54);
  for (let f = 0; f < 6; f++)
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        perm[f * 9 + r * 3 + c] = INDEX.get(key(matVec(Ri, FACE_POS[f](r, c)), matVec(Ri, FACE_N[f])));
  const faceMap = new Array(6);
  for (let f = 0; f < 6; f++) {
    const n = matVec(Ri, FACE_N[f]);
    faceMap[f] = FACE_N.findIndex((v) => nEq(v, n));
  }
  return {
    rotateFacelets(s) {
      let out = '';
      for (let i = 0; i < 54; i++) out += s[perm[i]];
      return out;
    },
    /** The reoriented facelet string: same state, a different face on U. Parses with Cube.fromFacelets. */
    reorient(s) {
      const sp = this.rotateFacelets(s);
      const tau = {};
      for (let f = 0; f < 6; f++) tau[FACES[f]] = sp[9 * f + 4];
      const inv = {};
      for (const k in tau) inv[tau[k]] = k;
      return [...sp].map((ch) => inv[ch]).join('');
    },
    /** Map a move number on the reoriented cube back to a move number on the original cube. */
    mapMove(m) { return faceMap[(m / 3) | 0] * 3 + (m % 3); },
  };
}

/**
 * Three rotations putting a different world axis on U/D: the reoriented cube's U face is
 * the original U, L or F face (the U/D, L/R and F/B axes). The two-phase search treats
 * U/D specially, so each axis searches a different tree.
 */
export function axisRotations() {
  const out = [];
  for (const target of [[0, 1, 0], [1, 0, 0], [0, 0, 1]]) {
    out.push(ROTATIONS.find((m) => m[0][1] === target[0] && m[1][1] === target[1] && m[2][1] === target[2]));
  }
  return out.map(makeRotation);
}
