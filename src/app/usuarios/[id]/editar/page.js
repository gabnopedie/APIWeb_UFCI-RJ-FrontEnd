"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AdminOnly from "@/components/usuarios/AdminOnly";
import FormularioUsuario from "@/components/usuarios/FormularioUsuario";
import { atualizarUsuario, buscarUsuario } from "@/services/usuarioService";

function ConteudoEditarUsuario() {
  const { id } = useParams();
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    buscarUsuario(id)
      .then(setUsuario)
      .catch((falha) => {
        setErro(
          falha.response?.data?.message ||
            "Não foi possível carregar o usuário.",
        );
      });
  }, [id]);

  async function salvar(dados) {
    setErro("");
    setSalvando(true);

    try {
      await atualizarUsuario(id, dados);
      router.push("/usuarios");
    } catch (falha) {
      const mensagem = falha.response?.data?.message;
      setErro(
        Array.isArray(mensagem)
          ? mensagem.join(", ")
          : mensagem || "Não foi possível atualizar o usuário.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Editar usuário</h1>
        </header>

        {!usuario && !erro && <p>Carregando usuário...</p>}
        {erro && (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        )}

        {usuario && (
          <FormularioUsuario
            key={usuario.id}
            usuario={usuario}
            erro={erro}
            salvando={salvando}
            aoSalvar={salvar}
          />
        )}
      </div>
    </main>
  );
}

export default function EditarUsuarioPage() {
  return (
    <AdminOnly>
      <ConteudoEditarUsuario />
    </AdminOnly>
  );
}
