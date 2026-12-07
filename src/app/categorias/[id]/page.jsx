"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { 
    buscarCategoriaPorId,
    atualizarCategoria,
    listarJogosDaCategoria,
    associarJogoACategoria,
    desassociarJogoDaCategoria,
 } from "@/services/categoryService";
import { useAuth } from "@/contexts/AuthContext";
import { listarJogos } from "@/services/jogoService";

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

 export default function EditarCategoria({
    params,
 }) {
    const { id } = use(params);
    const roteador = useRouter();
    const { usuario } = useAuth();
    const ehAdmin = usuario?.role === "ADMIN";

    const [nome, definirNome] = useState("");
    const [erro, definirErro] = useState("");
    const [carregando, definirCarregando] = useState(true);
    const [enviando, definirEnviando] = useState(false);

    const [jogosVinculados, definirJogosVinculados] = useState([]);
    const [todosJogos, definirTodosJogos] = useState([]);
    const [jogoSelecionado, definirJogoSelecionado] = useState("");
    const [erroVinculo, definirErroVinculo] = useState("");
    const [salvandoVinculo, definirSalvandoVinculo] = useState(false);

    useEffect(() => {
        if(usuario && usuario.role !== "ADMIN") {
            roteador.push("/categorias");
        }
    }, [
        usuario,
        roteador,
    ]);

    async function carregarJogosRelacionados(categoriaId) {
        const [vinculados, catalogo] = await Promise.all([
            listarJogosDaCategoria(categoriaId),
            listarJogos({ limit: 100 }),
        ]);

        definirJogosVinculados(vinculados);
        definirTodosJogos(catalogo?.data ?? []);
    }

    useEffect(() => {
        if(!id) return;

        let ativo = true;

        async function carregarCategoria() {
            try {
                definirErro("");
                definirCarregando(true);
                const categoria = await buscarCategoriaPorId(id);

                if(!ativo) return;
                definirNome(categoria?.nome ?? "");

                await carregarJogosRelacionados(id);
            } catch (erroApi) {
                if(!ativo) return;
                definirErro(mensagemDaApi(erroApi, "Não foi possível carregar a categoria."));
            } finally {
                if(ativo) { definirCarregando(false); }   
            }
        }

        carregarCategoria();

        return () => {
            ativo = false;
        };
    }, [id]);
  
    async function submeterFormulario(evento) {
        evento.preventDefault();

        try {
            definirErro("");
            definirEnviando(true);

            await atualizarCategoria(id, {
                nome: nome.trim()
            });

            roteador.push("/categorias");
        } catch (erroApi) {
            definirErro(mensagemDaApi(
                erroApi, "Não foi possível atualizar a categoria."
            ));
        } finally {
            definirEnviando(false);
        }
    }

    async function vincularJogo(evento) {
        evento.preventDefault();

        if(!jogoSelecionado) return;

        try {
            definirErroVinculo("");
            definirSalvandoVinculo(true);

            await associarJogoACategoria(id, jogoSelecionado);
            definirJogoSelecionado("");
            await carregarJogosRelacionados(id);
        } catch(erroApi) {
            definirErroVinculo(mensagemDaApi(
                erroApi, "não foi possível associar jogo à categoria."
            ));
        } finally { 
            definirSalvandoVinculo(false);
        }
    }

    async function removerVinculo(idJogo) {
        try {
            definirErroVinculo("");
            definirSalvandoVinculo(true);

            await desassociarJogoDaCategoria(id, idJogo);
            await carregarJogosRelacionados(id);
        } catch(erroApi) {
            definirErroVinculo(mensagemDaApi(
                erroApi, "Não foi possível remover a associação."
            ));
        } finally {
            definirSalvandoVinculo(false);
        }
    }

    if (carregando) {
        return (
            <main className="recipiente">
                Carregando categoria...
            </main>
        );
    }

    const idsVinculados = new Set(jogosVinculados.map((j) => j.id));
    const jogosDisponiveisParaVincular = todosJogos.filter((j) => !idsVinculados.has(j.id));

    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">

                <header className="cabecalho-glass cabecalho-modulo animacao-subir">

                    <div className="textos-cabecalho-modulo">

                        <Link href="/categorias" className="link-voltar">
                           ← Voltar
                        </Link>

                        <h1 className="titulo-pagina">
                            Editar categoria
                        </h1>
                    </div>
                </header>

                <section className="conteudo-modulo">

                    <form 
                        className="formulario-glass animacao-aparecer"
                        onSubmit={submeterFormulario}
                    >
                        <Input
                            label="Nome da Categoria"
                            value={nome}
                            onChange={(evento) =>
                                definirNome(evento.target.value)
                            }
                            required
                        />

                        {erro && (
                            <p className="mensagem-erro">
                                {erro}
                            </p>
                        )}

                        <Button type="submit" disabled={enviando}>
                            {enviando ? "Atualizando..." : "Salvar Alterações"}
                        </Button>
                    </form>

                    <div className="formulario-glass animacao-aparecer">
                        <h2 className="titulo-pagina">
                            Jogos da categoria
                        </h2>
                        {ehAdmin && (
                            <form onSubmit={vincularJogo} className="acoes-cartao">
                                <select 
                                    className="entrada-filtro"
                                    value={jogoSelecionado}
                                    onChange={(e) => definirJogoSelecionado(e.target.value)}
                                    disabled={salvandoVinculo}
                                >
                                    <option value="">
                                        Selecione um jogo para vincular...
                                    </option>
                                    {jogosDisponiveisParaVincular.map((jogo) => (
                                        <option key={jogo.id} value={jogo.id}>
                                            {jogo.nome}
                                        </option>
                                    ))}
                                </select>

                                <Button type="submit" disabled={salvandoVinculo || !jogoSelecionado}>
                                    {salvandoVinculo ? "Salvando..." : "Vincular Jogo"}
                                </Button>
                            </form>
                        )}

                        {erroVinculo && (
                            <p className="mensagem-erro">
                                {erroVinculo}
                            </p>
                        )}

                        {jogosVinculados.length === 0 ? (
                            <p>Nenhum jogo vinculado a esta categoria</p>
                        ) : (
                            <ul>
                                {jogosVinculados.map((jogo) => (
                                    <li key={jogo.id}>
                                        <span>{jogo.nome}</span>
                                        {ehAdmin && (
                                            <button
                                                type="button"
                                                className="botao-acao-vazado"
                                                disabled={salvandoVinculo}
                                                onClick={() => removerVinculo(jogo.id)}
                                            >
                                                Desvincular
                                            </button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
 } 
 