import "./Carrinho.css";

export default function Carrinho({ aberto, fechar, itens, setItens }) {
  function salvar(novoCarrinho) {
    setItens(novoCarrinho);
    localStorage.setItem("carrinho", JSON.stringify(novoCarrinho));
  }

  function aumentar(id) {
    const novoCarrinho = itens.map((item) =>
      item.id === id ? { ...item, quantidade: item.quantidade + 1 } : item
    );

    salvar(novoCarrinho);
  }

  function diminuir(id) {
    const novoCarrinho = itens
      .map((item) =>
        item.id === id ? { ...item, quantidade: item.quantidade - 1 } : item
      )
      .filter((item) => item.quantidade > 0);

    salvar(novoCarrinho);
  }

  function remover(id) {
    const novoCarrinho = itens.filter((item) => item.id !== id);
    salvar(novoCarrinho);
  }

  const total = itens.reduce(
    (soma, item) => soma + item.price * item.quantidade,
    0
  );

  return (
    <>
      {aberto && <div className="overlay-carrinho" onClick={fechar}></div>}

      <aside className={`carrinho-lateral ${aberto ? "ativo" : ""}`}>
        <button className="fechar-carrinho" onClick={fechar}>
          ×
        </button>

        <h2>Sacola</h2>

        {itens.length === 0 ? (
          <p className="carrinho-vazio">Sua sacola está vazia.</p>
        ) : (
          <>
            <div className="lista-carrinho">
              {itens.map((item) => (
                <div className="item-carrinho" key={item.id}>
                  <img src={item.image} alt={item.title} />

                  <div className="info-carrinho">
                    <h3>{item.title}</h3>
                    <p>R$ {item.price.toFixed(2)}</p>

                    <div className="quantidade">
                      <button onClick={() => diminuir(item.id)}>-</button>
                      <span>{item.quantidade}</span>
                      <button onClick={() => aumentar(item.id)}>+</button>
                    </div>

                    <button
                      className="remover"
                      onClick={() => remover(item.id)}
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="rodape-carrinho">
              <strong>Total: R$ {total.toFixed(2)}</strong>
              <button className="finalizar">Finalizar compra</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}