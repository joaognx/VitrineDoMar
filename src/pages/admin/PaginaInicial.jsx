import AdminCarrossel from './Carrossel.jsx'
import NovidadesAdmin from './NovidadesAdmin.jsx'

// Tudo o que aparece na página inicial: carrossel e Novidades.
// (A ordem de "Populares" fica na aba Categorias.)
export default function AdminPaginaInicial({ irPara }) {
  return (
    <>
      <section className="admin-secao">
        <h2 className="vm-subtitulo">Carrossel</h2>
        <AdminCarrossel />
      </section>
      <section className="admin-secao">
        <h2 className="vm-subtitulo">Novidades</h2>
        <NovidadesAdmin />
      </section>
      <section className="admin-secao">
        <h2 className="vm-subtitulo">Populares</h2>
        <p className="vm-ajuda">
          As categorias de "Populares" seguem a ordem da aba{' '}
          <button type="button" className="link-acao" onClick={() => irPara('categorias')}>Categorias</button>.
        </p>
      </section>
    </>
  )
}
