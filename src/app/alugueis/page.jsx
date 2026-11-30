"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import CardAluguel from "../../components/CardAluguel";
import ConfirmDialog from "../../components/ConfirmDialog";
import FiltroAluguel from "../../components/FiltroAluguel";
import StatusBadge from "../../components/StatusBadge";
import TabelaPaginada from "../../components/TabelaPaginada";
import {
  excluirAluguel,
  listarAlugueis,
  listarAlugueisDoUsuario,
} from "../../services/aluguelService";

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

export default function Alugueis() {
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  const usuarioId = usuario?.id ?? usuario?.id_usuario;
  const [filtros, definirFiltros] = useState({
    status: "",
    id_usuario: "",
    id_jogo: "",
  });
  const [alugueis, definirAlugueis] = useState([]);
  const [carregando, definirCarregando] = useState(true);
  const [erro, definirErro] = useState(null);
  const [termoBusca, definirTermoBusca] = useState("");
  const [paginaAtual, definirPaginaAtual] = useState(1);
  const [aluguelSelecionado, definirAluguelSelecionado] = useState(null);
  const [aluguelParaExcluir, definirAluguelParaExcluir] = useState(null);
  const [acaoEmAndamento, definirAcaoEmAndamento] = useState(false);

  async function carregarAlugueis() {
    if (carregandoAuth) {
      return;
    }

    definirCarregando(true);
    definirErro(null);
    try {
      let resultado;
      if (isAdmin) {
        resultado = await listarAlugueis({
          status: filtros.status,
        });
      } else if (usuario?.role === "USER" && usuarioId != null) {
        resultado = await listarAlugueisDoUsuario(usuarioId);
      } else {
        throw new Error("Não foi possível identificar o usuário autenticado.");
      }
      definirAlugueis(resultado);
    } catch (erroApi) {
      definirErro({
        message: mensagemDaApi(
          erroApi,
          "Não foi possível carregar os aluguéis.",
        ),
      });
    } finally {
      definirCarregando(false);
    }
  }

  useEffect(() => {
    carregarAlugueis();
  }, [filtros.status, carregandoAuth, isAdmin, usuario?.role, usuarioId]);

  function atualizarFiltro(campo, valor) {
    definirFiltros((anterior) => ({ ...anterior, [campo]: valor }));
    definirPaginaAtual(1);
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
    definirAcaoEmAndamento(true);
    try {
      await excluirAluguel(aluguelParaExcluir.id);
      definirAluguelParaExcluir(null);
      if (aluguelSelecionado?.id === aluguelParaExcluir.id) {
        definirAluguelSelecionado(null);
      }
      await carregarAlugueis();
    } catch (erroApi) {
      definirErro({
        message: mensagemDaApi(
          erroApi,
          "Não foi possível excluir este aluguel.",
        ),
      });
      definirAluguelParaExcluir(null);
    } finally {
      definirAcaoEmAndamento(false);
    }
  }

  const colunas = [
    { chave: "id", titulo: "Nº" },
    { chave: "jogoNome", titulo: "Jogo" },
    { chave: "clienteNome", titulo: "Cliente" },
    { chave: "dataInicioFormatada", titulo: "Início" },
    { chave: "dataFimFormatada", titulo: "Devolução" },
    { chave: "valorTotalFormatado", titulo: "Valor" },
    {
      chave: "status",
      titulo: "Status",
      renderizar: (aluguel) => (
        <StatusBadge status={aluguel.status} tipo="aluguel" />
      ),
    },
  ];

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass cabecalho-modulo">
          <div className="textos-cabecalho-modulo">
            <Link className="link-voltar" href="/">
              &#8592; Painel principal
            </Link>
            <h1 className="titulo-pagina">Contratos de aluguel</h1>
          </div>
          {isAdmin && (
            <Link className="botao-novo" href="/alugueis/novo">
              Novo contrato
            </Link>
          )}
        </header>

        <FiltroAluguel
          filtros={filtros}
          atualizarFiltro={atualizarFiltro}
          isAdmin={isAdmin}
        />
        <section className="conteudo-modulo">
          <TabelaPaginada
            colunas={colunas}
            dados={dadosPagina}
            carregando={carregando || acaoEmAndamento}
            erro={erro}
            termoBusca={termoBusca}
            aoMudarBusca={(valor) => {
              definirTermoBusca(valor);
              definirPaginaAtual(1);
            }}
            paginaAtual={paginaAtual}
            totalPaginas={totalPaginas}
            aoMudarPagina={definirPaginaAtual}
            renderizarAcoes={(aluguel) => (
              <div className="acoes-cartao">
                <button
                  className="botao-acao-vazado"
                  type="button"
                  onClick={() => definirAluguelSelecionado(aluguel)}
                >
                  Detalhes
                </button>
                {isAdmin && (
                  <button
                    className="botao-acao-vazado"
                    type="button"
                    onClick={() => definirAluguelParaExcluir(aluguel)}
                  >
                    Excluir
                  </button>
                )}
              </div>
            )}
          />
          {aluguelSelecionado && (
            <div className="grade-contratos">
              <CardAluguel
                aluguel={aluguelSelecionado}
                aoExcluir={() => definirAluguelParaExcluir(aluguelSelecionado)}
                isAdmin={isAdmin}
                acaoEmAndamento={acaoEmAndamento}
              />
            </div>
          )}
        </section>
      </div>
      {isAdmin && (
        <ConfirmDialog
          aberto={Boolean(aluguelParaExcluir)}
          titulo="Excluir aluguel"
          mensagem="Deseja realmente excluir este registro?"
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => definirAluguelParaExcluir(null)}
          desabilitado={acaoEmAndamento}
        />
      )}
    </main>
  );
}
