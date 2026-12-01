import "./Popular.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { API_URL } from "../config.js";

export default function Popular() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/categorias?comProdutos=1&limit=4`)
      .then(res => res.json())
      .then(json => setCategories(Array.isArray(json) ? json : []))
      .catch(err => console.error("Erro ao carregar categorias:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="popular-section" aria-busy="true">
        <h2 className="titulo-secao">Populares</h2>
        <div className="popular-grid">
          {[1, 2, 3, 4].map((i) => <div key={i} className="popular-card skeleton-img" />)}
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="popular-section" aria-labelledby="tit-populares">
      <h2 className="titulo-secao" id="tit-populares">Populares</h2>
      <div className="popular-grid">
        {categories.map((item) => (
          <Link key={item.id} to={`/categoria/${item.slug}`} className="popular-card">
            <img src={item.image} alt="" loading="lazy" decoding="async" width="400" height="533" />
            <div className="overlay">
              <h3>{item.name}</h3>
              <span className="btn-ver-mais">Ver mais</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
