// Endereço da API. Em desenvolvimento, crie um arquivo .env.local com
// VITE_API_URL=http://localhost:3000
export const API_URL = (import.meta.env.VITE_API_URL || 'https://vitrinedomar-backend.onrender.com').replace(/\/$/, '')

export const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'U', '34', '36', '38', '40', '42', '44', '46']

export function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export const METODOS_PAGAMENTO = {
  WHATSAPP: 'WhatsApp',
  MERCADO_PAGO: 'Mercado Pago',
  DINHEIRO: 'Dinheiro',
  PIX: 'Pix',
  CARTAO_CREDITO: 'Cartão de crédito',
  CARTAO_DEBITO: 'Cartão de débito',
  INFINITEPAY: 'InfinitePay',
}

export const STATUS_PEDIDO = {
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PAGO: 'Pago',
  EM_PREPARO: 'Em preparo',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}
