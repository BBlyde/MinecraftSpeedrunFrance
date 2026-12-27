import './PeriodStepper.css'

/** Libellé de saison ou d'ère avec ses deux flèches. */
export default function PeriodStepper({
  label,
  value,
  min,
  max,
  onChange,
  nextLabel = 'Saison suivante',
  previousLabel = 'Saison précédente',
}) {
  return (
    <span className="period-controls">
      <span className="period-label">{label}</span>
      <span className="period-arrow-stack">
        <button type="button" className="period-arrow" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={nextLabel}>
          <span className="period-chevron period-chevron-up" aria-hidden="true" />
        </button>
        <button type="button" className="period-arrow" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={previousLabel}>
          <span className="period-chevron period-chevron-down" aria-hidden="true" />
        </button>
      </span>
    </span>
  )
}
