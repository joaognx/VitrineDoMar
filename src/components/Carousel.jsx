import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config.js";
import { linkDoSlide } from "../lib/slides.js";
import { useLoja } from "../contexts/loja.js";
import "./Carousel.css";

// Mostrado enquanto a loja não cadastra slides no painel.
const PADRAO = [
  { id: "padrao-1", image: "/logobege.png", titulo: "Vitrine do Mar" },
  { id: "padrao-2", image: "/logoazul.png", titulo: "Vitrine do Mar" },
];

// Com um logo enviado em Aparência: o logo sobre as cores da loja
function slidesDoLogo(loja) {
  if (!loja.logo) return PADRAO;
  const lista = [{ id: "logo-1", logo: loja.logo, fundo: "var(--vm-bege)", titulo: loja.nome }];
  if (loja.logoEscuro) lista.push({ id: "logo-2", logo: loja.logoEscuro, fundo: "var(--vm-azul-medio)", titulo: loja.nome });
  return lista;
}

const INTERVALO = 5000;

function Slide({ slide, ativo }) {
  if (slide.logo) {
    return (
      <div className="carousel-logo" style={{ background: slide.fundo }}>
        <img src={slide.logo} alt={slide.titulo} draggable={false} />
      </div>
    );
  }
  const imagem = (
    <picture>
      {slide.imageMobile && <source media="(max-width: 768px)" srcSet={slide.imageMobile} />}
      <img src={slide.image} alt={slide.titulo || ""} draggable={false} />
    </picture>
  );
  const link = linkDoSlide(slide);
  const foco = ativo ? undefined : -1;
  if (!link) return imagem;
  if (link.externo) {
    return <a href={link.href} target="_blank" rel="noopener noreferrer" tabIndex={foco}>{imagem}</a>;
  }
  return <Link to={link.href} tabIndex={foco}>{imagem}</Link>;
}

export default function Carousel() {
  const loja = useLoja();
  const [cadastrados, setCadastrados] = useState(null);
  const slides = cadastrados || slidesDoLogo(loja);
  const [ativo, setAtivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/slides`)
      .then((r) => (r.ok ? r.json() : []))
      .then((lista) => { if (Array.isArray(lista) && lista.length) setCadastrados(lista); })
      .catch(() => {});
  }, []);

  const total = slides.length;
  const ir = useCallback((i) => setAtivo(((i % total) + total) % total), [total]);

  // Troca automática; pausa com o mouse em cima, com foco dentro ou se o usuário prefere menos movimento.
  useEffect(() => {
    if (pausado || total < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => ir(ativo + 1), INTERVALO);
    return () => clearTimeout(t);
  }, [ativo, pausado, total, ir]);

  // Arrastar com o dedo no celular.
  const [toqueX, setToqueX] = useState(null);
  const fimToque = (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(dx) > 40) ir(ativo + (dx < 0 ? 1 : -1));
    setToqueX(null);
  };

  return (
    <section
      className="carousel-container"
      aria-roledescription="carrossel"
      aria-label="Destaques"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      onTouchStart={(e) => setToqueX(e.touches[0].clientX)}
      onTouchEnd={fimToque}
    >
      <ul className="carousel-trilho" style={{ transform: `translateX(-${ativo * 100}%)` }}>
        {slides.map((s, i) => (
          <li
            key={s.id}
            className="carousel-slide"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${total}`}
            aria-hidden={i !== ativo}
          >
            <Slide slide={s} ativo={i === ativo} />
          </li>
        ))}
      </ul>

      {total > 1 && (
        <>
          <button className="carousel-seta anterior" onClick={() => ir(ativo - 1)} aria-label="Slide anterior">❮</button>
          <button className="carousel-seta proximo" onClick={() => ir(ativo + 1)} aria-label="Próximo slide">❯</button>
          <div className="indicators">
            {slides.map((s, i) => (
              <button
                key={s.id}
                className={`dot ${ativo === i ? "active" : ""}`}
                onClick={() => ir(i)}
                aria-label={`Ir para o slide ${i + 1}`}
                aria-current={ativo === i}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
