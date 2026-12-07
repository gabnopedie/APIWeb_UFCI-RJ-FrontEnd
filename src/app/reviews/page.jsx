"use client";

import Link from "next/link";
import {
    useEffect,
    useMemo,
    useState
} from "react";
import TabelaPaginada from "@/components/TabelaPaginada";
import EstrelasAvaliacao from "@/components/EstrelasAvaliacao";
import { listarAvaliacoes, excluirAvaliacao } from "@/services/reviewService";
import EstadoVazio from "@/components/EstadoVazio";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useAuth } from "@/contexts/AuthContext";

function mensagemApi(erroApi, alternativa) {
    const mensagem = erroApi?.response?.data?.message;

    if(typeof mensagem === "string" && mensagem.trim()) {
        return mensagem;
    }

    if(Array.isArray(mensagem) && mensagem.length) {
        return mensagem.join(" ");
    }

    return alternativa;
}

export default function Reviews() {
    const { usuario } = useAuth();
    const ehAdmin = usuario?.role === "ADMIN";

    const [avaliacoes, definirAvaliacoes] = useState([]);
    const [carregando, definirCarregando] = useState(true);
    const [erro, definirErro] = useState(null);
    const [termoBusca, definirTermoBusca] = useState("");
    const [paginaAtual, definirPaginaAtual] = useState(1);
    const [ordenacao, definirOrdenacao] = useState("id");
    const [direcao, definirDirecao] = useState("desc");
    const [filtroNota, definirFiltroNota] = useState("");
    const [avaliacaoSelecionada, definirAvaliacaoSelecionada] = useState(null);
    const [excluindo, definirExcluindo] = useState(false);

    async function carregar() {
        try {
            definirCarregando(true);
            definirErro(null);
            
            const resposta = await listarAvaliacoes();

            definirAvaliacoes(resposta?.data || []);
        } catch (erroApi) {
            definirErro({
                message: mensagemApi(erroApi, "Não foi possível carregar as avaliações")
            });
        } finally {
            definirCarregando(false);
        }
    }
    
    useEffect(() => {
        carregar();
    }, []);

    async function confirmarExclusao() {
        if(!avaliacaoSelecionada) {
            return;
        }

        try {
            definirExcluindo(true);

            await excluirAvaliacao(avaliacaoSelecionada.id);

            definirAvaliacaoSelecionada(null);

            await carregar();
        } catch(erroApi) {
            definirErro({
                message: mensagemApi(erroApi, "Não foi possível excluir a avaliação")
            });
        } finally {
            definirExcluindo(false);
        }
    }

    const dadosFiltrados = useMemo(() => {
        return [...avaliacoes].filter((avaliacao) => {
            const termo = termoBusca.toLowerCase();
            const correspondeBusca = String(avaliacao.usuario?.nome ?? "")
                .toLowerCase()
                .includes(termo) || String(avaliacao.jogo?.nome ?? "")
                .toLowerCase()
                .includes(termo) || String(avaliacao.jogo?.nome ?? "")
                .toLowerCase()
                .includes(termo);

            const correspondeNota = !filtroNota || avaliacao.nota === Number(filtroNota);

            return (
                correspondeBusca && correspondeNota
            );

        }).sort((a, b) => {
            let resultado = 0;
            
            if(ordenacao === "id") {
                resultado = a.id - b.id;
            }

            if(ordenacao === "nota") {
                resultado = a.nota - b.nota;
            }

            if(ordenacao === "usuario") {
                resultado = String(a.usuario?.nome ?? "")
                    .localeCompare(String(b.usuario?.nome ?? ""), "pt-BR");
            }

            if(ordenacao === "jogo") {
                resultado = String(a.jogo?.nome ?? "")
                    .localeCompare(String(b.jogo?.nome ?? ""), "pt-BR");
            }

            return direcao === "asc" ? resultado : resultado * -1;
        });
    },
     [
        avaliacoes,
        termoBusca,
        filtroNota,
        ordenacao,
        direcao,
     ]);

    const possuiFiltrosAtivos = termoBusca.trim() !== "" || filtroNota !== "";

    const mediaAvaliacoes = avaliacoes.length 
        ? (
            avaliacoes.reduce(
                (
                    total,
                    avaliacao,
                ) => total + 
                    avaliacao.nota, 
                    0,
                ) /
                avaliacoes.length
            ).toFixed(1) : 0;

    const colunas = [
        {
            chave: "id",
            titulo: "ID"
        },
        {
            chave: "usuario",
            titulo: "Usuário",

            renderizar: (avaliacao) => avaliacao.usuario?.nome 
        },
        {
            chave: "jogo",
            titulo: "Jogo",

            renderizar: (avaliacao) => avaliacao.jogo?.nome,
        },
        {
            chave: "nota",
            titulo: "Nota",

            renderizar: (avaliacao) => (
                <EstrelasAvaliacao nota={avaliacao.nota}
                />
            ),
        },
    ];
    
    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo animacao-reviews">
                <header className="cabecalho-glass cabecalho-modulo animacao-subir">
                    <div className="textos-cabecalho-modulo">
                        <Link className="link-voltar" href="/">
                          ← Painel Principal
                        </Link>
                        <h1 className="titulo-pagina">
                            Avaliações
                        </h1>
                    </div>

                    <Link className="botao-novo" href="/reviews/novo">
                        Nova Avaliação
                    </Link>
                </header>

                <section className="grade-estatisticas animacao-aparecer">
                    <div className="cartao-glass estatistica-card">
                        <span>
                            Avaliações
                        </span>
                        <h2>
                            {avaliacoes.length}
                        </h2>
                    </div>

                    <div className="cartao-glass estatistica-card">
                        <span>
                            Nota Média 
                        </span>
                        <h2>
                            {mediaAvaliacoes}
                        </h2>
                    </div>
                </section>

                <section className="animacao-aparecer">
                    <section className="area-filtros-glass animacao-aparecer">
                        <div className="grupo-formulario">
                            <label className="rotulo-padrao">
                                Nota 
                            </label>

                            <select
                                className="entrada-filtro"
                                value={filtroNota}
                                onChange={(evento) => 
                                    definirFiltroNota(
                                        evento.target.value
                                    )
                                }
                            >
                                <option value="">
                                    Todas
                                </option>
                                <option value="1">
                                     ★
                                </option>
                                <option value="2">
                                     ★ ★
                                </option>
                                <option value="3">
                                     ★ ★ ★
                                </option>
                                <option value="4">
                                     ★ ★ ★ ★
                                </option>
                                <option value="5">
                                     ★ ★ ★ ★ ★
                                </option>
                            </select>
                        </div>

                        <div className="grupo-formulario">
                            <label className="rotulo-padrao">
                                Ordenar por 
                            </label>

                            <select 
                                className="entrada-filtro"
                                value={ordenacao}
                                onChange={(evento) => 
                                    definirOrdenacao(
                                        evento.target.value
                                    )
                                }
                            >
                                <option value="id">
                                    ID 
                                </option>
                                <option value="nota">
                                    Nota 
                                </option>
                                <option value="usuario">
                                    Usuário 
                                </option>
                                <option value="jogo">
                                    Jogo
                                </option>
                            </select>
                        </div>

                        <div className="grupo-formulario">
                            <label className="rotulo-padrao">
                                Direção 
                            </label>

                            <button
                                type="button"
                                className="botao-acao-vazado botao-direcao"
                                onClick={() => 
                                    definirDirecao(
                                        direcao === "asc" ? "desc" : "asc"
                                    )
                                }
                            >
                                {
                                direcao === "asc" 
                                ? "↑ Crescente" 
                                : "↓ Decrescente"
                                }
                            </button>
                        </div>
                    </section>
                     {
                        !carregando && 
                        !erro && 
                        avaliacoes.length === 0 && (
                             <EstadoVazio 
                                emoji="⭐"
                                titulo="Nehuma avaliação cadastrada"
                                descricao="Seja o primeiro a avaliar! Registre sua opinião sobre os jogos"
                                textoBotao="Nova Avaliação"
                                href="/reviews/novo"
                            />
                        )    
                    }
                    {
                        !carregando &&
                        !erro &&
                        avaliacoes.length > 0 &&
                        dadosFiltrados.length === 0 && possuiFiltrosAtivos && (
                            <EstadoVazio
                                emoji="🔍"
                                titulo="Nenhuma avaliação encontrada"
                                descricao="Tente alterar os filtros e critérios de busca."
                            />
                        )
                    }
                    {
                        (
                            carregando ||
                            erro || 
                            dadosFiltrados.length > 0
                        ) && (
                        <TabelaPaginada
                            colunas={colunas}
                            dados={dadosFiltrados}
                            carregando={carregando}
                            erro={erro}
                            termoBusca={termoBusca}
                            aoMudarBusca={definirTermoBusca}
                            paginaAtual={paginaAtual}
                            totalPaginas={1}
                            aoMudarPagina={definirPaginaAtual}
                            renderizarAcoes={(avaliacao) => ehAdmin && (
                                <div className="acoes-cartao">
                                    <Link 
                                        href={`/reviews/${avaliacao.id}`}
                                        className="botao-acao-vazado"
                                    >
                                        Editar
                                    </Link>
                                    <button
                                        type="button"
                                        className="botao-acao-vazado"
                                        onClick={() => 
                                            definirAvaliacaoSelecionada(avaliacao)
                                        }
                                    >
                                        Excluir
                                    </button>
                                </div>
                            )}
                            />
                        )
                    }
                </section>
            </div>
            <ConfirmDialog 
                aberto={!!avaliacaoSelecionada}
                titulo="Excluir avaliação"
                mensagem={avaliacaoSelecionada ? `Deseja realmente excluir a avaliação do jogo ?"${avaliacaoSelecionada.jogo?.nome}"?` : ""}
                aoCancelar={() => definirAvaliacaoSelecionada(null)}
                aoConfirmar={confirmarExclusao}
                desabilitado={excluindo}
            />
        </main>
    )
}