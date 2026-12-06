export function mapearUsuarioParaTela(usuario) {
  return {
    ...usuario,
    nome: usuario?.nome ?? "",
    email: usuario?.email ?? "",
    cpf: usuario?.cpf ?? "",
    telefone: usuario?.telefone ?? "",
    role: usuario?.role ?? "USER",
    ativo: usuario?.ativo !== false,
  };
}

export function mapearUsuarioParaApi(dados) {
  const carga = { ...dados };

  if (typeof carga.nome === "string") carga.nome = carga.nome.trim();
  if (typeof carga.email === "string") {
    carga.email = carga.email.trim().toLowerCase();
  }
  if (typeof carga.cpf === "string") {
    carga.cpf = carga.cpf.replace(/\D/g, "");
  }

  for (const campo of ["senha", "telefone"]) {
    if (carga[campo] === "") delete carga[campo];
  }

  return carga;
}
