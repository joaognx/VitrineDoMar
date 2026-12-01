import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import CampoFoto from './CampoFoto.jsx'
import {
  COR_PRINCIPAL_PADRAO, COR_DESTAQUE_PADRAO, LOGO_PADRAO, VALORES_PADRAO, corValida, problemaDeCores, variaveisDoTema,
} from '../../lib/tema.js'

const CAMPOS = ['corPrincipal', 'corDestaque', 'logo', 'logoEscuro', 'icone']

function CampoCor({ id, rotulo, ajuda, valor, aoMudar }) {
  // O texto pode ficar incompleto enquanto a pessoa digita; só vale quando forma uma cor
  const [texto, setTexto] = useState(null) // null = mostra a cor salva
  const digitar = (e) => {
    let t = e.target.value.trim().toLowerCase()
    if (t && !t.startsWith('#')) t = `#${t}`
    setTexto(t)
    if (corValida(t)) aoMudar(t)
  }
  return (
    <div className="cor-campo">
      <label htmlFor={`cor-${id}`}>{rotulo}</label>
      <div className="cor-entrada">
        <input id={`cor-${id}`} type="color" value={valor} onChange={(e) => aoMudar(e.target.value)} />
        <input type="text" value={texto ?? valor} onChange={digitar} onBlur={() => setTexto(null)} maxLength={7} aria-label={`${rotulo} (código)`} spellCheck={false} />
      </div>
      <span className="vm-ajuda">{ajuda}</span>
    </div>
  )
}

// Mini-site com as cores e o logo escolhidos, antes de salvar
function Previa({ form }) {
  const estilo = { ...VALORES_PADRAO, ...variaveisDoTema(form.corPrincipal, form.corDestaque) }
  return (
    <div className="aparencia-previa-coluna">
      <p className="previa-rotulo" id="previa-titulo">Prévia</p>
      <div className="previa-loja" style={estilo} aria-labelledby="previa-titulo">
        <div className="previa-topo"><img src={form.logo || LOGO_PADRAO} alt="" /></div>
        <div className="previa-menu"><span>Início</span><span>Categorias</span><span>Novidades</span></div>
        <div className="previa-corpo">
          <h3>Mais vendidos</h3>
          <div className="previa-cartao">
            <span className="previa-foto" aria-hidden="true" />
            <div><strong>Nome do produto</strong><span>R$ 129,90</span></div>
          </div>
          <span className="previa-botao">Adicionar à sacola</span>
        </div>
        <div className="previa-rodape">Rodapé · Contato · Trocas</div>
      </div>
    </div>
  )
}

export default function AdminAparencia() {
  const [form, setForm] = useState(null)
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState(false)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    api('/config/admin')
      .then((c) => setForm(Object.fromEntries(CAMPOS.map((k) => [k, c[k] || '']))))
      .catch((e) => setErro(e.message))
  }, [])

  if (!form) return erro ? <div className="vm-erro">{erro}</div> : <p className="admin-carregando">Carregando…</p>

  const mudar = (campo) => (valor) => { setForm((f) => ({ ...f, [campo]: valor })); setOk(false) }
  const problema = problemaDeCores(form.corPrincipal, form.corDestaque)
  const coresOriginais = form.corPrincipal === COR_PRINCIPAL_PADRAO && form.corDestaque === COR_DESTAQUE_PADRAO

  async function salvar(e) {
    e.preventDefault()
    if (problema) return
    setErro('')
    setOk(false)
    setSalvando(true)
    try {
      const salvo = await api('/config', { method: 'PUT', body: form })
      setForm(Object.fromEntries(CAMPOS.map((k) => [k, salvo[k] || ''])))
      setOk(true)
      window.dispatchEvent(new Event('loja-atualizada'))
    } catch (err) {
      setErro(err.message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form className="vm-cartao admin-form admin-form-largo" onSubmit={salvar}>
      <h2 className="vm-subtitulo">Aparência</h2>
      <p className="vm-ajuda">Escolha as cores e o logo da loja. A prévia mostra como fica antes de salvar.</p>

      <div className="aparencia">
        <div>
          <fieldset className="config-grupo">
            <legend>Cores</legend>
            <div className="cores-campos">
              <CampoCor id="principal" rotulo="Cor principal" valor={form.corPrincipal} aoMudar={mudar('corPrincipal')}
                ajuda="Títulos, menu, botões e links. Precisa ser escura, porque o texto dos botões é branco." />
              <CampoCor id="destaque" rotulo="Cor de destaque" valor={form.corDestaque} aoMudar={mudar('corDestaque')}
                ajuda="Fundo do rodapé e detalhes. Precisa ser clara, para os textos aparecerem." />
            </div>
            {problema && <div className="vm-erro" role="alert">{problema}</div>}
            {!coresOriginais && (
              <div className="cores-acoes">
                <button type="button" className="link-acao" onClick={() => { mudar('corPrincipal')(COR_PRINCIPAL_PADRAO); mudar('corDestaque')(COR_DESTAQUE_PADRAO) }}>
                  Voltar às cores originais
                </button>
              </div>
            )}
          </fieldset>

          <fieldset className="config-grupo">
            <legend>Logo e ícone</legend>
            <CampoFoto id="ap-logo" rotulo="Logo" valor={form.logo} aoMudar={mudar('logo')} transparente proporcao="5 / 2" largura={260}
              ladoMaximo={800} fundoPrevia="#fff"
              ajuda="Aparece no topo do site. De preferência em PNG com fundo transparente. Sem logo, o site usa o logo atual." />
            <CampoFoto id="ap-logo-escuro" rotulo="Logo para fundo escuro" valor={form.logoEscuro} aoMudar={mudar('logoEscuro')} transparente proporcao="5 / 2"
              largura={260} ladoMaximo={800} fundoPrevia={variaveisDoTema(form.corPrincipal, form.corDestaque)['--vm-azul-medio'] || VALORES_PADRAO['--vm-azul-medio']}
              ajuda="Versão clara do logo. Aparece na abertura da página inicial quando não há slides no carrossel." />
            <CampoFoto id="ap-icone" rotulo="Ícone da aba do navegador" valor={form.icone} aoMudar={mudar('icone')} transparente proporcao="1 / 1" largura={96}
              ladoMaximo={256} fundoPrevia="#fff"
              ajuda="Imagem quadrada e simples (ex.: só o símbolo do logo). Também aparece ao salvar o site na tela do celular." />
          </fieldset>
        </div>

        <Previa form={form} />
      </div>

      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {ok && <div className="vm-ok" role="status">Aparência salva. O site já foi atualizado.</div>}
      <div className="admin-form-acoes">
        <button className="vm-btn" disabled={salvando || Boolean(problema)}>{salvando ? 'Salvando…' : 'Salvar aparência'}</button>
      </div>
    </form>
  )
}
