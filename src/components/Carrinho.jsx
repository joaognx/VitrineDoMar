import "./Carrinho.css";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCarrinho } from "../contexts/carrinho.js";
import { formatarPreco } from "../config.js";

export default function Carrinho() {
  const { itens, aberto, fechar, alterarQuantidade, remover, total } = useCarrinho();
  const navigate = useNavigate();

  // Fecha com Esc.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e) => { if (e.key === "Escape") fechar(); };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aberto, fechar]);

  return (
    <>
      {aberto && <div className="overlay-carrinho" onClick={fechar}></div>}

      <aside className={`carrinho-lateral ${aberto ? "ativo" : ""}`} aria-hidden={!aberto} aria-label="Sacola">
        <button className="fechar-carrinho" onClick={fechar} aria-label="Fechar sacola">
          ×
        </button>

        <h2>Sacola</h2>

        {itens.length === 0 ? (
          <p className="carrinho-vazio">Sua sacola está vazia.</p>
        ) : (
          <>
            <div className="lista-carrinho">
              {itens.map((item) => (
                <div className="item-carrinho" key={item.chave}>
                  <img src={item.image} alt={item.title} />

                  <div className="info-carrinho">
                    {item.slug ? (
                      <Link
                        to={item.categoriaSlug ? `/categoria/${item.categoriaSlug}/${item.slug}` : `/produto/${item.slug}`}
                        onClick={fechar}
                      >
                        <h3>{item.title}</h3>
                      </Link>
                    ) : (
                      <h3>{item.title}</h3>
                    )}
                    {item.size && <span className="tamanho-carrinho">Tamanho: {item.size}</span>}
                    <p>{formatarPreco(item.price)}</p>

                    <div className="quantidade">
                      <button onClick={() => alterarQuantidade(item.chave, -1)} aria-label="Diminuir quantidade">-</button>
                      <span>{item.quantidade}</span>
                      <button onClick={() => alterarQuantidade(item.chave, 1)} aria-label="Aumentar quantidade">+</button>
                    </div>

                    <button className="remover" onClick={() => remover(item.chave)}>
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rodape-carrinho">
              <strong>Total: {formatarPreco(total)}</strong>
              <button
                className="finalizar"
                onClick={() => {
                  fechar();
                  navigate("/checkout");
                }}
              >
                Finalizar compra
              </button>
              <button className="continuar" onClick={fechar}>Continuar comprando</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
