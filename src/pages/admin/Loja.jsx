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

const TIPOS_CHAVE = [
  { id: 'CPF', nome: 'CPF' }, { id: 'CNPJ', nome: 'CNPJ' }, { id: 'TELEFONE', nome: 'Celular' },
  { id: 'EMAIL', nome: 'E-mail' }, { id: 'ALEATORIA', nome: 'Chave aleatória' },
]

function descreverAtivos(recursos) {
  if (!recursos) return ''
  const partes = []
  if (recursos.pix) partes.push(`Pix (${recursos.pix === 'CHAVE' ? 'chave da loja' : 'Mercado Pago'})`)
  if (recursos.cartao) partes.push(`Cartão (${recursos.cartao === 'INFINITEPAY' ? 'InfinitePay' : 'Mercado Pago'})`)
  partes.push('Combinar pelo WhatsApp')
  return partes.join(' · ')
}

// Testa a InfinitePay de verdade e mostra a resposta deles
function TesteInfinitePay() {
  const [resultado, setResultado] = useState(null)
  const [testando, setTestando] = useState(false)

  async function testar() {
    setTestando(true)
    setResultado(null)
    try {
      setResultado(await api('/config/infinitepay/teste', { method: 'POST' }))
    } catch (e) {
      setResultado({ ok: false, mensagem: e.message })
    } finally {
      setTestando(false)
    }
  }

  const naoAutorizado = resultado && [401, 403].includes(resultado.status)
  return (
    <div className="teste-infinitepay">
      <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={testar} disabled={testando}>
        {testando ? 'Testando…' : 'Testar InfinitePay'}
      </button>
      <span className="vm-ajuda">Salve os dados antes de testar. Nenhuma cobrança é feita.</span>
      {resultado && (
        <div className={resultado.ok ? 'vm-ok' : 'vm-erro'} role="status">
          <strong>{resultado.ok ? 'Funcionando.' : 'A InfinitePay recusou.'}</strong> {resultado.mensagem}
          {naoAutorizado && (
            <p className="teste-dica">
              {resultado.chaveConfigurada
                ? 'A chave de API cadastrada no servidor parece inválida. Gere outra no app da InfinitePay e atualize INFINITEPAY_API_KEY no Render.'
                : 'Provavelmente a sua conta exige chave de API. Gere a chave no app da InfinitePay e coloque em INFINITEPAY_API_KEY no Render.'}
            </p>
          )}
          {resultado.resposta && (
            <pre className="teste-resposta">{JSON.stringify(resultado.resposta, null, 2)}</pre>
          )}
        </div>
      )}
    </div>
  )
}

// Formas de pagamento do site
function Pagamentos({ form, setForm }) {
  const alterar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const mp = form.integracoes?.mercadoPago
  return (
    <fieldset className="config-grupo config-pagamentos">
      <legend>Pagamentos</legend>
      <p className="vm-ajuda pagamentos-ativos"><strong>No site agora:</strong> {descreverAtivos(form.recursos)}</p>

      <h3 className="cartao-titulo">Pix</h3>
      <div className="config-campos">
        <div className="vm-campo">
          <label htmlFor="cf-pixProvedor">Como receber o Pix</label>
          <select id="cf-pixProvedor" value={form.pixProvedor || 'CHAVE'} onChange={alterar('pixProvedor')}>
            <option value="CHAVE">Na chave Pix da loja (sem taxa, confirmação pelo comprovante)</option>
            <option value="MERCADO_PAGO" disabled={!mp}>Pelo Mercado Pago (confirmação automática){!mp ? ' – não configurado' : ''}</option>
            <option value="DESLIGADO">Não oferecer Pix no site</option>
          </select>
        </div>
        <div className="vm-campo">
          <label htmlFor="cf-pixTipoChave">Tipo da chave Pix</label>
          <select id="cf-pixTipoChave" value={form.pixTipoChave || ''} onChange={alterar('pixTipoChave')}>
            <option value="">Selecione…</option>
            {TIPOS_CHAVE.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
          </select>
        </div>
        <div className="vm-campo">
          <label htmlFor="cf-pixChave">Chave Pix da loja</label>
          <input id="cf-pixChave" value={form.pixChave || ''} onChange={alterar('pixChave')} placeholder="Ex.: (99) 98457-9458" spellCheck={false} />
          <span className="vm-ajuda">Também é usada no QR Code das vendas no balcão.</span>
        </div>
        <div className="vm-campo">
          <label htmlFor="cf-pixNome">Nome do recebedor</label>
          <input id="cf-pixNome" value={form.pixNome || ''} onChange={alterar('pixNome')} placeholder={form.nome} maxLength={40} />
          <span className="vm-ajuda">Como aparece no app do banco do cliente (até 25 letras, sem acentos).</span>
        </div>
        <div className="vm-campo campo-curto-medio">
          <label htmlFor="cf-pixCidade">Cidade do recebedor</label>
          <input id="cf-pixCidade" value={form.pixCidade || ''} onChange={alterar('pixCidade')} placeholder={form.cidade} maxLength={30} />
        </div>
      </div>

      <h3 className="cartao-titulo">Cartão de crédito</h3>
      <div className="config-campos">
        <div className="vm-campo">
          <label htmlFor="cf-cartaoProvedor">Receber cartão pelo</label>
          <select id="cf-cartaoProvedor" value={form.cartaoProvedor || 'MERCADO_PAGO'} onChange={alterar('cartaoProvedor')}>
            <option value="MERCADO_PAGO" disabled={!mp}>Mercado Pago{!mp ? ' (não configurado)' : ''}</option>
            <option value="INFINITEPAY">InfinitePay</option>
            <option value="DESLIGADO">Não oferecer cartão no site</option>
          </select>
        </div>
        <div className="vm-campo">
          <label htmlFor="cf-infinitePayHandle">InfiniteTag da InfinitePay</label>
          <input id="cf-infinitePayHandle" value={form.infinitePayHandle || ''} onChange={alterar('infinitePayHandle')} placeholder="sua-tag (sem o $)" spellCheck={false} />
          <span className="vm-ajuda">Está no app da InfinitePay, no seu perfil (ex.: $vitrinedomar → digite vitrinedomar).</span>
        </div>
      </div>
      {form.infinitePayHandle && <TesteInfinitePay />}
      {!mp && (
        <p className="vm-ajuda">
          O Mercado Pago é ligado no servidor (variável <code>MP_ACCESS_TOKEN</code> no Render). Enquanto não estiver configurado, as opções dele ficam indisponíveis.
        </p>
      )}
    </fieldset>
  )
}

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
      const salvo = await api('/config', { method: 'PUT', body: form })
      setForm((f) => ({ ...f, ...salvo }))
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
      <Pagamentos form={form} setForm={setForm} />

      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {ok && <div className="vm-ok" role="status">Dados salvos. O site já foi atualizado.</div>}
      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar dados da loja'}</button>
      </div>
    </form>
  )
}
