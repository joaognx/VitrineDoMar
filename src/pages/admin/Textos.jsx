import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heading2, Bold, List, Quote, Link2, RotateCcw } from 'lucide-react'
import { api } from '../../lib/api.js'
import { CAMPOS_TEXTO } from '../../lib/texto.js'
import TextoFormatado from '../../components/TextoFormatado.jsx'
import { dataHora } from './comum.js'

// Botões que inserem a formatação no ponto onde está o cursor
const FERRAMENTAS = [
  { id: 'subtitulo', nome: 'Subtítulo', Icone: Heading2, linha: '## ', exemplo: 'Subtítulo' },
  { id: 'negrito', nome: 'Negrito', Icone: Bold, envolve: ['**', '**'], exemplo: 'texto em negrito' },
  { id: 'lista', nome: 'Lista', Icone: List, linha: '- ', exemplo: 'Item da lista' },
  { id: 'destaque', nome: 'Destaque', Icone: Quote, linha: '> ', exemplo: 'Aviso em destaque' },
  { id: 'link', nome: 'Link', Icone: Link2, perguntar: true, exemplo: 'clique aqui' },
]

function Editor({ pagina, aoSalvar }) {
  const [titulo, setTitulo] = useState(pagina.titulo)
  const [conteudo, setConteudo] = useState(pagina.conteudo)
  const [aba, setAba] = useState('editar') // no celular: editar | previa
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')
  const [salvando, setSalvando] = useState(false)
  const area = useRef(null)
  // Seleção a aplicar logo depois que o texto atualizar (antes da próxima tecla)
  const selecaoPendente = useRef(null)
  useLayoutEffect(() => {
    const sel = selecaoPendente.current
    if (!sel || !area.current) return
    selecaoPendente.current = null
    area.current.focus()
    area.current.setSelectionRange(sel[0], sel[1])
  }, [conteudo])
  const alterado = titulo !== pagina.titulo || conteudo !== pagina.conteudo

  // Avisa antes de sair com alterações não salvas
  useEffect(() => {
    if (!alterado) return
    const aviso = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', aviso)
    return () => window.removeEventListener('beforeunload', aviso)
  }, [alterado])

  function inserir(f) {
    const el = area.current
    if (!el) return
    const ini = el.selectionStart, fim = el.selectionEnd
    const selecionado = conteudo.slice(ini, fim) || f.exemplo
    let novo, cursorIni, cursorFim
    if (f.perguntar) {
      // Link: pergunta o destino em linguagem simples
      const resposta = window.prompt('Para onde o link leva?\n\n• Cole o endereço de um site (ex.: instagram.com/sualoja)\n• Ou escreva "whatsapp" para abrir o WhatsApp da loja')
      if (!resposta) return
      let destino = resposta.trim()
      if (/^whats/i.test(destino)) destino = 'whatsapp'
      else if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(destino)) destino = `https://${destino}`
      const trecho = `[${selecionado}](${destino})`
      novo = conteudo.slice(0, ini) + trecho + conteudo.slice(fim)
      cursorIni = ini + 1
      cursorFim = cursorIni + selecionado.length
    } else if (f.envolve) {
      const [a, b] = f.envolve
      novo = conteudo.slice(0, ini) + a + selecionado + b + conteudo.slice(fim)
      cursorIni = ini + a.length
      cursorFim = cursorIni + selecionado.length
    } else {
      // Formatação de linha: começa em um bloco próprio
      const antes = conteudo.slice(0, ini)
      const prefixoBloco = antes === '' || antes.endsWith('\n\n') ? '' : antes.endsWith('\n') ? '\n' : '\n\n'
      const linhas = selecionado.split('\n').map((l) => f.linha + l.replace(/^(## |- |> )/, '')).join('\n')
      novo = antes + prefixoBloco + linhas + '\n\n' + conteudo.slice(fim).replace(/^\n+/, '')
      cursorIni = antes.length + prefixoBloco.length + f.linha.length
      cursorFim = antes.length + prefixoBloco.length + linhas.length
    }
    selecaoPendente.current = [cursorIni, cursorFim]
    setConteudo(novo)
  }

  function inserirCampo(chave) {
    const el = area.current
    const ini = el?.selectionStart ?? conteudo.length
    const fim = el?.selectionEnd ?? conteudo.length
    const trecho = `{${chave}}`
    selecaoPendente.current = [ini + trecho.length, ini + trecho.length]
    setConteudo(conteudo.slice(0, ini) + trecho + conteudo.slice(fim))
  }

  async function salvar() {
    setErro(''); setOk(''); setSalvando(true)
    try {
      aoSalvar(await api(`/paginas/${pagina.slug}`, { method: 'PUT', body: { titulo, conteudo } }))
      setOk('Texto salvo. A página do site já foi atualizada.')
    } catch (e) {
      setErro(e.message)
    } finally {
      setSalvando(false)
    }
  }

  async function restaurar() {
    if (!confirm('Voltar ao texto original desta página? O texto atual será descartado.')) return
    setErro(''); setOk('')
    try {
      const p = await api(`/paginas/${pagina.slug}`, { method: 'DELETE' })
      setTitulo(p.titulo); setConteudo(p.conteudo)
      aoSalvar(p)
      setOk('Texto original restaurado.')
    } catch (e) {
      setErro(e.message)
    }
  }

  return (
    <div className="textos-editor">
      <div className="textos-info">
        <span>
          {pagina.personalizado
            ? `Editado${pagina.atualizadoPor ? ` por ${pagina.atualizadoPor}` : ''} em ${dataHora(pagina.atualizadoEm)}`
            : 'Usando o texto original'}
        </span>
        <Link to={pagina.rota} target="_blank" className="link-acao">Ver página no site ↗</Link>
      </div>

      <div className="vm-campo">
        <label htmlFor="tx-titulo">Título da página</label>
        <input id="tx-titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} />
      </div>

      <div className="textos-alternar" role="tablist" aria-label="Modo">
        <button type="button" role="tab" aria-selected={aba === 'editar'} className={`chip ${aba === 'editar' ? 'ativo' : ''}`} onClick={() => setAba('editar')}>Editar</button>
        <button type="button" role="tab" aria-selected={aba === 'previa'} className={`chip ${aba === 'previa' ? 'ativo' : ''}`} onClick={() => setAba('previa')}>Prévia</button>
      </div>

      <div className={`textos-colunas mostra-${aba}`}>
        <div className="textos-escrever">
          <div className="textos-ferramentas" role="toolbar" aria-label="Formatação">
            {FERRAMENTAS.map((f) => {
              const Icone = f.Icone
              return (
                <button key={f.id} type="button" onClick={() => inserir(f)} title={f.nome} aria-label={f.nome}>
                  <Icone size={18} aria-hidden="true" />
                  <span>{f.nome}</span>
                </button>
              )
            })}
          </div>
          <label htmlFor="tx-conteudo" className="sr-only">Texto da página</label>
          <textarea id="tx-conteudo" ref={area} value={conteudo} onChange={(e) => setConteudo(e.target.value)} spellCheck />
          <details className="textos-ajuda">
            <summary>Dicas para escrever</summary>
            <ul>
              <li>Deixe uma <strong>linha em branco</strong> para começar um novo parágrafo.</li>
              <li>Use os <strong>botões acima</strong> para criar subtítulos, negrito, listas, avisos e links. Os símbolos que aparecem aqui (como ## e **) viram a formatação no site. Confira na prévia.</li>
            </ul>
            <p>Informações da loja que se atualizam sozinhas (vêm de <em>Dados da loja</em>). Toque para inserir:</p>
            <div className="textos-campos">
              {CAMPOS_TEXTO.map((c) => (
                <button key={c.chave} type="button" className="chip" onClick={() => inserirCampo(c.chave)} title={c.descricao}>
                  {`{${c.chave}}`} <small>{c.descricao}</small>
                </button>
              ))}
            </div>
          </details>
        </div>

        <div className="textos-previa" aria-label="Prévia">
          <span className="textos-previa-rotulo">Prévia</span>
          <div className="pagina-texto textos-previa-conteudo">
            <h1>{titulo || 'Sem título'}</h1>
            <TextoFormatado texto={conteudo} />
          </div>
        </div>
      </div>

      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {ok && !alterado && <div className="vm-ok" role="status">{ok}</div>}

      <div className="admin-form-acoes textos-acoes">
        <button type="button" className="vm-btn" onClick={salvar} disabled={salvando || !alterado}>
          {salvando ? 'Salvando…' : alterado ? 'Salvar texto' : 'Salvo'}
        </button>
        {alterado && (
          <button type="button" className="vm-btn vm-btn-sec" onClick={() => { setTitulo(pagina.titulo); setConteudo(pagina.conteudo) }}>
            Descartar alterações
          </button>
        )}
        {pagina.personalizado && (
          <button type="button" className="link-acao textos-restaurar" onClick={restaurar}>
            <RotateCcw size={16} aria-hidden="true" /> Restaurar texto original
          </button>
        )}
      </div>
    </div>
  )
}

export default function AdminTextos() {
  const [paginas, setPaginas] = useState(null)
  const [atual, setAtual] = useState('sobre')
  const [erro, setErro] = useState('')

  useEffect(() => { api('/paginas').then(setPaginas).catch((e) => setErro(e.message)) }, [])

  if (erro) return <div className="vm-erro" role="alert">{erro}</div>
  if (!paginas) return <p className="admin-carregando">Carregando…</p>
  const pagina = paginas.find((p) => p.slug === atual)

  return (
    <section>
      <div className="admin-barra">
        <div className="filtro-chips" role="group" aria-label="Página">
          {paginas.map((p) => (
            <button key={p.slug} type="button" className={`chip ${atual === p.slug ? 'ativo' : ''}`} aria-pressed={atual === p.slug}
              onClick={() => setAtual(p.slug)}>
              {p.nome}{p.personalizado ? ' · editado' : ''}
            </button>
          ))}
        </div>
      </div>
      <Editor
        key={pagina.slug}
        pagina={pagina}
        aoSalvar={(salvo) => setPaginas((l) => l.map((p) => (p.slug === salvo.slug ? { ...p, ...salvo } : p)))}
      />
    </section>
  )
}
