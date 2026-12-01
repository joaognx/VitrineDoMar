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

  // Troca de posição e salva a nova ordem
  async function mover(i, d) {
    const nova = [...categorias]
    const j = i + d
    if (j < 0 || j >= nova.length) return
    ;[nova[i], nova[j]] = [nova[j], nova[i]]
    setCategorias(nova)
    try {
      await api('/categorias/ordem', { method: 'PUT', body: { ids: nova.map(c => c.id) } })
    } catch (e) {
      setErro(e.message)
    }
  }

  function aoSalvar(salvo) {
    setCategorias(lista => (lista.some(c => c.id === salvo.id)
      ? lista.map(c => (c.id === salvo.id ? { ...c, ...salvo } : c))
      : [...lista, { ...salvo, quantidadeProdutos: 0 }]))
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

  // As 4 primeiras que têm produtos visíveis aparecem em "Populares" (categorias vazias são puladas)
  const populares = new Set((categorias || []).filter(c => c.quantidadeProdutos > 0).slice(0, 4).map(c => c.id))

  return (
    <section>
      <div className="admin-barra">
        <p className="vm-ajuda">
          Use as setas para escolher a ordem do menu. As <strong>4 primeiras</strong> que têm produtos aparecem em
          {' '}<strong>Populares</strong>, na página inicial. Categorias sem produtos ficam escondidas no site.
        </p>
        <button className="vm-btn vm-btn-peq" onClick={() => setEditando('novo')}>+ Nova categoria</button>
      </div>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!categorias && !erro && <p className="admin-carregando">Carregando…</p>}
      <ol className="admin-lista lista-ordenada">
        {categorias?.map((c, i) => (
          <li key={c.id} className="admin-linha">
            <div className="admin-ordem">
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${c.name}`}>↑</button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === categorias.length - 1} aria-label={`Descer ${c.name}`}>↓</button>
            </div>
            <span className="posicao" aria-hidden="true">{i + 1}</span>
            <img src={c.image} alt="" />
            <div className="admin-linha-info">
              <strong>
                {c.name}
                {populares.has(c.id) && <span className="selo-popular">Em Populares</span>}
              </strong>
              <small>
                {c.quantidadeProdutos === 0
                  ? 'Sem produtos visíveis · escondida no site'
                  : `${c.quantidadeProdutos} produto(s)`} · /categoria/{c.slug}
              </small>
            </div>
            <div className="admin-linha-acoes">
              <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setEditando(c)}>Editar</button>
              <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => excluir(c)}>Excluir</button>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
