import './CardProduto.css';
import { Link } from 'react-router-dom';
import { useCarrinho } from '../contexts/carrinho.js';
import { formatarPreco } from '../config.js';
import { rotaProduto } from '../lib/rotas.js';

export default function CardProduto({ produto }) {
  const { adicionar } = useCarrinho();
  const rota = rotaProduto(produto);
  const temTamanhos = produto.sizes?.length > 0;

  return (
    <article className="card-produto">
      <Link to={rota} className="link-produto">
        <div className="card-foto">
          <img src={produto.image} alt="" loading="lazy" decoding="async" width="400" height="500" />
        </div>
        <h3>{produto.title}</h3>
      </Link>

      <span className="preco">{formatarPreco(produto.price)}</span>
      {temTamanhos && <span className="card-tamanhos">{produto.sizes.join(' · ')}</span>}

      <div className="card-acao">
      {temTamanhos ? (
        <Link to={rota} className="btn-sacola" aria-label={`Escolher tamanho de ${produto.title}`}>
          Escolher tamanho
        </Link>
      ) : (
        <button className="btn-sacola" onClick={() => adicionar(produto)} aria-label={`Adicionar ${produto.title} à sacola`}>
          Adicionar à sacola
        </button>
      )}
      </div>
    </article>
  );
}
