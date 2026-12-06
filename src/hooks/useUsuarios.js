"use client";

import { useCallback, useEffect, useState } from "react";
import { excluirUsuario, listarUsuarios } from "@/services/usuarioService";

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(1);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const resultado = await listarUsuarios({
        page: pagina,
        limit: 10,
        nome: busca.trim() || undefined,
      });
      setUsuarios(resultado.data);
      setPaginas(Math.max(resultado.meta.pages || 1, 1));
    } catch (falha) {
      setErro(
        falha.response?.data?.message || "Não foi possível carregar usuários.",
      );
    } finally {
      setCarregando(false);
    }
  }, [pagina, busca]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return {
    usuarios,
    pagina,
    setPagina,
    paginas,
    busca,
    setBusca,
    carregando,
    erro,
    remover,
  };
}
