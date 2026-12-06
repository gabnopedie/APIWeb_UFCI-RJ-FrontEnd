"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Input from "@/components/Input";
import Button from "@/components/Button";
import { useAuth } from "@/contexts/AuthContext";

function mensagemDaApi(dados, status) {
  const mensagem = dados?.message;

  if(typeof mensagem === "string") {
    return mensagem;
  }

  if(Array.isArray(mensagem)) {
    return mensagem.join(" ");
  }

  return `Falha no login (status ${status}).`;
}

export default function LoginPage() {
  const router = useRouter();

  const { salvarLogin }  = useAuth();
  
  const [email, definirEmail] = useState("");
  const [senha, definirSenha] = useState("");

  const [erro, definirErro] = useState("");
  const [enviando, definirEnviando] = useState("");

  async function entrar(evento) {
    evento.preventDefault();

    definirErro("");
    definirEnviando(true);

    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

      const resposta = await fetch(
        `${baseURL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            senha,
          }),
        },
      );

      const dados = await resposta.json();

      if(!resposta.ok) {
        throw new Error(
          mensagemDaApi(
            dados,
            resposta.status,
          ),
        );
      }

      salvarLogin(
        dados.access_token,
        dados.usuario,
      );

      router.replace("/");
    } catch (erroApi) {
      definirErro(
        erroApi.message || "Não foi possível conectar à API.",
      );
    } finally { 
      definirEnviando(false);
     }
  }

  return (
    <main className = "pagina-login">
      <section className = "painel-auth">
        <div className = "hero-auth">
          <span className = "subtitulo-auth">
            Programação Web - UFCI-RJ
          </span>

          <h1 className = "titulo-auth">
            Sistema de Aluguel de Jogos de Tabuleiro
          </h1>

          <p className = "descricao-auth">
            Acesse sua conta para gerenciar usuários, jogos, categorias, avaliações, pagamentos e contratos de aluguel.
          </p>

          <div className = "linha-decorativa" />
        </div>

          <form onSubmit = {entrar} className = "formulario-glass formulario-auth">
            <div className = "cabecalho-auth">
              <h2>Acessar sistema</h2>

              <span>
                Informe suas credenciais
              </span>
            </div>

            <Input label = "E-mail" type = "email" value = {email} onChange = {(evento) => definirEmail(evento.target.value,)} required />

            <Input label = "Senha" type = "password" value = {senha} onChange= {(evento) => definirSenha(evento.target.value,)} required />

            {erro && (
              <p className = "mensagem-erro" role = "alert">
                {erro}
              </p>
            )}

            <Button type = "submit" disabled = {enviando}> 
              {enviando ? "Autenticando..." : "Entrar"}
            </Button>
          </form>
      </section>
    </main>
  )
}

