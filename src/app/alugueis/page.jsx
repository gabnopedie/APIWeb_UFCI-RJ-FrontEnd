"use client";

import Link from "next/link";
import { useAlugueis } from "@/hooks/useAlugueis";
import CardAluguel from "../../components/CardAluguel";
import ConfirmDialog from "../../components/ConfirmDialog";
import EstadoVazio from "../../components/EstadoVazio";
import FiltroAluguel from "../../components/FiltroAluguel";
import StatusBadge from "../../components/StatusBadge";
import TabelaPaginada from "../../components/TabelaPaginada";

export default function Alugueis() {
  const {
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
  } = useAlugueis();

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
          {!carregando && !erro && alugueis.length === 0 ? (
            <EstadoVazio
              titulo="Nenhum aluguel encontrado"
              descricao="Não há aluguéis para exibir com os filtros aplicados."
              {...(isAdmin && {
                textoBotao: "Novo contrato",
                href: "/alugueis/novo",
              })}
            />
          ) : (
            <TabelaPaginada
              colunas={colunas}
              dados={dadosPagina}
              carregando={carregando || acaoEmAndamento}
              erro={erro}
              termoBusca={termoBusca}
              aoMudarBusca={(valor) => {
                setTermoBusca(valor);
                setPaginaAtual(1);
              }}
              paginaAtual={paginaAtual}
              totalPaginas={totalPaginas}
              aoMudarPagina={setPaginaAtual}
              renderizarAcoes={(aluguel) => (
                <div className="acoes-cartao">
                  <button
                    className="botao-acao-vazado"
                    type="button"
                    onClick={() => setAluguelSelecionado(aluguel)}
                  >
                    Detalhes
                  </button>
                  {isAdmin && (
                    <button
                      className="botao-acao-vazado"
                      type="button"
                      onClick={() => setAluguelParaExcluir(aluguel)}
                    >
                      Excluir
                    </button>
                  )}
                </div>
              )}
            />
          )}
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
          aoCancelar={() => setAluguelParaExcluir(null)}
          desabilitado={acaoEmAndamento}
        />
      )}
    </main>
  );
}
