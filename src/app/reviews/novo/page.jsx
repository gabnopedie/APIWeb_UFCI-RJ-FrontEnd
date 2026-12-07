"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { criarAvaliacao } from "@/services/reviewService";
import { useAuth } from "@/contexts/AuthContext";
import { listarJogos } from "@/services/jogoService";

function mensagemDaApi(erroApi, alternativa) {
    const mensagem = erroApi.response?.data?.message;

    if(typeof mensagem === "string") {
        return mensagem;
    }

    if(Array.isArray(mensagem)) {
        return mensagem.join(" ");
    }

    return alternativa;
}

export default function NovaAvaliacao() {
    const { usuario } = useAuth();
    const roteador = useRouter();
    const [jogos, definirJogos] = useState([]);
    const [idJogo, definirIdJogo] = useState("");
    const [nota, definirNota] = useState("5");
    const [comentario, definirComentario] = useState("");
    const [erro, definirErro] = useState("");
    const [enviando, definirEnviando] = useState(false);

    useEffect(() => {
        async function carregarJogos() {
            try {
                const resposta = await listarJogos();

                definirJogos(resposta.data ?? []);
            } catch {
                definirJogos([]);
            }
        }

        carregarJogos();
    }, []);
    
    async function enviar(evento) {
        evento.preventDefault();

        try {
            definirErro("");
            definirEnviando(true);

            await criarAvaliacao({
                id_usuario: usuario.id,
                id_jogo: idJogo,
                nota,
                comentario
            });

            roteador.push("/reviews");
        } catch(erroApi) {
            definirErro(mensagemDaApi(erroApi, "Não foi possível criar a avaliação"));
        } finally {
            definirEnviando(false);
        }
    }

    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">
                <header className="cabecalho-glass cabecalho-modulo animacao-subir">
                    <div className="textos-cabecalho-modulo">
                        <Link href="/reviews" className="link-voltar">
                           ← Voltar 
                        </Link>
                        <h1 className="titulo-pagina">
                            Nova Avaliação
                        </h1>
                    </div>
                </header>

                <form 
                    className="fomrulario-glass animacao-aparecer"
                    onSubmit={enviar}
                >
                    <div className="grupo-formulario">
                        <label className="rotulo-padrao">
                            Usuário
                        </label>
                        <div className="campo-estatico">
                            {usuario?.nome}
                        </div>
                        <label className="rotulo-padrao">
                            Jogo
                        </label>
                        <select 
                            className="input-padrao"
                            value={idJogo}
                            onChange={(evento) => definirIdJogo(evento.target.value)
                            }
                            required
                        >
                            <option value="">
                                Selecione um jogo
                            </option>
                            {jogos.map((jogo) => (
                                <option 
                                    key={jogo.id}
                                    value={jogo.id}
                                >
                                    {jogo.nome}
                                </option>
                            ))
                        }
                        </select>
                        <label className="rotulo-padrao">
                            Nota 
                        </label>
                        <select 
                            className="input-padrao"
                            value={nota}
                            onChange={(evento) => definirNota(evento.target.value)
                            }
                        >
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
                            Comentário 
                        </label>
                        <textarea
                            className="input-padrao"
                            rows="5"
                            value={comentario}
                            onChange={(evento) => definirComentario(evento.target.value)
                            }
                        />
                    </div>

                    {erro && (
                        <p className="mensagem-erro">
                            {erro}
                        </p>
                    )}
                    <Button type="submit" disabled={enviando}>
                        {enviando ? "Salvando..." : "Salvar Avaliação"}
                    </Button>
                </form>
            </div>
        </main>
    )
}