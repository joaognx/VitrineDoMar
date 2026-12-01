import "./Carrinho.css";
import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCarrinho } from "../contexts/carrinho.js";
import { formatarPreco } from "../config.js";

export default function Carrinho() {
  const { itens, aberto, fechar, alterarQuantidade, remover, total, sincronizar, avisos, temIndisponivel } = useCarrinho();

  // Confere preço e estoque sempre que a sacola abre
  useEffect(() => { if (aberto) sincronizar(); }, [aberto, sincronizar]);
  const navigate = useNavigate();
  const botaoFechar = useRef(null);
  const quantidadeItens = itens.reduce((s, i) => s + i.quantidade, 0);

  // Fecha com Esc.
  useEffect(() => {
    if (!aberto) return;
    // Leva o foco para dentro da sacola e devolve ao fechar.
    const anterior = document.activeElement;
    botaoFechar.current?.focus();
    document.body.classList.add("no-scroll");
    const aoTeclar = (e) => { if (e.key === "Escape") fechar(); };
    window.addEventListener("keydown", aoTeclar);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      document.body.classList.remove("no-scroll");
      // Se o botão que abriu a sacola ficou desabilitado, devolve o foco ao ícone da sacola
      if (anterior && !anterior.disabled && anterior.isConnected) anterior.focus();
      else document.querySelector(".carrinho")?.focus();
    };
  }, [aberto, fechar]);

  return (
    <>
      {aberto && <div className="overlay-carrinho" onClick={fechar}></div>}

      <aside
        className={`carrinho-lateral ${aberto ? "ativo" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-sacola"
        aria-hidden={!aberto}
      >
        <div className="carrinho-topo">
          <h2 id="titulo-sacola">
            Sacola {quantidadeItens > 0 && <span className="carrinho-qtd">({quantidadeItens})</span>}
          </h2>
          <button className="fechar-carrinho" onClick={fechar} aria-label="Fechar sacola" ref={botaoFechar}>
            ×
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="carrinho-vazio">
            <p>Sua sacola está vazia.</p>
            <button className="continuar" onClick={fechar}>Continuar comprando</button>
          </div>
        ) : (
          <>
            <div className="lista-carrinho">
              {itens.map((item) => (
                <div className={`item-carrinho ${item.indisponivel ? "indisponivel" : ""}`} key={item.chave}>
                  <img src={item.image} alt="" width="85" height="106" />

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
                      <button onClick={() => alterarQuantidade(item.chave, -1)} aria-label="Diminuir quantidade">−</button>
                      <span>{item.quantidade}</span>
                      <button onClick={() => alterarQuantidade(item.chave, 1)} aria-label="Aumentar quantidade">+</button>
                    </div>

                    {avisos[item.chave] && (
                      <p className={`aviso-item-sacola ${avisos[item.chave].tipo}`} role="status">{avisos[item.chave].texto}</p>
                    )}

                    <button className="remover" onClick={() => remover(item.chave)}>
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rodape-carrinho">
              <div className="carrinho-total">
                <span>Total</span>
                <strong>{formatarPreco(total)}</strong>
              </div>
              <button
                className="finalizar"
                disabled={temIndisponivel}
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
