"use client";

import link from 'next/link';
import {
    useEffect,
    useState,
} from "react";
import TabelaPaginada from '@/components/TabelaPaginada';
import {
    listarCategorias,
    excluirCategoria,
} from '@/services/categoryService';

function mensagemDaApi(erroApi, alternativa) {
    const mensagem = erroApi.reponse?.data?.message;

    if (typeof mensagem === "string" && mensagem.trim()) {
        return mensagem;
    }

    if (Array.isArray(mensagem) && mensagem.length) {
        return mensagem.join(" ");
    }

    return alternativa;
}

export default function Categorias() {
    const [categorias, definirCategorias] = useState([]);

    const [erro, definirErro] = useState(null);

    const [carregando, definirCarregando] = useState(true);

    const [paginaAtual, definirPaginaAtual] = useState(1);

    const [termoBusca, definirTermoBusca] = useState("");

    async function carregar() {
        try {
            definirCarregando(true);

            const dados = await listarCategorias();

            definirCategorias(dados);
        } catch (erroApi) {
            deinfirErro({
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
            carregar();
        } catch (erroApi) {
            definirErro({
                message: mensagemDaApi(erroApi, "Não foi possível excluir esta categoria")
            });
        }
    }

    const dadosFiltrados = categorias.filter(
        (categoria) => categoria.nome?.toLowerCase().includes(termoBusca.toLowerCase(),),
    );

    const colunas = [
        {
            chave: "id",
            titulo: "ID",
        },
        {
            chave: "nome",
            titulo: "Nome",
        },
    ];

    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">

                <header className="cabecalho-glass cabecalho-modulo animacao-subir">

                    <div className="textos-cabecalho-modulo">

                        <Link href="/" className="link-voltar">
                           ← Painel princiapal 
                        </Link>

                        <h1 className="titulo-pagina">
                            Categorias
                        </h1>
                    </div>

                    <Link href="/categorias/novo" className="botao-novo">
                        Nova Categoria
                    </Link>
                </header>

                <section className="animacao-aparecer">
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
                        renderizarAcoes={(categoria,) =>(
                            <div className="acoeos-cartao">

                                <Link 
                                    href={`/categorias/${categoria.id}`}
                                    className="botao-acao-vazado"
                                >
                                    Editar
                                </Link>

                                <button 
                                    typeof="button" 
                                    className="botao-acao-vazado"
                                    onClick={() => remover(categoria.id)}
                                >
                                    Excluir
                                </button>
                            </div>
                        )}
                    />
                </section>

            </div>
        </main>
    );
}