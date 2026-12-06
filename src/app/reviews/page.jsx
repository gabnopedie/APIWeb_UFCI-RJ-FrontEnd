"use client";

import Link from "next/link";
import {
    useEffect,
    useState
} from "react";
import TabelaPaginada from "@/components/TabelaPaginada";
import EstrelasAvaliacao from "@/components/EstrelasAvaliacao";
import { listarAvaliacoes } from "@/services/reviewService";

function mensagemApi(erroApi, alternativa) {
    const mensagem = erroApi.response?.data?.message;

    if(typeof mensagem === "string") {
        return mensagem;
    }

    if(Array.isArray(mensagem)) {
        return mensagem.join(" ");
    }

    return alternativa;
}

export default function Reviews() {
    const [avaliacoes, definirAvaliacoes] = useState([]);
    const [carregando, definirCarregando] = useState(true);
    const [erro, definirErro] = useState(null);
    const [termoBusca, definirTermoBusca] = useState("");
    const [paginaAtual, definirPaginaAtual] = useState(1);

    async function carregar() {
        try {
            definirCarregando(true);
            
            const resposta = await listarAvaliacoes();

            definirAvaliacoes(resposta.data || []);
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

    const dadosFiltrados = avaliacoes.filter((avaliacao) => {
        const termo = termoBusca.toLowerCase();

        return (String(avaliacao.usuario?.nome ?? "")
            .toLowerCase()
            .includes(termo) || String(avaliacao.jogo?.nome ?? "")
            .toLowerCase()
            .includes(termo));
    });

    const colunas = [
        {
            chave: "id",
            titulo: "ID"
        },
        {
            chave: "usuario",
            titulo: "Usuário",

            renderizar: (avalicao) => avaliacao.usuario ?.nome 
        },
        {
            chave: "jogo",
            titulo: "Jogo",

            renderizar: (avaliacao) => (<EstrelasAvaliacao nota={avaliacao.nota}/>)
        },
    ];
    
    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">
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

                <section className="animacao-aparecer">
                    <TabelaPaginada
                        colunas={colunas}
                        dados={dadosFiltrados}
                        carregando={carregando}
                        erro={erro}
                        termoBusca={termoBsuca}
                        aoMudarBusca={definirTermoBusca}
                        paginaAtual={paginaAtual}
                        totalPaginas={1}
                        aoMudarPagina={definirPaginaAtual}
                    />
                </section>
            </div>
        </main>
    )
}