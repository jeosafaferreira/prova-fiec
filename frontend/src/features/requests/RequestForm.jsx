import { useState } from 'react';
import { Button } from '@mui/material';
import api from '../../api';
import Modal from '../../components/Modal';
import Select from '../../components/Select';

const initialRequest = {
  titulo: '',
  descricao: '',
  solicitante: '',
  prioridade: '',
  status: '',
  situacao: '',
};

export default function RequestForm({ item, options, onClose, onSaved }) {
  const [form, setForm] = useState(() => item ? {
    titulo: item.titulo,
    descricao: item.descricao,
    solicitante: String(item.solicitanteId),
    prioridade: String(item.prioridade.id),
    status: String(item.status.id),
    situacao: String(item.situacao.id),
  } : {
    ...initialRequest,
    solicitante: String(options.requesters[0]?.id || ''),
    prioridade: String(options.priorities[0]?.id || ''),
    status: String(options.statuses[0]?.id || ''),
    situacao: String(options.situations[0]?.id || ''),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const setField = key => event => setForm({ ...form, [key]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await api(`/requests${item ? `/${item.id}` : ''}`, {
        method: item ? 'PUT' : 'POST',
        body: JSON.stringify({
          ...form,
          solicitante: Number(form.solicitante),
          prioridade: Number(form.prioridade),
          status: Number(form.status),
          situacao: Number(form.situacao),
        }),
      });
      onSaved(item ? 'Solicitação atualizada.' : 'Solicitação criada.');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      title={item ? 'Editar solicitação' : 'Nova solicitação'}
      subtitle="Preencha as informações abaixo para continuar."
      onClose={onClose}
    >
      <form onSubmit={submit} className="modal-form">
        <label>
          Título
          <input autoFocus value={form.titulo} onChange={setField('titulo')} maxLength={150} placeholder="Ex.: Acesso ao sistema" required />
        </label>
        <label>
          Descrição
          <textarea value={form.descricao} onChange={setField('descricao')} placeholder="Descreva o que precisa ser feito" rows="3" required />
        </label>
        <Select label="Solicitante" value={form.solicitante} onChange={setField('solicitante')} options={options.requesters} />
        {!options.requesters.length && <p className="field-hint">Cadastre um solicitante antes de criar uma solicitação.</p>}
        <div className="form-grid">
          <Select label="Prioridade" value={form.prioridade} onChange={setField('prioridade')} options={options.priorities} />
          <Select label="Status" value={form.status} onChange={setField('status')} options={options.statuses} />
        </div>
        <Select label="Situação" value={form.situacao} onChange={setField('situacao')} options={options.situations} />
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <Button variant="outlined" className="button secondary" type="button" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" className="button primary" disabled={saving || !options.requesters.length}>
            {saving ? 'Salvando...' : 'Salvar solicitação'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
