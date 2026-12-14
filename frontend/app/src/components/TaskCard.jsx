import { Link } from 'react-router'
import Icon from './Icon.jsx'
import { PRIORITY_LABELS, STATUS_LABELS, dueLabel, formatDate } from '../utils.js'

// Cardul unei sarcini. Nu face singur cereri la backend:
// primeste functii (callback-uri) de la pagina parinte pentru fiecare actiune.
function TaskCard({ task, showProject = true, onStatusChange, onEdit, onDelete }) {
  const isDone = task.status === 'done'
  const statusSelectId = `status-${task.id}`

  return (
    <article className={`task-card priority-${task.priority}${isDone ? ' is-done' : ''}`}>
      <div className="task-card-top">
        {/* Checkbox rapid: bifat = finalizata. Eticheta (ascunsa vizual) include titlul,
            ca sa fie clar pentru cititorul de ecran CE sarcina se bifeaza. */}
        <label className="task-check">
          <input
            type="checkbox"
            checked={isDone}
            onChange={() => onStatusChange(task, isDone ? 'todo' : 'done')}
          />
          <span className="visually-hidden">Marchează „{task.title}” ca finalizată</span>
        </label>

        <div className="task-card-body">
          <h3 className="task-title">{task.title}</h3>
          {task.description && <p className="task-description">{task.description}</p>}

          <div className="badges">
            {/* Prioritatea este aratata prin text + punct colorat, nu doar prin culoare */}
            <span className={`badge badge-priority-${task.priority}`}>
              <span className="dot" aria-hidden="true" />
              Prioritate {PRIORITY_LABELS[task.priority].toLowerCase()}
            </span>

            {task.dueDate && (
              <span className={`badge ${task.overdue ? 'badge-overdue' : ''}`}>
                <Icon name={task.overdue ? 'alert' : 'calendar'} size={14} />
                <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
                {!isDone && <span className="due-hint">· {dueLabel(task.dueDate)}</span>}
              </span>
            )}

            {showProject && (
              <Link className="badge badge-link" to={`/proiecte/${task.project.id}`}>
                <Icon name="folder" size={14} />
                {task.project.name}
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="task-card-actions">
        <label htmlFor={statusSelectId} className="visually-hidden">Status pentru „{task.title}”</label>
        <select
          id={statusSelectId}
          className={`status-select status-${task.status}`}
          value={task.status}
          onChange={(event) => onStatusChange(task, event.target.value)}
        >
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <div className="icon-buttons">
          <button type="button" className="button-icon" onClick={() => onEdit(task)} aria-label={`Editează „${task.title}”`} title="Editează">
            <Icon name="edit" />
          </button>
          <button type="button" className="button-icon button-icon-danger" onClick={() => onDelete(task)} aria-label={`Șterge „${task.title}”`} title="Șterge">
            <Icon name="trash" />
          </button>
        </div>
      </div>
    </article>
  )
}

export default TaskCard
