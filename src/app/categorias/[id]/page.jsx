"use client";

import { use } from "react";
import Link from "next/link";
import { 
    useEffect,
    useState,
} from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { 
    buscarCategoriaPorId,
    atualizarCategoria,
 } from "@/services/categoryService";
import { useAuth } from "@/contexts/AuthContext";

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

 export default function EditarCategoria({
    params,
 }) {
    const { id } = use(params);
    const roteador = useRouter();
    const { usuario } = useAuth();

    const [nome, definirNome] = useState("");
    const [erro, definirErro] = useState("");
    const [carregando, definirCarregando] = useState(true);
    const [enviando, definirEnviando] = useState(false);

    useEffect(() => {
        if(usuario && usuario.role !== "ADMIN") {
            roteador.push("/categorias");
        }
    }, [
        usuario,
        roteador,
    ]);

    async function carregarCategoria() {
        try {
            const categoria = await buscarCategoriaPorId(id);
            
            definirNome(categoria.nome);
        } catch {
            definirErro("Não foi possível carregar a categoria.");
        } finally {
            definirCarregando(false);
        }
    }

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

    if (carregando) {
        return (
            <main className="recipiente">
                Carregando categoria...
            </main>
        );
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
                </section>
            </div>
        </main>
    );
 } 
 