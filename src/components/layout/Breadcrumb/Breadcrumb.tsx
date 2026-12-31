import { XStack } from "tamagui";
import styles from "./Breadcrumb.module.css";

export default function Breadcrumb({ current }: { current: string }) {
    return (
        <XStack render={<nav />} className={styles.breadcrumb} aria-label="Đường dẫn">
            <span className={styles.workspace}>Không gian làm việc</span>
            <span className={styles.separator} aria-hidden="true">
                /
            </span>
            <strong aria-current="page">{current}</strong>
        </XStack>
    );
}
