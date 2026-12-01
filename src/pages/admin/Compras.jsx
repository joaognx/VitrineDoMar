import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { dataCurta, hojeISO, rotuloTamanho } from './comum.js'
import BuscaProduto from './BuscaProduto.jsx'

const numero = (v) => Number(String(v ?? '').replace(',', '.')) || 0

function NovaCompra({ produtos, aoSalvar, aoCancelar }) {
  const [fornecedor, setFornecedor] = useState('')
  const [data, setData] = useState(hojeISO())
  const [observacao, setObservacao] = useState('')
  const [itens, setItens] = useState([])
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Um produto entra com uma linha por tamanho; o que ficar com quantidade 0 é ignorado.
  function adicionar(p) {
    if (itens.some((i) => i.produto.id === p.id)) return
    const tamanhos = p.sizes.length ? p.sizes : ['']
    const custo = p.custo != null ? String(p.custo).replace('.', ',') : ''
    setItens((l) => [...l, { produto: p, custo, qtds: Object.fromEntries(tamanhos.map((s) => [s, ''])) }])
  }

  const total = itens.reduce((s, i) => s + Object.values(i.qtds).reduce((t, q) => t + numero(q), 0) * numero(i.custo), 0)

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    const linhas = itens.flatMap((i) => Object.entries(i.qtds)
      .filter(([, q]) => numero(q) > 0)
      .map(([size, q]) => ({ produtoId: i.produto.id, size, quantidade: Math.floor(numero(q)), custoUnitario: i.custo })))
    if (linhas.length === 0) return setErro('Informe a quantidade de pelo menos um tamanho.')
    setSalvando(true)
    try {
      aoSalvar(await api('/compras', { method: 'POST', body: { fornecedor, data, observacao, itens: linhas } }))
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <form className="vm-cartao admin-form admin-form-largo" onSubmit={salvar}>
      <h2 className="vm-subtitulo">Nova compra</h2>
      <p className="vm-ajuda">Registre a mercadoria que chegou: as peças entram no estoque e o custo médio de cada produto é atualizado.</p>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      <div className="vm-linha">
        <div className="vm-campo">
          <label htmlFor="cp-forn">Fornecedor *</label>
          <input id="cp-forn" required value={fornecedor} onChange={(e) => setFornecedor(e.target.value)} />
        </div>
        <div className="vm-campo campo-data">
          <label htmlFor="cp-data">Data</label>
          <input id="cp-data" type="date" value={data} max={hojeISO()} onChange={(e) => setData(e.target.value)} />
        </div>
      </div>

      <BuscaProduto produtos={produtos} aoEscolher={adicionar} rotulo="Adicionar produto" id="cp-busca" mostrarEstoque />

      {itens.length > 0 && (
        <ul className="compra-itens">
          {itens.map((i) => (
            <li key={i.produto.id}>
              <div className="compra-item-topo">
                <img src={i.produto.image} alt="" />
                <strong>{i.produto.title}</strong>
                <button type="button" className="remover" onClick={() => setItens((l) => l.filter((x) => x.produto.id !== i.produto.id))}>Remover</button>
              </div>
              <div className="compra-item-campos">
                {Object.keys(i.qtds).map((s) => (
                  <label key={s} className="estoque-qtd">
                    <span>{rotuloTamanho(s)}</span>
                    <input
                      type="number" min="0" inputMode="numeric" placeholder="0" value={i.qtds[s]}
                      onChange={(e) => setItens((l) => l.map((x) => (x.produto.id === i.produto.id ? { ...x, qtds: { ...x.qtds, [s]: e.target.value } } : x)))}
                    />
                  </label>
                ))}
                <label className="estoque-qtd custo">
                  <span>Custo/peça (R$)</span>
                  <input
                    inputMode="decimal" required placeholder="0,00" value={i.custo}
                    onChange={(e) => setItens((l) => l.map((x) => (x.produto.id === i.produto.id ? { ...x, custo: e.target.value } : x)))}
                  />
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="vm-campo">
        <label htmlFor="cp-obs">Observação</label>
        <input id="cp-obs" placeholder="Ex.: nota fiscal nº 123" value={observacao} onChange={(e) => setObservacao(e.target.value)} />
      </div>
      <p className="compra-total">Total da compra: <strong>{formatarPreco(total)}</strong></p>
      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando || itens.length === 0}>{salvando ? 'Salvando…' : 'Registrar compra'}</button>
        <button type="button" className="vm-btn vm-btn-sec" onClick={aoCancelar}>Cancelar</button>
      </div>
    </form>
  )
}

export default function AdminCompras() {
  const [compras, setCompras] = useState(null)
  const [produtos, setProdutos] = useState([])
  const [nova, setNova] = useState(false)
  const [aberta, setAberta] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    Promise.all([api('/compras'), api('/produtos/admin/todos')])
      .then(([c, p]) => { setCompras(c); setProdutos(p) })
      .catch((e) => setErro(e.message))
  }, [])

  async function desfazer(c) {
    if (!confirm(`Desfazer a compra de ${c.fornecedor} (${formatarPreco(c.total)})? As peças saem do estoque.`)) return
    try {
      await api(`/compras/${c.id}`, { method: 'DELETE' })
      setCompras((l) => l.filter((x) => x.id !== c.id))
    } catch (e) {
      alert(e.message)
    }
  }

  if (nova) {
    return <NovaCompra produtos={produtos} aoCancelar={() => setNova(false)} aoSalvar={(c) => { setCompras((l) => [c, ...l]); setNova(false) }} />
  }

  return (
    <section>
      <div className="admin-barra">
        <p className="vm-ajuda">Compras de mercadoria dos fornecedores. Cada compra dá entrada no estoque.</p>
        <button className="vm-btn vm-btn-peq" onClick={() => setNova(true)}>+ Nova compra</button>
      </div>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!compras && !erro && <p className="admin-carregando">Carregando…</p>}
      {compras?.length === 0 && <p className="vm-vazio">Nenhuma compra registrada ainda.</p>}
      <div className="admin-lista">
        {compras?.map((c) => (
          <div key={c.id} className="estoque-linha">
            <div className="admin-linha">
              <div className="admin-linha-info">
                <strong>{c.fornecedor}</strong>
                <small>{dataCurta(c.data)} · {c.itens.reduce((s, i) => s + i.quantidade, 0)} peça(s){c.observacao ? ` · ${c.observacao}` : ''}</small>
              </div>
              <span className="admin-preco">{formatarPreco(c.total)}</span>
              <div className="admin-linha-acoes">
                <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setAberta(aberta === c.id ? null : c.id)} aria-expanded={aberta === c.id}>Itens</button>
                <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => desfazer(c)}>Desfazer</button>
              </div>
            </div>
            {aberta === c.id && (
              <table className="tabela-simples compra-detalhe">
                <thead><tr><th scope="col">Produto</th><th scope="col">Tam.</th><th scope="col">Qtd.</th><th scope="col">Custo</th><th scope="col">Subtotal</th></tr></thead>
                <tbody>
                  {c.itens.map((i, k) => (
                    <tr key={k}><td>{i.title}</td><td>{rotuloTamanho(i.size)}</td><td>{i.quantidade}</td><td>{formatarPreco(i.custoUnitario)}</td><td>{formatarPreco(i.custoUnitario * i.quantidade)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
