"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/Input";
import Button from "@/components/Button";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { salvarLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);

    try {
      const baseURL =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const resposta = await fetch(`${baseURL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });

      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        const mensagem = dados.message;
        throw new Error(
          Array.isArray(mensagem)
            ? mensagem.join(", ")
            : mensagem || `Falha no login (status ${resposta.status}).`,
        );
      }

      if (!dados.access_token) {
        throw new Error("A API não retornou o token de acesso.");
      }

      salvarLogin(dados.access_token, dados.usuario || null);
      router.replace("/");
    } catch (falha) {
      setErro(falha?.message || "Não foi possível conectar à API.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="recipiente">
      <header className="cabecalho-glass">
        <h1 className="titulo-pagina">Sistema de Aluguel de Jogos</h1>
      </header>

      <form className="formulario-glass" onSubmit={entrar}>
        <h2>Login</h2>

        <Input
          label="E-mail"
          type="email"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          required
        />

        <Input
          label="Senha"
          type="password"
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          required
        />

        {erro && (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        )}

        <Button type="submit" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </main>
  );
}
