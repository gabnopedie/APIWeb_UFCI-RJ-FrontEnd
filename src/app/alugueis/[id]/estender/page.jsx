"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Input from "../../../../components/Input";
import Button from "../../../../components/Button";
import { estenderAluguel } from "../../../../services/aluguelService";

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

export default function EstenderAluguel({ params }) {
  const { id } = use(params);
  const roteador = useRouter();
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  const [dias, definirDias] = useState(7);
  const [erro, definirErro] = useState("");
  const [enviando, definirEnviando] = useState(false);

  function validarFormulario() {
    const quantidadeDias = Number(dias);
    if (!dias || Number.isNaN(quantidadeDias)) {
      return "Informe a quantidade de dias adicionais.";
    }
    if (
      !Number.isInteger(quantidadeDias) ||
      quantidadeDias < 1 ||
      quantidadeDias > 90
    ) {
      return "A prorrogação deve ser de 1 a 90 dias.";
    }
    return "";
  }

  async function submeterFormulario(evento) {
    evento.preventDefault();
    if (!isAdmin) return;
    const mensagemValidacao = validarFormulario();
    definirErro(mensagemValidacao);
    if (mensagemValidacao) {
      return;
    }

    definirEnviando(true);
    try {
      await estenderAluguel(id, { dias: Number(dias) });
      roteador.push("/alugueis");
    } catch (erroApi) {
      definirErro(
        mensagemDaApi(erroApi, "Não foi possível prorrogar este aluguel."),
      );
    } finally {
      definirEnviando(false);
    }
  }

  if (carregandoAuth) {
    return <main className="recipiente">Verificando permissões...</main>;
  }

  if (!isAdmin) {
    return (
      <main className="recipiente">
        <p className="mensagem-erro" role="alert">
          Acesso restrito. Apenas administradores podem prorrogar aluguéis.
        </p>
      </main>
    );
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass cabecalho-modulo">
          <div className="textos-cabecalho-modulo">
            <Link className="link-voltar" href="/alugueis">
              &#8592; Cancelar
            </Link>
            <h1 className="titulo-pagina">Prorrogar contrato nº {id}</h1>
          </div>
        </header>

        <section className="conteudo-modulo">
          <form
            className="formulario-glass formulario-estender"
            onSubmit={submeterFormulario}
          >
            <Input
              label="Dias adicionais (1 a 90) *"
              type="number"
              min="1"
              max="90"
              value={dias}
              onChange={(evento) => definirDias(evento.target.value)}
              required
            />

            {erro && <p className="mensagem-erro">{erro}</p>}
            <Button type="submit" disabled={enviando}>
              {enviando ? "Enviando solicitação..." : "Confirmar prorrogação"}
            </Button>
          </form>
        </section>
      </div>
    </main>
  );
}
