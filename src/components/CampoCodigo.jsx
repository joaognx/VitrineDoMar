// Campo para o código de 6 dígitos enviado por e-mail.
export default function CampoCodigo({ valor, aoMudar, id = 'codigo' }) {
  return (
    <div className="vm-campo">
      <label htmlFor={id}>Código de 6 dígitos</label>
      <input
        id={id}
        className="vm-codigo"
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        maxLength={6}
        placeholder="000000"
        value={valor}
        onChange={e => aoMudar(e.target.value.replace(/\D/g, '').slice(0, 6))}
        autoFocus
      />
    </div>
  )
}
