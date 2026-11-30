import "./Popular.css";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { API_URL } from "../config.js";

export default function Popular() {

  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  
  useEffect(() => {
        fetch(`${API_URL}/categorias?limit=4`)
            .then(res => res.json())
            .then(json => setCategories(Array.isArray(json) ? json : []))
            .catch(err => console.error("Erro ao carregar categorias:", err))
            .finally(() => setLoading(false))
    }, [])

    if (loading) {
    return (
      <div className="skeleton">
       
        <section className="nov loading-container">
          <h2 className="tit-nov">CARREGANDO...</h2>
          <div className="skeleton-wrapper">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-img"></div>
                <div className="skeleton-text"></div>
                <div className="skeleton-btn"></div>
              </div>
            ))}
          </div>
        </section>
    
      </div>
    );
  }

  return (
    <section className="popular-section">
      <h2 className="titulo-secao">POPULARES</h2>
      <div className="popular-grid">
        {categories.map((item) => (
          <article key={item.id} className="popular-card">
            <img src={item.image} alt={item.name} />
            <div className="overlay">
              <h3>{item.name}</h3>
              <Link to={`/categoria/${item.slug}`} className="btn-ver-mais">VER MAIS</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}