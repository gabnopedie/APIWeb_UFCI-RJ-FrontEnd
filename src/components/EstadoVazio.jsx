import Link from "next/link";

export default function EstadoVazio({
    emoji = "🗂️",
    titulo,
    descricao,
    textoBotao,
    href,
}) {
    return (
        <section className="estado-vazio cartao-glass">
            <div className="estado-vazio-icone">
                {emoji}
            </div>
            <h2 className="estado-vazio-titulo">
                {titulo}
            </h2>
            <p className="estado-vazio-descricao">
                {descricao}
            </p>

            {textoBotao && href && (
                <Link href={href} className="botao-novo">
                    {textoBotao}
                </Link>
            )}
        </section>
    )
}