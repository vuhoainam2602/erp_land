import { Card, type CardProps } from "tamagui";
import type { ComponentSize } from "../../../types/ui.types";
import styles from "./Panel.module.css";

export type PanelProps = Omit<CardProps, "size"> & { size?: ComponentSize };

export default function Panel({ className = "", size = "medium", ...props }: PanelProps) {
    return <Card {...props} render={<section />} size={false} className={`${styles.panel} ${styles[size]} ${className}`} />;
}
