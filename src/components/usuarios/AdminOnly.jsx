"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminOnly({ children }) {
  const router = useRouter();
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";

  useEffect(() => {
    if (!carregandoAuth && !isAdmin) {
      router.replace("/");
    }
  }, [carregandoAuth, isAdmin, router]);

  if (carregandoAuth || !isAdmin) {
    return <main className="recipiente">Verificando permissão...</main>;
  }

  return children;
}
