import { XStack } from "tamagui";
import Badge from "../../common/Badge";
import Breadcrumb from "../Breadcrumb";
import styles from "./Header.module.css";

type HeaderProps = { currentPage: string };

export default function Header({ currentPage }: HeaderProps) {
    return (
        <header className={styles.header}>
            <XStack className={styles.leading}>
                <Breadcrumb current={currentPage} />
            </XStack>
            <XStack className={styles.actions}>
                <span className={styles.caption}>Bảng điều khiển dự án</span>
                <Badge>Dữ liệu minh họa</Badge>
            </XStack>
        </header>
    );
}
