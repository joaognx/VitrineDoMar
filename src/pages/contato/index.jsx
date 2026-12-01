import './style.css'
import { useEffect, useState } from 'react'
import { useLoja, linkWhatsAppLoja, enderecoCompleto } from '../../contexts/loja.js'

export default function Contato() {
  const loja = useLoja()
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', mensagem: '' })

  useEffect(() => { document.title = `Contato – ${loja.nome}` }, [loja.nome])

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  // Abre o WhatsApp da loja com a mensagem já preenchida.
  function enviar(e) {
    e.preventDefault()
    const linhas = [`Olá, ${loja.nome}! Meu nome é ${form.nome.trim()}.`, '', form.mensagem.trim()]
    if (form.email.trim()) linhas.push('', `E-mail: ${form.email.trim()}`)
    if (form.telefone.trim()) linhas.push(`Telefone: ${form.telefone.trim()}`)
    window.open(linkWhatsAppLoja(loja, linhas.join('\n')), '_blank', 'noopener')
  }

  const tel = loja.telefone.replace(/\D/g, '')

  return (
    <div className="contato">
      <h2>Contato</h2>

      <div className="contato-container">
        <div className="contato-info">
          {loja.telefone && <p>📞 <a href={`tel:+55${tel}`}>{loja.telefone}</a></p>}
          {loja.email && <p>✉️ <a href={`mailto:${loja.email}`}>{loja.email}</a></p>}
          {loja.instagram && (
            <p>📷 <a href={`https://www.instagram.com/${loja.instagram}/`} target="_blank" rel="noopener noreferrer">@{loja.instagram}</a></p>
          )}
          <p>📍 {enderecoCompleto(loja)}</p>
          {loja.horario && <p>🕘 {loja.horario}</p>}
          <p className="contato-dica">
            Ao enviar, abriremos o WhatsApp com sua mensagem pronta. É só tocar em enviar por lá.
          </p>
        </div>

        <form className="contato-form" onSubmit={enviar}>
          <label htmlFor="ct-nome">Nome completo</label>
          <input id="ct-nome" type="text" required value={form.nome} onChange={alterar('nome')} autoComplete="name" />

          <label htmlFor="ct-email">E-mail</label>
          <input id="ct-email" type="email" value={form.email} onChange={alterar('email')} autoComplete="email" />

          <label htmlFor="ct-tel">Telefone</label>
          <input id="ct-tel" type="tel" value={form.telefone} onChange={alterar('telefone')} autoComplete="tel" />

          <label htmlFor="ct-msg">Mensagem</label>
          <textarea id="ct-msg" rows="5" required value={form.mensagem} onChange={alterar('mensagem')}></textarea>

          <button type="submit">Enviar pelo WhatsApp</button>
        </form>
      </div>
    </div>
  )
}
