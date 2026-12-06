import api from "@/lib/api";
import {
  mapearUsuarioParaApi,
  mapearUsuarioParaTela,
} from "@/data/usuarioData";

export async function listarUsuarios(params = {}) {
  const resposta = await api.get("/users", { params });
  const corpo = resposta.data;

  return {
    data: Array.isArray(corpo?.data)
      ? corpo.data.map(mapearUsuarioParaTela)
      : [],
    meta: corpo?.meta ?? { page: 1, limit: 10, total: 0, pages: 0 },
  };
}

export async function buscarUsuario(id) {
  const resposta = await api.get(`/users/${id}`);
  return mapearUsuarioParaTela(resposta.data);
}

export async function criarUsuario(dados) {
  const resposta = await api.post("/users", mapearUsuarioParaApi(dados));
  return mapearUsuarioParaTela(resposta.data);
}

export async function atualizarUsuario(id, dados) {
  const resposta = await api.patch(`/users/${id}`, mapearUsuarioParaApi(dados));
  return mapearUsuarioParaTela(resposta.data);
}

export async function excluirUsuario(id) {
  return api.delete(`/users/${id}`);
}

export async function atualizarMinhaConta(dados) {
  const resposta = await api.patch("/users/me", mapearUsuarioParaApi(dados));
  return mapearUsuarioParaTela(resposta.data);
}

export async function alterarStatusUsuario(id, ativo) {
  const acao = ativo ? "activate" : "deactivate";
  const resposta = await api.patch(`/users/${id}/${acao}`);
  return mapearUsuarioParaTela(resposta.data);
}
