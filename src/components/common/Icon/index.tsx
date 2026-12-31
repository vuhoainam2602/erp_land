import type { SVGProps } from "react";
import type { ComponentSize } from "../../../types/ui.types";

const paths = {
    user: (
        <>
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
        </>
    ),
    edit: (
        <>
            <path d="m16 3 5 5-12 12-6 1 1-6L16 3Zm-3 3 5 5" />
        </>
    ),
    lock: (
        <>
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
        </>
    ),

    grid: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
        </>
    ),
    building: (
        <>
            <rect x="4" y="3" width="16" height="18" rx="2" />
            <path d="M9 21v-4h6v4M8 7h2m4 0h2M8 11h2m4 0h2" />
        </>
    ),
    layers: (
        <>
            <path d="m12 2 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 15l9 5 9-5" />
        </>
    ),
    users: (
        <>
            <circle cx="9" cy="8" r="3" />
            <path d="M3 20v-2a6 6 0 0 1 12 0v2H3Zm13-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1h-4" />
        </>
    ),
    chart: (
        <>
            <path d="M4 20V4m0 16h16M8 15l4-4 3 2 5-6" />
        </>
    ),
    file: (
        <>
            <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v6h5M9 14h6m-6 4h6" />
        </>
    ),
    check: (
        <>
            <rect x="4" y="4" width="16" height="17" rx="2" />
            <path d="M9 3v3m6-3v3M8 13l3 3 5-5" />
        </>
    ),
    wallet: (
        <>
            <rect x="3" y="6" width="18" height="15" rx="2" />
            <path d="M3 9V5a2 2 0 0 1 2-2h13m-1 10h4" />
        </>
    ),
    settings: (
        <>
            <circle cx="12" cy="12" r="3" />
            <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3.8a7 7 0 0 0-1.7-1L14.5 3h-4l-.4 2.9a7 7 0 0 0-1.7 1l-2.3-.8-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-.8a7 7 0 0 0 1.7 1l.4 2.9h4l.4-2.9a7 7 0 0 0 1.7-1l2.3.8 2-3.4-2-1.5a7 7 0 0 0 .1-1Z" />
        </>
    ),
    search: (
        <>
            <circle cx="10.8" cy="10.8" r="6.3" />
            <path d="m16 16 5 5" />
        </>
    ),
    plus: (
        <>
            <path d="M12 5v14M5 12h14" />
        </>
    ),
    chevron: (
        <>
            <path d="m6 9 6 6 6-6" />
        </>
    ),
    sidebar: (
        <>
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="M9 3v18" />
        </>
    ),
    menu: (
        <>
            <path d="M4 7h16M4 12h16M4 17h16" />
        </>
    ),
    close: (
        <>
            <path d="M5 5 19 19M19 5 5 19" />
        </>
    ),
    arrow: (
        <>
            <path d="M5 12h14m-6-6 6 6-6 6" />
        </>
    ),
};

export type IconName = keyof typeof paths;
type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & { name: IconName; size?: ComponentSize | number };

export default function Icon({ name, size = "medium", ...props }: IconProps) {
    return (
        <svg
            width={typeof size === "number" ? size : `var(--icon-size-${size})`}
            height={typeof size === "number" ? size : `var(--icon-size-${size})`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            {...props}>
            {paths[name]}
        </svg>
    );
}
