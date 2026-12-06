"use client";

import { useState } from "react";
import { atualizarMinhaConta } from "@/services/usuarioService";

export default function MinhaContaPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar(evento) {
    evento.preventDefault();
    setErro("");
    setMensagem("");

    const dados = {};
    if (email.trim()) dados.email = email.trim();
    if (senha) dados.senha = senha;

    setSalvando(true);

    try {
      await atualizarMinhaConta(dados);
      setMensagem("Dados atualizados.");
      setEmail("");
      setSenha("");
    } catch (falha) {
      const apiMessage = falha.response?.data?.message;
      setErro(
        Array.isArray(apiMessage)
          ? apiMessage.join(", ")
          : apiMessage || "Não foi possível atualizar seus dados.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Minha conta</h1>
        </header>

        <form className="formulario-glass" onSubmit={salvar}>
          <label className="grupo-formulario">
            <span className="rotulo-padrao">Novo e-mail (opcional)</span>
            <input
              className="input-padrao"
              type="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
            />
          </label>

          <label className="grupo-formulario">
            <span className="rotulo-padrao">Nova senha (opcional)</span>
            <input
              className="input-padrao"
              type="password"
              minLength={8}
              maxLength={255}
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
            />
          </label>

          {erro && (
            <p className="mensagem-erro" role="alert">
              {erro}
            </p>
          )}
          {mensagem && <p role="status">{mensagem}</p>}

          <button className="botao-primario" type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Atualizar meus dados"}
          </button>
        </form>
      </div>
    </main>
  );
}
