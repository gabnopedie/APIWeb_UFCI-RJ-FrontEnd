import api from "@/lib/api";
import { mapearJogoParaApi, mapearJogoParaTela } from "@/data/jogoData";

function desembrulhar(resposta) {
  return resposta?.data?.data ?? resposta?.data;
}

function mensagemDaApi(erro) {
  const mensagem = erro?.response?.data?.message ?? erro?.message;
  return Array.isArray(mensagem)
    ? mensagem.join(", ")
    : mensagem || "Não foi possível concluir a operação.";
}

export async function listarJogos(filtros = {}) {
  const params = Object.fromEntries(
    Object.entries(filtros).filter(
      ([, valor]) => valor !== "" && valor !== undefined && valor !== null,
    ),
  );

  try {
    const resposta = await api.get("/games", { params });
    const corpo = resposta.data;
    const dados = corpo?.data ?? corpo;

    return {
      data: Array.isArray(dados) ? dados.map(mapearJogoParaTela) : [],
      meta: corpo?.meta ?? { page: 1, limit: 10, total: 0, pages: 0 },
    };
  } catch (erro) {
    erro.message = mensagemDaApi(erro);
    throw erro;
  }
}

export async function buscarJogo(id) {
  try {
    const resposta = await api.get(`/games/${id}`);
    return mapearJogoParaTela(desembrulhar(resposta));
  } catch (erro) {
    erro.message = mensagemDaApi(erro);
    throw erro;
  }
}

export async function criarJogo(dados) {
  try {
    const resposta = await api.post("/games", mapearJogoParaApi(dados));
    return mapearJogoParaTela(desembrulhar(resposta));
  } catch (erro) {
    erro.message = mensagemDaApi(erro);
    throw erro;
  }
}

export async function atualizarJogo(id, dados) {
  try {
    const resposta = await api.patch(
      `/games/${id}`,
      mapearJogoParaApi(dados, true),
    );
    return mapearJogoParaTela(desembrulhar(resposta));
  } catch (erro) {
    erro.message = mensagemDaApi(erro);
    throw erro;
  }
}

export async function excluirJogo(id) {
  try {
    return await api.delete(`/games/${id}`);
  } catch (erro) {
    erro.message = mensagemDaApi(erro);
    throw erro;
  }
}

export async function alterarAtivoJogo(id, ativo) {
  try {
    const acao = ativo ? "activate" : "deactivate";
    const resposta = await api.patch(`/games/${id}/${acao}`);
    return mapearJogoParaTela(desembrulhar(resposta));
  } catch (erro) {
    erro.message = mensagemDaApi(erro);
    throw erro;
  }
}
