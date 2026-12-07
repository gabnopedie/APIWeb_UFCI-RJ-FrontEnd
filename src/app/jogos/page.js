"use client";

import { useState } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import StatusBadge from "@/components/StatusBadge";
import TabelaPaginada from "@/components/TabelaPaginada";
import FiltrosJogos from "@/components/jogos/FiltrosJogos";
import { useJogos } from "@/hooks/useJogos";
import { useAuth } from "@/contexts/AuthContext";

export default function JogosPage() {
  const {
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
    remover,
    alternarAtivo,
  } = useJogos();
  const [jogoParaExcluir, setJogoParaExcluir] = useState(null);

  async function confirmarExclusao() {
    if (!jogoParaExcluir) return;
    const sucesso = await remover(jogoParaExcluir.id);
    if (sucesso) setJogoParaExcluir(null);
  }

  const colunas = [
    { chave: "nome", titulo: "Jogo" },
    {
      chave: "complexidade",
      titulo: "Complexidade",
      renderizar: (jogo) =>
        jogo.complexidade != null ? `${jogo.complexidade} / 5` : "-",
    },
    {
      chave: "valor_diaria",
      titulo: "Diária",
      renderizar: (jogo) =>
        Number(jogo.valor_diaria ?? 0).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
        }),
    },
    {
      chave: "estoque",
      titulo: "Disponíveis / Total",
      renderizar: (jogo) =>
        `${jogo.quantidade_disponivel ?? 0} / ${jogo.quantidade_total ?? 0}`,
    },
    {
      chave: "ativo",
      titulo: "Status",
      renderizar: (jogo) => (
        <StatusBadge status={jogo.ativo ? "Ativo" : "Inativo"} />
      ),
    },
  ];

  function renderizarAcoes(jogo) {
    return (
      <div className="acoes-cartao">
        <Link className="botao-acao-vazado" href={`/jogos/${jogo.id}/editar`}>
          Editar
        </Link>
        <button
          className="botao-acao-vazado"
          type="button"
          onClick={() => alternarAtivo(jogo)}
        >
          {jogo.ativo ? "Desativar" : "Ativar"}
        </button>
        <button
          className="botao-acao-vazado"
          type="button"
          onClick={() => setJogoParaExcluir(jogo)}
        >
          Excluir
        </button>
      </div>
    );
  }

  const { usuario } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Catálogo de jogos</h1>
          {isAdmin && (
            <Link className="botao-novo" href="/jogos/novo">
              Novo jogo
            </Link>
          )}
        </header>

        <FiltrosJogos filtros={filtros} aoAlterar={alterarFiltro} />

        <TabelaPaginada
          colunas={colunas}
          dados={dados}
          carregando={carregando}
          erro={erro}
          termoBusca={busca}
          aoMudarBusca={(valor) => {
            setBusca(valor);
            setPagina(1);
          }}
          paginaAtual={pagina}
          totalPaginas={meta.pages}
          aoMudarPagina={setPagina}
          renderizarAcoes={isAdmin ? renderizarAcoes : undefined}
          estadoVazio={{
            emoji: "🔍",
            titulo: "Nenhumm jogo encontrado",
            descricao: "Tente alterar o termo pesquisado ou os filtros.",
          }}
        />

        <ConfirmDialog
          aberto={Boolean(jogoParaExcluir)}
          titulo="Excluir jogo"
          mensagem={
            jogoParaExcluir
              ? `Deseja excluir "${jogoParaExcluir.nome}"? A API pode impedir a exclusão se houver histórico de aluguéis.`
              : ""
          }
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => setJogoParaExcluir(null)}
        />
      </div>
    </main>
  );
}
