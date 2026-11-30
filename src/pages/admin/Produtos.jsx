import { useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatarPreco, TAMANHOS } from '../../config.js'

const VAZIO = { title: '', price: '', description: '', categoryId: '', images: [''], sizes: [] }

function FormProduto({ inicial, categorias, aoSalvar, aoCancelar }) {
  const [form, setForm] = useState(inicial
    ? { ...inicial, price: String(inicial.price), images: inicial.images?.length ? inicial.images : [inicial.image] }
    : VAZIO)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const alterarFoto = (i, valor) => setForm({ ...form, images: form.images.map((f, idx) => (idx === i ? valor : f)) })
  const removerFoto = (i) => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })
  const moverFoto = (i, d) => {
    const imgs = [...form.images]
    const j = i + d
    if (j < 0 || j >= imgs.length) return
    ;[imgs[i], imgs[j]] = [imgs[j], imgs[i]]
    setForm({ ...form, images: imgs })
  }
  const alternarTamanho = (t) => setForm({
    ...form,
    sizes: form.sizes.includes(t) ? form.sizes.filter(s => s !== t) : TAMANHOS.filter(x => x === t || form.sizes.includes(x)),
  })

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setSalvando(true)
    const corpo = {
      title: form.title,
      price: Number(String(form.price).replace(',', '.')),
      description: form.description,
      categoryId: form.categoryId,
      images: form.images.map(s => s.trim()).filter(Boolean),
      sizes: form.sizes,
    }
    try {
      const salvo = inicial
        ? await api(`/produtos/${inicial.id}`, { method: 'PUT', body: corpo })
        : await api('/produtos', { method: 'POST', body: corpo })
      aoSalvar(salvo)
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <form className="vm-cartao admin-form" onSubmit={salvar}>
      <h2 className="vm-subtitulo">{inicial ? 'Editar produto' : 'Novo produto'}</h2>
      {erro && <div className="vm-erro">{erro}</div>}

      <div className="vm-campo">
        <label htmlFor="pf-nome">Nome *</label>
        <input id="pf-nome" required value={form.title} onChange={alterar('title')} />
      </div>
      <div className="vm-linha">
        <div className="vm-campo">
          <label htmlFor="pf-preco">Preço (R$) *</label>
          <input id="pf-preco" required inputMode="decimal" placeholder="89,90" value={form.price} onChange={alterar('price')} />
        </div>
        <div className="vm-campo">
          <label htmlFor="pf-cat">Categoria *</label>
          <select id="pf-cat" required value={form.categoryId} onChange={alterar('categoryId')}>
            <option value="">Selecione...</option>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <div className="vm-campo">
        <label htmlFor="pf-desc">Descrição</label>
        <textarea id="pf-desc" rows="4" value={form.description} onChange={alterar('description')} />
      </div>

      <div className="vm-campo">
        <label>Tamanhos disponíveis</label>
        <div className="vm-tamanhos">
          {TAMANHOS.map(t => (
            <button type="button" key={t} className={`vm-tamanho ${form.sizes.includes(t) ? 'ativo' : ''}`} onClick={() => alternarTamanho(t)}>
              {t}
            </button>
          ))}
        </div>
        <span className="vm-ajuda">Deixe todos desmarcados para produtos de tamanho único (ex.: acessórios).</span>
      </div>

      <div className="vm-campo">
        <label>Fotos (links das imagens) *</label>
        <span className="vm-ajuda">A primeira foto é a capa. Cole o link de cada imagem (ex.: do Cloudinary, Imgur ou Google Drive público).</span>
        {form.images.map((foto, i) => (
          <div key={i} className="admin-foto">
            {foto ? <img src={foto} alt="" /> : <div className="admin-foto-vazia" />}
            <input value={foto} placeholder="https://..." onChange={e => alterarFoto(i, e.target.value)} aria-label={`Foto ${i + 1}`} />
            <button type="button" onClick={() => moverFoto(i, -1)} disabled={i === 0} aria-label="Mover para cima">↑</button>
            <button type="button" onClick={() => moverFoto(i, 1)} disabled={i === form.images.length - 1} aria-label="Mover para baixo">↓</button>
            <button type="button" onClick={() => removerFoto(i)} disabled={form.images.length === 1} aria-label="Remover foto">×</button>
          </div>
        ))}
        <button type="button" className="vm-btn vm-btn-sec vm-btn-peq admin-add-foto" onClick={() => setForm({ ...form, images: [...form.images, ''] })}>
          + Adicionar foto
        </button>
      </div>

      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar produto'}</button>
        <button type="button" className="vm-btn vm-btn-sec" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function AdminProdutos() {
  const [produtos, setProdutos] = useState(null)
  const [categorias, setCategorias] = useState([])
  const [editando, setEditando] = useState(null) // null | 'novo' | produto
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    Promise.all([api('/produtos'), api('/categorias')])
      .then(([p, c]) => { setProdutos(p); setCategorias(c) })
      .catch(e => setErro(e.message))
  }, [])

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase()
    return (produtos || []).filter(p => !t || p.title.toLowerCase().includes(t) || p.category?.name.toLowerCase().includes(t))
  }, [produtos, busca])

  async function excluir(p) {
    if (!confirm(`Excluir "${p.title}"? Essa ação não pode ser desfeita.`)) return
    try {
      await api(`/produtos/${p.id}`, { method: 'DELETE' })
      setProdutos(lista => lista.filter(x => x.id !== p.id))
    } catch (e) {
      alert(e.message)
    }
  }

  function aoSalvar(salvo) {
    setProdutos(lista => {
      const existe = lista.some(p => p.id === salvo.id)
      return existe ? lista.map(p => (p.id === salvo.id ? salvo : p)) : [salvo, ...lista]
    })
    setEditando(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (editando) {
    return (
      <FormProduto
        key={editando === 'novo' ? 'novo' : editando.id}
        inicial={editando === 'novo' ? null : editando}
        categorias={categorias}
        aoSalvar={aoSalvar}
        aoCancelar={() => setEditando(null)}
      />
    )
  }

  return (
    <section>
      <div className="admin-barra">
        <input type="search" placeholder="Buscar produto..." value={busca} onChange={e => setBusca(e.target.value)} aria-label="Buscar produto" />
        <button className="vm-btn vm-btn-peq" onClick={() => setEditando('novo')} disabled={categorias.length === 0}>
          + Novo produto
        </button>
      </div>
      {categorias.length === 0 && produtos && <p className="vm-ajuda">Crie uma categoria antes de cadastrar produtos.</p>}

      {erro && <div className="vm-erro">{erro}</div>}
      {!produtos && !erro && <p>Carregando...</p>}

      <div className="admin-lista">
        {filtrados.map(p => (
          <div key={p.id} className="admin-linha">
            <img src={p.image} alt="" />
            <div className="admin-linha-info">
              <strong>{p.title}</strong>
              <small>{p.category?.name} · {p.sizes.length ? p.sizes.join(', ') : 'Tamanho único'} · {p.images.length} foto(s)</small>
            </div>
            <span className="admin-preco">{formatarPreco(p.price)}</span>
            <div className="admin-linha-acoes">
              <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setEditando(p)}>Editar</button>
              <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => excluir(p)}>Excluir</button>
            </div>
          </div>
        ))}
        {produtos && filtrados.length === 0 && <p className="vm-vazio">Nenhum produto encontrado.</p>}
      </div>
    </section>
  )
}
