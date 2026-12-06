"use client";

import { useCallback, useEffect, useState } from "react";
import {
  excluirUsuario,
  listarUsuarios,
  alterarStatusUsuario,
} from "@/services/usuarioService";

export function useUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(1);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const resultado = await listarUsuarios({
        page: pagina,
        limit: 10,
        nome: busca.trim() || undefined,
      });
      setUsuarios(resultado.data);
      setPaginas(Math.max(resultado.meta.pages || 1, 1));
    } catch (falha) {
      setErro(
        falha.response?.data?.message || "Não foi possível carregar usuários.",
      );
    } finally {
      setCarregando(false);
    }
  }, [pagina, busca]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function remover(id) {
    setErro("");

    try {
      await excluirUsuario(id);

      if (usuarios.length === 1 && pagina > 1) {
        setPagina((atual) => atual - 1);
      } else {
        await carregar();
      }

      return true;
    } catch (falha) {
      const mensagem = falha.response?.data?.message;
      setErro(
        Array.isArray(mensagem)
          ? mensagem.join(", ")
          : mensagem || "Não foi possível excluir o usuário.",
      );
      return false;
    }
  }

  async function alterarStatus(id, ativo) {
    setErro("");

    try {
      const usuarioAtualizado = await alterarStatusUsuario(id, ativo);

      setUsuarios((atuais) =>
        atuais.map((usuario) =>
          usuario.id === id ? usuarioAtualizado : usuario,
        ),
      );

      return true;
    } catch (falha) {
      const mensagem = falha.response?.data?.message;
      setErro(
        Array.isArray(mensagem)
          ? mensagem.join(", ")
          : mensagem || "Não foi possível alterar o status do usuário.",
      );
      return false;
    }
  }

  return {
    usuarios,
    pagina,
    setPagina,
    paginas,
    busca,
    setBusca,
    carregando,
    erro,
    remover,
    alterarStatus,
  };
}
