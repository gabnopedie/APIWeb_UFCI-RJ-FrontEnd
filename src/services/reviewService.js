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

export async function criarAvaliacao(dados) {
    const resposta = await api.post("/reviews", {
        id_usuario: Number(dados.id_usuario),
        id_jogo: Number(dados.id_jogo),
        nota: Number(dados.nota),
        comentario: dados.comentario || null
        }
    );

    return resposta.data;
}

export async function atualizarAvaliacao(id, dados) {
    const resposta = await api.patch(`/reviews/${id}`, {
        nota: Number(dados.nota),
        comentario: dados.comentario,
    });

    return resposta.data;
}

export async function excluirAvaliacao(id) {
    return api.delete(`/reviews/${id}`);
}