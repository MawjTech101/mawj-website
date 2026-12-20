/** A service whose key is not on the server yet. The way to it is folded, because it is needed once. */
export function Connect({ text, steps }: { text: string; steps: string[] }) {
  return (
    <div className="ad-connect">
      <p>{text}</p>
      <details>
        <summary>How to connect it</summary>
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </details>
    </div>
  );
}
