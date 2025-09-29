import { useContext, useDebugValue } from "react";
import AuthContext from "./AuthProvider";

const useAuth = () => {
  const context = useContext(AuthContext) as { auth?: { user?: unknown} };
  const { auth } = context;
  useDebugValue(auth, auth => auth?.user ? "Logged In" : "Logged Out");
  return context;
}

export default useAuth;