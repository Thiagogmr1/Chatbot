import AppRoutes from "./routes/routes";
import { CssBaseline } from "@mui/material";
import './index.css';
import './assets/styles/global.css';
import { AtendimentoProvider } from "./contexts/AtendimentoContext";

function App() {
  return (
    <AtendimentoProvider>
      <CssBaseline />
      <AppRoutes />
    </AtendimentoProvider>
  );
}

export default App;
