import { useEffect } from "react";
import { connectSocket } from "../services/socket";
import useAuth from "./useAuth";

export const useInitSocket = () => {
  const { auth } = useAuth();

  useEffect(() => {
    if (!auth?.token) return;

    connectSocket(auth.token);
  }, [auth?.token]);
};