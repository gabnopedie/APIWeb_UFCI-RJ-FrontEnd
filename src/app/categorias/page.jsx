"use client";

import Link from "next/link";
import {
    useEffect,
    useMemo,
    useState,
} from "react";
import TabelaPaginada from '@/components/TabelaPaginada';
import {
    listarCategorias,
    excluirCategoria,
    listarJogosDaCategoria
} from '@/services/categoryService';
import EstadoVazio from "@/components/EstadoVazio";
import { useAuth } from "@/contexts/AuthContext";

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

export default function Categorias() {
    const [ordenacao, definirOrdenacao] = useState("id");
    const [direcao, definirDirecao] = useState("asc");
    const [categorias, definirCategorias] = useState([]);
    const [jogosPorCategoria, definirJogosPorCategoria] = useState({});
    const [erro, definirErro] = useState(null);
    const [carregando, definirCarregando] = useState(true);
    const [paginaAtual, definirPaginaAtual] = useState(1);
    const [termoBusca, definirTermoBusca] = useState("");

    const { usuario } = useAuth();
    const ehAdmin = usuario?.role === 'ADMIN';

    async function carregar() {
        try {
            definirCarregando(true);
            definirErro(null);

            const dados = await listarCategorias({ limit: 100 });

            definirCategorias(dados);

            const pares = await Promise.all(
                dados.map(async (categoria) => {
                    try {
                        const jogos = await listarJogosDaCategoria(categoria.id, {limit: 100});
                        return [categoria.id, jogos];
                    } catch {
                        return [categoria.id, []];
                    }
                })
            );
            definirJogosPorCategoria(Object.fromEntries(pares));
        } catch (erroApi) {
            definirErro({
                message: mensagemDaApi(erroApi, "Não foi possível carregar as categorias."),
            });
        } finally {
            definirCarregando(false);
        }  
    }

    useEffect(() => {
        carregar();
    }, []);

    async function remover(id) {
        const confirmar = window.confirm("Deseja excluir esta categoria?");

        if(!confirmar) return;

        try {
            await excluirCategoria(id);
            await carregar();
        } catch (erroApi) {
            definirErro({
                message: mensagemDaApi(erroApi, "Não foi possível excluir esta categoria")
            });
        }
    }

    const dadosFiltrados = useMemo(() => {
        const termo = termoBusca.toLowerCase();

        return [...categorias]
            .filter((categoria) => {
                const jogos = jogosPorCategoria[categoria.id] ?? [];
                const bateNomeCategoria = categoria.nome?.toLowerCase().includes(termo);
                const bateNomeJogo = jogos.some((jogo) => jogo.nome?.toLowerCase().includes(termo));

                return bateNomeCategoria || bateNomeJogo;
            }).sort((a, b) => {
                let resultado = 0;

                if(ordenacao === "id") { resultado = a.id - b.id; }
                if(ordenacao === "nome") { 
                    resultado = String(a.nome || "").toLowerCase().localeCompare(String(b.nome || "").toLowerCase(), "pt-BR");
                }

                return direcao === "asc" ? resultado : resultado * -1;
            })
                
    }, [
        categorias,
        jogosPorCategoria,
        termoBusca,
        ordenacao,
        direcao
    ]);

    const colunas = [
        {
            chave: "id",
            titulo: "ID",
        },
        {
            chave: "nome",
            titulo: "Nome",
        },
        {
            chave: "jogos",
            titulo: "Jogos",
            renderizar: (categoria) => {
                const jogos = jogosPorCategoria[categoria.id] ?? [];

                if(jogos.length === 0) { return "Nenhum jogo vinculado"; }

                return jogos.map((jogo) => jogo.nome).join(", ");
            },
        },
    ];

    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">

                <header className="cabecalho-glass cabecalho-modulo animacao-subir">

                    <div className="textos-cabecalho-modulo">

                        <Link href="/" className="link-voltar">
                           ← Painel principal 
                        </Link>

                        <h1 className="titulo-pagina">
                            Categorias
                        </h1>
                    </div>
                    {
                        ehAdmin && (
                        <Link href="/categorias/novo" className="botao-novo">
                            Nova Categoria
                        </Link>
                        )
                    }
                </header>

                <section className="grade-estatisticas animacao-aparecer">
                    <div className="cartao-glass estatistica-card">
                        <span>
                            Categorias cadastradas
                        </span>
                        <h2>
                            {categorias.length}
                        </h2>
                    </div>
                </section>

                <section className="animacao-aparecer">
                <section className="area-filtros-glass animacao-aparecer">
                    <div className="grupo-formulario">
                        <label className="rotulo-padrao">
                            Ordenar por 
                        </label>

                        <select 
                            className="entrada-filtro"
                            value={ordenacao}
                            onChange={(e) => definirOrdenacao(e.target.value,
                            )
                        }
                    >
                            <option value="id">
                                ID
                            </option>

                            <option value="nome">
                                Nome
                            </option>
                        </select>
                    </div>

                    <div className="grupo-formulario">
                        <label className="rotulo-padrao">
                            Ordem 
                        </label>

                        <button 
                            type="button"
                            className="botao-acao-vazado botao-direcao"
                            onClick={() => definirDirecao(direcao === "asc" ? "desc" : "asc")}
                        >
                            {direcao === "asc" ? "↑ Crescente" : "↓ Decrescente"}
                        </button>
                    </div>
                </section>

                <section className="animacao-categorias">
                    {!carregando && !erro && categorias.length === 0 ? (
                        <EstadoVazio
                            emoji = "🗂️"
                            titulo="Nenhuma categoria cadastrada"
                            descricao="Crie a primeira categoria para começar a organizar os jogos do sistema!"
                            textoBotao="Nova categoria"
                            href="/categorias/novo"
                        />
                    ) : (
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
                        renderizarAcoes={(categoria) =>(
                            ehAdmin && (
                            <div className="acoes-cartao">

                                <Link 
                                    href={`/categorias/${categoria.id}`}
                                    className="botao-acao-vazado"
                                >
                                    Editar
                                </Link>

                                <button 
                                    type="button" 
                                    className="botao-acao-vazado"
                                    onClick={() => remover(categoria.id)}
                                >
                                    Excluir
                                </button>
                            </div>
                            )
                        )}
                    />
                    )}
                </section> 
                </section>
            </div>
        </main>
    );
}