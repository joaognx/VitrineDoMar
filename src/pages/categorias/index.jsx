import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Topo from '../../components/Topo';
import Rodape from '../../components/Rodapé';
import ListaProdutos from '../../components/ListaProdutos';
import Filtros from '../../components/Filtros';

import './style.css';

const categorias = {
  biquinis: "Biquínis",
  maios: "Maiôs",
  acessorios: "Acessórios",
  infantil: "Infantil",
  vestidos: "Vestidos",
  masculino: "Masculino",
  "saidas-de-praia": "Saídas de Praia",
};

export default function Categoria() {
  const { slug } = useParams();

  const [produtos, setProdutos] = useState([]);
  const [minPreco, setMinPreco] = useState("");
  const [maxPreco, setMaxPreco] = useState("");
  const [loading, setLoading] = useState(true);

  const nomeExibicao = categorias[slug] || slug;

  useEffect(() => {
    document.title = `Vitrine do Mar – ${nomeExibicao}`;
    setLoading(true);

    fetch('https://vitrinedomar-backend.onrender.com/produtos')
      .then(res => res.json())
      .then(setProdutos)
      .catch(() => setProdutos([]))
      .finally(() => setLoading(false));
  }, [slug, nomeExibicao]);

  const produtosExibidos = produtos.filter(produto => {
    const categoriaOk = produto.category?.slug === slug;
    const minOk = minPreco === "" || produto.price >= Number(minPreco);
    const maxOk = maxPreco === "" || produto.price <= Number(maxPreco);

    return categoriaOk && minOk && maxOk;
  });

  if (loading) {
    return (
      <div className="home">
        <Topo />
        <section className="nov loading-container">
          <h2 className="tit-nov">CARREGANDO...</h2>

          <div className="skeleton-wrapper">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-text" />
                <div className="skeleton-btn" />
              </div>
            ))}
          </div>
        </section>
        <Rodape />
      </div>
    );
  }

  return (
    <div className="home">
      <Topo />

      <main className="container-cat">
        <Filtros
          minPreco={minPreco}
          setMinPreco={setMinPreco}
          maxPreco={maxPreco}
          setMaxPreco={setMaxPreco}
        />

        <h1 className="titulo-categoria">{nomeExibicao}</h1>

        <ListaProdutos
          produtos={produtosExibidos}
        />
      </main>

      <Rodape />
    </div>
  );
}
