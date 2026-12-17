/**
 * A labelled row of toggle chips. `options` are `{ value, label }` pairs;
 * plain strings are accepted and used as both.
 */
export function FilterChips({ label, options, value, onChange }) {
  return (
    <div className="chip-group" role="group" aria-label={label}>
      {options.map((option) => {
        const { value: optionValue, label: optionLabel } =
          typeof option === 'string' ? { value: option, label: option } : option;
        return (
          <button
            key={optionValue}
            type="button"
            className="chip"
            aria-pressed={value === optionValue}
            onClick={() => onChange(optionValue)}
          >
            {optionLabel}
          </button>
        );
      })}
    </div>
  );
}
