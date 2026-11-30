import api from "@/lib/api";
import {
  mapearAluguelParaApi,
  mapearAluguelParaTela,
} from "@/data/aluguelData";

function mapearResposta(resposta) {
  const dados = resposta.data?.data ?? resposta.data;
  return Array.isArray(dados) ? dados.map(mapearAluguelParaTela) : mapearAluguelParaTela(dados);
}

export async function listarAlugueis(filtros = {}) {
  const params = {};
  for (const campo of ["page", "limit"]) {
    const valor = Number(filtros[campo]);
    if (Number.isInteger(valor) && valor > 0) {
      params[campo] = valor;
    }
  }
  if (["ATIVO", "DEVOLVIDO", "ATRASADO", "CANCELADO"].includes(filtros.status)) {
    params.status = filtros.status;
  }

  const resposta = await api.get("/rentals", { params });
  const dados = resposta.data?.data ?? resposta.data;
  return Array.isArray(dados) ? dados.map(mapearAluguelParaTela) : [];
}

export async function listarAlugueisDoUsuario(usuarioId) {
  const resposta = await api.get(`/rentals/user/${usuarioId}`);
  const dados = resposta.data?.data ?? resposta.data;
  return Array.isArray(dados) ? dados.map(mapearAluguelParaTela) : [];
}

export async function buscarAluguelPorId(id) {
  const resposta = await api.get(`/rentals/${id}`);
  return mapearResposta(resposta);
}

export async function criarAluguel(dados) {
  const carga = {
    id_usuario: dados.id_usuario,
    id_jogo: dados.id_jogo,
    quantidade: dados.quantidade,
    data_prevista_devolucao: dados.data_prevista_devolucao,
  };
  if (dados.local !== undefined && dados.local !== null && dados.local !== "") {
    carga.local = dados.local;
  }
  if (typeof dados.observacoes === "string" && dados.observacoes.trim()) {
    carga.observacoes = dados.observacoes;
  }

  const resposta = await api.post("/rentals", mapearAluguelParaApi(carga));
  return mapearResposta(resposta);
}

export async function estenderAluguel(id, dados) {
  const dias = Number(dados?.dias);
  if (!Number.isInteger(dias) || dias < 1 || dias > 90) {
    throw new Error("A prorrogação deve ser de 1 a 90 dias inteiros.");
  }

  const resposta = await api.patch(`/rentals/${id}/extend`, { dias });
  return mapearResposta(resposta);
}

export async function excluirAluguel(id) {
  return api.delete(`/rentals/${id}`);
}
