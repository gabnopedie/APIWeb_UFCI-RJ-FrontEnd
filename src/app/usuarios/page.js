"use client";

import { useState } from "react";
import Link from "next/link";
import EstadoVazio from "@/components/EstadoVazio";
import AdminOnly from "@/components/usuarios/AdminOnly";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useUsuarios } from "@/hooks/useUsuarios";

function ConteudoUsuarios() {
  const {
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
  } = useUsuarios();
  const [selecionado, setSelecionado] = useState(null);

  async function confirmarExclusao() {
    if (!selecionado) return;
    if (await remover(selecionado.id)) setSelecionado(null);
  }

  return (
    <main className="recipiente">
      <div className="sobreposicao-conteudo">
        <header className="cabecalho-glass">
          <h1 className="titulo-pagina">Usuários</h1>
          <Link className="botao-novo" href="/usuarios/novo">
            Criar usuário
          </Link>
        </header>

        <section className="area-filtros-glass">
          <label className="grupo-formulario">
            <span className="rotulo-padrao">Buscar por nome</span>
            <input
              className="input-padrao"
              value={busca}
              onChange={(evento) => {
                setBusca(evento.target.value);
                setPagina(1);
              }}
            />
          </label>
        </section>

        <section className="tabela-glass">
          {carregando && <p>Carregando usuários...</p>}
          {erro && (
            <p className="mensagem-erro" role="alert">
              {erro}
            </p>
          )}
          {!carregando && !erro && usuarios.length === 0 && (
            <EstadoVazio
              emoji={busca.trim() ? "🔍" : "👥"}
              titulo={
                busca.trim()
                  ? "Nenhum usuário encontrado"
                  : "Nenhum usuário cadastrado"
              }
              descricao={
                busca.trim()
                  ? "Tente buscar por outro nome."
                  : "Cadastre um usuário para começar."
              }
              {...(!busca.trim() && {
                textoBotao: "Criar usuário",
                href: "/usuarios/novo",
              })}
            />
          )}

          {!carregando && !erro && usuarios.length > 0 && (
            <div className="tabela-rolagem">
              <table>
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Perfil</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => (
                    <tr key={usuario.id}>
                      <td>{usuario.nome}</td>
                      <td>{usuario.email}</td>
                      <td>{usuario.role}</td>
                      <td>{usuario.ativo ? "Ativo" : "Inativo"}</td>
                      <td>
                        <div className="acoes-cartao">
                          <Link
                            className="botao-acao-vazado"
                            href={`/usuarios/${usuario.id}/editar`}
                          >
                            Editar
                          </Link>
                          <button
                            className="botao-acao-vazado"
                            type="button"
                            onClick={() => setSelecionado(usuario)}
                          >
                            Excluir
                          </button>
                          <button
                            className="botao-acao-vazado"
                            type="button"
                            onClick={() =>
                              alterarStatus(usuario.id, !usuario.ativo)
                            }
                          >
                            {usuario.ativo ? "Desativar" : "Ativar"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="paginacao-glass">
            <button
              className="botao-acao-vazado"
              type="button"
              disabled={pagina <= 1}
              onClick={() => setPagina((atual) => atual - 1)}
            >
              Anterior
            </button>
            <span>
              Página {pagina} de {paginas}
            </span>
            <button
              className="botao-acao-vazado"
              type="button"
              disabled={pagina >= paginas}
              onClick={() => setPagina((atual) => atual + 1)}
            >
              Próxima
            </button>
          </div>
        </section>

        <ConfirmDialog
          aberto={Boolean(selecionado)}
          titulo="Excluir usuário"
          mensagem={
            selecionado ? `Confirma a exclusão de ${selecionado.nome}?` : ""
          }
          aoConfirmar={confirmarExclusao}
          aoCancelar={() => setSelecionado(null)}
        />
      </div>
    </main>
  );
}

export default function UsuariosPage() {
  return (
    <AdminOnly>
      <ConteudoUsuarios />
    </AdminOnly>
  );
}
