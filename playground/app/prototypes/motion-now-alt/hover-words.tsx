/**
 * Text split into words that take the section's answer colours one after another on hover
 * or tap (alt.css: `.mn-words`), each a frame later than the last.
 */
export function HoverWords({ text }: { text: string }) {
  return (
    <span className="mn-words">
      {text.split(" ").map((w, i, all) => (
        <span key={i} style={{ "--i": i } as React.CSSProperties}>
          {w}
          {i < all.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}
