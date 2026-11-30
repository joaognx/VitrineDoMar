// Mesmas regras básicas do servidor, para mostrar enquanto a pessoa digita.
export function regrasSenha(senha) {
  return [
    { ok: senha.length >= 8, texto: 'Pelo menos 8 caracteres' },
    { ok: /[A-Za-zÀ-ÿ]/.test(senha) && /\d/.test(senha), texto: 'Letras e números' },
  ]
}

export function senhaAtendeRegras(senha) {
  return regrasSenha(senha).every(r => r.ok)
}
