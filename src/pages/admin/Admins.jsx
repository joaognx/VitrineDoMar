import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { useAuth } from '../../contexts/auth.js'

export default function AdminAdmins() {
  const { usuario } = useAuth()
  const [admins, setAdmins] = useState(null)
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    api('/usuarios/admins').then(setAdmins).catch(e => setErro(e.message))
  }, [])

  async function promover(e) {
    e.preventDefault()
    setErro('')
    setOk('')
    setEnviando(true)
    try {
      const novo = await api('/usuarios/admins', { method: 'POST', body: { email } })
      setAdmins(lista => [...lista, novo])
      setOk(`${novo.name} agora é admin. Peça para a pessoa sair e entrar de novo na conta.`)
      setEmail('')
    } catch (err) {
      setErro(err.message)
    } finally {
      setEnviando(false)
    }
  }

  async function remover(a) {
    if (!confirm(`Remover o acesso de admin de ${a.name}? A conta continua existindo como cliente.`)) return
    setErro('')
    setOk('')
    try {
      await api(`/usuarios/admins/${a.id}`, { method: 'DELETE' })
      setAdmins(lista => lista.filter(x => x.id !== a.id))
      setOk(`${a.name} não é mais admin.`)
    } catch (err) {
      setErro(err.message)
    }
  }

  return (
    <section className="admin-admins">
      <form className="vm-cartao admin-form" onSubmit={promover}>
        <h2 className="vm-subtitulo">Adicionar admin</h2>
        <ol className="admin-passos">
          <li>A pessoa cria uma conta normal no site (em <strong>Entrar → Criar conta</strong>) e confirma o e-mail.</li>
          <li>Você digita o e-mail dessa conta aqui e clica em <strong>Tornar admin</strong>.</li>
        </ol>
        {erro && <div className="vm-erro" role="alert">{erro}</div>}
        {ok && <div className="vm-ok" role="status">{ok}</div>}
        <div className="admin-form-linha">
          <div className="vm-campo">
            <label htmlFor="ad-email">E-mail da conta</label>
            <input id="ad-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} spellCheck={false} />
          </div>
          <button className="vm-btn" disabled={enviando}>{enviando ? 'Salvando…' : 'Tornar admin'}</button>
        </div>
      </form>

      <h2 className="vm-subtitulo">Admins atuais</h2>
      {!admins && !erro && <p className="admin-carregando">Carregando…</p>}
      <div className="admin-lista">
        {admins?.map(a => (
          <div key={a.id} className="admin-linha">
            <div className="admin-avatar" aria-hidden="true">{a.name.charAt(0).toUpperCase()}</div>
            <div className="admin-linha-info">
              <strong>{a.name}{a.id === usuario.id && <span className="admin-voce"> (você)</span>}</strong>
              <small>{a.email}</small>
            </div>
            {a.id !== usuario.id && (
              <div className="admin-linha-acoes">
                <button className="vm-btn vm-btn-perigo vm-btn-peq" onClick={() => remover(a)}>Remover acesso</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
