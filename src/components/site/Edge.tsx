/** The front of a wave. Every new part of a page arrives on one, in its own colour, and it flattens as it lands. */
export function Edge() {
  return (
    <svg className="edge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path className="edge-back" d="M0 120V74C260 34 520 8 800 8 1060 8 1260 36 1440 66V120Z" />
      <path d="M0 120V84C220 46 420 24 640 24 920 24 1180 66 1440 96V120Z" />
    </svg>
  );
}
