import { useState } from 'react';
import { Button } from '@mui/material';
import api from '../../api';
import Modal from '../../components/Modal';

export default function RequesterForm({ item, onClose, onSaved }) {
  const [form, setForm] = useState({ nome: item?.nome || '', telefone: item?.telefone || '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      await api(`/requesters${item ? `/${item.id}` : ''}`, {
        method: item ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      });
      onSaved(item ? 'Solicitante atualizado.' : 'Solicitante cadastrado.');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal
      title={item ? 'Editar solicitante' : 'Novo solicitante'}
      subtitle="Mantenha os dados de contato atualizados."
      onClose={onClose}
    >
      <form className="modal-form" onSubmit={submit}>
        <label>
          Nome
          <input autoFocus required maxLength={150} value={form.nome} onChange={event => setForm({ ...form, nome: event.target.value })} placeholder="Nome completo" />
        </label>
        <label>
          Telefone
          <input required maxLength={30} type="tel" value={form.telefone} onChange={event => setForm({ ...form, telefone: event.target.value })} placeholder="(00) 00000-0000" />
        </label>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions">
          <Button variant="outlined" type="button" className="button secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="contained" className="button primary" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar solicitante'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
