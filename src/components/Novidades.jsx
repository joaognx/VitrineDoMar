import "./Novidades.css";
import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL, formatarPreco } from "../config.js";
import { rotaProduto } from "../lib/rotas.js";

export default function Novidades() {
  const trilho = useRef(null);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Escolhidas no painel (Página inicial → Novidades) ou, sem escolha, as mais recentes.
    fetch(`${API_URL}/produtos/novidades`)
      .then(res => res.json())
      .then(json => setProdutos(Array.isArray(json) ? json : []))
      .catch(err => console.error("Erro ao carregar novidades:", err))
      .finally(() => setLoading(false));
  }, []);

  // Rola um "card" por vez (as setas são alternativa ao arrastar).
  const rolar = (direcao) => {
    const el = trilho.current;
    if (!el) return;
    const card = el.querySelector("li");
    const passo = card ? card.offsetWidth + 16 : el.offsetWidth * 0.8;
    el.scrollBy({ left: direcao * passo * 2, behavior: "smooth" });
  };

  if (loading) {
    return (
      <section className="nov" aria-busy="true">
        <h2 className="tit-nov">Novidades</h2>
        <div className="skeleton-wrapper">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton-img"></div>
              <div className="skeleton-text"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (produtos.length === 0) return null;

  return (
    <section className="nov" aria-labelledby="tit-novidades">
      <div className="nov-cabecalho">
        <h2 className="tit-nov" id="tit-novidades">Novidades</h2>
        <div className="nov-setas">
          <button className="seta" onClick={() => rolar(-1)} aria-label="Ver produtos anteriores">&#10094;</button>
          <button className="seta" onClick={() => rolar(1)} aria-label="Ver mais produtos">&#10095;</button>
        </div>
      </div>

      <ul className="novidades" ref={trilho}>
        {produtos.map((item) => (
          <li key={item.id} className="itens">
            <Link to={rotaProduto(item)} className="nov-card">
              <div className="nov-foto">
                <img src={item.image} alt="" loading="lazy" decoding="async" width="400" height="500" />
              </div>
              <h3>{item.title}</h3>
              <span className="nov-preco">{formatarPreco(item.price)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
