export interface Choice<T> {
  value: T;
  label: string;
  note?: string;
}

interface ChoicesProps<T> {
  title: string;
  choices: Choice<T>[];
  chosen: T;
  onChoose: (value: T) => void;
}

/** One question with its answers side by side, of which one is chosen. */
export function Choices<T extends string | number>({ title, choices, chosen, onChoose }: ChoicesProps<T>) {
  return (
    <fieldset className="ad-choices">
      <legend>{title}</legend>
      <div>
        {choices.map(({ value, label, note }) => (
          <label key={value}>
            <input type="radio" name={title} checked={value === chosen} onChange={() => onChoose(value)} />
            <span>{label}</span>
            {note && <small>{note}</small>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
