import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { isTauri } from "@tauri-apps/api/core";
import { check } from "@tauri-apps/plugin-updater";
import { appVersion } from "../../config/appConfig";
import { createUpdateController, STARTUP_CHECK_MS, UPDATE_INTERVAL_MS, type UpdateSnapshot } from "./updateController";

type UpdateContextValue = UpdateSnapshot & {
    desktop: boolean;
    checkForUpdates: (background?: boolean) => Promise<void>;
    installUpdate: () => Promise<void>;
    dismissUpdate: () => Promise<void>;
};
export const UpdateContext = createContext<UpdateContextValue | null>(null);

export function UpdateProvider({ children }: { children: ReactNode }) {
    const [controller] = useState(() =>
        createUpdateController({
            version: appVersion,
            desktop: isTauri(),
            getVersion,
            check: () => check({ timeout: 30000 }),
            now: Date.now,
            isVisible: () => document.visibilityState !== "hidden",
        }),
    );
    const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
    useEffect(() => {
        const stop = controller.start();
        if (!controller.desktop) return stop;
        const startup = window.setTimeout(() => {
            void controller.checkForUpdates(true);
        }, STARTUP_CHECK_MS);
        const interval = window.setInterval(() => {
            void controller.checkForUpdates(true);
        }, UPDATE_INTERVAL_MS);
        window.addEventListener("focus", controller.checkOnFocus);
        window.addEventListener("online", controller.checkOnFocus);
        document.addEventListener("visibilitychange", controller.checkOnFocus);
        return () => {
            window.clearTimeout(startup);
            window.clearInterval(interval);
            window.removeEventListener("focus", controller.checkOnFocus);
            window.removeEventListener("online", controller.checkOnFocus);
            document.removeEventListener("visibilitychange", controller.checkOnFocus);
            stop();
        };
    }, [controller]);
    return (
        <UpdateContext.Provider
            value={{
                ...state,
                desktop: controller.desktop,
                checkForUpdates: controller.checkForUpdates,
                installUpdate: controller.installUpdate,
                dismissUpdate: controller.dismissUpdate,
            }}>
            {children}
        </UpdateContext.Provider>
    );
}

export function useAppUpdates() {
    const context = useContext(UpdateContext);
    if (!context) throw new Error("useAppUpdates must be used inside UpdateProvider");
    return context;
}
