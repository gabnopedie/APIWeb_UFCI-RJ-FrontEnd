import api from '@/lib/api';

export async function listarCategorias(filtros = {}, ) {
    const params = {};

    if (filtros.page) {
        params.page = filtros.page;
    }

    if (filtros.limit) {
        params.limit = filtros.limit;
    }

    if (filtros.nome?.trim()) {
        params.nome = filtros.nome.trim();
    }

    const reposta = await api.get("/categories", {params},);
    const dados = reposta.data?.data ?? resposta.data;

    return Array.isArray(dados) ? dados : [];
}

export async function criarCategoria(dados,) {
    const reposta = await api.post("/categories", {nome: dados.nome,},);

    return reposta.data;
}

export async function atualizarCategoria(id, dados,) {
    const resposta = await api.patch(`/categories/${id}`, {nome: dados.nome,});

    return resposta.data;
}

export async function excluirCategoria(id,) {
    return api.delete(`/categories/${id}`);
}

