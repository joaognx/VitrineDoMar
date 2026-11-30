// Cartões "fantasma" exibidos enquanto os produtos carregam.
export default function Esqueleto({ titulo = 'CARREGANDO...' }) {
  return (
    <section className="nov loading-container" aria-busy="true">
      <h2 className="tit-nov">{titulo}</h2>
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
  )
}
