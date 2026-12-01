import { useEffect, useState } from "react";
import { ShoppingBag, CircleUser, Menu, X, Search } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Carrinho from "./Carrinho.jsx";
import { useCarrinho } from "../contexts/carrinho.js";
import { useAuth } from "../contexts/auth.js";
import { useLoja } from "../contexts/loja.js";
import { LOGO_PADRAO } from "../lib/tema.js";
import { API_URL } from "../config.js";

import "./Topo.css";

function CampoBusca({ classe, valor, aoMudar, aoBuscar, id }) {
  return (
    <form
      role="search"
      className={`busca-form ${classe}`}
      onSubmit={(e) => { e.preventDefault(); aoBuscar(); }}
    >
      <label htmlFor={id} className="sr-only">Buscar produtos</label>
      <input
        id={id}
        className="busca-input"
        type="search"
        placeholder="O que você está buscando?"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        enterKeyHint="search"
        autoComplete="off"
      />
      <button type="submit" className="busca-botao" aria-label="Buscar">
        <Search size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </form>
  );
}

export default function Topo() {
  const loja = useLoja();
  const [menuAberto, setMenuAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const [categories, setCategories] = useState(null);
  const { alternar, quantidadeTotal } = useCarrinho();
  const { usuario } = useAuth();

  const navigate = useNavigate();
  const fecharMenu = () => setMenuAberto(false);

  const buscar = () => {
    if (!busca.trim()) return;
    navigate(`/busca/${encodeURIComponent(busca.trim())}`);
    setBusca("");
    fecharMenu();
  };

  useEffect(() => {
    fetch(`${API_URL}/categorias?comProdutos=1`)
      .then((res) => res.json())
      .then((lista) => setCategories(Array.isArray(lista) ? lista : []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    document.body.classList.toggle("no-scroll", menuAberto);
    if (!menuAberto) return () => document.body.classList.remove("no-scroll");
    const aoTeclar = (e) => { if (e.key === "Escape") setMenuAberto(false); };
    window.addEventListener("keydown", aoTeclar);
    return () => {
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [menuAberto]);

  const rotuloSacola = quantidadeTotal === 1 ? "Sacola, 1 item" : `Sacola, ${quantidadeTotal} itens`;

  return (
    <>
      <header className="header">
        <div className="topbar">
          <div className="left">
            <button
              className={`hamburger ${menuAberto ? "aberto" : ""}`}
              onClick={() => setMenuAberto((v) => !v)}
              aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuAberto}
              aria-controls="menu-principal"
            >
              {menuAberto ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
            </button>

            <CampoBusca classe="busca-desktop" id="busca-topo" valor={busca} aoMudar={setBusca} aoBuscar={buscar} />
          </div>

          <div className="foto">
            <Link to="/" className="center" onClick={fecharMenu} aria-label={`${loja.nome} – página inicial`}>
              <img src={loja.logo || LOGO_PADRAO} alt={loja.nome} className="logo" width="160" height="80" />
            </Link>
          </div>

          <div className="right">
            <button className="carrinho" onClick={alternar} aria-label={rotuloSacola}>
              <ShoppingBag size={34} color="currentColor" strokeWidth={1.5} aria-hidden="true" />
              {quantidadeTotal > 0 && <span className="carrinho-badge" aria-hidden="true">{quantidadeTotal}</span>}
            </button>

            <Link
              to={usuario ? "/conta" : "/login"}
              className="conta-link"
              aria-label={usuario ? `Minha conta (${usuario.name})` : "Entrar ou criar conta"}
              title={usuario ? `Olá, ${usuario.name.split(" ")[0]}` : "Entrar"}
            >
              <CircleUser size={34} color="currentColor" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <nav id="menu-principal" className={`menu ${menuAberto ? "ativo" : ""}`} aria-label="Categorias">
          <CampoBusca classe="busca-mobile" id="busca-menu" valor={busca} aoMudar={setBusca} aoBuscar={buscar} />

          <NavLink to="/" end onClick={fecharMenu}>
            Início
          </NavLink>

          {categories === null
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="menu-skeleton-line" aria-hidden="true" />)
            : categories.map((cat) => (
              <NavLink key={cat.id} to={`/categoria/${cat.slug}`} onClick={fecharMenu}>
                {cat.name}
              </NavLink>
            ))}
        </nav>

        {menuAberto && <div className="overlay-menu" onClick={fecharMenu} aria-hidden="true" />}
      </header>

      <Carrinho />
    </>
  );
}
