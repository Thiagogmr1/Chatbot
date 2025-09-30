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
import MainLayout from "../layout/main/mainlayout";

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Redireciona a rota raiz "/" para "/login" */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Página pública */}
        <Route path="/login" element={<Login />} />

        {/* Página de registro */}
        <Route path="/register" element={<Register />} />

        <Route element={<MainLayout />}>

          {/* Rotas privadas */}
          <Route path="/dashboard" element={<Dashboard />} />

        </Route>
      </Routes>
    </Router>
  );
};

export default AppRoutes;
