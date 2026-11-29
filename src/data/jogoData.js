const camposNumericos = [
  "valor_diaria",
  "quantidade_total",
  "ano_lancamento",
  "numero_jogadores_min",
  "numero_jogadores_max",
  "idade_minima",
  "duracao_minutos",
  "complexidade",
];

export function mapearJogoParaTela(item) {
  const jogo = item || {};

  return {
    ...jogo,
    valor_diaria: Number(jogo.valor_diaria ?? 0),
    ativo: jogo.ativo !== false,
  };
}

export function mapearJogoParaApi(dados, atualizacao = false) {
  const carga = { ...dados };

  if (typeof carga.nome === "string") {
    carga.nome = carga.nome.trim();
  }

  for (const campo of camposNumericos) {
    if (carga[campo] === "" || carga[campo] === undefined) {
      delete carga[campo];
    } else if (carga[campo] !== null) {
      carga[campo] = Number(carga[campo]);
    }
  }

  if (carga.descricao === "" || carga.descricao === undefined) {
    if (atualizacao) carga.descricao = null;
    else delete carga.descricao;
  }

  if (carga.ano_lancamento === "" || carga.ano_lancamento === undefined) {
    if (atualizacao) carga.ano_lancamento = null;
    else delete carga.ano_lancamento;
  }

  return carga;
}
