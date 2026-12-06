"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  atualizarStatusPagamento,
  excluirPagamento,
  listarPagamentos,
} from "@/services/pagamentoService";

const itensPorPagina = 7;

function mensagemDaApi(erroApi, alternativa) {
  const mensagem = erroApi?.response?.data?.message;
  if (typeof mensagem === "string" && mensagem.trim()) {
    return mensagem;
  }
  if (Array.isArray(mensagem) && mensagem.length) {
    return mensagem.join(" ");
  }
  return alternativa;
}

export function usePagamentos() {
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  const [filtros, setFiltros] = useState({
    status: "",
    forma_pagamento: "",
    startDate: "",
    endDate: "",
  });
  const [pagamentos, setPagamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [erroAcao, setErroAcao] = useState(null);
  const [termoBusca, setTermoBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [pagamentoSelecionado, setPagamentoSelecionado] = useState(null);
  const [confirmacao, setConfirmacao] = useState(null);
  const [acaoEmAndamento, setAcaoEmAndamento] = useState(false);
  const { startDate, endDate } = filtros;

  const carregar = useCallback(
    async ({ silencioso = false, atualizarResultado } = {}) => {
      if (carregandoAuth || !isAdmin) {
        return;
      }

      if (!silencioso) {
        setCarregando(true);
      }
      setErro(null);
      if (startDate && endDate && startDate > endDate) {
        setErro({
          message: "A data inicial não pode ser posterior à data final.",
        });
        setCarregando(false);
        return;
      }

      try {
        const resultado = await listarPagamentos({ startDate, endDate });
        setPagamentos(
          atualizarResultado ? atualizarResultado(resultado) : resultado,
        );
      } catch (falha) {
        setErro({
          message: mensagemDaApi(
            falha,
            "Não foi possível carregar os pagamentos.",
          ),
        });
      } finally {
        if (!silencioso) {
          setCarregando(false);
        }
      }
    },
    [
      carregandoAuth,
      endDate,
      isAdmin,
      startDate,
    ],
  );

  useEffect(() => {
    carregar();
  }, [carregar]);

  function atualizarFiltro(campo, valor) {
    setFiltros((atuais) => ({ ...atuais, [campo]: valor }));
    setPaginaAtual(1);
  }

  function atualizarBusca(valor) {
    setTermoBusca(valor);
    setPaginaAtual(1);
  }

  function solicitarAcao(acao, pagamento, status) {
    setConfirmacao({ acao, pagamento, status });
  }

  async function executarAcaoConfirmada() {
    if (!isAdmin || !confirmacao || acaoEmAndamento) {
      return;
    }
    const { acao, pagamento, status } = confirmacao;
    setAcaoEmAndamento(true);
    setErroAcao(null);
    try {
      if (acao === "excluir") {
        await excluirPagamento(pagamento.id);
        setPagamentos((atuais) =>
          atuais.filter((item) => item.id !== pagamento.id),
        );
        if (
          paginaAtual > 1 &&
          dadosPagina.length === 1 &&
          dadosPagina[0].id === pagamento.id
        ) {
          setPaginaAtual((atual) => Math.max(atual - 1, 1));
        }
      } else {
        await atualizarStatusPagamento(pagamento.id, status);
        setPagamentos((atuais) =>
          atuais.map((item) =>
            item.id === pagamento.id ? { ...item, status } : item,
          ),
        );
      }
      if (pagamentoSelecionado?.id === pagamento.id) {
        setPagamentoSelecionado(null);
      }
      setConfirmacao(null);
      await carregar({
        silencioso: true,
        atualizarResultado: (resultado) =>
          acao === "excluir"
            ? resultado.filter((item) => item.id !== pagamento.id)
            : resultado.map((item) =>
                item.id === pagamento.id ? { ...item, status } : item,
              ),
      });
    } catch (falha) {
      setErroAcao(
        mensagemDaApi(
          falha,
          acao === "excluir"
            ? "Não foi possível excluir este pagamento."
            : "Não foi possível alterar este pagamento.",
        ),
      );
      setConfirmacao(null);
    } finally {
      setAcaoEmAndamento(false);
    }
  }

  const termo = termoBusca.trim().toLowerCase();
  const resultados = pagamentos.filter((pagamento) =>
    [
      pagamento.id,
      pagamento.aluguelId,
      pagamento.metodo,
      pagamento.metodoFormatado,
      pagamento.status,
    ].some((valor) => String(valor || "").toLowerCase().includes(termo)) &&
    (!filtros.status || pagamento.status === filtros.status) &&
    (!filtros.forma_pagamento || pagamento.metodo === filtros.forma_pagamento),
  );
  const totalPaginas = Math.max(1, Math.ceil(resultados.length / itensPorPagina));
  const dadosPagina = resultados.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina,
  );

  return {
    isAdmin,
    carregandoAuth,
    filtros,
    atualizarFiltro,
    pagamentos,
    carregando,
    erro,
    erroAcao,
    termoBusca,
    atualizarBusca,
    paginaAtual,
    setPaginaAtual,
    totalPaginas,
    dadosPagina,
    pagamentoSelecionado,
    setPagamentoSelecionado,
    confirmacao,
    cancelarConfirmacao: () => setConfirmacao(null),
    solicitarAcao,
    acaoEmAndamento,
    executarAcaoConfirmada,
  };
}
