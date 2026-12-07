"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Input from '@/components/Input';
import Button from '@/components/Button';
import { criarCategoria } from '@/services/categoryService';
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

function mensagemDaApi(erroApi, alternativa) {
    const mensagem = erroApi.response?.data?.message;

    if( typeof mensagem === "string" && mensagem.trim()) {
        return mensagem;
    }

    if (Array.isArray(mensagem) && mensagem.length) {
        return mensagem.join(" ");
    }

    return alternativa;
}

export default function NovaCategoria() {
    const roteador = useRouter();
    const { usuario } = useAuth();

    const [nome, definirNome] = useState("");
    const [erro, definirErro] = useState("");
    const [enviando, definirEnviando] = useState(false);

    useEffect(() => {
        if(usuario && usuario.role !== "ADMIN") {
            roteador.push("/categorias");
        }
    }, [
        usuario,
        roteador,
    ]);
    
    async function submeterFormulario(evento) {
        evento.preventDefault();

        if (!nome.trim()) {
            definirErro("informe o nome da categoria.");
            return;
        }

        definirErro("");

        try {
            definirEnviando(true);

            await criarCategoria({
                nome: nome.trim(),
            });

            roteador.push("/categorias");
        } catch (erroApi) {
            definirErro(mensagemDaApi(
                erroApi, "Não foi possível criar a categoria."
            ));
        } finally {
            definirEnviando(false);
        }
    }

    return (
        <main className="recipiente">
            <div className="sobreposicao-conteudo">

                <header className="cabecalho-glass cabecalho-modulo animacao-subir">
                    <div className="textos-cabecalho-modulo">
                        <Link href="/categorias" className="link-voltar">
                           ← Voltar
                        </Link>

                        <h1 className="titulo-pagina">
                            Nova Categoria
                        </h1>
                    </div>
                </header>

                <section className="conteudo-modulo">
                    <form
                        className="formulario-glass animacao-aparecer"
                        onSubmit={submeterFormulario}
                    >
                        <Input
                            label={"Nome da Categoria *"}
                            value={nome}
                            onChange={(evento) => definirNome(evento.target.value)}
                            required
                        />

                        {erro && (
                            <p className="mensagem-erro">
                                {erro}
                            </p>
                        )}

                        <Button type="submit" disabled={enviando}>
                            {enviando ? "Salvando..." : "Salvar Categoria"}
                        </Button>
                    </form>
                </section>
            </div>
        </main>
    );
}