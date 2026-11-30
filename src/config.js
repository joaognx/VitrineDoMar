// Endereço da API. Em desenvolvimento, crie um arquivo .env.local com
// VITE_API_URL=http://localhost:3000
export const API_URL = (import.meta.env.VITE_API_URL || 'https://vitrinedomar-backend.onrender.com').replace(/\/$/, '')

// WhatsApp da loja (apenas números, com 55 + DDD)
export const WHATSAPP_NUMERO = '5599984579458'

export const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'U', '34', '36', '38', '40', '42', '44', '46']

export function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function linkWhatsApp(mensagem) {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`
}

export const STATUS_PEDIDO = {
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PAGO: 'Pago',
  EM_PREPARO: 'Em preparo',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}
