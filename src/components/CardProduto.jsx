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

            <button
                className="btn-sacola"
                onClick={() => {
                    const carrinhoSalvo = localStorage.getItem("carrinho");
                    const carrinho = carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];

                    const itemExistente = carrinho.find((item) => item.id === produto.id);

                    if (itemExistente) {
                        itemExistente.quantidade += 1;
                    } else {
                        carrinho.push({
                            id: produto.id,
                            title: produto.title,
                            price: produto.price,
                            image: produto.image,
                            quantidade: 1,
                        });
                    }

                    localStorage.setItem("carrinho", JSON.stringify(carrinho));

                    window.dispatchEvent(new Event("carrinhoAtualizado"));
                    window.dispatchEvent(new Event("abrirCarrinho"));
                }}
            >
                Adicionar à sacola
            </button>
        </div>
    );
}