"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  excluirAluguel,
  listarAlugueis,
  listarAlugueisDoUsuario,
} from "@/services/aluguelService";

const itensPorPagina = 7;

function normalizarErro(erro, alternativa) {
  const mensagem = erro?.response?.data?.message;
  return {
    message:
      (typeof mensagem === "string" && mensagem.trim() ? mensagem : null) ||
      (Array.isArray(mensagem) && mensagem.length ? mensagem.join(" ") : null) ||
      erro?.message ||
      alternativa,
    status: erro?.response?.status,
  };
}

export function useAlugueis() {
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  const usuarioId = usuario?.id ?? usuario?.id_usuario;
  const [filtros, setFiltros] = useState({
    status: "",
    id_usuario: "",
    id_jogo: "",
  });
  const [alugueis, setAlugueis] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [termoBusca, setTermoBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [aluguelSelecionado, setAluguelSelecionado] = useState(null);
  const [aluguelParaExcluir, setAluguelParaExcluir] = useState(null);
  const [acaoEmAndamento, setAcaoEmAndamento] = useState(false);

  const carregar = useCallback(async () => {
    if (carregandoAuth) {
      return;
    }

    setCarregando(true);
    setErro(null);
    try {
      let resultado;
      if (isAdmin) {
        resultado = await listarAlugueis({ status: filtros.status });
      } else if (usuario?.role === "USER" && usuarioId != null) {
        resultado = await listarAlugueisDoUsuario(usuarioId);
      } else {
        throw new Error("Não foi possível identificar o usuário autenticado.");
      }
      setAlugueis(resultado);
    } catch (falha) {
      setErro(normalizarErro(falha, "Não foi possível carregar os aluguéis."));
    } finally {
      setCarregando(false);
    }
  }, [carregandoAuth, filtros.status, isAdmin, usuario?.role, usuarioId]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  function atualizarFiltro(campo, valor) {
    setFiltros((atuais) => ({ ...atuais, [campo]: valor }));
    setPaginaAtual(1);
  }

  const termo = termoBusca.trim().toLowerCase();
  const resultados = alugueis.filter((aluguel) => {
    const correspondeBusca = [
      aluguel.id,
      aluguel.jogoNome,
      aluguel.clienteNome,
      aluguel.status,
    ].some((valor) => String(valor || "").toLowerCase().includes(termo));
    const correspondeCliente =
      !isAdmin ||
      !filtros.id_usuario ||
      String(aluguel.idUsuario) === filtros.id_usuario;
    const correspondeJogo =
      !filtros.id_jogo || String(aluguel.idJogo) === filtros.id_jogo;

    return (
      correspondeBusca &&
      correspondeCliente &&
      correspondeJogo &&
      (!filtros.status || aluguel.status === filtros.status)
    );
  });
  const totalPaginas = Math.max(1, Math.ceil(resultados.length / itensPorPagina));
  const dadosPagina = resultados.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina,
  );

  async function confirmarExclusao() {
    if (!isAdmin || !aluguelParaExcluir || acaoEmAndamento) {
      return;
    }
    setAcaoEmAndamento(true);
    try {
      await excluirAluguel(aluguelParaExcluir.id);
      if (
        paginaAtual > 1 &&
        dadosPagina.length === 1 &&
        dadosPagina[0].id === aluguelParaExcluir.id
      ) {
        setPaginaAtual((atual) => Math.max(atual - 1, 1));
      }
      setAluguelParaExcluir(null);
      if (aluguelSelecionado?.id === aluguelParaExcluir.id) {
        setAluguelSelecionado(null);
      }
      await carregar();
    } catch (falha) {
      setErro(normalizarErro(falha, "Não foi possível excluir este aluguel."));
      setAluguelParaExcluir(null);
    } finally {
      setAcaoEmAndamento(false);
    }
  }

  return {
    isAdmin,
    filtros,
    atualizarFiltro,
    alugueis,
    carregando,
    erro,
    termoBusca,
    setTermoBusca,
    paginaAtual,
    setPaginaAtual,
    totalPaginas,
    dadosPagina,
    aluguelSelecionado,
    setAluguelSelecionado,
    aluguelParaExcluir,
    setAluguelParaExcluir,
    acaoEmAndamento,
    confirmarExclusao,
  };
}
