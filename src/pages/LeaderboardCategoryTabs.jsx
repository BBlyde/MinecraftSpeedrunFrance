import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useModal } from '../utils/useModal'
import { getLeaderboardCategory, leaderboardPath } from './leaderboardCategories'

const CATEGORY_TABS = [
  { slug: '1-8', label: 'PRE 1.8' },
  { slug: '1-15', label: '1.15' },
  { slug: '1-16', label: '1.16' },
  { slug: 'aa', label: 'AA' },
  { slug: 'icarus', label: 'ICARUS' },
]

function LeaderboardCategoryTabs({ activeSlug }) {
  const { isOpen, open, close, closeButtonRef } = useModal()

  return (
    <>
      <div className="rsg-category-toolbar">
        <nav className="rsg-category-tabs" aria-label="Catégories RSG">
          {CATEGORY_TABS.map(({ slug, label }) => {
            const category = getLeaderboardCategory(slug)
            const isActive = slug === activeSlug
            return (
              <Link
                className={`rsg-category-tab${isActive ? ' is-active' : ''}`}
                key={slug}
                to={leaderboardPath(slug)}
                aria-current={isActive ? 'page' : undefined}
                title={category?.description}
              >
                {label}
              </Link>
            )
          })}
        </nav>
        <button
          type="button"
          className="rsg-add-time-button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={open}
        >
          <svg className="rsg-add-time-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="1.75" y="1.75" width="12.5" height="12.5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 5v6M5 8h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          AJOUTER TEMPS
        </button>
      </div>
      {isOpen &&
        createPortal(
          <div
            className="rsg-add-time-overlay"
            onClick={(event) => {
              if (event.target === event.currentTarget) close()
            }}
          >
            <section
              className="rsg-add-time-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="rsg-add-time-title"
              aria-describedby="rsg-add-time-description"
            >
              <div className="rsg-add-time-modal-header">
                <h2 id="rsg-add-time-title">AJOUTER TEMPS</h2>
                <button
                  ref={closeButtonRef}
                  type="button"
                  className="rsg-add-time-close"
                  aria-label="Fermer"
                  onClick={close}
                >
                  ×
                </button>
              </div>
              <p id="rsg-add-time-description">
                Pour ajouter ou corriger ton temps, envoie un message à l&apos;un des responsables suivants sur discord :
              </p>
              <ul className="rsg-add-time-contacts">
                <li>@blyde_</li>
                <li>@philicreep</li>
                <li>@grooble</li>
              </ul>
            </section>
          </div>,
          document.body,
        )}
    </>
  )
}

export default LeaderboardCategoryTabs
