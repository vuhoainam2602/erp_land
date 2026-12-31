import { isTauri } from "@tauri-apps/api/core";
import { Text, Tooltip, XStack } from "tamagui";
import Button from "../../common/Button";
import Icon from "../../common/Icon";
import styles from "./Titlebar.module.css";

type TitlebarProps = { sidebarOpen: boolean; onToggleSidebar: () => void };

export default function Titlebar({ sidebarOpen, onToggleSidebar }: TitlebarProps) {
    const isMac = typeof navigator !== "undefined" && /Macintosh|Mac OS X/.test(navigator.userAgent);
    const nativeMac = isMac && isTauri();
    const label = sidebarOpen ? "Ẩn sidebar" : "Hiện sidebar";
    return (
        <header className={`${styles.titlebar} ${nativeMac ? styles.nativeMac : ""}`} data-tauri-drag-region>
            <Tooltip delay={300} placement="bottom-start" offset={8}>
                <Tooltip.Trigger
                    aria-label={label}
                    aria-expanded={sidebarOpen}
                    aria-controls="app-sidebar"
                    aria-keyshortcuts={isMac ? "Meta+Shift+S" : "Control+Shift+S"}
                    data-sidebar-toggle
                    onClick={onToggleSidebar}
                    render={<Button variant="text" size="small" className={styles.toggle} />}>
                    <Icon name="sidebar" size="medium" />
                </Tooltip.Trigger>
                <Tooltip.Content className={styles.tooltip}>
                    <XStack className={styles.tooltipRow}>
                        <Text className={styles.tooltipText}>{label}</Text>
                        <kbd className={styles.shortcut}>{isMac ? "⇧⌘S" : "Ctrl+Shift+S"}</kbd>
                    </XStack>
                </Tooltip.Content>
            </Tooltip>
            <span className={styles.title} data-tauri-drag-region>
                TNG LAND
            </span>
        </header>
    );
}
