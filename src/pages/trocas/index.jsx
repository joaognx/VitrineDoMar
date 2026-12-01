import './style.css'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLoja, linkWhatsAppLoja } from '../../contexts/loja.js'

export default function Trocas() {
  const loja = useLoja()
  useEffect(() => { document.title = `Trocas e devoluções – ${loja.nome}` }, [loja.nome])

  return (
    <div className="troca">
      <h2>Trocas e Devoluções</h2>

      <h3>Direito de arrependimento (compras pelo site)</h3>
      <p>
        Nas compras feitas pelo site, você pode desistir em até <strong>7 (sete) dias corridos a partir do
        recebimento</strong> do produto, sem precisar explicar o motivo, conforme o artigo 49 do Código de
        Defesa do Consumidor. Nesse caso, devolvemos o valor integral pago, incluindo o frete.
      </p>
      <p>
        Para isso, o produto deve ser devolvido como foi recebido: sem sinais de uso, com etiquetas e, no
        caso de biquínis, maiôs e peças íntimas, com o protetor higiênico intacto.
      </p>

      <h3>Trocas de tamanho ou modelo</h3>
      <p>
        Aceitamos trocas de tamanho ou modelo em até <strong>30 dias</strong> após a compra, mediante
        disponibilidade no estoque. Por se tratarem de produtos de uso íntimo, não trocamos peças usadas,
        por questões de higiene e segurança.
      </p>
      <p>
        Recomendamos atenção às medidas e descrições de cada produto. Em caso de dúvida sobre tamanho ou
        modelagem, fale com a gente antes da compra: teremos prazer em ajudar.
      </p>
      <p>
        Nas trocas por escolha do cliente (fora do prazo de arrependimento), o frete de envio da peça para a
        loja é por conta do cliente, e o frete do novo envio é por conta da {loja.nome}.
      </p>
      <p className="alerta">Brindes não são trocados.</p>

      <h3>Produto com defeito</h3>
      <p>
        Se o produto apresentar defeito de fabricação, você pode reclamar em até <strong>90 dias</strong>
        (artigo 26 do Código de Defesa do Consumidor). Nesse caso, todos os fretes são por nossa conta, e
        você escolhe entre a troca, o reembolso ou o abatimento proporcional do preço.
      </p>
      <p>
        Não são considerados defeitos os danos causados por uso inadequado, lavagem incorreta ou manuseio
        indevido. Sempre siga as instruções de cuidado descritas no produto.
      </p>

      <h3>Como solicitar</h3>
      <p className="troca-contato">
        Fale com a gente pelo{' '}
        <a href={linkWhatsAppLoja(loja, 'Olá! Gostaria de solicitar uma troca/devolução.')} target="_blank" rel="noopener noreferrer">
          WhatsApp {loja.telefone}
        </a>
        {loja.email && <> ou pelo e-mail <a href={`mailto:${loja.email}`}>{loja.email}</a></>}, informando:
      </p>
      <ul className="lista-troca">
        <li>Nome completo</li>
        <li>Número do pedido</li>
        <li>Data da compra ou do recebimento</li>
        <li>Nome do(s) produto(s)</li>
        <li>Fotos nítidas do produto (em caso de defeito)</li>
        <li>Motivo da troca ou devolução</li>
      </ul>
      <p>
        O reembolso é feito pela mesma forma de pagamento usada na compra, em até 10 dias úteis após
        recebermos e conferirmos o produto. Veja também nossa <Link to="/priv">Política de privacidade</Link>.
      </p>
    </div>
  )
}
