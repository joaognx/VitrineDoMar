import { createContext, useContext } from 'react'

export const CarrinhoContext = createContext(null)

export function useCarrinho() {
  return useContext(CarrinhoContext)
}

// Um mesmo produto em tamanhos diferentes vira itens diferentes na sacola.
export function chaveItem(id, size) {
  return `${id}__${size || ''}`
}
