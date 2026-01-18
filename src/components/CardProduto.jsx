import './CardProduto.css';
import { Link } from 'react-router-dom'; 

export default function CardProduto({ produto }) {
 
    const rotaDetalhes = `/categoria/${produto.category.slug}/${produto.slug}`;

    return (
        <div className="card-produto">
            <Link to={rotaDetalhes} state={{ id: produto.id }} className="link-produto">
                <img src={produto.image} alt={produto.title} />
                <h2>{produto.title}</h2>
            </Link>

            <span className='preco'>R$ {produto.price.toFixed(2)}</span>

            <button className="btn-sacola" onClick={() => alert('Adicionado à sacola!')}>
                Adicionar à sacola
            </button>
        </div>
    );
}