import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Páginas do sistema
import Login from "../pages/login/login";

const AppRoutes = () => {
  return (
    <Router>
      <Routes>
        {/* Redireciona a rota raiz "/" para "/login" */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Página pública */}
        <Route path="/login" element={<Login />} />
        

      </Routes>
    </Router>
  );
};

export default AppRoutes;