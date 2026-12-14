// Bara de progres accesibila: role="progressbar" + aria-valuenow spun
// cititorului de ecran procentul exact (culoarea singura nu este suficienta).
function ProgressBar({ value, label }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="progress-fill" style={{ width: `${value}%` }} />
    </div>
  )
}

export default ProgressBar
