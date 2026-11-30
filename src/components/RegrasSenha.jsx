import './RegrasSenha.css'
import { regrasSenha } from '../lib/senha.js'

export default function RegrasSenha({ senha }) {
  return (
    <ul className="regras-senha" aria-live="polite">
      {regrasSenha(senha).map(r => (
        <li key={r.texto} className={r.ok ? 'ok' : ''}>
          <span aria-hidden="true">{r.ok ? '✓' : '•'}</span> {r.texto}
          <span className="sr-only">{r.ok ? ' (atendido)' : ' (pendente)'}</span>
        </li>
      ))}
    </ul>
  )
}
