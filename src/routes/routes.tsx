import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Páginas do sistema
import Login from "../pages/login/login";
import Register from "../pages/cadastro/cadastro";
import Dashboard from "../pages/dashboard/dashboard";
import MainLayout from "../layout/main/mainLayout";
import Historico from "../pages/historico/historico";
import { AtendimentoProvider } from "../contexts/AtendimentoContext";

const AppRoutes = () => {
  return (
    <Router>
        <AtendimentoProvider>
      <Routes>
        {/* Redireciona a rota raiz "/" para "/login" */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Páginas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rotas privadas, todas dentro do contexto */}
        <Route
          element={
              <MainLayout />
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/historico" element={<Historico />} />
        </Route>
      </Routes>
      </AtendimentoProvider>
    </Router>
  );
};

export default AppRoutes;
