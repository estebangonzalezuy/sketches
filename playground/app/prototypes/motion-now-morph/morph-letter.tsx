import { DEPTH, LAYERS } from "./data";
import { poseOf, transformAt } from "./pose";

/**
 * One letter of the morphing word. Flat it is plain type; tipped it turns in 3D and grows
 * an extrusion: solid ink copies stepped back in depth, and past half way its face gets a
 * paper-coloured edge so the block reads (alt.css).
 */
export function MorphLetter({ word, index, char, morph }: { word: string; index: number; char: string; morph: number }) {
  const tipped = morph > 0.02;
  return (
    <span className="mn-morph-letter" style={{ transform: tipped ? transformAt(poseOf(word, index), morph) : undefined }}>
      {tipped &&
        Array.from({ length: LAYERS }, (_, k) => (
          <span key={k} aria-hidden className="mn-morph-side" style={{ transform: `translateZ(${-(((k + 1) / LAYERS) * DEPTH * morph).toFixed(3)}em)` }}>
            {char}
          </span>
        ))}
      <span className={`relative ${morph > 0.5 ? "mn-morph-face" : ""}`}>{char}</span>
    </span>
  );
}
