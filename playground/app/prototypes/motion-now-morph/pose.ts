/** Where each letter tips to: a fixed, varied pose per word and letter (no randomness between renders). */
export type Pose = { rx: number; ry: number; rz: number; s: number; tx: number; ty: number };

/** A tiny string hash mapped to [0, 1). */
function unit(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

const span = (u: number, lo: number, hi: number) => lo + u * (hi - lo);

export function poseOf(word: string, i: number): Pose {
  const u = (k: string) => unit(`${word}:${i}:${k}`);
  // Alternate the lean so neighbours fan out instead of all tipping one way.
  const side = i % 2 === 0 ? 1 : -1;
  return {
    rx: span(u("rx"), 16, 32),
    ry: side * span(u("ry"), 14, 30),
    rz: side * span(u("rz"), 4, 16),
    s: span(u("s"), 1.18, 1.42),
    tx: span(u("tx"), -0.04, 0.04),
    ty: span(u("ty"), 0.02, 0.16),
  };
}

/** A pose `m` of the way from flat (0) to the full pose (1), as a CSS transform in em and deg. */
export function transformAt(p: Pose, m: number) {
  const r = (v: number) => +(v * m).toFixed(2);
  const s = +(1 + (p.s - 1) * m).toFixed(3);
  return `perspective(3em) translate(${r(p.tx)}em, ${r(p.ty)}em) rotateX(${r(p.rx)}deg) rotateY(${r(p.ry)}deg) rotateZ(${r(p.rz)}deg) scale(${s})`;
}
