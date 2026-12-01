// Data de hoje no formato AAAA-MM-DD (fuso local)
export function hojeISO(deslocamentoDias = 0) {
  const d = new Date(Date.now() + deslocamentoDias * 86400000)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export const rotuloTamanho = (s) => (s ? s : 'Único')

export function dataCurta(d) {
  return new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })
}

export function dataHora(d) {
  return new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

