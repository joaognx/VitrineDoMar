import './style.css'
import { useEffect, useState } from 'react'
import { linkWhatsApp } from '../../config.js'

export default function Contato() {
  const [form, setForm] = useState({ nome: '', email: '', telefone: '', mensagem: '' })

  useEffect(() => { document.title = 'Vitrine do Mar – Contato' }, [])

  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  // Abre o WhatsApp da loja com a mensagem já preenchida.
  function enviar(e) {
    e.preventDefault()
    const linhas = [
      `Olá, Vitrine do Mar! Meu nome é ${form.nome.trim()}.`,
      '',
      form.mensagem.trim(),
    ]
    if (form.email.trim()) linhas.push('', `E-mail: ${form.email.trim()}`)
    if (form.telefone.trim()) linhas.push(`Telefone: ${form.telefone.trim()}`)
    window.open(linkWhatsApp(linhas.join('\n')), '_blank', 'noopener')
  }

  return (
    <div className="contato">
      <h2>Contato</h2>

      <div className="contato-container">
        <div className="contato-info">
          <p>📞 <a href="tel:+5599984579458">(99) 98457-9458</a></p>
          <p>✉️ <a href="mailto:vitrinedomar@gmail.com">vitrinedomar@gmail.com</a></p>
          <p>📍 Avenida Manoel Matias, Bernardo do Mearim</p>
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
