/** CSS colour of answer `i` (option order), from the --mn-t* tones in brand.css. */
export const TONES = 7;
export function tone(i: number): string {
  return `var(--mn-t${i % TONES})`;
}
