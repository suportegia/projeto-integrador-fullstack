export default function Aviso({ tipo, texto, erros }) {
  if (!texto) return null
  const campos = erros ? Object.entries(erros) : []
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <p>{texto}</p>
      {campos.length > 0 && (
        <ul>
          {campos.map(([campo, mensagem]) => (
            <li key={campo}>{campo}: {mensagem}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
