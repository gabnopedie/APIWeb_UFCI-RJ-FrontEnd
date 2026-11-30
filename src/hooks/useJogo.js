"use client";

import { useCallback, useEffect, useState } from "react";
import { atualizarJogo, buscarJogo, criarJogo } from "@/services/jogoService";

export function useJogo(id) {
  const [jogo, setJogo] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(id));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    if (!id) return;

    setCarregando(true);
    setErro(null);

    try {
      setJogo(await buscarJogo(id));
    } catch (falha) {
      setErro({
        message: falha?.message || "Não foi possível carregar o jogo.",
        status: falha?.response?.status,
      });
    } finally {
      setCarregando(false);
    }
  }, [id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function salvar(dados) {
    setSalvando(true);
    setErro(null);

    try {
      if (id) {
        await atualizarJogo(id, dados);
      } else {
        await criarJogo(dados);
      }

      return true;
    } catch (falha) {
      setErro({
        message: falha?.message || "Não foi possível salvar o jogo.",
        status: falha?.response?.status,
      });
      return false;
    } finally {
      setSalvando(false);
    }
  }

  return { jogo, carregando, salvando, erro, salvar, recarregar: carregar };
}
