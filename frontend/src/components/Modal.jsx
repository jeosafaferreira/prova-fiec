import { Dialog } from '@mui/material';
import { X } from 'lucide-react';

export default function Modal({ title, subtitle, onClose, children }) {
  return (
    <Dialog open onClose={onClose} aria-labelledby="modal-title" fullWidth maxWidth="sm">
      <div className="modal-head">
        <div>
          <h2 id="modal-title">{title}</h2>
          <p>{subtitle}</p>
        </div>
        <button className="icon-button" aria-label="Fechar" onClick={onClose}>
          <X size={19} />
        </button>
      </div>
      {children}
    </Dialog>
  );
}
