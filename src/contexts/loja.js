import { createContext, useContext } from 'react'

// Usados enquanto as configurações não carregam (e se a API estiver fora).
export const LOJA_PADRAO = {
  nome: 'Vitrine do Mar',
  razaoSocial: '',
  documento: '',
  endereco: 'Avenida Manoel Matias',
  cidade: 'Bernardo do Mearim',
  uf: 'MA',
  cep: '',
  telefone: '(99) 98457-9458',
  whatsapp: '5599984579458',
  email: 'vitrinedomarbm@gmail.com',
  instagram: 'lojavitrinedomar',
  horario: '',
  corPrincipal: '#1a365d',
  corDestaque: '#f4e4b7',
  logo: '',
  logoEscuro: '',
  icone: '',
  recursos: { mercadoPago: false, verificacaoEmail: false },
}

export const LojaContext = createContext(LOJA_PADRAO)

export function useLoja() {
  return useContext(LojaContext)
}

export function linkWhatsAppLoja(loja, mensagem) {
  return `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(mensagem)}`
}

export function enderecoCompleto(loja) {
  const cidade = [loja.cidade, loja.uf].filter(Boolean).join(' – ')
  return [loja.endereco, cidade, loja.cep && `CEP ${loja.cep}`].filter(Boolean).join(', ')
}
