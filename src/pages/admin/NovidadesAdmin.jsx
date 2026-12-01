import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { esgotado } from '../../lib/estoque.js'
import BuscaProduto from './BuscaProduto.jsx'

const LIMITE = 20

// Escolha e ordem dos produtos da seção "Novidades" da página inicial
export default function NovidadesAdmin() {
  const [produtos, setProdutos] = useState(null)
  const [lista, setLista] = useState([]) // produtos escolhidos, na ordem
  const [salvoIds, setSalvoIds] = useState('')
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    api('/produtos/admin/todos')
      .then((todos) => {
        setProdutos(todos)
        const escolhidos = todos.filter((p) => p.novidadeOrdem != null).sort((a, b) => a.novidadeOrdem - b.novidadeOrdem)
        setLista(escolhidos)
        setSalvoIds(escolhidos.map((p) => p.id).join(','))
      })
      .catch((e) => setErro(e.message))
  }, [])

  const alterado = lista.map((p) => p.id).join(',') !== salvoIds

  function adicionar(p) {
    setOk('')
    if (lista.some((x) => x.id === p.id)) return
    if (lista.length >= LIMITE) return setErro(`Escolha no máximo ${LIMITE} produtos.`)
    setErro('')
    setLista((l) => [...l, p])
  }

  function mover(i, d) {
    const nova = [...lista]
    const j = i + d
    if (j < 0 || j >= nova.length) return
    ;[nova[i], nova[j]] = [nova[j], nova[i]]
    setLista(nova)
    setOk('')
  }

  async function salvar(ids = lista.map((p) => p.id)) {
    setErro(''); setOk(''); setSalvando(true)
    try {
      await api('/produtos/novidades', { method: 'PUT', body: { ids } })
      setSalvoIds(ids.join(','))
      setOk(ids.length ? 'Novidades salvas. A página inicial já foi atualizada.' : 'Pronto: as Novidades voltaram a mostrar os produtos mais recentes.')
    } catch (e) {
      setErro(e.message)
    } finally {
      setSalvando(false)
    }
  }

  if (!produtos) return erro ? <div className="vm-erro">{erro}</div> : <p className="admin-carregando">Carregando…</p>

  return (
    <div>
      <p className="vm-ajuda novidades-modo">
        {lista.length === 0
          ? 'Nenhum produto escolhido: o site mostra automaticamente os 10 produtos mais recentes (sem os esgotados). Adicione produtos abaixo para escolher você mesma.'
          : `Mostrando os ${lista.length} produto(s) abaixo, nesta ordem. Produtos esgotados ou ocultos ficam fora do site automaticamente.`}
      </p>

      <BuscaProduto produtos={produtos.filter((p) => !lista.some((x) => x.id === p.id))} aoEscolher={adicionar} rotulo="Adicionar produto às Novidades" id="nv-busca" mostrarEstoque />

      {lista.length > 0 && (
        <ol className="admin-lista lista-ordenada">
          {lista.map((p, i) => {
            const fora = p.ativo === false ? 'oculto no site' : esgotado(p) ? 'esgotado' : ''
            return (
              <li key={p.id} className="admin-linha">
                <div className="admin-ordem">
                  <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir ${p.title}`}>↑</button>
                  <button type="button" onClick={() => mover(i, 1)} disabled={i === lista.length - 1} aria-label={`Descer ${p.title}`}>↓</button>
                </div>
                <span className="posicao" aria-hidden="true">{i + 1}</span>
                <img src={p.image} alt="" />
                <div className="admin-linha-info">
                  <strong>{p.title}</strong>
                  <small>
                    {formatarPreco(p.price)}
                    {fora && <span className="aviso-item"> · {fora}: não aparece agora</span>}
                  </small>
                </div>
                <div className="admin-linha-acoes">
                  <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => { setLista((l) => l.filter((x) => x.id !== p.id)); setOk('') }}>Tirar</button>
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {ok && !alterado && <div className="vm-ok" role="status">{ok}</div>}
      <div className="admin-form-acoes">
        <button type="button" className="vm-btn" disabled={!alterado || salvando} onClick={() => salvar()}>
          {salvando ? 'Salvando…' : alterado ? 'Salvar Novidades' : 'Salvo'}
        </button>
        {salvoIds && (
          <button type="button" className="link-acao" onClick={() => { setLista([]); salvar([]) }} disabled={salvando}>
            Voltar ao automático (mais recentes)
          </button>
        )}
      </div>
    </div>
  )
}
