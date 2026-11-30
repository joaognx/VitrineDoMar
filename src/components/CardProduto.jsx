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
    <div className="card-produto">
      <Link to={rota} className="link-produto">
        <img src={produto.image} alt={produto.title} loading="lazy" />
        <h2>{produto.title}</h2>
      </Link>

      <span className='preco'>{formatarPreco(produto.price)}</span>

      {temTamanhos ? (
        <Link to={rota} className="btn-sacola btn-escolher">
          Escolher tamanho
        </Link>
      ) : (
        <button className="btn-sacola" onClick={() => adicionar(produto)}>
          Adicionar à sacola
        </button>
      )}
    </div>
  );
}
