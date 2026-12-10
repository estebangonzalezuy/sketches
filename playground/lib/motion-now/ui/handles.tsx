/** Selection handles at the four corners of a box, as on a design canvas. Decorative. */
export function Handles() {
  const at = ["-left-1.5 -top-1.5", "-right-1.5 -top-1.5", "-right-1.5 -bottom-1.5", "-left-1.5 -bottom-1.5"];
  return (
    <>
      {at.map((p) => (
        <span key={p} aria-hidden className={`mn-handle absolute size-3 bg-(--mn-sq) ${p}`} />
      ))}
    </>
  );
}
