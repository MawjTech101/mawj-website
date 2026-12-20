import { useCallback, useEffect, useState } from "react";

const PATIENCE_MS = 9000;

interface Word {
  text: string;
  undo?: () => void;
}

export function useSaid() {
  const [said, setSaid] = useState<Word>();
  const hush = useCallback(() => setSaid(undefined), []);
  const say = useCallback((text: string, undo?: () => void) => setSaid({ text, undo }), []);

  useEffect(() => {
    if (!said) return;
    const timer = setTimeout(hush, PATIENCE_MS);
    return () => clearTimeout(timer);
  }, [said, hush]);

  return { said, say, hush };
}

/** One line at the lower edge: what was done, and the way back where there is one. */
export function Said({ said, hush }: { said: Word | undefined; hush: () => void }) {
  return (
    <div className="ad-said" role="status">
      {said && (
        <p key={said.text}>
          <span>{said.text}</span>
          {said.undo && (
            <button
              type="button"
              onClick={() => {
                hush();
                said.undo?.();
              }}
            >
              Undo
            </button>
          )}
        </p>
      )}
    </div>
  );
}
