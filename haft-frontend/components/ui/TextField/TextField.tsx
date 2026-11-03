import { useId, type ComponentPropsWithoutRef } from "react";
import styles from "./TextField.module.css";

type TextFieldProps = ComponentPropsWithoutRef<"input"> & {
  label: string;
};

export default function TextField({
  label,
  id,
  className,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const inputClasses = [styles.input, className]
  .filter(Boolean)
  .join(" ");

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <input id={inputId} className={inputClasses} {...rest} />
    </div>
  );
}