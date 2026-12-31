import { XStack } from "tamagui";
import logo from "../../../assets/images/tng-land-logo.svg";
import styles from "./index.module.css";

export default function Brand() {
    return (
        <XStack className={styles.brand}>
            <img src={logo} className={styles.logo} width={294} height={102} alt="TNG Land" />
        </XStack>
    );
}
