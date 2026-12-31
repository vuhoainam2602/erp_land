import { Link } from "react-router-dom";
import PageHeader from "../../components/layout/PageHeader";
import Panel from "../../components/common/Panel";
import { pagePaths } from "../../config/navigation";

export default function NotFound() {
    return (
        <>
            <PageHeader title="Không tìm thấy trang" eyebrow="TNG LAND / 404" />
            <Panel className="workspace-placeholder">
                <h2>Đường dẫn không tồn tại</h2>
                <p>Hãy chọn một mục trong menu hoặc quay về trang tổng quan.</p>
                <Link className="not-found-link" to={pagePaths.overview}>
                    Về tổng quan
                </Link>
            </Panel>
        </>
    );
}
