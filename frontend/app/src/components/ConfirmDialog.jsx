import { useState } from 'react'
import Modal from './Modal.jsx'

// Cere confirmarea inainte de o actiune ireversibila (stergere)
function ConfirmDialog({ open, title, message, confirmLabel = 'Șterge', onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false)

  async function handleConfirm() {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p>{message}</p>
      <div className="form-actions">
        {/* focus initial pe "Anulează": daca utilizatorul apasa Enter din greseala, nu sterge nimic */}
        <button type="button" className="button-secondary" onClick={onCancel} data-autofocus>
          Anulează
        </button>
        <button type="button" className="button-danger" onClick={handleConfirm} disabled={busy}>
          {busy ? 'Se șterge…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
