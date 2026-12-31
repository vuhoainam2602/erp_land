import { Button as TamaguiButton, type ButtonProps as TamaguiButtonProps } from "tamagui";
import type { ComponentSize } from "../../../types/ui.types";
import styles from "./Button.module.css";

export type ButtonProps = Omit<TamaguiButtonProps, "size" | "variant"> & {
    variant?: "primary" | "secondary" | "icon" | "text";
    size?: ComponentSize;
};

export default function Button({ variant = "primary", size = "medium", className = "", type = "button", ...props }: ButtonProps) {
    return (
        <TamaguiButton
            {...props}
            type={type}
            size={false}
            noTextWrap
            className={`${styles.button} ${styles[size]} ${styles[variant]} ${className}`}
        />
    );
}
