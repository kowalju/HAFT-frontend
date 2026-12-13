import { type ComponentPropsWithoutRef } from "react";
import styles from "./Button.module.css";

type ButtonProps = ComponentPropsWithoutRef<"button"> & {variant: "normal" | "dismiss" | "logout" | "unavable"};

export default function Button({ variant, className, children, ...rest }: ButtonProps) {
     const classes = [styles.base, styles[variant], className]
    .filter(Boolean)
    .join(" ");

    return <button type="button" className={classes} {...rest}>{children}</button>;
}
