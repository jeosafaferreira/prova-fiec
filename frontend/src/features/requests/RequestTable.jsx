import { Edit3, Trash2 } from 'lucide-react';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../date';

export default function RequestTable({ requests, error, onModal }) {
  const columns = [
    {
      header: 'SOLICITAÇÃO',
      cell: ({ row }) => (
        <div className="request-title">
          <button type="button" className="request-link" onClick={() => onModal({ type: 'details', item: row.original })}>
            {row.original.titulo}
          </button>
          <span>#{String(row.original.id).padStart(4, '0')}</span>
        </div>
      ),
    },
    {
      header: 'SOLICITANTE',
      cell: ({ row }) => (
        <div className="person-cell">
          <span className="avatar small">{row.original.solicitante.nome.slice(0, 1).toUpperCase()}</span>
          <button type="button" className="request-link" onClick={() => onModal({ type: 'requesterDetails', item: { id: row.original.solicitanteId, ...row.original.solicitante } })}>
            {row.original.solicitante.nome}
          </button>
        </div>
      ),
    },
    { header: 'PRIORIDADE', cell: ({ row }) => <Badge value={row.original.prioridade.descricao} /> },
    { header: 'STATUS', cell: ({ row }) => <Badge type="status" value={row.original.status.descricao} /> },
    { header: 'CRIADO EM', cell: ({ row }) => <span className="muted date">{formatDate(row.original.criadoEm)}</span> },
    {
      id: 'acoes', header: '',
      cell: ({ row }) => (
        <div className="row-actions">
          <button className="icon-button" aria-label={`Editar ${row.original.titulo}`} title="Editar" onClick={() => onModal({ type: 'request', item: row.original })}><Edit3 size={16} /></button>
          <button className="icon-button danger-icon" aria-label={`Excluir ${row.original.titulo}`} title="Excluir" onClick={() => onModal({ type: 'delete', kind: 'request', item: row.original })}><Trash2 size={16} /></button>
        </div>
      ),
    },
  ];

  return <DataTable columns={columns} data={requests} empty={error ? 'Verifique a conexão e tente novamente.' : 'Tente outra busca ou adicione um novo registro.'} />;
}
