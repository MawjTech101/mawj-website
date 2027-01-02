interface Fact {
  label: string;
  value: string;
  isWarning?: boolean;
}

/** Names with one number each. */
export function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="ad-facts">
      {facts.map(({ label, value, isWarning }) => (
        <div key={label} data-warning={isWarning || undefined}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
