import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatarPreco, STATUS_PEDIDO, METODOS_PAGAMENTO } from '../../config.js'

function linkWhatsCliente(telefone, codigo) {
  let d = telefone.replace(/\D/g, '')
  if (d.length <= 11) d = '55' + d
  return `https://wa.me/${d}?text=${encodeURIComponent(`Olá! Aqui é da Vitrine do Mar, sobre o seu pedido #${codigo}.`)}`
}

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState(null)
  const [filtro, setFiltro] = useState('')
  const [origem, setOrigem] = useState('')
  const [erro, setErro] = useState('')

  const carregar = useCallback(() => {
    const q = new URLSearchParams()
    if (filtro) q.set('status', filtro)
    if (origem) q.set('origem', origem)
    api(`/pedidos?${q}`)
      .then(p => { setPedidos(p); setErro('') })
      .catch(e => setErro(e.message))
  }, [filtro, origem])

  useEffect(() => { carregar() }, [carregar])

  async function mudarStatus(id, status) {
    try {
      const atualizado = await api(`/pedidos/${id}/status`, { method: 'PATCH', body: { status } })
      setPedidos(lista => lista.map(p => (p.id === id ? atualizado : p)))
    } catch (e) {
      alert(e.message)
      carregar()
    }
  }

  async function excluir(p) {
    if (!confirm(`Excluir o pedido #${p.codigo}? As peças voltam para o estoque. Use para pedidos de teste ou lançados por engano.`)) return
    try {
      await api(`/pedidos/${p.id}`, { method: 'DELETE' })
      setPedidos(lista => lista.filter(x => x.id !== p.id))
    } catch (e) {
      alert(e.message)
    }
  }

  return (
    <section>
      <div className="admin-barra">
        <select value={filtro} onChange={e => setFiltro(e.target.value)} aria-label="Filtrar por status">
          <option value="">Todos os pedidos</option>
          {Object.entries(STATUS_PEDIDO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={origem} onChange={e => setOrigem(e.target.value)} aria-label="Filtrar por origem">
          <option value="">Site e loja</option>
          <option value="SITE">Só site</option>
          <option value="LOJA">Só loja física</option>
        </select>
        <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={carregar}>Atualizar</button>
      </div>

      {erro && <div className="vm-erro">{erro}</div>}
      {!pedidos && !erro && <p>Carregando...</p>}
      {pedidos?.length === 0 && <p className="vm-vazio">Nenhum pedido por aqui.</p>}

      <div className="admin-pedidos">
        {pedidos?.map(p => (
          <article key={p.id} className="vm-cartao admin-pedido">
            <header>
              <div>
                <strong>#{p.codigo}</strong>
                <small>{new Date(p.creationAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>
              </div>
              <select
                className={`vm-status ${p.status}`}
                value={p.status}
                onChange={e => mudarStatus(p.id, e.target.value)}
                aria-label={`Status do pedido ${p.codigo}`}
              >
                {Object.entries(STATUS_PEDIDO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </header>

            <div className="admin-pedido-corpo">
              <div className="admin-cliente">
                <strong>{p.nome}</strong>
                {p.telefone && <a href={linkWhatsCliente(p.telefone, p.codigo)} target="_blank" rel="noopener noreferrer">{p.telefone} (WhatsApp)</a>}
                {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
                <span className="admin-tags">
                  <span className="admin-tag">{p.origem === 'LOJA' ? 'Loja física' : 'Site'}</span>
                  <span className="admin-tag">
                    {METODOS_PAGAMENTO[p.metodo] || p.metodo}
                    {p.metodo === 'PIX' && p.origem !== 'LOJA' && (p.provedor === 'MERCADO_PAGO' ? ' · Mercado Pago' : ' · chave da loja')}
                  </span>
                  {p.metodo === 'PIX' && p.provedor === 'CHAVE' && p.status === 'AGUARDANDO_PAGAMENTO' && (
                    <span className="admin-tag admin-tag-aviso">Confira o comprovante e marque como Pago</span>
                  )}
                </span>
                {p.entrega === 'ENTREGA' && p.endereco ? (
                  <address>
                    {p.endereco.rua}, {p.endereco.numero}{p.endereco.complemento ? ` – ${p.endereco.complemento}` : ''}<br />
                    {p.endereco.bairro} – {p.endereco.cidade}/{p.endereco.uf} – {p.endereco.cep}
                  </address>
                ) : (
                  <span>Retirada na loja</span>
                )}
                {p.observacao && <p className="admin-obs">Obs.: {p.observacao}</p>}
              </div>

              <ul className="admin-itens">
                {p.itens.map((i, idx) => (
                  <li key={idx}>
                    <img src={i.image} alt="" />
                    <span>{i.quantidade}x {i.title}{i.size ? <strong> · {i.size}</strong> : ''}</span>
                    <span>{formatarPreco(i.price * i.quantidade)}</span>
                  </li>
                ))}
                {p.desconto > 0 && <li className="admin-desconto"><span>Desconto</span><span>−{formatarPreco(p.desconto)}</span></li>}
                <li className="admin-total"><span>Total</span><strong>{formatarPreco(p.total)}</strong></li>
                <li className="admin-pedido-rodape">
                  <button type="button" className="link-acao perigo" onClick={() => excluir(p)}>Excluir pedido</button>
                </li>
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
