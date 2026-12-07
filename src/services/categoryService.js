import api from "@/lib/api";

export async function listarCategorias(filtros = {}) {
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

    const resposta = await api.get("/categories", {params},);
    const dados = resposta.data?.data ?? resposta.data;

    return Array.isArray(dados) ? dados : [];
}

export async function buscarCategoriaPorId(id) {
    const resposta = await api.get(`/categories/${id}`);
    
    return resposta.data;
}

export async function criarCategoria(dados) {
    const resposta = await api.post("/categories", {nome: dados.nome,},);

    return resposta.data;
}

export async function atualizarCategoria(id, dados,) {
    const resposta = await api.patch(`/categories/${id}`, {nome: dados.nome,});

    return resposta.data;
}

export async function excluirCategoria(id,) {
    return api.delete(`/categories/${id}`);
}

export async function listarJogosDaCategoria(idCategoria, filtros = {}) {
    const params = {};

    if(filtros.page) { params.page = filtros.page; }
    if(filtros.limit) { params.limit = filtros.limit; }
    if(filtros.nome?.trim()) { params.nome = filtros.nome.trim(); }
    if(typeof filtros.ativo === "boolean") { params.ativo = filtros.ativo; }

    const resposta = await api.get(`/categories/${idCategoria}/games`, {params});
    const dados = resposta.data?.data ?? resposta.data;

    if(!Array.isArray(dados)) {
        return [];
    }

    return dados.map((item) => item.jogo ?? item);
}

export async function listarJogosDisponiveisDaCategoria(idCategoria, filtros = {}) {
    const params = {};

    if(filtros.page) { params.page = filtros.page; }
    if(filtros.limit) { params.limit = filtros.limit; }
    if(filtros.nome?.trim()) { params.nome = filtros.nome.trim(); }
    if(typeof filtros.ativo === "boolean") { params.ativo = filtros.ativo; }

    const resposta = await api.get(`/categories/${idCategoria}/games/available`, {params});
    const dados = resposta.data?.data ?? resposta.data;

    if(!Array.isArray(dados)) {
        return [];
    }

    return dados.map((item) => item.jogo ?? item);

}

export async function associarJogoACategoria(idCategoria, idJogo) {
    const resposta = await api.post("/categories/games", {
        id_categoria: Number(idCategoria),
        id_jogo: Number(idJogo),
    });

    return resposta.data;
}

export async function desassociarJogoDaCategoria(idCategoria, idJogo) {
    const resposta = await api.delete("/categories/games", {
        data: {
            id_categoria: Number(idCategoria),
            id_jogo: Number(idJogo),
        },
    });

    return resposta.data;
} 