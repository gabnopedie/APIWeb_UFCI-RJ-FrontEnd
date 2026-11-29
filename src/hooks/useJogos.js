"use client";

import { useCallback, useEffect, useState } from "react";
import {
  alterarAtivoJogo,
  excluirJogo,
  listarJogos,
} from "@/services/jogoService";

function normalizarErro(erro) {
  return {
    message: erro?.message || "Erro ao comunicar com a API.",
    status: erro?.response?.status,
  };
}

export function useJogos() {
  const [dados, setDados] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [pagina, setPagina] = useState(1);
  const [busca, setBusca] = useState("");
  const [filtros, setFiltros] = useState({
    ativo: "",
    complexidade: "",
    ano: "",
    jogadores: "",
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    try {
      const resultado = await listarJogos({
        page: pagina,
        limit: 10,
        nome: busca.trim(),
        ...filtros,
      });
      setDados(resultado.data);
      setMeta(resultado.meta);
    } catch (falha) {
      setErro(normalizarErro(falha));
    } finally {
      setCarregando(false);
    }
  }, [pagina, busca, filtros]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function alterarFiltro(campo, valor) {
    setFiltros((atuais) => ({ ...atuais, [campo]: valor }));
    setPagina(1);
  }

  async function remover(id) {
    setErro(null);
    try {
      await excluirJogo(id);

      if (dados.length === 1 && pagina > 1) {
        setPagina((atual) => atual - 1);
      } else {
        await carregar();
      }

      return true;
    } catch (falha) {
      setErro(normalizarErro(falha));
      return false;
    }
  }

  async function alternarAtivo(jogo) {
    setErro(null);
    try {
      await alterarAtivoJogo(jogo.id, !jogo.ativo);
      await carregar();
      return true;
    } catch (falha) {
      setErro(normalizarErro(falha));
      return false;
    }
  }

  return {
    dados,
    meta,
    pagina,
    setPagina,
    busca,
    setBusca,
    filtros,
    alterarFiltro,
    carregando,
    erro,
    recarregar: carregar,
    remover,
    alternarAtivo,
  };
}
