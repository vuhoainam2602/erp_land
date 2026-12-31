import { Avatar as TamaguiAvatar, Text } from "tamagui";
import type { ComponentSize } from "../../../types/ui.types";
import styles from "./Avatar.module.css";

export type AvatarProps = { name: string; initials?: string; src?: string; size?: ComponentSize | number };

export default function Avatar({ name, initials, src, size = "medium" }: AvatarProps) {
    const fallback =
        initials ||
        name
            .trim()
            .split(/\s+/)
            .slice(-2)
            .map(part => part[0])
            .join("")
            .toUpperCase();
    return (
        <TamaguiAvatar
            circular
            className={`${styles.avatar} ${typeof size === "string" ? styles[size] : ""}`}
            style={typeof size === "number" ? { width: size, height: size } : undefined}
            role="img"
            aria-label={name}>
            {src && <TamaguiAvatar.Image src={src} alt="" className={styles.image} />}
            <TamaguiAvatar.Fallback className={styles.fallback}><Text className={styles.initials}>{fallback}</Text></TamaguiAvatar.Fallback>
        </TamaguiAvatar>
    );
}
