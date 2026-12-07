"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { buscarAvaliacaoPorId, atualizarAvaliacao } from "@/services/reviewService";
import { useAuth } from "@/contexts/AuthContext";

function mensagemApi(erroApi, alternativa) {
    const mensagem = erroApi?.response?.data?.message;

    if(typeof mensagem === "string" && mensagem.trim()) { return mensagem; }
    if(Array.isArray(mensagem) && mensagem.length) { return mensagem.join(" "); }

    return alternativa;
}

export default function EditarAvaliacao({ params }) {
    const { id } = use(params);
    const roteador = useRouter();
    const { usuario, carregandoAuth } = useAuth();

    const [nota, definirNota] = useState("5");
    const [comentario, definirComentario] = useState("");
    const [carregando, definirCarregando] = useState(true);
    const [enviando, definirEnviando] = useState(false);
    const [erro, definirErro] = useState("");

    useEffect(() => {
        if(carregandoAuth) return;
        if(!usuario || usuario.role !== "ADMIN") {
            roteador.push("/reviews");
            return;
        }
    
    async function carregar() {
        try {
            definirCarregando(true);
            const avaliacao = await buscarAvaliacaoPorId(id);

            definirNota(String(avaliacao.nota));
            definirComentario(avaliacao.comentario ?? "");
        } catch {
            definirErro("Não foi possível carregar a avaliação");
        } finally {
            definirCarregando(false);
        }
    }

        carregar();
    }, [id, usuario, carregandoAuth, roteador]);


    async function salvar(evento) {
        evento.preventDefault();
        try {
            definirErro("");
            definirEnviando(true);

            await atualizarAvaliacao(id, {
                nota, comentario
            });

            roteador.push("/reviews");
        } catch(erroApi) {
            definirErro(mensagemApi(erroApi, "Não foi possível salvar as alterações."))
            definirEnviando(false);
        }
    }

    if(carregandoAuth || carregando) {
        return (
            <main className="recipiente">
                Carregando...
            </main>
        );
    }

    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">
                <header className="cabecalho-glass cabecalho-modulo">
                    <div className="textos-cabecalho-modulo">
                        <Link
                            href="/reviews"
                            className="link-voltar"
                        >
                          ← Voltar
                        </Link>
                        <h1 className="titulo-pagina">
                            Editar Avaliacão
                        </h1>
                    </div>
                </header>

                <form 
                    className="formulario-glass animacao-aparecer"
                    onSubmit={salvar}
                >
                    <div className="grupo-formulario">
                        <label className="rotulo-padrao">
                            Nota 
                        </label>

                        <select 
                            className="input-padrao"
                            value={nota}
                            onChange={(evento) =>
                                definirNota(evento.target.value)}
                        >
                        <option value="1">★</option>
                        <option value="2">★ ★</option>
                        <option value="3">★ ★ ★</option>
                        <option value="4">★ ★ ★ ★</option>
                        <option value="5">★ ★ ★ ★ ★</option>
                    </select>
                    </div>

                    <div className="grupo-formulario">
                        <label className="rotulo-padrao">
                            Comentário
                        </label>

                        <textarea
                            className="input-padrao"
                            row="5"
                            value={comentario}
                            onChange={(evento) =>
                                definirComentario(evento.target.value)
                            }
                        />
                    </div>

                    {erro && (
                        <p className="mensagem-erro">
                            {erro}
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={enviando}
                    >
                        {enviando ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                </form>
            </div>
        </main>
    )
}