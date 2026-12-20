/** The front of a wave. Every new part of a page arrives on one, in its own colour, and it flattens as it lands. */
export function Edge() {
  return (
    <svg className="edge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      {/* Wider than the window on both sides, so that they can drift. */}
      <path className="edge-back" d="M-200 120V92C60 50 480 8 800 8 1120 8 1400 50 1640 96V120Z" />
      <path className="edge-front" d="M-200 120V108C40 64 380 24 640 24 960 24 1300 78 1640 112V120Z" />
    </svg>
  );
}
