import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'

const CAMPOS = [
  { grupo: 'Identificação (aparece no rodapé e nas políticas)', campos: [
    { id: 'nome', rotulo: 'Nome da loja', obrigatorio: true },
    { id: 'razaoSocial', rotulo: 'Razão social ou nome do responsável', ajuda: 'Exigido por lei em lojas online (Decreto 7.962/2013).' },
    { id: 'documento', rotulo: 'CNPJ ou CPF', placeholder: '00.000.000/0001-00' },
  ] },
  { grupo: 'Endereço da loja física', campos: [
    { id: 'endereco', rotulo: 'Endereço (rua e número)' },
    { id: 'cidade', rotulo: 'Cidade' },
    { id: 'uf', rotulo: 'UF', curto: true },
    { id: 'cep', rotulo: 'CEP', curto: true },
    { id: 'horario', rotulo: 'Horário de funcionamento', placeholder: 'Seg. a sáb., 8h às 18h' },
  ] },
  { grupo: 'Contato', campos: [
    { id: 'whatsapp', rotulo: 'WhatsApp (recebe os pedidos)', placeholder: '(99) 99999-9999', tipo: 'tel' },
    { id: 'telefone', rotulo: 'Telefone exibido no site', tipo: 'tel' },
    { id: 'email', rotulo: 'E-mail de contato', tipo: 'email' },
    { id: 'instagram', rotulo: 'Instagram', placeholder: '@sualoja' },
  ] },
  { grupo: 'Avisos', campos: [
    { id: 'emailNotificacoes', rotulo: 'E-mail que recebe aviso de pedido novo', tipo: 'email', ajuda: 'Se ficar vazio, usa o e-mail de contato.' },
  ] },
]

export default function AdminLoja() {
  const [form, setForm] = useState(null)
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState(false)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => { api('/config/admin').then(setForm).catch((e) => setErro(e.message)) }, [])

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    setOk(false)
    setSalvando(true)
    try {
      setForm(await api('/config', { method: 'PUT', body: form }))
      setOk(true)
      window.dispatchEvent(new Event('loja-atualizada'))
    } catch (err) {
      setErro(err.message)
    } finally {
      setSalvando(false)
    }
  }

  if (!form) return erro ? <div className="vm-erro">{erro}</div> : <p className="admin-carregando">Carregando…</p>

  const formatarWhats = (d) => {
    const n = (d || '').replace(/^55/, '')
    return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n
  }

  return (
    <form className="vm-cartao admin-form admin-form-largo" onSubmit={salvar}>
      <h2 className="vm-subtitulo">Dados da loja</h2>
      <p className="vm-ajuda">Essas informações aparecem no rodapé, na página de contato, nas políticas e nos e-mails.</p>
      {CAMPOS.map((g) => (
        <fieldset key={g.grupo} className="config-grupo">
          <legend>{g.grupo}</legend>
          <div className="config-campos">
            {g.campos.map((c) => (
              <div key={c.id} className={`vm-campo ${c.curto ? 'campo-curto' : ''}`}>
                <label htmlFor={`cf-${c.id}`}>{c.rotulo}{c.obrigatorio && ' *'}</label>
                <input
                  id={`cf-${c.id}`}
                  type={c.tipo || 'text'}
                  required={c.obrigatorio}
                  placeholder={c.placeholder}
                  value={c.id === 'whatsapp' ? formatarWhats(form.whatsapp) : form[c.id] || ''}
                  onChange={(e) => setForm({ ...form, [c.id]: e.target.value })}
                  maxLength={c.id === 'uf' ? 2 : 300}
                />
                {c.ajuda && <span className="vm-ajuda">{c.ajuda}</span>}
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {ok && <div className="vm-ok" role="status">Dados salvos. O site já foi atualizado.</div>}
      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar dados da loja'}</button>
      </div>
    </form>
  )
}
