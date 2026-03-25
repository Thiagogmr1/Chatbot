import React from 'react';
import { Navigate } from 'react-router-dom';

type ProtectedRouteProps = {
  children: React.ReactNode;
  allowedRoles: string[]; // array de roles permitidas
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  // Verifica se o usuário está logado e obtém seus dados do localStorage
  const storedUser = localStorage.getItem('user');
  const user = storedUser ? JSON.parse(storedUser) : null;

  // Se não estiver logado, redireciona para login
  if (!user || !user.token) {
    return <Navigate to="/login" replace />;
  }

  // Se estiver logado, mas a role não estiver permitida, redireciona para dashboard
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Se estiver logado e com role permitida, renderiza o componente
  return <>{children}</>;
};

export default ProtectedRoute;
