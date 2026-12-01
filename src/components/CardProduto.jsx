import './CardProduto.css';
import { Link } from 'react-router-dom';
import { useCarrinho } from '../contexts/carrinho.js';
import { formatarPreco } from '../config.js';
import { rotaProduto } from '../lib/rotas.js';
import { esgotado, saldoTamanho } from '../lib/estoque.js';

export default function CardProduto({ produto }) {
  const { adicionar } = useCarrinho();
  const rota = rotaProduto(produto);
  const temTamanhos = produto.sizes?.length > 0;
  const semEstoque = esgotado(produto);
  const disponiveis = temTamanhos ? produto.sizes.filter(s => saldoTamanho(produto, s) > 0) : [];

  return (
    <article className={`card-produto ${semEstoque ? 'esgotado' : ''}`}>
      <Link to={rota} className="link-produto">
        <div className="card-foto">
          {semEstoque && <span className="selo-esgotado">Esgotado</span>}
          <img src={produto.image} alt="" loading="lazy" decoding="async" width="400" height="500" />
        </div>
        <h3>{produto.title}</h3>
      </Link>

      <span className="preco">{formatarPreco(produto.price)}</span>
      {temTamanhos && !semEstoque && <span className="card-tamanhos">{disponiveis.join(' · ')}</span>}

      <div className="card-acao">
      {semEstoque ? (
        <Link to={rota} className="btn-sacola btn-esgotado" aria-label={`${produto.title} está esgotado. Ver detalhes`}>
          Esgotado
        </Link>
      ) : temTamanhos ? (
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
