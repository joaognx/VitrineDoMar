import './style.css'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/auth.js'
import { api } from '../../lib/api.js'
import { formatarPreco, STATUS_PEDIDO } from '../../config.js'
import RegrasSenha from '../../components/RegrasSenha.jsx'

function ListaPedidos() {
  const [pedidos, setPedidos] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api('/pedidos/meus').then(setPedidos).catch(e => setErro(e.message))
  }, [])

  if (erro) return <div className="vm-erro">{erro}</div>
  if (!pedidos) return <p>Carregando pedidos...</p>
  if (pedidos.length === 0) {
    return (
      <div className="vm-vazio">
        <p>Você ainda não fez nenhum pedido.</p>
        <Link to="/" className="vm-btn">Ver produtos</Link>
      </div>
    )
  }

  return (
    <div className="conta-pedidos">
      {pedidos.map(p => (
        <article key={p.id} className="vm-cartao conta-pedido">
          <header>
            <div>
              <strong>Pedido #{p.codigo}</strong>
              <small>{new Date(p.creationAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</small>
            </div>
            <span className={`vm-status ${p.status}`}>{STATUS_PEDIDO[p.status]}</span>
          </header>
          <ul>
            {p.itens.map((i, idx) => (
              <li key={idx}>
                <img src={i.image} alt="" />
                <span>{i.quantidade}x {i.title}{i.size ? ` (${i.size})` : ''}</span>
                <span>{formatarPreco(i.price * i.quantidade)}</span>
              </li>
            ))}
          </ul>
          <footer>
            <span>{{ WHATSAPP: 'Combinado pelo WhatsApp', PIX: 'Pix', MERCADO_PAGO: 'Mercado Pago', INFINITEPAY: 'InfinitePay' }[p.metodo] || 'Loja física'} · {p.entrega === 'ENTREGA' ? 'Entrega' : 'Retirada na loja'}</span>
            <strong>{formatarPreco(p.total)}</strong>
          </footer>
          {p.status === 'AGUARDANDO_PAGAMENTO' && p.metodo === 'PIX' && (
            <Link to={`/pedido/${p.id}/pagamento${p.acesso ? `?t=${p.acesso}` : ''}`} className="vm-btn vm-btn-peq conta-pagar">Ver QR Code Pix</Link>
          )}
          {p.status === 'AGUARDANDO_PAGAMENTO' && ['MERCADO_PAGO', 'INFINITEPAY'].includes(p.metodo) && p.checkoutUrl && (
            <a href={p.checkoutUrl} className="vm-btn vm-btn-peq conta-pagar">Pagar agora</a>
          )}
        </article>
      ))}
    </div>
  )
}

function MeusDados() {
  const { usuario, atualizar } = useAuth()
  const [form, setForm] = useState({ name: usuario.name, phone: usuario.phone || '', senhaAtual: '', password: '' })
  const [msg, setMsg] = useState(null)
  const [salvando, setSalvando] = useState(false)

  async function salvar(e) {
    e.preventDefault()
    setMsg(null)
    setSalvando(true)
    try {
      const dados = { name: form.name, phone: form.phone }
      if (form.password) Object.assign(dados, { password: form.password, senhaAtual: form.senhaAtual })
      await atualizar(dados)
      setForm(f => ({ ...f, senhaAtual: '', password: '' }))
      setMsg({ ok: true, texto: 'Dados atualizados.' })
    } catch (err) {
      setMsg({ ok: false, texto: err.message })
    } finally {
      setSalvando(false)
    }
  }

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  return (
    <form onSubmit={salvar} className="conta-dados">
      {msg && <div className={msg.ok ? 'vm-ok' : 'vm-erro'}>{msg.texto}</div>}
      <div className="vm-campo">
        <label htmlFor="ct-email">E-mail</label>
        <input id="ct-email" value={usuario.email} disabled />
      </div>
      <div className="vm-campo">
        <label htmlFor="ct-nome">Nome</label>
        <input id="ct-nome" required value={form.name} onChange={alterar('name')} />
      </div>
      <div className="vm-campo">
        <label htmlFor="ct-tel">WhatsApp / Telefone</label>
        <input id="ct-tel" type="tel" value={form.phone} onChange={alterar('phone')} />
      </div>
      <h3 className="vm-subtitulo">Trocar senha</h3>
      <div className="vm-linha">
        <div className="vm-campo">
          <label htmlFor="ct-atual">Senha atual</label>
          <input id="ct-atual" type="password" value={form.senhaAtual} onChange={alterar('senhaAtual')} autoComplete="current-password" required={Boolean(form.password)} />
        </div>
        <div className="vm-campo">
          <label htmlFor="ct-nova">Nova senha</label>
          <input id="ct-nova" type="password" minLength={8} value={form.password} onChange={alterar('password')} autoComplete="new-password" />
          {form.password && <RegrasSenha senha={form.password} />}
        </div>
      </div>
      <button className="vm-btn" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
    </form>
  )
}

export default function Conta() {
  const { usuario, carregando, isAdmin, sair } = useAuth()
  const [aba, setAba] = useState('pedidos')

  useEffect(() => { document.title = 'Minha conta – Vitrine do Mar' }, [])

  if (carregando) return <main className="vm-pagina vm-vazio">Carregando...</main>
  if (!usuario) return <Navigate to="/login" replace />

  return (
    <main className="vm-pagina">
      <div className="conta-topo">
        <h1 className="vm-titulo">Olá, {usuario.name.split(' ')[0]}!</h1>
        <div className="conta-acoes">
          {isAdmin && <Link to="/admin" className="vm-btn vm-btn-peq">Painel da loja</Link>}
          <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={sair}>Sair</button>
        </div>
      </div>

      <div className="vm-abas">
        <button className={`vm-aba ${aba === 'pedidos' ? 'ativa' : ''}`} onClick={() => setAba('pedidos')}>Meus pedidos</button>
        <button className={`vm-aba ${aba === 'dados' ? 'ativa' : ''}`} onClick={() => setAba('dados')}>Meus dados</button>
      </div>

      {aba === 'pedidos' ? <ListaPedidos /> : <MeusDados />}
    </main>
  )
}
