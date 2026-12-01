import "./style.css"
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URL, formatarPreco } from "../../config.js";
import { useCarrinho } from "../../contexts/carrinho.js";
import NaoEncontrada from "../naoencontrada/index.jsx";
import { esgotado, saldoTamanho } from "../../lib/estoque.js";
import { useLoja, linkWhatsAppLoja } from "../../contexts/loja.js";
import Relacionados from "../../components/Relacionados.jsx";
import GuiaTamanhos from "../../components/GuiaTamanhos.jsx";

// O key faz a página reiniciar do zero ao navegar de um produto para outro.
// Formas de pagamento ativas, em texto: "Pix, cartão de crédito ou combine pelo WhatsApp"
function textoPagamento(recursos = {}) {
    const formas = []
    if (recursos.pix) formas.push('Pix')
    if (recursos.cartao) formas.push('cartão de crédito')
    return formas.length ? `${formas.join(', ')} ou combine pelo WhatsApp` : 'Combine o pagamento pelo WhatsApp'
}

export default function PaginaProduto() {
    const { prodslug } = useParams();
    return <DetalheProduto key={prodslug} prodslug={prodslug} />;
}

function DetalheProduto({ prodslug }) {
    const navigate = useNavigate();
    const { adicionar, itens } = useCarrinho();
    const loja = useLoja();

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
                // Já seleciona quando só há um tamanho disponível
                const livres = (data.sizes || []).filter(s => saldoTamanho(data, s) > 0);
                if (livres.length === 1) setTamanho(livres[0]);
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
    const semEstoque = esgotado(produto);
    // Quanto ainda dá para colocar na sacola (desconta o que já está nela)
    const naSacola = itens.filter(i => i.id === produto.id && (i.size || '') === (tamanho || '')).reduce((s, i) => s + i.quantidade, 0);
    const saldo = precisaTamanho && !tamanho ? Infinity : saldoTamanho(produto, tamanho);
    const maximo = Math.max(0, Math.min(99, saldo - naSacola));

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
        if (maximo <= 0) return false;
        adicionar(produto, tamanho, Math.min(quantidade, maximo), abrirSacola);
        setQuantidade(1);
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
                <p className="pagamento">{textoPagamento(loja.recursos)}</p>

                {semEstoque && (
                    <div className="aviso-esgotado" role="status">
                        <strong>Produto esgotado.</strong>
                        <span>Quer ser avisada quando chegar? Fale com a gente.</span>
                        <a
                            className="vm-btn vm-btn-whats"
                            href={linkWhatsAppLoja(loja, `Olá! Tenho interesse no produto "${produto.title}", que está esgotado. Pode me avisar quando chegar?`)}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Avise-me pelo WhatsApp
                        </a>
                    </div>
                )}

                {!semEstoque && precisaTamanho && (
                    <div className="escolha-tamanho">
                        <div className="rotulo-linha">
                            <p className="rotulo" id="rotulo-tamanho">
                                Tamanho{tamanho ? `: ${tamanho}` : ""}
                            </p>
                            <GuiaTamanhos />
                        </div>
                        <div className="vm-tamanhos" role="radiogroup" aria-labelledby="rotulo-tamanho">
                            {produto.sizes.map(s => {
                                const acabou = saldoTamanho(produto, s) <= 0;
                                return (
                                    <button
                                        key={s}
                                        type="button"
                                        role="radio"
                                        aria-checked={tamanho === s}
                                        aria-disabled={acabou}
                                        disabled={acabou}
                                        title={acabou ? "Esgotado" : undefined}
                                        className={`vm-tamanho ${tamanho === s ? "ativo" : ""} ${acabou ? "esgotado" : ""}`}
                                        onClick={() => { setTamanho(s); setAvisoTamanho(false); setQuantidade(1); }}
                                    >
                                        {s}
                                        {acabou && <span className="sr-only"> (esgotado)</span>}
                                    </button>
                                );
                            })}
                        </div>
                        {avisoTamanho && <p className="aviso-tamanho" role="alert">Escolha um tamanho para continuar.</p>}
                    </div>
                )}

                {!semEstoque && (<>
                {Number.isFinite(saldo) && saldo > 0 && saldo <= 3 && maximo > 0 && (
                    <p className="ultimas-unidades">
                        {saldo === 1 ? "Última unidade" : `Últimas ${saldo} unidades`}{precisaTamanho ? ` no tamanho ${tamanho}` : ""}!
                    </p>
                )}
                {Number.isFinite(saldo) && naSacola > 0 && maximo === 0 && (
                    <p className="ultimas-unidades">Você já colocou todas as unidades disponíveis na sacola.</p>
                )}
                <div className="escolha-quantidade">
                    <p className="rotulo">Quantidade</p>
                    <div className="quantidade-produto">
                        <button type="button" onClick={() => setQuantidade(q => Math.max(1, q - 1))} aria-label="Diminuir quantidade" disabled={quantidade <= 1}>−</button>
                        <span aria-live="polite">{quantidade}</span>
                        <button type="button" onClick={() => setQuantidade(q => Math.min(Math.max(1, maximo), q + 1))} aria-label="Aumentar quantidade" disabled={quantidade >= maximo}>+</button>
                    </div>
                </div>

                <div className="acoes">
                    <button
                        className="btn-comprar-prod"
                        onClick={() => { if (colocarNaSacola(false)) navigate("/checkout"); }}
                        disabled={maximo <= 0}
                    >
                        Comprar agora
                    </button>
                    <button className="btn-carrinho" onClick={() => colocarNaSacola(true)} disabled={maximo <= 0}>
                        Adicionar à sacola
                    </button>
                </div>
                </>)}

                {produto.description && (
                    <div className="descricao">
                        <h3>Descrição</h3>
                        <p>{produto.description}</p>
                    </div>
                )}
            </div>
            </div>

            <Relacionados produto={produto} />
        </main>
    )
}
