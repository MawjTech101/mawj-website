import { numberText } from "@/lib/dashboard/overview/texts";

export interface Bar {
  name: string;
  /** Beside the name, quieter. */
  note?: string;
  /** One number for each heading. The first one is also the length of the bar. */
  values: number[];
}

/** A short list with its numbers, and behind each name a bar as long as its first number. */
export function Bars({ headings, bars }: { headings: [string, ...string[]]; bars: Bar[] }) {
  const longest = Math.max(1, ...bars.map(({ values }) => values[0]));
  return (
    <table className="ad-bars">
      <thead>
        <tr>
          {headings.map((heading) => (
            <th key={heading} scope="col">
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {bars.map(({ name, note, values }) => (
          <tr key={`${name} ${note}`}>
            <th scope="row">
              <span className="ad-bar" style={{ inlineSize: `${(values[0] / longest) * 100}%` }} aria-hidden="true" />
              <span className="ad-bar-name">
                {name} {note && <small>{note}</small>}
              </span>
            </th>
            {values.map((value, i) => (
              <td key={headings[i + 1]} data-zero={value === 0 || undefined}>
                {numberText(value)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
