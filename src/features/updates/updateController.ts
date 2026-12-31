import type { Update } from "@tauri-apps/plugin-updater";

export const UPDATE_INTERVAL_MS = 4 * 60 * 60 * 1000;
export const FOCUS_RECHECK_MS = 15 * 60 * 1000;
export const STARTUP_CHECK_MS = 1500;

type PendingUpdate = Pick<Update, "version" | "body" | "close" | "downloadAndInstall">;
export type UpdateStatus = "idle" | "checking" | "available" | "installing" | "installed" | "error";
export type UpdateSnapshot = {
    version: string;
    status: UpdateStatus;
    message: string;
    availableVersion: string | null;
    releaseNotes: string | null;
    lastCheckedAt: number | null;
    upToDate: boolean;
};
type UpdateDependencies = {
    version: string;
    desktop: boolean;
    getVersion: () => Promise<string>;
    check: () => Promise<PendingUpdate | null>;
    now: () => number;
    isVisible: () => boolean;
};

export function createUpdateController(deps: UpdateDependencies) {
    let state: UpdateSnapshot = {
        version: deps.version,
        status: "idle",
        message: "",
        availableVersion: null,
        releaseNotes: null,
        lastCheckedAt: null,
        upToDate: false,
    };
    let active = false;
    let working = false;
    let installed = false;
    let pending: PendingUpdate | null = null;
    let lastAttempt = 0;
    let nextReminder = 0;
    const listeners = new Set<() => void>();
    function patch(value: Partial<UpdateSnapshot>) {
        state = { ...state, ...value };
        listeners.forEach(listener => listener());
    }
    async function close(update: PendingUpdate | null) {
        try {
            await update?.close();
        } catch (error) {
            console.error("Closing update resource failed:", error);
        }
    }
    async function checkForUpdates(background = false) {
        if (!active || working || pending || installed) return;
        if (background && (deps.now() < nextReminder || !deps.isVisible())) return;
        if (!deps.desktop) {
            if (!background) patch({ message: "Hãy mở ứng dụng desktop để kiểm tra cập nhật." });
            return;
        }
        working = true;
        lastAttempt = deps.now();
        patch({ status: "checking", message: "Đang kiểm tra cập nhật…" });
        try {
            const update = await deps.check();
            if (!active) {
                await close(update);
                return;
            }
            pending = update;
            patch({
                status: update ? "available" : "idle",
                availableVersion: update?.version ?? null,
                releaseNotes: update?.body ?? null,
                lastCheckedAt: deps.now(),
                upToDate: !update,
                message: update ? `Có phiên bản ${update.version}. Hãy lưu công việc trước khi cập nhật.` : "Bạn đang dùng phiên bản mới nhất.",
            });
        } catch (error) {
            console.error("Update check failed:", error);
            if (active) patch({ status: "error", message: "Không thể kiểm tra cập nhật. Hãy kiểm tra kết nối rồi thử lại." });
        } finally {
            working = false;
        }
    }
    async function installUpdate() {
        const update = pending;
        if (!active || !update || working || installed) return;
        working = true;
        patch({ status: "installing", message: "Đang tải bản cập nhật…" });
        let downloaded = 0;
        let total: number | undefined;
        try {
            await update.downloadAndInstall(
                event => {
                    if (!active) return;
                    if (event.event === "Started") total = event.data.contentLength;
                    if (event.event === "Progress") {
                        downloaded += event.data.chunkLength;
                        patch({
                            message: total
                                ? `Đang tải: ${Math.min(100, Math.round((downloaded / total) * 100))}%`
                                : `Đã tải ${(downloaded / 1024 / 1024).toFixed(1)} MB…`,
                        });
                    }
                    if (event.event === "Finished") patch({ message: "Đang cài bản cập nhật…" });
                },
                { timeout: 120000 },
            );
            installed = true;
            pending = null;
            await close(update);
            if (active)
                patch({
                    status: "installed",
                    availableVersion: null,
                    releaseNotes: null,
                    message: "Đã cập nhật. Hãy đóng và mở lại ứng dụng để dùng phiên bản mới.",
                });
        } catch (error) {
            console.error("Update installation failed:", error);
            if (active) patch({ status: "error", message: "Cập nhật chưa hoàn tất. Vui lòng thử lại hoặc liên hệ quản trị viên." });
        } finally {
            working = false;
            if (!active && pending === update) {
                pending = null;
                await close(update);
            }
        }
    }
    async function dismissUpdate() {
        if (working) return;
        const update = pending;
        pending = null;
        nextReminder = deps.now() + UPDATE_INTERVAL_MS;
        patch({ status: "idle", availableVersion: null, releaseNotes: null, message: "Bạn có thể kiểm tra và cập nhật sau." });
        await close(update);
    }
    function start() {
        active = true;
        if (deps.desktop)
            void deps
                .getVersion()
                .then(version => {
                    if (active) patch({ version });
                })
                .catch(console.error);
        return () => {
            active = false;
            // StrictMode restarts effects synchronously; only dispose after a real unmount.
            queueMicrotask(() => {
                if (active || working) return;
                const update = pending;
                pending = null;
                void close(update);
            });
        };
    }
    return {
        desktop: deps.desktop,
        getSnapshot: () => state,
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        start,
        checkForUpdates,
        installUpdate,
        dismissUpdate,
        checkOnFocus() {
            if (deps.now() - lastAttempt >= FOCUS_RECHECK_MS) void checkForUpdates(true);
        },
    };
}
