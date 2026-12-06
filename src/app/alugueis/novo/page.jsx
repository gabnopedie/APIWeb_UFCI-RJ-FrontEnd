"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import { criarAluguel } from "../../../services/aluguelService";

function dataHoje() {
  const data = new Date();
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function dataMaxima() {
  const data = new Date();
  data.setFullYear(data.getFullYear() + 1);
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function dataDevolucaoValida(valor) {
  if (typeof valor !== "string") {
    return false;
  }
  const correspondencia = valor.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!correspondencia) {
    return false;
  }
  const ano = Number(correspondencia[1]);
  const mes = Number(correspondencia[2]);
  const dia = Number(correspondencia[3]);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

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

export default function NovoAluguel() {
  const roteador = useRouter();
  const { usuario, carregandoAuth } = useAuth();
  const isAdmin = usuario?.role === "ADMIN";
  const [erro, definirErro] = useState("");
  const [enviando, definirEnviando] = useState(false);
  const [dados, definirDados] = useState({
    id_usuario: "",
    id_jogo: "",
    quantidade: 1,
    data_prevista_devolucao: "",
    local: false,
    observacoes: "",
  });

  function atualizarCampo(campo, valor) {
    definirDados((anteriores) => ({ ...anteriores, [campo]: valor }));
  }

  function validarFormulario() {
    if (!dados.id_usuario || !dados.id_jogo || !dados.quantidade) {
      return "Preencha todos os campos obrigatórios.";
    }
    if (
      Number(dados.id_usuario) <= 0 ||
      Number(dados.id_jogo) <= 0 ||
      Number(dados.quantidade) <= 0
    ) {
      return "IDs e quantidade devem ser maiores que zero.";
    }
    const dataDevolucao = dados.data_prevista_devolucao;
    if (
      !dataDevolucaoValida(dataDevolucao) ||
      dataDevolucao < dataHoje() ||
      dataDevolucao > dataMaxima()
    ) {
      return "Informe uma data de devolução válida a partir de hoje.";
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
      await criarAluguel({
        ...dados,
        data_prevista_devolucao: new Date(
          `${dados.data_prevista_devolucao}T00:00:00`,
        ).toISOString(),
      });
      roteador.push("/alugueis");
    } catch (erroApi) {
      definirErro(
        mensagemDaApi(erroApi, "Não foi possível registrar este aluguel."),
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
          Acesso restrito. Apenas administradores podem criar aluguéis.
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
              &#8592; Cancelar operação
            </Link>
            <h1 className="titulo-pagina">Formalizar contrato</h1>
          </div>
        </header>

        <section className="conteudo-modulo">
          <form
            className="formulario-glass"
            onSubmit={submeterFormulario}
            onInvalidCapture={(evento) => {
              if (evento.target.type === "date") {
                definirErro(
                  "Informe uma data de devolução válida a partir de hoje.",
                );
              }
            }}
          >
            <div className="linha-grade">
              <Input
                label="ID do cliente *"
                type="number"
                min="1"
                value={dados.id_usuario}
                onChange={(evento) =>
                  atualizarCampo("id_usuario", evento.target.value)
                }
                required
              />
              <Input
                label="ID do jogo *"
                type="number"
                min="1"
                value={dados.id_jogo}
                onChange={(evento) =>
                  atualizarCampo("id_jogo", evento.target.value)
                }
                required
              />
            </div>

            <div className="linha-grade">
              <Input
                label="Quantidade *"
                type="number"
                min="1"
                value={dados.quantidade}
                onChange={(evento) =>
                  atualizarCampo("quantidade", evento.target.value)
                }
                required
              />
            </div>

            <Input
              label="Devolução prevista *"
              type="date"
              min={dataHoje()}
              max={dataMaxima()}
              value={dados.data_prevista_devolucao}
              onChange={(evento) =>
                atualizarCampo("data_prevista_devolucao", evento.target.value)
              }
              required
            />

            <label className="rotulo-checkbox">
              <input
                className="checkbox-padrao"
                type="checkbox"
                checked={dados.local}
                onChange={(evento) =>
                  atualizarCampo("local", evento.target.checked)
                }
              />
              Uso exclusivo nas dependências (local)
            </label>

            <div className="grupo-formulario">
              <label className="rotulo-padrao" htmlFor="observacoes">
                Observações do contrato
              </label>
              <textarea
                className="input-padrao area-texto"
                id="observacoes"
                maxLength={5000}
                value={dados.observacoes}
                onChange={(evento) =>
                  atualizarCampo("observacoes", evento.target.value)
                }
              />
            </div>

            {erro && <p className="mensagem-erro">{erro}</p>}
            <Button type="submit" disabled={enviando}>
              {enviando ? "Emitindo contrato..." : "Emitir contrato"}
            </Button>
          </form>
        </section>
      </div>
    </main>
  );
}
