// Functii si constante folosite in mai multe pagini

// Textele afisate pentru fiecare valoare primita de la backend
export const STATUS_LABELS = {
  todo: 'De făcut',
  in_progress: 'În lucru',
  done: 'Finalizată',
}

export const PRIORITY_LABELS = {
  low: 'Scăzută',
  medium: 'Medie',
  high: 'Ridicată',
}

// "2027-01-15" -> "15 ian. 2027" (format romanesc)
export function formatDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('ro-RO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

// Cate zile mai sunt pana la termen (negativ = termen depasit)
export function daysUntil(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number)
  const due = new Date(year, month - 1, day)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((due - today) / 86_400_000)
}

// Text prietenos pentru termen: "azi", "mâine", "peste 3 zile", "întârziată cu 2 zile"
export function dueLabel(isoDate) {
  const days = daysUntil(isoDate)
  if (days === 0) return 'azi'
  if (days === 1) return 'mâine'
  if (days > 1) return `peste ${days} zile`
  if (days === -1) return 'întârziată cu o zi'
  return `întârziată cu ${-days} zile`
}
