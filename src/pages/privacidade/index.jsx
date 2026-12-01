import './style.css'
import { useEffect } from 'react'
import { useLoja, enderecoCompleto } from '../../contexts/loja.js'

export default function Privacidade() {
  const loja = useLoja()
  useEffect(() => { document.title = `Política de privacidade – ${loja.nome}` }, [loja.nome])

  const controlador = loja.razaoSocial || loja.nome
  const doc = loja.documento ? ` (${loja.documento.replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF'} ${loja.documento})` : ''

  return (
    <main className="politica">
      <h1>Política de Privacidade</h1>

      <p>
        Esta política explica como a <strong>{controlador}</strong>{doc}, com endereço em {enderecoCompleto(loja)},
        trata os seus dados pessoais no site {loja.nome}, de acordo com a Lei Geral de Proteção de Dados
        (Lei nº 13.709/2018 – LGPD).
      </p>

      <h2>Quais dados coletamos</h2>
      <ul>
        <li><strong>Cadastro:</strong> nome, e-mail, telefone (opcional) e senha. A senha é guardada de forma criptografada; nem nós conseguimos lê-la.</li>
        <li><strong>Pedidos:</strong> nome, telefone, e-mail, endereço de entrega (quando escolhida), produtos comprados e observações.</li>
        <li><strong>Pagamento online:</strong> os dados do cartão ou do Pix são informados diretamente ao Mercado Pago. Não temos acesso a eles.</li>
        <li><strong>No seu navegador:</strong> guardamos a sacola de compras e a sua sessão de login no armazenamento local do navegador. Não usamos cookies de publicidade nem ferramentas de rastreamento.</li>
      </ul>

      <h2>Para que usamos</h2>
      <ul>
        <li>Processar, entregar e dar suporte aos seus pedidos (execução de contrato).</li>
        <li>Enviar e-mails sobre a sua conta e os seus pedidos, como o código de confirmação e as atualizações de status.</li>
        <li>Cumprir obrigações legais e fiscais.</li>
        <li>Responder às suas mensagens e solicitações.</li>
      </ul>
      <p>Não vendemos nem alugamos os seus dados.</p>

      <h2>Com quem compartilhamos</h2>
      <p>
        Usamos prestadores de serviço que tratam dados apenas para operar o site: hospedagem (Render e Vercel),
        banco de dados (MongoDB Atlas), envio de e-mails (Brevo) e, quando você escolhe pagar online, o Mercado Pago.
        Alguns desses serviços armazenam dados fora do Brasil, com garantias de segurança compatíveis com a LGPD.
        Quando você fala com a gente pelo WhatsApp, a conversa também segue as regras do próprio WhatsApp.
      </p>

      <h2>Por quanto tempo guardamos</h2>
      <p>
        Os dados de cadastro ficam guardados enquanto a sua conta existir. Os dados de pedidos são mantidos pelo
        prazo exigido pela legislação fiscal (em geral, 5 anos) e depois são excluídos.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode, a qualquer momento, pedir para confirmar, acessar, corrigir, levar para outro fornecedor
        (portabilidade) ou excluir os seus dados, além de revogar consentimentos, conforme o artigo 18 da LGPD.
        É só escrever para <strong>{loja.email}</strong>. Seus dados de cadastro também podem ser alterados em
        Minha conta.
      </p>

      <h2>Segurança</h2>
      <p>
        O site usa conexão criptografada (HTTPS), as senhas são armazenadas com criptografia e o acesso à
        administração é restrito e protegido.
      </p>

      <h2>Alterações</h2>
      <p>
        Esta política pode ser atualizada. A versão em vigor é sempre a publicada nesta página.
      </p>

      <p className="data">
        Esta política é válida a partir de <strong>1º de dezembro de 2026</strong>.
      </p>
    </main>
  )
}
