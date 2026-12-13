import styles from "./ChipGroup.module.css"

type ChipOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type ChipGroupProps = {
  legend: string;
  name: string;
  value: string;
  options: ChipOption[];
  onChange: (value: string) => void;
  hideLegend?: boolean;
};

export default function ChipGroup({ legend, name, value, options, onChange, hideLegend = false }: ChipGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={hideLegend ? styles.srOnly : styles.legend}>{legend}</legend>
      <div className={styles.chips}>
        {options.map((o) => (
          <label key={o.value} className={styles.chip}>
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              disabled={o.disabled}
              onChange={() => onChange(o.value)}
            />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}