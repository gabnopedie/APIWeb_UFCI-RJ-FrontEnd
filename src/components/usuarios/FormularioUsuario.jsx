"use client";

import { useState } from "react";

export default function FormularioUsuario({
  usuario,
  erro,
  salvando,
  aoSalvar,
}) {
  const [nome, setNome] = useState(usuario?.nome || "");
  const [email, setEmail] = useState(usuario?.email || "");
  const [cpf, setCpf] = useState(usuario?.cpf || "");
  const [telefone, setTelefone] = useState(usuario?.telefone || "");
  const [role, setRole] = useState(usuario?.role || "USER");
  const [senha, setSenha] = useState("");

  function enviar(evento) {
    evento.preventDefault();

    const dados = { nome, email, cpf, telefone, role };
    if (senha) dados.senha = senha;
    aoSalvar(dados);
  }

  return (
    <form className="formulario-glass" onSubmit={enviar}>
      <label className="grupo-formulario">
        <span className="rotulo-padrao">Nome</span>
        <input
          className="input-padrao"
          required
          maxLength={100}
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
        />
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">E-mail</span>
        <input
          className="input-padrao"
          type="email"
          required
          maxLength={150}
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
        />
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">CPF (11 dígitos)</span>
        <input
          className="input-padrao"
          required
          inputMode="numeric"
          value={cpf}
          onChange={(evento) => setCpf(evento.target.value)}
        />
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">Telefone</span>
        <input
          className="input-padrao"
          value={telefone}
          onChange={(evento) => setTelefone(evento.target.value)}
        />
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">Perfil</span>
        <select
          className="input-padrao"
          value={role}
          onChange={(evento) => setRole(evento.target.value)}
        >
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">
          Senha {usuario ? "(deixe em branco para manter)" : ""}
        </span>
        <input
          className="input-padrao"
          type="password"
          required={!usuario}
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

      <button className="botao-primario" type="submit" disabled={salvando}>
        {salvando ? "Salvando..." : "Salvar usuário"}
      </button>
    </form>
  );
}
