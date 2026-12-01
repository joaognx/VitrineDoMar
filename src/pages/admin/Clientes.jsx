import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { dataCurta } from './comum.js'

export default function AdminClientes() {
  const [clientes, setClientes] = useState(null)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')

  useEffect(() => {
    const t = setTimeout(() => {
      api(`/usuarios/clientes?busca=${encodeURIComponent(busca)}`).then(setClientes).catch((e) => setErro(e.message))
    }, 250)
    return () => clearTimeout(t)
  }, [busca])

  async function excluir(c) {
    if (!confirm(`Excluir a conta de ${c.name}? Os pedidos continuam no histórico, sem vínculo com a conta.`)) return
    try {
      await api(`/usuarios/clientes/${c.id}`, { method: 'DELETE' })
      setClientes((l) => l.filter((x) => x.id !== c.id))
    } catch (e) {
      alert(e.message)
    }
  }

  const whats = (tel) => `https://wa.me/${tel.replace(/\D/g, '').length <= 11 ? '55' : ''}${tel.replace(/\D/g, '')}`

  return (
    <section>
      <div className="admin-barra">
        <input type="search" placeholder="Buscar por nome, e-mail ou telefone…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar cliente" />
        {clientes && <p className="vm-ajuda">{clientes.length} cliente(s)</p>}
      </div>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!clientes && !erro && <p className="admin-carregando">Carregando…</p>}
      {clientes?.length === 0 && <p className="vm-vazio">Nenhum cliente encontrado.</p>}
      <div className="admin-lista">
        {clientes?.map((c) => (
          <div key={c.id} className="admin-linha">
            <div className="admin-avatar" aria-hidden="true">{c.name.charAt(0).toUpperCase()}</div>
            <div className="admin-linha-info">
              <strong>{c.name}{!c.emailVerificado && <span className="admin-oculto"> · e-mail não confirmado</span>}</strong>
              <small>
                <a href={`mailto:${c.email}`}>{c.email}</a>
                {c.phone && <> · <a href={whats(c.phone)} target="_blank" rel="noopener noreferrer">{c.phone}</a></>}
              </small>
              <small>
                Cliente desde {dataCurta(c.creationAt)} · {c.pedidos} pedido(s){c.pedidos > 0 && ` · ${formatarPreco(c.total)}`}
                {c.ultimo && ` · último em ${dataCurta(c.ultimo)}`}
              </small>
            </div>
            <div className="admin-linha-acoes">
              <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => excluir(c)}>Excluir conta</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
