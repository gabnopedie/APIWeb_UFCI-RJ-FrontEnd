"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminOnly from "@/components/usuarios/AdminOnly";
import FormularioUsuario from "@/components/usuarios/FormularioUsuario";
import { criarUsuario } from "@/services/usuarioService";

function ConteudoNovoUsuario() {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function salvar(dados) {
    setErro("");
    setSalvando(true);

    try {
      await criarUsuario(dados);
      router.push("/usuarios");
    } catch (falha) {
      const mensagem = falha.response?.data?.message;
      setErro(
        Array.isArray(mensagem)
          ? mensagem.join(", ")
          : mensagem || "Não foi possível criar o usuário.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Criar usuário</h1>
        </header>
        <FormularioUsuario erro={erro} salvando={salvando} aoSalvar={salvar} />
      </div>
    </main>
  );
}

export default function NovoUsuarioPage() {
  return (
    <AdminOnly>
      <ConteudoNovoUsuario />
    </AdminOnly>
  );
}
