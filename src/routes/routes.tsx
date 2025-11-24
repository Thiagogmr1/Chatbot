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
import ResetPassword from "../pages/reset-password/reset-password";

// Componente de rota protegida
import ProtectedRoute from "./ProtectedRoute";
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

        {/* Página de registro */}
        <Route path="/register" element={<ProtectedRoute allowedRoles={['ADMIN']} > <Register /> </ProtectedRoute>} />

        <Route element={<MainLayout />}>
          {/* Página do dashboard */}
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'COORDINATOR']} > <Dashboard /> </ProtectedRoute>} />
          <Route path="/historico" element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'COORDINATOR']} > <Historico /> </ProtectedRoute>} />
        </Route>

        {/* Página de redefinição de senha */}
        <Route path="/reset-password" element={<ResetPassword />} />

      </Routes>
      </AtendimentoProvider>
    </Router>
  );
};

export default AppRoutes;
