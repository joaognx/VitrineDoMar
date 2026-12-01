import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import ListaProdutos from '../../components/ListaProdutos';
import Filtros from '../../components/Filtros';
import Esqueleto from '../../components/Esqueleto';
import NaoEncontrada from '../naoencontrada/index.jsx';
import { API_URL } from '../../config.js';
import { filtrarEOrdenar, tamanhosDisponiveis } from '../../lib/filtrar.js';
import { useRestaurarRolagem } from '../../lib/rolagem.js';

import './style.css';

export default function Categoria() {
  const { slug } = useParams();
  return <PaginaCategoria key={slug} slug={slug} />;
}

function PaginaCategoria({ slug }) {

  const [categoria, setCategoria] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [tamanho, setTamanho] = useState("");
  const [minPreco, setMinPreco] = useState("");
  const [maxPreco, setMaxPreco] = useState("");
  const [ordem, setOrdem] = useState("recentes");
  const [estado, setEstado] = useState("carregando"); // carregando | ok | inexistente | erro
  useRestaurarRolagem(estado === "ok");

  useEffect(() => {
    let ativo = true;

    Promise.all([
      fetch(`${API_URL}/categorias/${encodeURIComponent(slug)}`),
      fetch(`${API_URL}/produtos?categoria=${encodeURIComponent(slug)}`),
    ])
      .then(async ([resCat, resProd]) => {
        if (!ativo) return;
        if (resCat.status === 404) return setEstado("inexistente");
        if (!resCat.ok || !resProd.ok) throw new Error();
        const cat = await resCat.json();
        const prods = await resProd.json();
        if (!ativo) return;
        setCategoria(cat);
        setProdutos(prods);
        setEstado("ok");
        document.title = `Vitrine do Mar – ${cat.name}`;
      })
      .catch(() => ativo && setEstado("erro"));

    return () => { ativo = false; };
  }, [slug]);

  if (estado === "carregando") return <Esqueleto />;
  if (estado === "inexistente") return <NaoEncontrada />;
  if (estado === "erro") {
    return <p className="vm-vazio">Não foi possível carregar os produtos. Tente novamente em instantes.</p>;
  }

  const exibidos = filtrarEOrdenar(produtos, { tamanho, minPreco, maxPreco, ordem });

  return (
    <main className="container-cat">
      <h1 className="titulo-categoria">{categoria.name}</h1>

      <Filtros
        tamanhos={tamanhosDisponiveis(produtos)}
        tamanho={tamanho}
        setTamanho={setTamanho}
        minPreco={minPreco}
        setMinPreco={setMinPreco}
        maxPreco={maxPreco}
        setMaxPreco={setMaxPreco}
        ordem={ordem}
        setOrdem={setOrdem}
        total={exibidos.length}
      />

      <ListaProdutos produtos={exibidos} />
    </main>
  );
}
