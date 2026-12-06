"use client";

import Link from "next/link";
import { usePagamentos } from "@/hooks/usePagamentos";
import CardPagamento from "../../components/CardPagamento";
import ConfirmDialog from "../../components/ConfirmDialog";
import EstadoVazio from "../../components/EstadoVazio";
import FiltroPagamento from "../../components/FiltroPagamento";
import StatusBadge from "../../components/StatusBadge";
import TabelaPaginada from "../../components/TabelaPaginada";

export default function Pagamentos() {
  const {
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
    cancelarConfirmacao,
    solicitarAcao,
    acaoEmAndamento,
    executarAcaoConfirmada,
  } = usePagamentos();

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
          {!carregando && !erro && pagamentos.length === 0 ? (
            <EstadoVazio
              titulo="Nenhum pagamento encontrado"
              descricao="Não há pagamentos para exibir com os filtros aplicados."
              {...(isAdmin && {
                textoBotao: "Registrar pagamento",
                href: "/pagamentos/novo",
              })}
            />
          ) : (
            <TabelaPaginada
              colunas={colunas}
              dados={dadosPagina}
              carregando={carregando}
              erro={erro}
              termoBusca={termoBusca}
              aoMudarBusca={atualizarBusca}
              paginaAtual={paginaAtual}
              totalPaginas={totalPaginas}
              aoMudarPagina={setPaginaAtual}
              renderizarAcoes={(pagamento) => (
                <div className="acoes-cartao">
                  <button
                    className="botao-acao-vazado"
                    type="button"
                    onClick={() => setPagamentoSelecionado(pagamento)}
                  >
                    Detalhes
                  </button>
                  {pagamento.status === "PENDENTE" && (
                    <button
                      className="botao-acao"
                      type="button"
                      disabled={acaoEmAndamento}
                      onClick={() =>
                        solicitarAcao("status", pagamento, "PAGO")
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
                        solicitarAcao("status", pagamento, "ESTORNADO")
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
                      onClick={() => solicitarAcao("excluir", pagamento)}
                    >
                      Excluir
                    </button>
                  )}
                </div>
              )}
            />
          )}
          {pagamentoSelecionado && (
            <div className="grade-contratos">
              <CardPagamento
                pagamento={pagamentoSelecionado}
                acaoEmAndamento={acaoEmAndamento}
                aoExcluir={() =>
                  solicitarAcao("excluir", pagamentoSelecionado)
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
        aoCancelar={cancelarConfirmacao}
        desabilitado={acaoEmAndamento}
      />
    </main>
  );
}
