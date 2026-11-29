import styles from "./Toggle.module.css";

type ToggleProps = {
    checked: boolean;
    onChange: (value: boolean) => void;
    leftLabel: string;
    rightLabel: string;
};

export default function Toggle({ checked, onChange, leftLabel, rightLabel }: ToggleProps) {
    return (
        <label className={styles.wrapper}>
            <span>{leftLabel}</span>
            <input 
            type="checkout"
            role="switch"
            className={styles.input}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            />
            <span className={styles.track} aria-hidden="true" />
            <span>{rightLabel}</span>
        </label> 
    );
}