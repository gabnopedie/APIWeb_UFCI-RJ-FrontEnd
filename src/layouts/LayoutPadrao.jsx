"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/contexts/AuthContext";

export default function LayoutPadrao({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, carregandoAuth } = useAuth();
  const paginaLogin = pathname === "/login";

  useEffect(() => {
    if (!paginaLogin && !carregandoAuth && !token) {
      router.replace("/login");
    }
  }, [paginaLogin, carregandoAuth, token, router]);

  if (paginaLogin) return children;
  if (carregandoAuth || !token) {
    return <main className="recipiente">Verificando autenticação...</main>;
  }

  return (
    <>
      <Navbar />
      {children}
    </>
  );
}
