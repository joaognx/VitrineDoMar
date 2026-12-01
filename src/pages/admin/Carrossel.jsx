import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { linkDoSlide } from '../../lib/slides.js'
import CampoFoto from './CampoFoto.jsx'

const TIPOS = [
  { id: 'NENHUM', nome: 'Nenhum lugar (só a imagem)' },
  { id: 'PRODUTO', nome: 'Um produto' },
  { id: 'CATEGORIA', nome: 'Uma categoria' },
  { id: 'EXTERNO', nome: 'Outro site (Instagram, promoção…)' },
]

function FormSlide({ inicial, produtos, categorias, aoSalvar, aoCancelar }) {
  const [form, setForm] = useState({
    image: inicial?.image || '',
    imageMobile: inicial?.imageMobile || '',
    titulo: inicial?.titulo || '',
    tipoLink: inicial?.tipoLink || 'NENHUM',
    alvo: inicial?.alvo || '',
    ativo: inicial?.ativo ?? true,
  })
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    if (!form.image) return setErro('Envie a foto do slide.')
    setSalvando(true)
    try {
      const salvo = inicial
        ? await api(`/slides/${inicial.id}`, { method: 'PUT', body: form })
        : await api('/slides', { method: 'POST', body: form })
      aoSalvar(salvo)
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <form className="vm-cartao admin-form" onSubmit={salvar}>
      <h2 className="vm-subtitulo">{inicial ? 'Editar slide' : 'Novo slide'}</h2>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}

      <CampoFoto
        id="sl-img" rotulo="Foto para computador" obrigatorio proporcao="16 / 5" largura={360} ladoMaximo={1920}
        ajuda="Use uma foto bem larga (deitada), como uma faixa."
        valor={form.image} aoMudar={(url) => setForm(f => ({ ...f, image: url }))}
      />
      <CampoFoto
        id="sl-img-m" rotulo="Foto para celular" proporcao="4 / 3" largura={160} ladoMaximo={1200}
        ajuda="Uma foto mais quadrada fica melhor na tela do celular. Se não enviar, o celular usa a foto de computador."
        valor={form.imageMobile} aoMudar={(url) => setForm(f => ({ ...f, imageMobile: url }))}
      />
      <div className="vm-campo">
        <label htmlFor="sl-titulo">Descrição da imagem <span className="opcional">(opcional, ajuda quem usa leitor de tela)</span></label>
        <input id="sl-titulo" placeholder="Ex.: Coleção Verão 2027" value={form.titulo} onChange={alterar('titulo')} maxLength={120} />
      </div>

      <div className="vm-linha">
        <div className="vm-campo">
          <label htmlFor="sl-tipo">Ao clicar, levar para</label>
          <select id="sl-tipo" value={form.tipoLink} onChange={e => setForm({ ...form, tipoLink: e.target.value, alvo: '' })}>
            {TIPOS.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
          </select>
        </div>
        {form.tipoLink === 'PRODUTO' && (
          <div className="vm-campo">
            <label htmlFor="sl-alvo">Produto *</label>
            <select id="sl-alvo" required value={form.alvo} onChange={alterar('alvo')}>
              <option value="">Selecione…</option>
              {produtos.map(p => <option key={p.id} value={p.slug}>{p.title}</option>)}
            </select>
          </div>
        )}
        {form.tipoLink === 'CATEGORIA' && (
          <div className="vm-campo">
            <label htmlFor="sl-alvo">Categoria *</label>
            <select id="sl-alvo" required value={form.alvo} onChange={alterar('alvo')}>
              <option value="">Selecione…</option>
              {categorias.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
        )}
        {form.tipoLink === 'EXTERNO' && (
          <div className="vm-campo">
            <label htmlFor="sl-alvo">Endereço do site *</label>
            <input id="sl-alvo" type="url" required placeholder="https://www.instagram.com/..." value={form.alvo} onChange={alterar('alvo')} />
          </div>
        )}
      </div>

      <label className="admin-check">
        <input type="checkbox" checked={form.ativo} onChange={e => setForm({ ...form, ativo: e.target.checked })} />
        Mostrar no site
      </label>

      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar slide'}</button>
        <button type="button" className="vm-btn vm-btn-sec" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

function descreverLink(slide, produtos, categorias) {
  if (slide.tipoLink === 'PRODUTO') return `Produto: ${produtos.find(p => p.slug === slide.alvo)?.title || slide.alvo}`
  if (slide.tipoLink === 'CATEGORIA') return `Categoria: ${categorias.find(c => c.slug === slide.alvo)?.name || slide.alvo}`
  if (slide.tipoLink === 'EXTERNO') return `Site: ${slide.alvo.replace(/^https?:\/\/(www\.)?/, '')}`
  return 'Ao clicar: nada'
}

export default function AdminCarrossel() {
  const [slides, setSlides] = useState(null)
  const [produtos, setProdutos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [editando, setEditando] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    Promise.all([api('/slides/todos'), api('/produtos'), api('/categorias')])
      .then(([s, p, c]) => { setSlides(s); setProdutos(p); setCategorias(c) })
      .catch(e => setErro(e.message))
  }, [])

  async function mover(i, d) {
    const nova = [...slides]
    const j = i + d
    if (j < 0 || j >= nova.length) return
    ;[nova[i], nova[j]] = [nova[j], nova[i]]
    setSlides(nova)
    try {
      setSlides(await api('/slides/ordem', { method: 'PUT', body: { ids: nova.map(s => s.id) } }))
    } catch (e) {
      setErro(e.message)
    }
  }

  async function alternarAtivo(s) {
    try {
      const salvo = await api(`/slides/${s.id}`, { method: 'PUT', body: { ...s, ativo: !s.ativo } })
      setSlides(lista => lista.map(x => (x.id === salvo.id ? salvo : x)))
    } catch (e) {
      setErro(e.message)
    }
  }

  async function excluir(s) {
    if (!confirm('Excluir este slide?')) return
    try {
      await api(`/slides/${s.id}`, { method: 'DELETE' })
      setSlides(lista => lista.filter(x => x.id !== s.id))
    } catch (e) {
      setErro(e.message)
    }
  }

  function aoSalvar(salvo) {
    setSlides(lista => (lista.some(s => s.id === salvo.id) ? lista.map(s => (s.id === salvo.id ? salvo : s)) : [...lista, salvo]))
    setEditando(null)
  }

  if (editando) {
    return (
      <FormSlide
        key={editando === 'novo' ? 'novo' : editando.id}
        inicial={editando === 'novo' ? null : editando}
        produtos={produtos}
        categorias={categorias}
        aoSalvar={aoSalvar}
        aoCancelar={() => setEditando(null)}
      />
    )
  }

  return (
    <section>
      <div className="admin-barra">
        <p className="vm-ajuda">Os slides aparecem no topo da página inicial, nesta ordem. Sem nenhum slide ativo, o site mostra o logo.</p>
        <button className="vm-btn vm-btn-peq" onClick={() => setEditando('novo')}>+ Novo slide</button>
      </div>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!slides && !erro && <p className="admin-carregando">Carregando…</p>}
      {slides?.length === 0 && <p className="vm-vazio">Nenhum slide cadastrado ainda.</p>}

      <div className="admin-lista">
        {slides?.map((s, i) => {
          const link = linkDoSlide(s)
          return (
            <div key={s.id} className={`admin-linha admin-slide ${s.ativo ? '' : 'inativo'}`}>
              <div className="admin-ordem">
                <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label="Mover para cima">↑</button>
                <button type="button" onClick={() => mover(i, 1)} disabled={i === slides.length - 1} aria-label="Mover para baixo">↓</button>
              </div>
              <img src={s.image} alt="" className="admin-slide-img" />
              <div className="admin-linha-info">
                <strong>{s.titulo || `Slide ${i + 1}`}</strong>
                <small>
                  {descreverLink(s, produtos, categorias)}
                  {link?.externo && <> · <a href={link.href} target="_blank" rel="noopener noreferrer">abrir</a></>}
                </small>
                {!s.ativo && <small className="admin-oculto">Oculto no site</small>}
              </div>
              <div className="admin-linha-acoes">
                <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => alternarAtivo(s)}>{s.ativo ? 'Ocultar' : 'Mostrar'}</button>
                <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setEditando(s)}>Editar</button>
                <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => excluir(s)}>Excluir</button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
