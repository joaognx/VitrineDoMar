import { useEffect, useState } from "react";
import { ShoppingBag, CircleUser } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Carrinho from "./Carrinho.jsx";

import "./Topo.css";

export default function Topo() {
  const [menuAberto, setMenuAberto] = useState(false);
  const [carrinhoAberto, setCarrinhoAberto] = useState(false);
  const [itensCarrinho, setItensCarrinho] = useState([]);
  const [busca, setBusca] = useState("");
  const [categories, setCategories] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    function atualizarCarrinho() {
      const carrinhoSalvo = localStorage.getItem("carrinho");
      setItensCarrinho(carrinhoSalvo ? JSON.parse(carrinhoSalvo) : []);
    }

    function abrirCarrinho() {
      setCarrinhoAberto(true);
    }

    atualizarCarrinho();

    window.addEventListener("carrinhoAtualizado", atualizarCarrinho);
    window.addEventListener("abrirCarrinho", abrirCarrinho);

    return () => {
      window.removeEventListener("carrinhoAtualizado", atualizarCarrinho);
      window.removeEventListener("abrirCarrinho", abrirCarrinho);
    };
  }, []);

  const handleBusca = (e) => {
    if (e.key === "Enter" && busca.trim()) {
      navigate(`/busca/${busca.trim()}`);
      setBusca("");
      setMenuAberto(false);
    }
  };

  useEffect(() => {
    fetch("https://vitrinedomar-backend.onrender.com/categorias")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", menuAberto);
    return () => document.body.classList.remove("no-scroll");
  }, [menuAberto]);

  return (
    <>
      <header className="header">
        <div className="topbar">
          <div className="left">
            <button
              className={`hamburger ${menuAberto ? "aberto" : ""}`}
              onClick={() => setMenuAberto((v) => !v)}
              aria-label="Abrir menu"
            >
              ☰
            </button>

            <input
              className="search"
              type="text"
              placeholder="O que você está buscando?"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onKeyDown={handleBusca}
            />
          </div>

          <div className="foto">
            <Link to="/" className="center" onClick={() => setMenuAberto(false)}>
              <img src="/logospng.png" alt="Vitrine do Mar" className="logo" />
            </Link>
          </div>

          <div className="right">
            <button
              className={`carrinho ${carrinhoAberto ? "aberto" : ""}`}
              onClick={() => setCarrinhoAberto((v) => !v)}
              aria-label="Carrinho"
            >
              <ShoppingBag size={40} color="#1a365d" strokeWidth={1.5} />
            </button>

            <Link to="/login" aria-label="Minha conta">
              <CircleUser size={40} color="#1a365d" strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        <nav className={`menu ${menuAberto ? "ativo" : ""}`}>
          <Link to="/" onClick={() => setMenuAberto(false)}>
            Início
          </Link>

          {categories.length === 0
            ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="menu-skeleton-line" />
            ))
            : categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/categoria/${cat.slug}`}
                onClick={() => setMenuAberto(false)}
              >
                {cat.name}
              </Link>
            ))}

          <div className="search-container-mobile">
            <input
              className="search-mobile"
              type="text"
              placeholder="O que você está buscando?"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onKeyDown={handleBusca}
            />
          </div>
        </nav>

        {menuAberto && (
          <div className="overlay-menu" onClick={() => setMenuAberto(false)} />
        )}
      </header>

      <Carrinho
        aberto={carrinhoAberto}
        fechar={() => setCarrinhoAberto(false)}
        itens={itensCarrinho}
        setItens={setItensCarrinho}
      />
    </>
  );
}