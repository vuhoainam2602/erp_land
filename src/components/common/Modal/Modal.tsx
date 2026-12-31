import { useRef, type ReactNode } from "react";
import { Dialog, XStack, YStack } from "tamagui";
import type { ComponentSize } from "../../../types/ui.types";
import Button from "../Button";
import Icon from "../Icon";
import styles from "./Modal.module.css";

export type ModalProps = {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    footer?: ReactNode;
    size?: ComponentSize;
};

export default function Modal({ open, title, description, onClose, children, footer, size = "medium" }: ModalProps) {
    const previousFocus = useRef<HTMLElement | null>(null);
    return (
        <Dialog
            modal
            open={open}
            onOpenChange={nextOpen => {
                if (!nextOpen) onClose();
            }}>
            <Dialog.Portal>
                <Dialog.Overlay className={styles.overlay} />
                <Dialog.Content
                    className={`${styles.dialog} ${styles[size]}`}
                    {...(!description ? { "aria-describedby": undefined } : {})}
                    onOpenAutoFocus={() => {
                        previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                    }}
                    onCloseAutoFocus={event => {
                        event.cancel();
                        previousFocus.current?.focus({ preventScroll: true });
                    }}>
                    <XStack className={styles.header}>
                        <YStack>
                            <Dialog.Title unstyled render={<h2 />} className={styles.title}>
                                {title}
                            </Dialog.Title>
                            {description && (
                                <Dialog.Description render={<p />} className={styles.description}>
                                    {description}
                                </Dialog.Description>
                            )}
                        </YStack>
                        <Button variant="icon" size="small" aria-label="Đóng" onPress={onClose}>
                            <Icon name="close" size="small" />
                        </Button>
                    </XStack>
                    <YStack className={styles.body}>{children}</YStack>
                    {footer && <XStack className={styles.footer}>{footer}</XStack>}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog>
    );
}
