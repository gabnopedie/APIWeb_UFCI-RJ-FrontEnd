"use client";

import { useParams, useRouter } from "next/navigation";
import FormularioJogo from "@/components/jogos/FormularioJogo";
import { useJogo } from "@/hooks/useJogo";

export default function EditarJogoPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;
  const { jogo, carregando, salvando, erro, salvar } = useJogo(id);

  async function submeter(dados) {
    if (await salvar(dados)) router.push("/jogos");
  }

  if (carregando) {
    return <main className="recipiente">Carregando jogo...</main>;
  }

  if (!jogo) {
    return (
      <main className="recipiente">
        <p className="mensagem-erro" role="alert">
          {erro?.message || "Jogo não encontrado."}
          {erro?.status ? ` (status ${erro.status})` : ""}
        </p>
      </main>
    );
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Editar jogo</h1>
        </header>
        <FormularioJogo
          jogo={jogo}
          salvando={salvando}
          erro={erro}
          aoSalvar={submeter}
        />
      </div>
    </main>
  );
}
