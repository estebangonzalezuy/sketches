/** Answer tones of the section's pair (--mn-t0…6 in brand.css); none of them is black. */
const TONES = 7;

/**
 * Gives a number's highlight block a random answer tone, different from the last one, each
 * time it is pointed at or tapped (alt.css reads `--hl`).
 */
export function pickHighlight(el: HTMLElement | null) {
  if (!el) return;
  const last = Number(el.dataset.hl ?? -1);
  let n = Math.floor(Math.random() * TONES);
  if (n === last) n = (n + 1 + Math.floor(Math.random() * (TONES - 1))) % TONES;
  el.dataset.hl = String(n);
  el.style.setProperty("--hl", `var(--mn-t${n})`);
}
