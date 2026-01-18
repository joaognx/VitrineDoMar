import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import ListaProdutos from '../../components/ListaProdutos.jsx';
import Topo from '../../components/Topo.jsx';
import Rodape from '../../components/Rodapé.jsx';
import "./style.css"

function removerAcentos(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function PaginaBusca() {
  const { termo } = useParams(); 
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    
    fetch('https://vitrinedomar-backend.onrender.com/produtos')
      .then(res => res.json())
      .then(data => {
        setProdutos(data); 
        setLoading(false);
      })
      .catch(() => {
        setProdutos([]);
        setLoading(false);
      });
  }, [termo]); 


  const termoNormalizado = removerAcentos(termo.toLowerCase());

const resultados = produtos.filter(p => {
  const title = removerAcentos(p.title.toLowerCase());
  const category = removerAcentos(p.category.name.toLowerCase());

  return (
    title.includes(termoNormalizado) ||
    category.includes(termoNormalizado)
  );
});

  useEffect(() => {
    document.title = `Resultado de buscas para ${termo}`;
  }, [termo]); 

  if (loading) {
    return (
        <>
          <Topo />
          <section className="nov loading-container">
              <h2 className="tit-nov">BUSCANDO...</h2>
              <div className="skeleton-wrapper">
                  {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="skeleton-card">
                          <div className="skeleton-img"></div>
                          <div className="skeleton-text"></div>
                          <div className="skeleton-btn"></div>
                      </div>
                  ))}
              </div>
          </section>
        </>
    );
  }
  
  return (
    <>
      <Topo />
      <main className="container-busca">
        <h2 className="titulo-busca">Resultados para: <span>"{termo}"</span></h2>
        
        {resultados.length > 0 ? (
          <ListaProdutos produtos={resultados} />
        ) : (
          <div className="sem-resultados">
            <p>Poxa, não encontramos nada para "<strong>{termo}</strong>".</p>
            <p>Tente usar palavras mais genéricas ou verifique a ortografia.</p>
          </div>
        )}
      </main>
      <Rodape />
    </>
  );
}