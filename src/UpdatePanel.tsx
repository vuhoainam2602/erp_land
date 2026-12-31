import Button from "./components/common/Button";
import { XStack } from "tamagui";
import { useCallback, useEffect, useRef, useState } from 'react';
import { getVersion } from '@tauri-apps/api/app';
import { isTauri } from '@tauri-apps/api/core';
import { check, type Update } from '@tauri-apps/plugin-updater';

export default function UpdatePanel() {
	const [version, setVersion] = useState('');
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);
	const [available, setAvailable] = useState<Update | null>(null);
	const [installed, setInstalled] = useState(false);
	const pending = useRef<Update | null>(null);
	const working = useRef(false);
	const mounted = useRef(false);
	const installationComplete = useRef(false);
	const lastCheck = useRef(0);
	const nextReminder = useRef(0);
	const panel = useRef<HTMLElement>(null);
	const intervalMs = 4 * 60 * 60 * 1000;

	const checkForUpdates = useCallback(async (background = false) => {
		if (working.current || pending.current || installationComplete.current) return;
		if (background && (Date.now() < nextReminder.current || document.visibilityState === 'hidden')) return;
		if (!isTauri()) {
			if (!background) setMessage('Hãy mở ứng dụng desktop để kiểm tra cập nhật.');
			return;
		}
		working.current = true;
		lastCheck.current = Date.now();
		setBusy(true);
		if (!background) setMessage('Đang kiểm tra cập nhật…');
		try {
			const update = await check({ timeout: 30000 });
			if (!mounted.current) {
				await update?.close().catch(console.error);
				return;
			}
			pending.current = update;
			setAvailable(update);
			if (update || !background) {
				setMessage(update ? `Có phiên bản ${update.version}. Hãy lưu công việc trước khi cập nhật.` : 'Bạn đang dùng phiên bản mới nhất.');
			}
		} catch (error) {
			console.error('Update check failed:', error);
			if (mounted.current && !background) setMessage('Không thể kiểm tra cập nhật. Hãy kiểm tra kết nối hoặc liên hệ quản trị viên.');
		} finally {
			working.current = false;
			if (mounted.current) setBusy(false);
		}
	}, []);

	useEffect(() => {
		mounted.current = true;
		if (!isTauri())
			return () => {
				mounted.current = false;
			};
		void getVersion()
			.then(value => {
				if (mounted.current) setVersion(value);
			})
			.catch(console.error);
		const onFocus = () => {
			if (Date.now() - lastCheck.current >= 15 * 60 * 1000) void checkForUpdates(true);
		};
		const startup = window.setTimeout(() => {
			void checkForUpdates(true);
		}, 1500);
		const interval = window.setInterval(() => {
			void checkForUpdates(true);
		}, intervalMs);
		window.addEventListener('focus', onFocus);
		document.addEventListener('visibilitychange', onFocus);
		return () => {
			mounted.current = false;
			window.clearTimeout(startup);
			window.clearInterval(interval);
			window.removeEventListener('focus', onFocus);
			document.removeEventListener('visibilitychange', onFocus);
			void pending.current?.close().catch(console.error);
		};
	}, [checkForUpdates]);

	async function installUpdate() {
		if (!available || working.current) return;
		working.current = true;
		setBusy(true);
		setMessage('Đang tải bản cập nhật…');
		let downloaded = 0;
		let total: number | undefined;
		try {
			await available.downloadAndInstall(
				event => {
					if (event.event === 'Started') total = event.data.contentLength;
					if (event.event === 'Progress') {
						downloaded += event.data.chunkLength;
						setMessage(
							total
								? `Đang tải: ${Math.min(100, Math.round((downloaded / total) * 100))}%`
								: `Đã tải ${(downloaded / 1024 / 1024).toFixed(1)} MB…`,
						);
					}
					if (event.event === 'Finished') setMessage('Đang cài bản cập nhật…');
				},
				{ timeout: 120000 },
			);
			installationComplete.current = true;
			setInstalled(true);
			setAvailable(null);
			setMessage('Đã cập nhật. Hãy đóng và mở lại ứng dụng để dùng phiên bản mới.');
			await available.close().catch(console.error);
			pending.current = null;
		} catch (error) {
			console.error('Update installation failed:', error);
			setMessage('Cập nhật chưa hoàn tất. Vui lòng thử lại hoặc liên hệ quản trị viên.');
		} finally {
			working.current = false;
			setBusy(false);
		}
	}

	async function dismissUpdate() {
		if (working.current) return;
		const update = pending.current;
		pending.current = null;
		nextReminder.current = Date.now() + intervalMs;
		setAvailable(null);
		setMessage('Bạn có thể kiểm tra và cập nhật sau.');
		await update?.close().catch(console.error);
	}

	return (
		<section ref={panel} aria-labelledby="updates-title" className="updates">
			{available && !busy && (
				<aside className="update-notice" role="status">
					<span>Đã có ERP Land {available.version}</span>
					<Button onClick={() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Xem cập nhật</Button>
				</aside>
			)}
			<h2 id="updates-title">Cập nhật ứng dụng {version && ` · ${version}`}</h2>
			{!available && !installed && (
				<Button
					disabled={busy}
					onClick={() => {
						void checkForUpdates();
					}}>
					Kiểm tra cập nhật
				</Button>
			)}
			{available && (
				<>
					{available.body && <p className="release-notes">{available.body}</p>}
					<XStack gap="var(--gap-medium)" flexWrap="wrap">
						<Button disabled={busy} onClick={installUpdate}>
							Cập nhật ngay
						</Button>
						<Button variant="secondary" disabled={busy} onClick={dismissUpdate}>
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
