import { Button } from '@mui/material';
import Modal from './Modal';
import RequestForm from '../features/requests/RequestForm';
import RequesterForm from '../features/requesters/RequesterForm';
import { formatDateTime } from '../date';

function Details({ modal, onClose }) {
  const item = modal.item;
  const requester = modal.type === 'requesterDetails';
  return (
    <Modal title={requester ? 'Dados do solicitante' : 'Detalhes da solicitação'} subtitle={`${requester ? 'Solicitante' : 'Solicitação'} #${item.id}`} onClose={onClose}>
      <dl className="request-details">
        {requester ? <>
          <div><dt>Nome</dt><dd>{item.nome}</dd></div>
          <div><dt>Telefone</dt><dd>{item.telefone}</dd></div>
        </> : <>
          <div><dt>Título</dt><dd>{item.titulo}</dd></div>
          <div><dt>Descrição</dt><dd className="detail-description">{item.descricao}</dd></div>
          <div><dt>Solicitante</dt><dd>{item.solicitante.nome} (ID {item.solicitanteId})</dd></div>
          <div><dt>Telefone</dt><dd>{item.solicitante.telefone}</dd></div>
          <div><dt>Prioridade</dt><dd>{item.prioridade.descricao} (ID {item.prioridade.id})</dd></div>
          <div><dt>Status</dt><dd>{item.status.descricao} (ID {item.status.id})</dd></div>
          <div><dt>Situação</dt><dd>{item.situacao.descricao} (ID {item.situacao.id})</dd></div>
          <div><dt>Criado em</dt><dd>{formatDateTime(item.criadoEm)}</dd></div>
          <div><dt>Atualizado em</dt><dd>{formatDateTime(item.atualizadoEm)}</dd></div>
        </>}
      </dl>
      <div className="details-actions"><Button variant="outlined" className="button secondary" onClick={onClose}>Fechar</Button></div>
    </Modal>
  );
}

export default function AppModal({ modal, options, deleting, onClose, onSaved, onDelete }) {
  if (!modal) return null;
  if (modal.type === 'details' || modal.type === 'requesterDetails') {
    return <Details modal={modal} onClose={onClose} />;
  }
  if (modal.type === 'request') return <RequestForm item={modal.item} options={options} onClose={onClose} onSaved={onSaved} />;
  if (modal.type === 'requester') return <RequesterForm item={modal.item} onClose={onClose} onSaved={onSaved} />;
  if (modal.type !== 'delete') return null;

  return (
    <Modal title={modal.kind === 'request' ? 'Excluir solicitação?' : 'Excluir solicitante?'} subtitle="Esta ação não pode ser desfeita." onClose={onClose}>
      <div className="delete-body">
        <p>Você está prestes a excluir <strong>{modal.item.titulo || modal.item.nome}</strong>.</p>
        {modal.error && <div className="form-error" role="alert">{modal.error}</div>}
        <div className="modal-actions">
          <Button variant="outlined" className="button secondary" onClick={onClose}>Cancelar</Button>
          <Button color="error" variant="contained" className="button destructive" disabled={deleting} onClick={onDelete}>
            {deleting ? 'Excluindo...' : 'Sim, excluir'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
