import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ListaProdutos from '../../components/ListaProdutos.jsx';
import Esqueleto from '../../components/Esqueleto.jsx';
import Filtros from '../../components/Filtros.jsx';
import { API_URL } from '../../config.js';
import { filtrarEOrdenar, tamanhosDisponiveis } from '../../lib/filtrar.js';
import { useRestaurarRolagem } from '../../lib/rolagem.js';
import "./style.css"

export default function PaginaBusca() {
  const { termo } = useParams();
  return <ResultadosBusca key={termo} termo={termo} />;
}

function ResultadosBusca({ termo }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tamanho, setTamanho] = useState("");
  const [minPreco, setMinPreco] = useState("");
  const [maxPreco, setMaxPreco] = useState("");
  const [ordem, setOrdem] = useState("recentes");
  useRestaurarRolagem(!loading);

  useEffect(() => {
    let ativo = true;
    document.title = `Resultados para "${termo}" – Vitrine do Mar`;

    fetch(`${API_URL}/produtos?q=${encodeURIComponent(termo)}`)
      .then(res => res.json())
      .then(data => ativo && setProdutos(Array.isArray(data) ? data : []))
      .catch(() => ativo && setProdutos([]))
      .finally(() => ativo && setLoading(false));

    return () => { ativo = false; };
  }, [termo]);

  if (loading) return <Esqueleto titulo="Buscando…" />;

  const exibidos = filtrarEOrdenar(produtos, { tamanho, minPreco, maxPreco, ordem });

  return (
    <main className="container-busca">
      <h2 className="titulo-busca">Resultados para: <span>"{termo}"</span></h2>

      {produtos.length > 0 ? (
        <>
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
        </>
      ) : (
        <div className="sem-resultados">
          <p>Poxa, não encontramos nada para "<strong>{termo}</strong>".</p>
          <p>Tente usar palavras mais genéricas ou verifique a ortografia.</p>
        </div>
      )}
    </main>
  );
}
