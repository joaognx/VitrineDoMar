import './style.css'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/auth.js'
import RegrasSenha from '../../components/RegrasSenha.jsx'
import { senhaAtendeRegras } from '../../lib/senha.js'
import CampoCodigo from '../../components/CampoCodigo.jsx'

const TITULOS = {
  entrar: 'Entrar',
  cadastrar: 'Criar conta',
  verificar: 'Confirme seu e-mail',
  esqueci: 'Recuperar senha',
  redefinir: 'Criar nova senha',
}

export default function Login() {
  const auth = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [modo, setModo] = useState('entrar')
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', codigo: '' })
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [lembrar, setLembrar] = useState(false)

  // Só aceita caminhos internos para evitar redirecionamento para outros sites.
  const voltarParam = params.get('voltar') || ''
  const voltar = voltarParam.startsWith('/') && !voltarParam.startsWith('//') ? voltarParam : null

  useEffect(() => {
    document.title = `${TITULOS[modo]} – Vitrine do Mar`
  }, [modo])

  // Mesmo destino de concluir(), para não haver dois redirecionamentos diferentes.
  if (auth.usuario) return <Navigate to={voltar || (auth.isAdmin ? '/admin' : '/conta')} replace />

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  function irPara(novoModo, mensagem = '') {
    setModo(novoModo)
    setErro('')
    setAviso(mensagem)
    setForm(f => ({ ...f, codigo: '', ...(novoModo === 'redefinir' ? { password: '' } : {}) }))
  }

  function concluir(u) {
    navigate(voltar || (u.role === 'ADMIN' ? '/admin' : '/conta'), { replace: true })
  }

  async function executar(acao) {
    setErro('')
    setEnviando(true)
    try {
      await acao()
    } catch (err) {
      if (err.dados?.verificacaoPendente) {
        irPara('verificar', `Enviamos um código para ${err.dados.email}. Digite-o abaixo para ativar sua conta.`)
      } else {
        setErro(err.message)
      }
    } finally {
      setEnviando(false)
    }
  }

  function enviar(e) {
    e.preventDefault()
    if (modo === 'entrar') {
      executar(async () => concluir(await auth.entrar(form.email, form.password, lembrar)))
    } else if (modo === 'cadastrar') {
      if (!senhaAtendeRegras(form.password)) return setErro('A senha ainda não atende às regras abaixo.')
      executar(async () => {
        const r = await auth.cadastrar({ name: form.name, email: form.email, phone: form.phone, password: form.password }, lembrar)
        if (r.verificacaoPendente) {
          irPara('verificar', `Enviamos um código de 6 dígitos para ${r.email}. Confira também a caixa de spam.`)
        } else {
          concluir(r)
        }
      })
    } else if (modo === 'verificar') {
      executar(async () => concluir(await auth.verificarEmail(form.email, form.codigo, lembrar)))
    } else if (modo === 'esqueci') {
      executar(async () => {
        await auth.esqueciSenha(form.email)
        irPara('redefinir', `Se existir uma conta com ${form.email}, você vai receber um código em instantes.`)
      })
    } else if (modo === 'redefinir') {
      if (!senhaAtendeRegras(form.password)) return setErro('A nova senha ainda não atende às regras abaixo.')
      executar(async () => concluir(await auth.redefinirSenha(form.email, form.codigo, form.password, lembrar)))
    }
  }

  function reenviar() {
    executar(async () => {
      if (modo === 'verificar') await auth.reenviarCodigo(form.email)
      else await auth.esqueciSenha(form.email)
      setAviso('Enviamos um novo código. Ele pode levar alguns instantes para chegar.')
    })
  }

  const campoSenha = (rotulo, autoComplete, comRegras) => (
    <div className="vm-campo">
      <label htmlFor="lg-senha">{rotulo}</label>
      <div className="campo-senha">
        <input
          id="lg-senha"
          type={mostrarSenha ? 'text' : 'password'}
          required
          minLength={comRegras ? 8 : undefined}
          value={form.password}
          onChange={alterar('password')}
          autoComplete={autoComplete}
        />
        <button type="button" onClick={() => setMostrarSenha(v => !v)} aria-pressed={mostrarSenha}>
          {mostrarSenha ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {comRegras && <RegrasSenha senha={form.password} />}
    </div>
  )

  const abas = modo === 'entrar' || modo === 'cadastrar'

  return (
    <main className="vm-pagina vm-pagina-estreita login">
      {abas ? (
        <div className="vm-abas" role="tablist">
          <button role="tab" aria-selected={modo === 'entrar'} className={`vm-aba ${modo === 'entrar' ? 'ativa' : ''}`} onClick={() => irPara('entrar')}>
            Entrar
          </button>
          <button role="tab" aria-selected={modo === 'cadastrar'} className={`vm-aba ${modo === 'cadastrar' ? 'ativa' : ''}`} onClick={() => irPara('cadastrar')}>
            Criar conta
          </button>
        </div>
      ) : (
        <h1 className="vm-titulo">{TITULOS[modo]}</h1>
      )}

      <form onSubmit={enviar} noValidate={false}>
        {erro && <div className="vm-erro" role="alert">{erro}</div>}
        {aviso && !erro && <div className="vm-ok" role="status">{aviso}</div>}

        {modo === 'cadastrar' && (
          <>
            <div className="vm-campo">
              <label htmlFor="lg-nome">Nome completo</label>
              <input id="lg-nome" required value={form.name} onChange={alterar('name')} autoComplete="name" />
            </div>
            <div className="vm-campo">
              <label htmlFor="lg-tel">WhatsApp / Telefone <span className="opcional">(opcional)</span></label>
              <input id="lg-tel" type="tel" value={form.phone} onChange={alterar('phone')} autoComplete="tel" />
            </div>
          </>
        )}

        {(modo === 'entrar' || modo === 'cadastrar' || modo === 'esqueci') && (
          <div className="vm-campo">
            <label htmlFor="lg-email">E-mail</label>
            <input id="lg-email" type="email" required value={form.email} onChange={alterar('email')} autoComplete="email" spellCheck={false} />
          </div>
        )}

        {(modo === 'verificar' || modo === 'redefinir') && (
          <CampoCodigo valor={form.codigo} aoMudar={codigo => setForm({ ...form, codigo })} />
        )}

        {modo === 'entrar' && campoSenha('Senha', 'current-password', false)}
        {modo === 'cadastrar' && campoSenha('Senha', 'new-password', true)}
        {modo === 'redefinir' && campoSenha('Nova senha', 'new-password', true)}

        {modo === 'entrar' && (
          <button type="button" className="link-acao esqueci" onClick={() => irPara('esqueci')}>
            Esqueci minha senha
          </button>
        )}

        {modo !== 'esqueci' && (
          <label className="lembrar">
            <input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} />
            Manter conectado neste aparelho
          </label>
        )}

        <button type="submit" className="vm-btn vm-btn-bloco" disabled={enviando}>
          {enviando ? 'Aguarde…' : {
            entrar: 'Entrar', cadastrar: 'Criar conta', verificar: 'Confirmar e entrar',
            esqueci: 'Enviar código', redefinir: 'Salvar nova senha',
          }[modo]}
        </button>

        {(modo === 'verificar' || modo === 'redefinir') && (
          <p className="login-rodape">
            Não recebeu? <button type="button" className="link-acao" onClick={reenviar} disabled={enviando}>Reenviar código</button>
          </p>
        )}
        {!abas && (
          <p className="login-rodape">
            <button type="button" className="link-acao" onClick={() => irPara('entrar')}>← Voltar para o login</button>
          </p>
        )}
      </form>

      {abas && (
        <p className="vm-ajuda login-rodape">
          Não precisa de conta para comprar. <Link to="/checkout">Ir para a sacola</Link>
        </p>
      )}
    </main>
  )
}
