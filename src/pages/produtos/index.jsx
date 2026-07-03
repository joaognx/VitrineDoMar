import "./style.css"
import Topo from '../../components/Topo.jsx';
import Rodape from '../../components/Rodapé.jsx';
import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";

export default function PaginaProduto() {
    const { prodslug } = useParams();
    const location = useLocation();
    const [produto, setProduto] = useState(null);
    const [loading, setLoading] = useState(true);

    const [fotoPrincipal, setFotoPrincipal] = useState(0);

    const produtoId = location.state?.id;

    useEffect(() => {
        if (produtoId) {
            setLoading(true);
            fetch(`https://vitrinedomar-backend.onrender.com/produtos/${produtoId}`)
                .then(res => res.json())
                .then(data => {
                    setProduto(data);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        }
    }, [produtoId]);

    if (loading) {
        return (
            <div className="container-produto">
                <Topo />
                <main className="conteudo-principal skeleton-active">
                    <div className="galeria-skeleton"></div>
                    <div className="info-skeleton">
                        <div className="line s-title"></div>
                        <div className="line s-price"></div>
                        <div className="line s-text"></div>
                        <div className="line s-btn"></div>
                    </div>
                </main>
                <Rodape />
            </div>
        );
    }

    if (!produto) return <div>Produto não encontrado.</div>;

    const listaFotos = produto.fotos && produto.fotos.length > 0
        ? produto.fotos
        : [produto.image];

    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.pageX - left) / width) * 100;
        const y = ((e.pageY - top) / height) * 100;


        e.currentTarget.querySelector('img').style.transformOrigin = `${x}% ${y}%`;
    };

    return (
        <div className="container-produto">
            <Topo />

            <main className="conteudo-principal">
                <div className="galeria">
                    <div className="moldura-zoom" onMouseMove={handleMouseMove}>
                        <img
                            className="principal"
                            src={listaFotos[fotoPrincipal]}
                            alt={produto.title}
                        />
                    </div>

                    <div className="miniaturas">
                        {listaFotos.map((foto, index) => (
                            <img
                                key={index}
                                className={fotoPrincipal === index ? "ativa" : ""}
                                src={foto}
                                alt={`Vista ${index + 1}`}
                                onClick={() => setFotoPrincipal(index)}
                            />
                        ))}
                    </div>
                </div>

                <div className="info">
                    <span className="categoria-tag">{produto.category?.name}</span>
                    <h1>{produto.title}</h1>
                    <h2 className="preco">R$ {produto.price?.toFixed(2)}</h2>
                    <p className="pagamento">Em até 3x sem juros</p>

                    <div className="acoes">
                        <button className="btn-comprar-prod">Comprar Agora</button>
                        <button
                            className="btn-carrinho"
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
                            Adicionar ao Carrinho
                        </button>
                    </div>
                    <div className="descricao">
                        <h3>Descrição</h3>
                        <p>{produto.description}</p>
                    </div>
                </div>
            </main>

            <Rodape />
        </div>
    )
}