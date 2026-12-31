import { XStack, YStack } from "tamagui";
import Button from "../../common/Button";
import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import Avatar from "../../common/Avatar";
import Icon from "../../common/Icon";
import Brand from "../Brand";
import { navigationGroups, pagePaths, type PageId } from "../../../config/navigation";
import styles from "./Sidebar.module.css";

type SidebarProps = { activePage?: PageId; onNavigate: () => void; open?: boolean };

export default function Sidebar({ activePage, onNavigate, open = false }: SidebarProps) {
    const [expanded, setExpanded] = useState<Set<PageId>>(() => new Set(["projects", "inventory"]));
    useEffect(() => {
        const parent = navigationGroups.flatMap(group => group.items).find(item => item.children?.some(child => child.id === activePage));
        if (!parent) return;
        setExpanded(previous => (previous.has(parent.id) ? previous : new Set([...previous, parent.id])));
    }, [activePage]);
    function toggle(id: PageId) {
        setExpanded(previous => {
            const next = new Set(previous);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }
    return (
        <aside id="app-sidebar" className={`${styles.sidebar} ${open ? styles.open : ""}`} aria-label="Điều hướng chính">
            <Brand />
            <nav className={styles.navigation}>
                {navigationGroups.map(group => (
                    <YStack className={styles.group} key={group.label}>
                        <div className={styles.caption}>{group.label}</div>
                        {group.items.map(item => (
                            <div key={item.id}>
                                {item.children ? (
                                    <>
                                        <Button
                                            variant="text"
                                            type="button"
                                            className={styles.item}
                                            aria-expanded={expanded.has(item.id)}
                                            aria-controls={`nav-${item.id}`}
                                            onClick={() => toggle(item.id)}>
                                            <Icon name={item.icon} size="small" />
                                            <span className={styles.label}>{item.label}</span>
                                            <Icon name="chevron" size="small" className={styles.chevron} />
                                        </Button>
                                        <div id={`nav-${item.id}`} className={styles.children} hidden={!expanded.has(item.id)}>
                                            {item.children.map(child => (
                                                <NavLink
                                                    key={child.id}
                                                    to={pagePaths[child.id]}
                                                    end
                                                    className={({ isActive }) => `${styles.child} ${isActive ? styles.active : ""}`}
                                                    onClick={onNavigate}>
                                                    {child.label}
                                                </NavLink>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <NavLink
                                        to={pagePaths[item.id]}
                                        end
                                        className={({ isActive }) => `${styles.item} ${isActive ? styles.active : ""}`}
                                        onClick={onNavigate}>
                                        <Icon name={item.icon} size="small" />
                                        <span>{item.label}</span>
                                    </NavLink>
                                )}
                            </div>
                        ))}
                    </YStack>
                ))}
            </nav>
            <XStack className={styles.footer}>
                <Avatar name="Quản trị viên" initials="AD" />
                <div>
                    <div className={styles.profileName}>Quản trị viên</div>
                    <div className={styles.profileRole}>Không gian minh họa</div>
                </div>
            </XStack>
        </aside>
    );
}
