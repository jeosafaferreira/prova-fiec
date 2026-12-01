const STATUS_COLORS = {
  Aberta: 'blue',
  'Em andamento': 'amber',
  Concluída: 'green',
  Cancelada: 'gray',
};

const PRIORITY_COLORS = {
  Urgente: 'red',
  Alta: 'orange',
  Média: 'purple',
  Baixa: 'gray',
};

export default function Badge({ value, type }) {
  const colors = type === 'status' ? STATUS_COLORS : PRIORITY_COLORS;
  const color = colors[value] || 'gray';

  return (
    <span className={`badge ${color}`}>
      {type === 'status' && <span className="badge-dot" />}
      {value}
    </span>
  );
}
