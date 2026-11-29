"use client";

import { useRouter } from "next/navigation";
import FormularioJogo from "@/components/jogos/FormularioJogo";
import { useJogo } from "@/hooks/useJogo";

export default function NovoJogoPage() {
  const router = useRouter();
  const { salvando, erro, salvar } = useJogo();

  async function submeter(dados) {
    if (await salvar(dados)) router.push("/jogos");
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Cadastrar jogo</h1>
        </header>
        <FormularioJogo salvando={salvando} erro={erro} aoSalvar={submeter} />
      </div>
    </main>
  );
}
