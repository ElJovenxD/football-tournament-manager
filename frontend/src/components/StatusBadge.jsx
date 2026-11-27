const labels = {
  activo: 'Activo',
  finalizado: 'Finalizado',
  proximo: 'Próximo',
  programado: 'Programado',
  'en curso': 'En curso',
  en_curso: 'En curso',
  pendiente: 'Pendiente',
  aceptada: 'Aceptada',
  rechazada: 'Rechazada',
}

export default function StatusBadge({ value }) {
  if (!value) return <span className="badge neutral">Sin estado</span>
  const key = String(value).toLowerCase()
  return <span className={`badge ${key.replace(/\s+/g, '-')}`}>{labels[key] || value}</span>
}
