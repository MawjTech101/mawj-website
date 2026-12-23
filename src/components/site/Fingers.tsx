interface FingersProps {
  /** The thumb first. */
  names: readonly string[];
  hint: { keys: string; touch: string };
}

/** One key for every finger of the glove in the sea. It bends the finger and shows how far, see components/ocean/glove.ts. */
export function Fingers({ names, hint }: FingersProps) {
  return (
    <div className="fingers">
      <p className="slip">
        <span className="for-keys">{hint.keys}</span>
        <span className="for-touch">{hint.touch}</span>
      </p>
      <div className="fingers-row">
        {names.map((name, i) => (
          <button key={i} type="button" data-finger={i}>
            {name}
            <span data-degrees="" aria-hidden="true">
              0°
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
