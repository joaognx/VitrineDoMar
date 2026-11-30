import "./style.css"
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URL, formatarPreco } from "../../config.js";
import { useCarrinho } from "../../contexts/carrinho.js";
import NaoEncontrada from "../naoencontrada/index.jsx";

// O key faz a página reiniciar do zero ao navegar de um produto para outro.
export default function PaginaProduto() {
    const { prodslug } = useParams();
    return <DetalheProduto key={prodslug} prodslug={prodslug} />;
}

function DetalheProduto({ prodslug }) {
    const navigate = useNavigate();
    const { adicionar } = useCarrinho();

    const [produto, setProduto] = useState(null);
    const [estado, setEstado] = useState("carregando"); // carregando | ok | inexistente | erro
    const [fotoPrincipal, setFotoPrincipal] = useState(0);
    const [tamanho, setTamanho] = useState(null);
    const [quantidade, setQuantidade] = useState(1);
    const [avisoTamanho, setAvisoTamanho] = useState(false);

    // Busca pelo slug da URL: funciona ao abrir o link direto, recarregar ou compartilhar.
    useEffect(() => {
        let ativo = true;
        fetch(`${API_URL}/produtos/slug/${encodeURIComponent(prodslug)}`)
            .then(async res => {
                if (!ativo) return;
                if (res.status === 404) return setEstado("inexistente");
                if (!res.ok) throw new Error();
                const data = await res.json();
                if (!ativo) return;
                setProduto(data);
                setEstado("ok");
                document.title = `${data.title} – Vitrine do Mar`;
                if (data.sizes?.length === 1) setTamanho(data.sizes[0]);
            })
            .catch(() => ativo && setEstado("erro"));

        return () => { ativo = false; };
    }, [prodslug]);

    if (estado === "carregando") {
        return (
            <main className="conteudo-principal skeleton-active" aria-busy="true">
                <div className="galeria-skeleton"></div>
                <div className="info-skeleton">
                    <div className="line s-title"></div>
                    <div className="line s-price"></div>
                    <div className="line s-text"></div>
                    <div className="line s-btn"></div>
                </div>
            </main>
        );
    }
    if (estado === "inexistente") return <NaoEncontrada />;
    if (estado === "erro") {
        return <p className="vm-vazio">Não foi possível carregar o produto. Tente novamente em instantes.</p>;
    }

    const listaFotos = produto.images?.length ? produto.images : [produto.image];
    const precisaTamanho = produto.sizes?.length > 0;

    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        e.currentTarget.querySelector('img').style.transformOrigin = `${x}% ${y}%`;
    };

    function colocarNaSacola(abrirSacola) {
        if (precisaTamanho && !tamanho) {
            setAvisoTamanho(true);
            return false;
        }
        adicionar(produto, tamanho, quantidade, abrirSacola);
        return true;
    }

    return (
        <main className="pagina-produto">
            <nav className="trilha" aria-label="Você está em">
                <ol>
                    <li><Link to="/">Início</Link></li>
                    {produto.category && (
                        <li><Link to={`/categoria/${produto.category.slug}`}>{produto.category.name}</Link></li>
                    )}
                    <li aria-current="page">{produto.title}</li>
                </ol>
            </nav>

            <div className="conteudo-principal">
            <div className="galeria">
                <div className="moldura-zoom" onMouseMove={handleMouseMove}>
                    <img
                        className="principal"
                        src={listaFotos[fotoPrincipal]}
                        alt={produto.title}
                        width="800"
                        height="1000"
                        fetchPriority="high"
                    />
                </div>

                {listaFotos.length > 1 && (
                    <div className="miniaturas" role="group" aria-label="Fotos do produto">
                        {listaFotos.map((foto, index) => (
                            <button
                                key={index}
                                type="button"
                                className={fotoPrincipal === index ? "ativa" : ""}
                                aria-label={`Ver foto ${index + 1} de ${listaFotos.length}`}
                                aria-pressed={fotoPrincipal === index}
                                onClick={() => setFotoPrincipal(index)}
                            >
                                <img src={foto} alt="" loading="lazy" decoding="async" />
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="info">
                {produto.category && (
                    <Link to={`/categoria/${produto.category.slug}`} className="categoria-tag">
                        {produto.category.name}
                    </Link>
                )}
                <h1>{produto.title}</h1>
                <h2 className="produto-preco">{formatarPreco(produto.price)}</h2>
                <p className="pagamento">Pix, cartão ou combine pelo WhatsApp</p>

                {precisaTamanho && (
                    <div className="escolha-tamanho">
                        <p className="rotulo" id="rotulo-tamanho">
                            Tamanho{tamanho ? `: ${tamanho}` : ""}
                        </p>
                        <div className="vm-tamanhos" role="radiogroup" aria-labelledby="rotulo-tamanho">
                            {produto.sizes.map(s => (
                                <button
                                    key={s}
                                    type="button"
                                    role="radio"
                                    aria-checked={tamanho === s}
                                    className={`vm-tamanho ${tamanho === s ? "ativo" : ""}`}
                                    onClick={() => { setTamanho(s); setAvisoTamanho(false); }}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                        {avisoTamanho && <p className="aviso-tamanho" role="alert">Escolha um tamanho para continuar.</p>}
                    </div>
                )}

                <div className="escolha-quantidade">
                    <p className="rotulo">Quantidade</p>
                    <div className="quantidade-produto">
                        <button type="button" onClick={() => setQuantidade(q => Math.max(1, q - 1))} aria-label="Diminuir quantidade" disabled={quantidade <= 1}>−</button>
                        <span aria-live="polite">{quantidade}</span>
                        <button type="button" onClick={() => setQuantidade(q => Math.min(99, q + 1))} aria-label="Aumentar quantidade">+</button>
                    </div>
                </div>

                <div className="acoes">
                    <button
                        className="btn-comprar-prod"
                        onClick={() => { if (colocarNaSacola(false)) navigate("/checkout"); }}
                    >
                        Comprar agora
                    </button>
                    <button className="btn-carrinho" onClick={() => colocarNaSacola(true)}>
                        Adicionar à sacola
                    </button>
                </div>

                {produto.description && (
                    <div className="descricao">
                        <h3>Descrição</h3>
                        <p>{produto.description}</p>
                    </div>
                )}
            </div>
            </div>
        </main>
    )
}
