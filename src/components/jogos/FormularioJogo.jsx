"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const vazio = {
  nome: "",
  descricao: "",
  valor_diaria: "",
  quantidade_total: "",
  ano_lancamento: "",
  numero_jogadores_min: "",
  numero_jogadores_max: "",
  idade_minima: "",
  duracao_minutos: "",
  complexidade: "",
};

const campos = [
  { chave: "nome", rotulo: "Nome", tipo: "text", obrigatorio: true, max: 150 },
  {
    chave: "valor_diaria",
    rotulo: "Valor da diária (R$)",
    tipo: "number",
    obrigatorio: true,
    min: "0.01",
    step: "0.01",
  },
  {
    chave: "quantidade_total",
    rotulo: "Quantidade total",
    tipo: "number",
    obrigatorio: true,
    min: "1",
    step: "1",
  },
  {
    chave: "ano_lancamento",
    rotulo: "Ano de lançamento",
    tipo: "number",
    min: "1901",
    max: "2155",
    step: "1",
  },
  {
    chave: "numero_jogadores_min",
    rotulo: "Mínimo de jogadores",
    tipo: "number",
    min: "1",
    step: "1",
  },
  {
    chave: "numero_jogadores_max",
    rotulo: "Máximo de jogadores",
    tipo: "number",
    min: "1",
    step: "1",
  },
  {
    chave: "idade_minima",
    rotulo: "Idade mínima",
    tipo: "number",
    min: "0",
    step: "1",
  },
  {
    chave: "duracao_minutos",
    rotulo: "Duração (minutos)",
    tipo: "number",
    min: "1",
    step: "1",
  },
  {
    chave: "complexidade",
    rotulo: "Complexidade (1 a 5)",
    tipo: "number",
    min: "1",
    max: "5",
    step: "1",
  },
];

export default function FormularioJogo({
  jogo,
  salvando = false,
  erro,
  aoSalvar,
}) {
  const [formulario, setFormulario] = useState(vazio);
  const [erroValidacao, setErroValidacao] = useState("");

  useEffect(() => {
    const valores = { ...vazio };
    for (const campo of Object.keys(vazio)) {
      const valor = jogo?.[campo];
      valores[campo] =
        valor === null || valor === undefined ? "" : String(valor);
    }
    setFormulario(valores);
  }, [jogo]);

  function atualizar(campo, valor) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  function submeter(evento) {
    evento.preventDefault();
    setErroValidacao("");

    const minimo =
      formulario.numero_jogadores_min === ""
        ? 1
        : Number(formulario.numero_jogadores_min);
    const maximo =
      formulario.numero_jogadores_max === ""
        ? 4
        : Number(formulario.numero_jogadores_max);

    if (minimo > maximo) {
      setErroValidacao(
        "O mínimo de jogadores não pode ser maior que o máximo.",
      );
      return;
    }

    aoSalvar(formulario);
  }

  return (
    <form className="formulario-glass" onSubmit={submeter}>
      <div className="linha-grade">
        {campos.map((campo) => (
          <label className="grupo-formulario" key={campo.chave}>
            <span className="rotulo-padrao">
              {campo.rotulo}
              {campo.obrigatorio ? " *" : ""}
            </span>
            <input
              className="input-padrao"
              type={campo.tipo}
              value={formulario[campo.chave]}
              required={campo.obrigatorio}
              min={campo.min}
              max={campo.max}
              step={campo.step}
              maxLength={campo.max}
              onChange={(evento) => atualizar(campo.chave, evento.target.value)}
            />
          </label>
        ))}
      </div>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">Descrição</span>
        <textarea
          className="input-padrao area-texto"
          maxLength="5000"
          value={formulario.descricao}
          onChange={(evento) => atualizar("descricao", evento.target.value)}
        />
      </label>

      {(erroValidacao || erro?.message) && (
        <p className="mensagem-erro" role="alert">
          {erroValidacao || erro.message}
          {erro?.status ? ` (status ${erro.status})` : ""}
        </p>
      )}

      <div className="acoes-cartao">
        <Link className="botao-acao-vazado" href="/jogos">
          Cancelar
        </Link>
        <button className="botao-primario" type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar jogo"}
        </button>
      </div>
    </form>
  );
}
