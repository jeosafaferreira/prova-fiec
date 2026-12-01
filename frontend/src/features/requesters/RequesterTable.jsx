import { Edit3, Trash2 } from 'lucide-react';
import DataTable from '../../components/DataTable';

export default function RequesterTable({ requesters, error, onModal }) {
  const columns = [
    {
      header: 'NOME',
      cell: ({ row }) => (
        <div className="person-cell">
          <span className="avatar small">{row.original.nome.slice(0, 1).toUpperCase()}</span>
          <button type="button" className="request-link" onClick={() => onModal({ type: 'requesterDetails', item: row.original })}>{row.original.nome}</button>
        </div>
      ),
    },
    { header: 'TELEFONE', cell: ({ row }) => <span className="muted">{row.original.telefone}</span> },
    { header: 'ID', cell: ({ row }) => <span className="muted">#{String(row.original.id).padStart(4, '0')}</span> },
    {
      id: 'acoes', header: '',
      cell: ({ row }) => (
        <div className="row-actions">
          <button className="icon-button" aria-label={`Editar ${row.original.nome}`} title="Editar" onClick={() => onModal({ type: 'requester', item: row.original })}><Edit3 size={16} /></button>
          <button className="icon-button danger-icon" aria-label={`Excluir ${row.original.nome}`} title="Excluir" onClick={() => onModal({ type: 'delete', kind: 'requester', item: row.original })}><Trash2 size={16} /></button>
        </div>
      ),
    },
  ];

  return <DataTable columns={columns} data={requesters} empty={error ? 'Verifique a conexão e tente novamente.' : 'Tente outra busca ou adicione um novo registro.'} />;
}
