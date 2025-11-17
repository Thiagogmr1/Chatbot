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

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Redireciona a rota raiz "/" para "/login" */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Página pública */}
        <Route path="/login" element={<Login />} />

        {/* Página de registro */}
        <Route path="/register" element={<ProtectedRoute allowedRoles={['ADMIN']} > <Register /> </ProtectedRoute>} />

        <Route element={<MainLayout />}>
          {/* Página do dashboard */}
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN', 'SUPERVISOR', 'COORDINATOR']} > <Dashboard /> </ProtectedRoute>} />
        </Route>

        {/* Página de redefinição de senha */}
        <Route path="/reset-password" element={<ResetPassword />} />

      </Routes>
    </Router>
  );
};

export default AppRoutes;
