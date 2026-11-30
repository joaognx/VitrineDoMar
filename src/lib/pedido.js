import { formatarPreco } from '../config.js'

export function mensagemWhatsAppPedido(pedido) {
  const linhas = [
    `Olá, Vitrine do Mar! Acabei de fazer o pedido *#${pedido.codigo}* pelo site:`,
    '',
    ...pedido.itens.map(i =>
      `• ${i.quantidade}x ${i.title}${i.size ? ` (tam. ${i.size})` : ''} – ${formatarPreco(i.price * i.quantidade)}`
    ),
    '',
    `*Total: ${formatarPreco(pedido.total)}*`,
    '',
    `Nome: ${pedido.nome}`,
    `Telefone: ${pedido.telefone}`,
  ]
  if (pedido.entrega === 'ENTREGA' && pedido.endereco) {
    const e = pedido.endereco
    linhas.push(
      'Entrega em:',
      `${e.rua}, ${e.numero}${e.complemento ? ` – ${e.complemento}` : ''}`,
      `${e.bairro} – ${e.cidade}/${e.uf} – CEP ${e.cep}`,
    )
  } else {
    linhas.push('Vou retirar na loja.')
  }
  if (pedido.observacao) linhas.push('', `Obs.: ${pedido.observacao}`)
  linhas.push('', 'Como faço o pagamento?')
  return linhas.join('\n')
}
