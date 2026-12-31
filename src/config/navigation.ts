import type { IconName } from "../components/common/Icon";

export const pageLabels = {
    overview: "Tổng quan",
    approvals: "Phê duyệt",
    projects: "Danh sách dự án",
    progress: "Tiến độ",
    inventory: "Quỹ sản phẩm",
    reservations: "Giữ chỗ",
    customers: "Khách hàng",
    sales: "Giao dịch",
    finance: "Tài chính",
    documents: "Tài liệu",
    settings: "Thiết lập",
} as const;
export type PageId = keyof typeof pageLabels;
export const pagePaths = {
    overview: "/overview",
    approvals: "/approvals",
    projects: "/projects",
    progress: "/projects/progress",
    inventory: "/inventory",
    reservations: "/inventory/reservations",
    customers: "/customers",
    sales: "/sales",
    finance: "/finance",
    documents: "/documents",
    settings: "/settings",
} as const satisfies Record<PageId, string>;

export type NavigationItem = { id: PageId; label: string; icon: IconName; children?: { id: PageId; label: string }[] };
export type NavigationGroup = { label: string; items: NavigationItem[] };

export const navigationGroups: NavigationGroup[] = [
    {
        label: "Tổng quan",
        items: [
            { id: "overview", label: "Tổng quan", icon: "grid" },
            { id: "approvals", label: "Phê duyệt", icon: "check" },
        ],
    },
    {
        label: "Kinh doanh",
        items: [
            {
                id: "projects",
                label: "Dự án",
                icon: "building",
                children: [
                    { id: "projects", label: "Danh sách dự án" },
                    { id: "progress", label: "Tiến độ" },
                ],
            },
            {
                id: "inventory",
                label: "Sản phẩm",
                icon: "layers",
                children: [
                    { id: "inventory", label: "Quỹ sản phẩm" },
                    { id: "reservations", label: "Giữ chỗ" },
                ],
            },
            { id: "customers", label: "Khách hàng", icon: "users" },
            { id: "sales", label: "Giao dịch", icon: "chart" },
        ],
    },
    {
        label: "Vận hành",
        items: [
            { id: "finance", label: "Tài chính", icon: "wallet" },
            { id: "documents", label: "Tài liệu", icon: "file" },
            { id: "settings", label: "Thiết lập", icon: "settings" },
        ],
    },
];
