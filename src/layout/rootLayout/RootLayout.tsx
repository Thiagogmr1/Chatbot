"use client";

import type { ReactNode } from "react";
import { AtendimentoProvider } from "../../contexts/AtendimentoContext"; // ajuste o caminho se necessário

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return <AtendimentoProvider>{children}</AtendimentoProvider>;
}
