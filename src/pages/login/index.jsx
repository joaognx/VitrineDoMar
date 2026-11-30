import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/auth.js'

export default function Login() {
  const { usuario, entrar, cadastrar } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [modo, setModo] = useState('entrar')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Só aceita caminhos internos para evitar redirecionamento para outros sites.
  const voltarParam = params.get('voltar') || ''
  const voltar = voltarParam.startsWith('/') && !voltarParam.startsWith('//') ? voltarParam : null

  useEffect(() => {
    document.title = `${modo === 'entrar' ? 'Entrar' : 'Criar conta'} – Vitrine do Mar`
  }, [modo])

  if (usuario) return <Navigate to={voltar || '/conta'} replace />

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function enviar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const u = modo === 'entrar' ? await entrar(form.email, form.password) : await cadastrar(form)
      navigate(voltar || (u.role === 'ADMIN' ? '/admin' : '/conta'), { replace: true })
    } catch (err) {
      setErro(err.message)
      setEnviando(false)
    }
  }

  return (
    <main className="vm-pagina vm-pagina-estreita">
      <div className="vm-abas" role="tablist">
        <button role="tab" aria-selected={modo === 'entrar'} className={`vm-aba ${modo === 'entrar' ? 'ativa' : ''}`} onClick={() => { setModo('entrar'); setErro('') }}>
          Entrar
        </button>
        <button role="tab" aria-selected={modo === 'cadastrar'} className={`vm-aba ${modo === 'cadastrar' ? 'ativa' : ''}`} onClick={() => { setModo('cadastrar'); setErro('') }}>
          Criar conta
        </button>
      </div>

      <form onSubmit={enviar}>
        {erro && <div className="vm-erro" role="alert">{erro}</div>}

        {modo === 'cadastrar' && (
          <>
            <div className="vm-campo">
              <label htmlFor="lg-nome">Nome completo</label>
              <input id="lg-nome" required value={form.name} onChange={alterar('name')} autoComplete="name" />
            </div>
            <div className="vm-campo">
              <label htmlFor="lg-tel">WhatsApp / Telefone</label>
              <input id="lg-tel" type="tel" value={form.phone} onChange={alterar('phone')} autoComplete="tel" />
            </div>
          </>
        )}

        <div className="vm-campo">
          <label htmlFor="lg-email">E-mail</label>
          <input id="lg-email" type="email" required value={form.email} onChange={alterar('email')} autoComplete="email" />
        </div>
        <div className="vm-campo">
          <label htmlFor="lg-senha">Senha</label>
          <input
            id="lg-senha" type="password" required minLength={6}
            value={form.password} onChange={alterar('password')}
            autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
          />
          {modo === 'cadastrar' && <span className="vm-ajuda">Mínimo de 6 caracteres.</span>}
        </div>

        <button type="submit" className="vm-btn vm-btn-bloco" disabled={enviando}>
          {enviando ? 'Aguarde...' : modo === 'entrar' ? 'Entrar' : 'Criar conta'}
        </button>
      </form>

      <p className="vm-ajuda" style={{ marginTop: 20, textAlign: 'center' }}>
        Não precisa de conta para comprar. <Link to="/checkout">Ir para a sacola</Link>
      </p>
    </main>
  )
}
