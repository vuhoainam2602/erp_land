import { Navigate, useRoutes, type RouteObject } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import { pagePaths, type PageId } from "../config/navigation";
import Workspace from "../pages/Workspace/Workspace";
import NotFound from "../pages/NotFound/NotFound";

export const appRoutes: RouteObject[] = [
    {
        path: "/",
        element: <AppLayout />,
        children: [
            { index: true, element: <Navigate to={pagePaths.overview} replace /> },
            ...Object.entries(pagePaths).map(([page, path]) => ({
                path: path.slice(1),
                element: <Workspace page={page as PageId} />,
            })),
            { path: "*", element: <NotFound /> },
        ],
    },
];

export default function AppRoutes() {
    return useRoutes(appRoutes);
}
