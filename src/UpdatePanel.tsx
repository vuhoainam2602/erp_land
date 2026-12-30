import {useEffect, useRef, useState} from "react";
import {getVersion} from "@tauri-apps/api/app";
import {isTauri} from "@tauri-apps/api/core";
import {check, type Update} from "@tauri-apps/plugin-updater";

export default function UpdatePanel() {
    const [version, setVersion] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const [available, setAvailable] = useState<Update | null>(null);
    const [installed, setInstalled] = useState(false);
    const pending = useRef<Update | null>(null);
    const working = useRef(false);

    useEffect(() => {
        if (isTauri()) {
            void getVersion().then(setVersion).catch(console.error);
        }
        return () => {
            void pending.current?.close().catch(console.error);
        };
    }, []);

    async function checkForUpdates() {
        if (working.current) return;
        if (!isTauri()) {
            setMessage("Hãy mở ứng dụng desktop để kiểm tra cập nhật.");
            return;
        }
        working.current = true;
        setBusy(true);
        setMessage("Đang kiểm tra cập nhật…");
        try {
            const update = await check({timeout: 30000});
            pending.current = update;
            setAvailable(update);
            setMessage(update
                ? `Có phiên bản ${update.version}. Hãy lưu công việc trước khi cập nhật.`
                : "Bạn đang dùng phiên bản mới nhất.");
        } catch (error) {
            console.error("Update check failed:", error);
            setMessage("Không thể kiểm tra cập nhật. Hãy kiểm tra kết nối hoặc liên hệ quản trị viên.");
        } finally {
            working.current = false;
            setBusy(false);
        }
    }

    async function installUpdate() {
        if (!available || working.current) return;
        working.current = true;
        setBusy(true);
        setMessage("Đang tải bản cập nhật…");
        let downloaded = 0;
        let total: number | undefined;
        try {
            await available.downloadAndInstall((event) => {
                if (event.event === "Started") total = event.data.contentLength;
                if (event.event === "Progress") {
                    downloaded += event.data.chunkLength;
                    setMessage(total
                        ? `Đang tải: ${Math.min(100, Math.round(downloaded / total * 100))}%`
                        : `Đã tải ${(downloaded / 1024 / 1024).toFixed(1)} MB…`);
                }
                if (event.event === "Finished") setMessage("Đang cài bản cập nhật…");
            }, {timeout: 120000});
            setInstalled(true);
            setAvailable(null);
            setMessage("Đã cập nhật. Hãy đóng và mở lại ứng dụng để dùng phiên bản mới.");
            await available.close().catch(console.error);
            pending.current = null;
        } catch (error) {
            console.error("Update installation failed:", error);
            setMessage("Cập nhật chưa hoàn tất. Vui lòng thử lại hoặc liên hệ quản trị viên.");
        } finally {
            working.current = false;
            setBusy(false);
        }
    }

    async function dismissUpdate() {
        if (working.current) return;
        const update = pending.current;
        pending.current = null;
        setAvailable(null);
        setMessage("Bạn có thể kiểm tra và cập nhật sau.");
        await update?.close().catch(console.error);
    }

    return (
        <section aria-labelledby="updates-title" className="updates">
            <h2 id="updates-title">Cập nhật ứng dụng{version && ` · ${version}`}</h2>
            {!available && !installed && (
                <button disabled={busy} onClick={checkForUpdates}>Kiểm tra cập nhật</button>
            )}
            {available && (
                <>
                    {available.body && <p className="release-notes">{available.body}</p>}
                    <div className="row">
                        <button disabled={busy} onClick={installUpdate}>Cập nhật ngay</button>
                        <button disabled={busy} onClick={dismissUpdate}>Để sau</button>
                    </div>
                </>
            )}
            <p role="status" aria-live="polite">{message}</p>
        </section>
    );
}
