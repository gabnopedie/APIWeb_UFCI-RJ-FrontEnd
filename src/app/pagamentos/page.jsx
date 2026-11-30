"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import CardPagamento from "../../components/CardPagamento";
import ConfirmDialog from "../../components/ConfirmDialog";
import FiltroPagamento from "../../components/FiltroPagamento";
import StatusBadge from "../../components/StatusBadge";
import TabelaPaginada from "../../components/TabelaPaginada";
import {
  atualizarStatusPagamento,
  excluirPagamento,
  listarPagamentos,
} from "../../services/pagamentoService";

const itensPorPagina = 7;

function mensagemDaApi(erroApi, alternativa) {
  const mensagem = erroApi.response?.data?.message;
  if (typeof mensagem === "string" && mensagem.trim()) {
    return mensagem;
  }
  if (Array.isArray(mensagem) && mensagem.length) {
    return mensagem.join(" ");
  }
  return alternativa;
}

export default function Pagamentos() {
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  const [filtros, definirFiltros] = useState({
    status: "",
    forma_pagamento: "",
    startDate: "",
    endDate: "",
  });
  const [pagamentos, definirPagamentos] = useState([]);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState(null);
  const [erroAcao, definirErroAcao] = useState(null);
  const [termoBusca, definirTermoBusca] = useState("");
  const [paginaAtual, definirPaginaAtual] = useState(1);
  const [pagamentoSelecionado, definirPagamentoSelecionado] = useState(null);
  const [confirmacao, definirConfirmacao] = useState(null);
  const [acaoEmAndamento, definirAcaoEmAndamento] = useState(false);

  async function carregarPagamentos({
    silencioso = false,
    atualizarResultado,
  } = {}) {
    if (carregandoAuth || !isAdmin) {
      return;
    }

    if (!silencioso) {
      definirCarregando(true);
    }
    definirErro(null);
    if (
      filtros.startDate &&
      filtros.endDate &&
      filtros.startDate > filtros.endDate
    ) {
      definirErro({
        message: "A data inicial não pode ser posterior à data final.",
      });
      definirCarregando(false);
      return;
    }

    try {
      const resultado = await listarPagamentos(filtros);
      definirPagamentos(
        atualizarResultado ? atualizarResultado(resultado) : resultado,
      );
    } catch (erroApi) {
      definirErro({
        message: mensagemDaApi(
          erroApi,
          "Não foi possível carregar os pagamentos.",
        ),
      });
    } finally {
      if (!silencioso) {
        definirCarregando(false);
      }
    }
  }

  useEffect(() => {
    carregarPagamentos();
  }, [filtros.startDate, filtros.endDate, carregandoAuth, isAdmin]);

  function atualizarFiltro(campo, valor) {
    definirFiltros((anterior) => ({ ...anterior, [campo]: valor }));
    definirPaginaAtual(1);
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

  async function executarAcaoConfirmada() {
    if (!isAdmin || !confirmacao || acaoEmAndamento) {
      return;
    }
    const { acao, pagamento, status } = confirmacao;
    definirAcaoEmAndamento(true);
    definirErroAcao(null);
    try {
      if (acao === "excluir") {
        await excluirPagamento(pagamento.id);
        definirPagamentos((anteriores) =>
          anteriores.filter((item) => item.id !== pagamento.id),
        );
      } else {
        await atualizarStatusPagamento(pagamento.id, status);
        definirPagamentos((anteriores) =>
          anteriores.map((item) =>
            item.id === pagamento.id ? { ...item, status } : item,
          ),
        );
      }
      if (pagamentoSelecionado?.id === pagamento.id) {
        definirPagamentoSelecionado(null);
      }
      definirConfirmacao(null);
      await carregarPagamentos({
        silencioso: true,
        atualizarResultado: (resultado) =>
          acao === "excluir"
            ? resultado.filter((item) => item.id !== pagamento.id)
            : resultado.map((item) =>
                item.id === pagamento.id ? { ...item, status } : item,
              ),
      });
    } catch (erroApi) {
      definirErroAcao(
        mensagemDaApi(
          erroApi,
          acao === "excluir"
            ? "Não foi possível excluir este pagamento."
            : "Não foi possível alterar este pagamento.",
        ),
      );
      definirConfirmacao(null);
    } finally {
      definirAcaoEmAndamento(false);
    }
  }

  const colunas = [
    { chave: "id", titulo: "Nº" },
    { chave: "aluguelId", titulo: "Aluguel" },
    { chave: "valorFormatado", titulo: "Valor" },
    { chave: "metodoFormatado", titulo: "Método" },
    { chave: "dataPagamentoFormatada", titulo: "Data" },
    {
      chave: "status",
      titulo: "Status",
      renderizar: (pagamento) => (
        <StatusBadge status={pagamento.status} tipo="pagamento" />
      ),
    },
  ];

  if (carregandoAuth) {
    return <main className="recipiente">Verificando permissões...</main>;
  }

  if (!isAdmin) {
    return (
      <main className="recipiente">
        <p className="mensagem-erro" role="alert">
          Acesso restrito. Apenas administradores podem acessar os pagamentos.
        </p>
      </main>
    );
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass cabecalho-modulo">
          <div className="textos-cabecalho-modulo">
            <Link className="link-voltar" href="/">
              &#8592; Painel principal
            </Link>
            <h1 className="titulo-pagina">Pagamentos</h1>
          </div>
          <Link className="botao-novo" href="/pagamentos/novo">
            Registrar pagamento
          </Link>
        </header>

        <FiltroPagamento filtros={filtros} atualizarFiltro={atualizarFiltro} />
        <section className="conteudo-modulo">
          {erroAcao && (
            <p className="mensagem-erro" role="alert">
              {erroAcao}
            </p>
          )}
          <TabelaPaginada
            colunas={colunas}
            dados={dadosPagina}
            carregando={carregando}
            erro={erro}
            termoBusca={termoBusca}
            aoMudarBusca={(valor) => {
              definirTermoBusca(valor);
              definirPaginaAtual(1);
            }}
            paginaAtual={paginaAtual}
            totalPaginas={totalPaginas}
            aoMudarPagina={definirPaginaAtual}
            renderizarAcoes={(pagamento) => (
              <div className="acoes-cartao">
                <button
                  className="botao-acao-vazado"
                  type="button"
                  onClick={() => definirPagamentoSelecionado(pagamento)}
                >
                  Detalhes
                </button>
                {pagamento.status === "PENDENTE" && (
                  <button
                    className="botao-acao"
                    type="button"
                    disabled={acaoEmAndamento}
                    onClick={() =>
                      definirConfirmacao({
                        acao: "status",
                        status: "PAGO",
                        pagamento,
                      })
                    }
                  >
                    Confirmar
                  </button>
                )}
                {pagamento.status === "PAGO" && (
                  <button
                    className="botao-acao-vazado"
                    type="button"
                    disabled={acaoEmAndamento}
                    onClick={() =>
                      definirConfirmacao({
                        acao: "status",
                        status: "ESTORNADO",
                        pagamento,
                      })
                    }
                  >
                    Estornar
                  </button>
                )}
                {["PENDENTE", "CANCELADO"].includes(pagamento.status) && (
                  <button
                    className="botao-acao-vazado"
                    type="button"
                    disabled={acaoEmAndamento}
                    onClick={() =>
                      definirConfirmacao({ acao: "excluir", pagamento })
                    }
                  >
                    Excluir
                  </button>
                )}
              </div>
            )}
          />
          {pagamentoSelecionado && (
            <div className="grade-contratos">
              <CardPagamento
                pagamento={pagamentoSelecionado}
                acaoEmAndamento={acaoEmAndamento}
                aoExcluir={() =>
                  definirConfirmacao({
                    acao: "excluir",
                    pagamento: pagamentoSelecionado,
                  })
                }
              />
            </div>
          )}
        </section>
      </div>
      <ConfirmDialog
        aberto={Boolean(confirmacao)}
        titulo={
          confirmacao?.acao === "excluir"
            ? "Excluir pagamento"
            : confirmacao?.status === "PAGO"
              ? "Confirmar pagamento"
              : "Estornar pagamento"
        }
        mensagem={
          confirmacao?.acao === "excluir"
            ? "Deseja realmente excluir este registro?"
            : confirmacao?.status === "PAGO"
              ? "Deseja confirmar este pagamento?"
              : "Deseja realmente estornar este pagamento?"
        }
        aoConfirmar={executarAcaoConfirmada}
        aoCancelar={() => definirConfirmacao(null)}
        desabilitado={acaoEmAndamento}
      />
    </main>
  );
}
