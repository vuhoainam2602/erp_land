import { useCallback, useEffect, useRef, useState } from "react";
import { Link, matchPath, Outlet, useLocation } from "react-router-dom";
import Sidebar from "../Sidebar";
import Header from "../Header";
import Footer from "../Footer";
import Titlebar from "../Titlebar";
import { pageLabels, pagePaths, type PageId } from "../../../config/navigation";
import styles from "./AppLayout.module.css";

export default function AppLayout() {
    const location = useLocation();
    const activePage = (Object.keys(pagePaths) as PageId[]).find(page => matchPath({ path: pagePaths[page], end: true }, location.pathname));
    const currentPage = activePage ? pageLabels[activePage] : "Không tìm thấy trang";
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [desktopMenuOpen, setDesktopMenuOpen] = useState(true);
    const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 780px)").matches);
    const menuOpen = isMobile ? mobileMenuOpen : desktopMenuOpen;
    const mobileOverlayOpen = isMobile && mobileMenuOpen;
    const toggleMenu = useCallback(() => {
        if (isMobile) setMobileMenuOpen(value => !value);
        else setDesktopMenuOpen(value => !value);
    }, [isMobile]);
    useEffect(() => {
        function onShortcut(event: KeyboardEvent) {
            if (event.defaultPrevented || event.repeat || event.altKey) return;
            if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "s") {
                event.preventDefault();
                toggleMenu();
            }
        }
        window.addEventListener("keydown", onShortcut);
        return () => window.removeEventListener("keydown", onShortcut);
    }, [toggleMenu]);
    const layout = useRef<HTMLDivElement>(null);
    const content = useRef<HTMLElement>(null);
    useEffect(() => {
        const viewport = window.matchMedia("(max-width: 780px)");
        const onViewportChange = () => {
            setIsMobile(viewport.matches);
            setMobileMenuOpen(false);
        };
        viewport.addEventListener("change", onViewportChange);
        return () => viewport.removeEventListener("change", onViewportChange);
    }, []);
    useEffect(() => {
        if (!mobileOverlayOpen) return;
        const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        const sidebar = layout.current?.querySelector<HTMLElement>("#app-sidebar");
        document.body.style.overflow = "hidden";
        sidebar?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setMobileMenuOpen(false);
            if (event.key !== "Tab") return;
            const buttons = Array.from(
                layout.current?.querySelectorAll<HTMLElement>("[data-sidebar-toggle], #app-sidebar a[href], #app-sidebar button:not([disabled])") ??
                    [],
            ).filter(button => button.getClientRects().length > 0);
            const first = buttons[0],
                last = buttons[buttons.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last?.focus();
            }
            if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first?.focus();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
            previousFocus?.focus();
        };
    }, [mobileOverlayOpen]);
    const previousLocation = useRef(location.key);
    useEffect(() => {
        document.title = `${currentPage} · TNG LAND`;
        if (previousLocation.current === location.key) return;
        previousLocation.current = location.key;
        setMobileMenuOpen(false);
        window.scrollTo({ top: 0 });
        const frame = requestAnimationFrame(() => content.current?.focus({ preventScroll: true }));
        return () => cancelAnimationFrame(frame);
    }, [location.key, currentPage]);
    return (
        <div ref={layout} className={styles.shell}>
            <Titlebar sidebarOpen={menuOpen} onToggleSidebar={toggleMenu} userMenuDisabled={mobileOverlayOpen} />
            <div className={`${styles.app} ${!menuOpen ? styles.collapsed : ""}`}>
                <Link
                    to={{ pathname: location.pathname, search: location.search, hash: "#main-content" }}
                    className={styles.skipLink}
                    onClick={event => {
                        event.preventDefault();
                        content.current?.focus();
                    }}>
                    Đến nội dung chính
                </Link>
                {mobileOverlayOpen && (
                    <button type="button" className={styles.scrim} aria-label="Đóng menu" tabIndex={-1} onClick={() => setMobileMenuOpen(false)} />
                )}
                <Sidebar activePage={activePage} onNavigate={() => setMobileMenuOpen(false)} open={menuOpen} />
                <div className={styles.main} inert={mobileOverlayOpen || undefined}>
                    <Header currentPage={currentPage} />
                    <main id="main-content" ref={content} tabIndex={-1} className={styles.content}>
                        <Outlet />
                    </main>
                    <Footer />
                </div>
            </div>
        </div>
    );
}
