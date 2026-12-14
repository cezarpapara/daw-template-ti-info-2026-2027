import { useState } from 'react'
import { api } from './api.js'
import { useToast } from './toast.js'
import { STATUS_LABELS } from './utils.js'
import Modal from './components/Modal.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import TaskForm from './components/TaskForm.jsx'

// Hook personalizat: toata logica pentru adaugare / editare / stergere / schimbare status.
// Este folosit si in pagina "Sarcini", si in pagina unui proiect -> nu scriem codul de doua ori.
//   projects         -> lista proiectelor (pentru formular)
//   defaultProjectId -> proiectul preselectat la o sarcina noua
//   onChanged        -> functie apelata dupa orice modificare (reincarca datele)
export function useTaskActions({ projects, defaultProjectId, onChanged }) {
  const showToast = useToast()
  const [editing, setEditing] = useState(null) // null = inchis, 'new' = sarcina noua, obiect = editare
  const [deleting, setDeleting] = useState(null)

  // POST sau PUT, in functie de ce editam
  async function handleSave(data) {
    if (editing === 'new') {
      await api.createTask(data)
      showToast('Sarcina a fost adăugată.')
    } else {
      await api.updateTask(editing.id, data)
      showToast('Modificările au fost salvate.')
    }
    setEditing(null)
    onChanged()
  }

  // PATCH /api/tasks/{id}/status
  async function changeStatus(task, status) {
    try {
      await api.changeTaskStatus(task.id, status)
      showToast(`„${task.title}”: ${STATUS_LABELS[status]}`)
      onChanged()
    } catch (err) {
      showToast(err.message, 'error')
    }
  }

  // DELETE /api/tasks/{id}
  async function confirmDelete() {
    try {
      await api.deleteTask(deleting.id)
      showToast('Sarcina a fost ștearsă.')
      onChanged()
    } catch (err) {
      showToast(err.message, 'error')
    }
    setDeleting(null)
  }

  // Ferestrele (formular + confirmare) pe care pagina le afiseaza
  const dialogs = (
    <>
      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'Sarcină nouă' : 'Editează sarcina'}
        onClose={() => setEditing(null)}
      >
        <TaskForm
          task={editing === 'new' ? null : editing}
          projects={projects}
          projectId={defaultProjectId}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Ștergeți sarcina?"
        message={`Sarcina „${deleting?.title ?? ''}” va fi ștearsă definitiv.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  )

  return {
    openCreate: () => setEditing('new'),
    openEdit: (task) => setEditing(task),
    askDelete: (task) => setDeleting(task),
    changeStatus,
    dialogs,
  }
}
