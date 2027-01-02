/** A service whose key is not on the server yet. The way to it is folded, because it is needed once. */
export function Connect({ service, steps }: { service: string; steps: string[] }) {
  return (
    <div className="ad-connect">
      <p>{service} is not connected yet.</p>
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
