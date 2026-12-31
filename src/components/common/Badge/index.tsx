import type { ReactNode } from "react";
import { Text } from "tamagui";
import type { ComponentSize } from "../../../types/ui.types";
import styles from "./index.module.css";

export default function Badge({ children, size = "medium" }: { children: ReactNode; size?: ComponentSize }) {
    return (
        <Text render={<span />} className={`${styles.badge} ${styles[size]}`}>
            {children}
        </Text>
    );
}
