export default function EstrelasAvaliacao({nota = 0}) {
    const estrelas = [];

    for(let i = 1; i <= 5; i++) {
        estrelas.push(i <= nota ? "★" : "☆");
    }

    return (
        <span className="estrelas-avaliacao estlas-hover">
            {estrelas.join("")}
        </span>
    );
}