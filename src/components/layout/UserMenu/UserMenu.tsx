import { useEffect, useState } from "react";
import { Popover, Text, XStack, YStack } from "tamagui";
import Avatar from "../../common/Avatar";
import Button from "../../common/Button";
import Icon from "../../common/Icon";
import styles from "./UserMenu.module.css";

const actions = [
    { label: "Thông tin người dùng", icon: "user" },
    { label: "Cập nhật thông tin", icon: "edit" },
    { label: "Đổi mật khẩu", icon: "lock" },
] as const;

export default function UserMenu({ disabled = false }: { disabled?: boolean }) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (disabled) setOpen(false);
    }, [disabled]);
    return (
        <Popover open={open && !disabled} onOpenChange={setOpen} placement="bottom-end" offset={10} stayInFrame allowFlip zIndex={100}>
            <Popover.Trigger
                disabled={disabled}
                aria-label="Tài khoản người dùng"
                render={<Button variant="text" size="small" className={styles.avatarButton} />}>
                <span aria-hidden="true">
                    <Avatar name="Quản trị viên" initials="AD" size="medium" />
                </span>
            </Popover.Trigger>
            <Popover.Content className={styles.content} aria-label="Tài khoản người dùng" trapFocus>
                <YStack className={styles.profile}>
                    <Text className={styles.name}>Quản trị viên</Text>
                    <Text className={styles.role}>Không gian minh họa</Text>
                </YStack>
                <YStack className={styles.actions}>
                    {actions.map(action => (
                        <Popover.Close key={action.label} render={<Button variant="text" className={styles.menuItem} />}>
                            <XStack className={styles.itemContent}>
                                <Icon name={action.icon} size="small" />
                                <Text className={styles.itemLabel}>{action.label}</Text>
                            </XStack>
                        </Popover.Close>
                    ))}
                </YStack>
            </Popover.Content>
        </Popover>
    );
}
