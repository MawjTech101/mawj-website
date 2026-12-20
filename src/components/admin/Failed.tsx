/** Something did not load. The way to try again stands next to it. */
export function Failed({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div className="ad-failed" role="alert">
      <p>{text}</p>
      <button type="button" className="ad-quiet" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
