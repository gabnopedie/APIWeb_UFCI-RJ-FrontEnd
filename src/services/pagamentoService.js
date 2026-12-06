import api from "@/lib/api";
import { mapearPagamentoParaTela } from "@/data/pagamentoData";

function mapearResposta(resposta) {
  const dados = resposta.data?.data ?? resposta.data;
  return Array.isArray(dados)
    ? dados.map(mapearPagamentoParaTela)
    : mapearPagamentoParaTela(dados);
}

function dataIsoValida(valor) {
  const correspondencia =
    typeof valor === "string" && valor.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!correspondencia) {
    return false;
  }

  const ano = Number(correspondencia[1]);
  const mes = Number(correspondencia[2]);
  const dia = Number(correspondencia[3]);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia
  );
}

export async function listarPagamentos(filtros = {}) {
  const params = Object.fromEntries(
    ["startDate", "endDate"]
      .map((campo) => [campo, filtros[campo]])
      .filter(([, valor]) => dataIsoValida(valor)),
  );
  const resposta = await api.get("/payments", { params });
  const dados = resposta.data?.data ?? resposta.data;
  return Array.isArray(dados) ? dados.map(mapearPagamentoParaTela) : [];
}

export async function criarPagamento(dados) {
  const carga = {
    id_aluguel: Number(dados.id_aluguel),
    valor: Number(dados.valor),
    forma_pagamento: dados.forma_pagamento,
  };
  const resposta = await api.post("/payments", carga);
  return mapearResposta(resposta);
}

export async function atualizarStatusPagamento(id, status) {
  const acao = status === "PAGO" ? "confirm" : "refund";
  const resposta = await api.patch(`/payments/${id}/${acao}`);
  return mapearResposta(resposta);
}

export async function excluirPagamento(id) {
  return api.delete(`/payments/${id}`);
}
