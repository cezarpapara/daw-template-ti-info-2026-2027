import { useEffect, useId, useRef } from 'react'
import Icon from './Icon.jsx'

// Fereastra modala construita pe elementul HTML nativ <dialog>.
// Browserul ne ofera gratuit lucruri importante pentru accesibilitate:
//  - focusul ramane in interiorul ferestrei cat timp este deschisa;
//  - tasta Escape o inchide;
//  - la inchidere, focusul revine pe butonul care a deschis-o;
//  - restul paginii devine inaccesibil (inert) pentru tastatura si cititorul de ecran.
function Modal({ open, title, onClose, children }) {
  const dialogRef = useRef(null)
  const titleId = useId() // id unic, folosit de aria-labelledby

  // Sincronizeaza starea React (open) cu fereastra din browser
  useEffect(() => {
    const dialog = dialogRef.current
    if (open && !dialog.open) {
      dialog.showModal()
      // Mutam focusul pe elementul marcat cu data-autofocus (ex: primul camp din formular).
      // Fara asta, browserul ar pune focusul pe butonul "X" (primul element din fereastra).
      dialog.querySelector('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Click pe fundalul intunecat (in afara continutului) -> inchide
  function handleClick(event) {
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleClick}
    >
      <div className="modal-content">
        <div className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="button-icon" onClick={onClose} aria-label="Închide fereastra">
            <Icon name="close" />
          </button>
        </div>
        {/* continutul se creeaza doar cand fereastra e deschisa -> formularul porneste mereu "curat" */}
        {open && children}
      </div>
    </dialog>
  )
}

export default Modal
