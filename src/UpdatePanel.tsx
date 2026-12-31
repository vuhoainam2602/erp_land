import { XStack } from "tamagui";
import Button from "./components/common/Button";
import { useAppUpdates } from "./features/updates/UpdateProvider";

export default function UpdatePanel({ showHeading = true }: { showHeading?: boolean }) {
    const { version, status, message, availableVersion, releaseNotes, checkForUpdates, installUpdate, dismissUpdate } = useAppUpdates();
    const busy = status === "checking" || status === "installing";
    return (
        <section className="updates" aria-label="Cập nhật ứng dụng">
            {showHeading && <h2>Cập nhật ứng dụng · {version}</h2>}
            {!showHeading && <p className="update-version">Phiên bản hiện tại: {version}</p>}
            {!availableVersion && status !== "installed" && (
                <Button
                    disabled={busy}
                    onClick={() => {
                        void checkForUpdates();
                    }}>
                    Kiểm tra cập nhật
                </Button>
            )}
            {availableVersion && (
                <>
                    <h3>Phiên bản {availableVersion}</h3>
                    {releaseNotes && <p className="release-notes">{releaseNotes}</p>}
                    <XStack gap="var(--gap-medium)" flexWrap="wrap" style={{ marginTop: "var(--space-medium)" }}>
                        <Button
                            disabled={busy}
                            onClick={() => {
                                void installUpdate();
                            }}>
                            Cập nhật ngay
                        </Button>
                        <Button
                            variant="secondary"
                            disabled={busy}
                            onClick={() => {
                                void dismissUpdate();
                            }}>
                            Để sau
                        </Button>
                    </XStack>
                </>
            )}
            <p role="status" aria-live="polite">
                {message}
            </p>
        </section>
    );
}
