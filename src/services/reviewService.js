import api from "@/lib/api";

export async function listarAvaliacoes(filtros = {}) {
    const params = {};
    
    if(filtros.page) {
        params.page = filtros.page;
    }

    if(filtros.limit) {
        params.limit = filtros.limit;
    }

    if(filtros.id_jogo) {
        params.id_jogo = filtros.id_jogo;
    }

    if(filtros.nota) {
        params.nota = filtros.nota;
    }

    const resposta = await api.get("/reviews", {params});

    return resposta.data;
}

export async function buscarAvaliacaoPorId(id) {
    const resposta = await api.get(`/reviews/${id}`);

    return resposta.data;
}