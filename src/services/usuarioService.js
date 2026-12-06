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
