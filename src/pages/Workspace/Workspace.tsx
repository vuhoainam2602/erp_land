import PageHeader from "../../components/layout/PageHeader";
import Panel from "../../components/common/Panel";
import { pageLabels, type PageId } from "../../config/navigation";
import UpdatePanel from "../../UpdatePanel";

export default function Workspace({ page }: { page: PageId }) {
    return (
        <>
            <PageHeader title={page === "overview" ? "Tổng quan vận hành" : pageLabels[page]} />
            <Panel className="workspace-placeholder" aria-label={pageLabels[page]}>
                <h2>{pageLabels[page]}</h2>
                <p>Nội dung đang được chuẩn bị.</p>
            </Panel>
            {page === "settings" && (
                <Panel className="app-updates">
                    <UpdatePanel />
                </Panel>
            )}
        </>
    );
}
