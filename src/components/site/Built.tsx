const BUILT_WITH = ["Flutter", "Supabase", "Plant.id by Kindwise", "OpenRouter", "RevenueCat", "Sentry"];

/** The names only, in our own type: these are tools that we use, not partners. The row passes by with the scroll. */
export function Built({ title }: { title: string }) {
  return (
    <div className="built">
      <h2>{title}</h2>
      <div className="built-track">
        <ul lang="en">
          {BUILT_WITH.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
