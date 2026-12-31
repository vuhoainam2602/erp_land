import { useState } from "react";
import { Text, XStack } from "tamagui";
import Button from "../../common/Button";
import Modal from "../../common/Modal";
import UpdatePanel from "../../../UpdatePanel";
import { useAppUpdates } from "../../../features/updates/UpdateProvider";
import styles from "./Footer.module.css";

export default function Footer() {
    const [detailsOpen, setDetailsOpen] = useState(false);
    const { version, desktop, status, message, availableVersion, upToDate, dismissUpdate } = useAppUpdates();
    const busy = status === "checking" || status === "installing";
    let statusText = desktop ? "Kiểm tra cập nhật" : "Bản xem trước trên web";
    if (upToDate) statusText = "Phiên bản mới nhất";
    if (status === "checking" || status === "installing" || status === "installed") statusText = message;
    if (status === "error") statusText = "Không thể cập nhật · Xem chi tiết";
    if (availableVersion && !busy) statusText = `Có phiên bản ${availableVersion}`;
    return (
        <>
            <footer className={styles.footer}>
                <Text className={styles.version}>ERP_LAND · v{version}</Text>
                <XStack className={styles.status} role="status" aria-live="polite">
                    {availableVersion && !busy && <span className={styles.dot} aria-hidden="true" />}
                    <Button
                        variant="text"
                        size="small"
                        className={`${styles.statusButton} ${availableVersion ? styles.available : ""}`}
                        onClick={() => setDetailsOpen(true)}>
                        {statusText}
                    </Button>
                </XStack>
            </footer>
            {availableVersion && !busy && !detailsOpen && (
                <aside className={styles.notice} role="status" aria-live="polite">
                    <div>
                        <strong>Đã có ERP_LAND {availableVersion}</strong>
                        <p>Bản cập nhật mới đã sẵn sàng.</p>
                    </div>
                    <XStack gap="var(--gap-medium)" flexWrap="wrap">
                        <Button size="small" onClick={() => setDetailsOpen(true)}>
                            Xem cập nhật
                        </Button>
                        <Button
                            size="small"
                            variant="secondary"
                            onClick={() => {
                                void dismissUpdate();
                            }}>
                            Để sau
                        </Button>
                    </XStack>
                </aside>
            )}
            <Modal
                open={detailsOpen}
                title="Cập nhật ứng dụng"
                description="Lưu công việc trước khi cài đặt bản cập nhật."
                onClose={() => setDetailsOpen(false)}>
                <UpdatePanel showHeading={false} />
            </Modal>
        </>
    );
}
