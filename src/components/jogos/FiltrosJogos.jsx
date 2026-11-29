"use client";

export default function FiltrosJogos({ filtros, aoAlterar }) {
  return (
    <section className="area-filtros-glass" aria-label="Filtros de jogos">
      <label className="grupo-formulario">
        <span className="rotulo-padrao">Status</span>
        <select
          className="input-padrao"
          value={filtros.ativo}
          onChange={(evento) => aoAlterar("ativo", evento.target.value)}
        >
          <option value="">Todos</option>
          <option value="true">Ativos</option>
          <option value="false">Inativos</option>
        </select>
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">Complexidade</span>
        <select
          className="input-padrao"
          value={filtros.complexidade}
          onChange={(evento) => aoAlterar("complexidade", evento.target.value)}
        >
          <option value="">Todas</option>
          {[1, 2, 3, 4, 5].map((valor) => (
            <option key={valor} value={valor}>
              {valor}
            </option>
          ))}
        </select>
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">Ano de lançamento</span>
        <input
          className="input-padrao"
          type="number"
          min="1900"
          max="2155"
          value={filtros.ano}
          onChange={(evento) => aoAlterar("ano", evento.target.value)}
          placeholder="Qualquer ano"
        />
      </label>

      <label className="grupo-formulario">
        <span className="rotulo-padrao">Número de jogadores</span>
        <input
          className="input-padrao"
          type="number"
          min="1"
          value={filtros.jogadores}
          onChange={(evento) => aoAlterar("jogadores", evento.target.value)}
          placeholder="Qualquer quantidade"
        />
      </label>
    </section>
  );
}
