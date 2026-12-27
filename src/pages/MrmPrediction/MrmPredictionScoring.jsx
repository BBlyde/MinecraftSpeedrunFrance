import { useId } from 'react'
import { createPortal } from 'react-dom'
import { useModal } from '../../utils/useModal'

export default function MrmPredictionScoring({ sections }) {
  const { isOpen, open, close, closeButtonRef } = useModal()
  const titleId = useId()

  return (
    <>
      <button
        type="button"
        className="mrm-prediction-scoring-trigger"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={open}
      >
        Barème
      </button>
      {isOpen &&
        createPortal(
          <div
            className="mrm-prediction-leaderboard-overlay"
            onClick={(event) => {
              if (event.target === event.currentTarget) close()
            }}
          >
            <section
              className="mrm-prediction-leaderboard-modal mrm-prediction-scoring-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
            >
              <div className="mrm-prediction-leaderboard-modal-header">
                <h2 id={titleId}>BARÈME PRONOSTIQUES</h2>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="mrm-prediction-leaderboard-close"
                  aria-label="Fermer le barème"
                  onClick={close}
                >
                  ×
                </button>
              </div>
              <div className="mrm-prediction-scoring-modal-body">
                {sections.map((section) => (
                  <div key={section.title}>
                    <p className="mrm-prediction-scoring-section">{section.title}</p>
                    <ul className="mrm-prediction-scoring-list">
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  )
}
