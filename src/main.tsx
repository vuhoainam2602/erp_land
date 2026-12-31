import React from "react";
import { HashRouter } from "react-router-dom";
import ReactDOM from "react-dom/client";
import { TamaguiProvider } from "tamagui";

import config from "../tamagui.config";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <TamaguiProvider config={config} defaultTheme="light">
            <HashRouter>
                <App />
            </HashRouter>
        </TamaguiProvider>
    </React.StrictMode>,
);
