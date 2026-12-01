import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import CampoFoto from './CampoFoto.jsx'

function FormCategoria({ inicial, aoSalvar, aoCancelar }) {
  const [form, setForm] = useState({ name: inicial?.name || '', image: inicial?.image || '' })
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    if (!form.image) return setErro('Envie uma foto para a categoria.')
    setSalvando(true)
    try {
      const salvo = inicial
        ? await api(`/categorias/${inicial.id}`, { method: 'PUT', body: form })
        : await api('/categorias', { method: 'POST', body: form })
      aoSalvar(salvo)
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <form className="vm-cartao admin-form" onSubmit={salvar}>
      <h2 className="vm-subtitulo">{inicial ? 'Editar categoria' : 'Nova categoria'}</h2>
      {erro && <div className="vm-erro">{erro}</div>}
      <div className="vm-campo">
        <label htmlFor="cf-nome">Nome *</label>
        <input id="cf-nome" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        {inicial && <span className="vm-ajuda">Mudar o nome também muda o endereço da página da categoria.</span>}
      </div>
      <CampoFoto
        id="cf-img" rotulo="Foto da categoria" obrigatorio proporcao="3 / 4" largura={160}
        ajuda="Aparece em Populares, na página inicial. Prefira uma foto em pé."
        valor={form.image} aoMudar={(url) => setForm(f => ({ ...f, image: url }))}
      />
      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" className="vm-btn vm-btn-sec" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState(null)
  const [editando, setEditando] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api('/categorias').then(setCategorias).catch(e => setErro(e.message))
  }, [])

  async function excluir(c) {
    if (!confirm(`Excluir a categoria "${c.name}"?`)) return
    try {
      await api(`/categorias/${c.id}`, { method: 'DELETE' })
      setCategorias(lista => lista.filter(x => x.id !== c.id))
    } catch (e) {
      alert(e.message)
    }
  }

  function aoSalvar(salvo) {
    setCategorias(lista => (lista.some(c => c.id === salvo.id) ? lista.map(c => (c.id === salvo.id ? salvo : c)) : [...lista, salvo]))
    setEditando(null)
  }

  if (editando) {
    return (
      <FormCategoria
        key={editando === 'novo' ? 'novo' : editando.id}
        inicial={editando === 'novo' ? null : editando}
        aoSalvar={aoSalvar}
        aoCancelar={() => setEditando(null)}
      />
    )
  }

  return (
    <section>
      <div className="admin-barra">
        <p className="vm-ajuda">As 4 primeiras categorias aparecem em "Populares" na página inicial.</p>
        <button className="vm-btn vm-btn-peq" onClick={() => setEditando('novo')}>+ Nova categoria</button>
      </div>
      {erro && <div className="vm-erro">{erro}</div>}
      {!categorias && !erro && <p>Carregando...</p>}
      <div className="admin-lista">
        {categorias?.map(c => (
          <div key={c.id} className="admin-linha">
            <img src={c.image} alt="" />
            <div className="admin-linha-info">
              <strong>{c.name}</strong>
              <small>/categoria/{c.slug}</small>
            </div>
            <div className="admin-linha-acoes">
              <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setEditando(c)}>Editar</button>
              <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => excluir(c)}>Excluir</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
