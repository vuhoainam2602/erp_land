import { XStack } from "tamagui";
import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

type PageHeaderProps = { title: string; description?: string; eyebrow?: string; actions?: ReactNode };

export default function PageHeader({ title, description, eyebrow = "TNG LAND / PROJECT ERP", actions }: PageHeaderProps) {
    return (
        <div className={styles.intro}>
            <div>
                <div className={styles.eyebrow}>{eyebrow}</div>
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
            {actions && <XStack className={styles.actions}>{actions}</XStack>}
        </div>
    );
}
