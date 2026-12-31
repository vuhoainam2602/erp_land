import { UpdateProvider } from "./features/updates/UpdateProvider";
import AppRoutes from "./routes/AppRoutes";
import "./styles/globals.css";
import "./App.css";

export default function App() {
    return (
        <UpdateProvider>
            <AppRoutes />
        </UpdateProvider>
    );
}
