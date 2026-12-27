import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import msfLogo from '../../assets/msf.png'
import { discordAvatarUrl, discordDisplayName } from '../../utils/discordUser'
import DiscordIcon from '../DiscordIcon'
import './Header.css'

const ACTIVE_LINKS = {
  '/leaderboard/ranked': 'ranked',
  '/leaderboard/draftout': 'draftout',
  '/mrm': 'mrm',
  '/tournament': 'archives',
}

const LEADERBOARD_LINKS = ['runs', 'ranked', 'draftout']

function activeLinkFor(pathname) {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/prediction/mrm')) return 'prediction'
  return ACTIVE_LINKS[pathname] ?? (pathname.startsWith('/leaderboard/') ? 'runs' : null)
}

function Header() {
  const location = useLocation()
  const [discordUser, setDiscordUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  // Au tactile le :hover persiste après le tap : on referme le menu à la main
  const [dismissedMenu, setDismissedMenu] = useState(null)
  const userMenuRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' })
        const data = res.ok ? await res.json() : { user: null }
        if (!cancelled) setDiscordUser(data.user ?? null)
      } catch {
        if (!cancelled) setDiscordUser(null)
      } finally {
        if (!cancelled) setAuthChecked(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [location.pathname])

  useEffect(() => {
    setUserMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!userMenuOpen) return
    const onDocPointerDown = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', onDocPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [userMenuOpen])

  const activeLink = activeLinkFor(location.pathname)
  const isLeaderboardActive = LEADERBOARD_LINKS.includes(activeLink)
  const isTournamentActive = activeLink !== null && activeLink !== 'home' && !isLeaderboardActive
  const current = (link) => (activeLink === link ? 'page' : undefined)

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="header-logo-link" aria-label="Retour a l'accueil">
          <div className="header-logo">
            <img src={msfLogo} alt="MSF Logo" className="logo-image" />
            <div className="header-brand">
              <span id="msf">MSF</span>
              <span className="header-tagline">Minecraft Speedrun France</span>
            </div>
          </div>
        </Link>
        <nav className="header-nav">
          <ul>
            <li className='nav-home'><Link to="/" aria-current={current('home')}><span className="nav-label-text">ACCUEIL</span></Link></li>
            <li className={`nav-classement${dismissedMenu === 'classement' ? ' is-dismissed' : ''}`} onPointerEnter={() => setDismissedMenu(null)}>
              <span className={`nav-classement-label${isLeaderboardActive ? ' is-active' : ''}`}><span className="nav-label-text">CLASSEMENT</span><span className="nav-dropdown-chevron" aria-hidden="true" /></span>
              <ul className='nav-dropdown' onClick={() => setDismissedMenu('classement')}>
                <li className='nav-rsg'><Link to="/leaderboard/1-16" aria-current={current('runs')}>SPEEDRUNS</Link></li>
                <li className='nav-ranked'><Link to="/leaderboard/ranked" aria-current={current('ranked')}>RANKED</Link></li>
                <li className='nav-draftout'><Link to="/leaderboard/draftout" aria-current={current('draftout')}>DRAFTOUT</Link></li>
              </ul>
            </li>
            <li className={`nav-tournois${dismissedMenu === 'tournois' ? ' is-dismissed' : ''}`} onPointerEnter={() => setDismissedMenu(null)}>
              <span className={`nav-tournois-label${isTournamentActive ? ' is-active' : ''}`}><span className="nav-label-text">TOURNOIS</span><span className="nav-dropdown-chevron" aria-hidden="true" /></span>
              <ul className='nav-dropdown' onClick={() => setDismissedMenu('tournois')}>
                <li className='nav-mrm'><Link to="/mrm" aria-current={current('mrm')}>MRM</Link></li>
                <li className='nav-mrm-prediction'><Link to="/prediction/mrm?season=11" aria-current={current('prediction')}>PRONOSTIQUES</Link></li>
                <li className='nav-tournament'><Link to="/tournament" aria-current={current('archives')}>ARCHIVES</Link></li>
              </ul>
            </li>
          </ul>
        </nav>
        <div className="header-auth">
          <div className="header-socials" aria-label="Réseaux sociaux">
            <a className="header-social-link header-social-discord" href="https://discord.gg/XuqPjdGjSX" target="_blank" rel="noopener noreferrer" aria-label="Discord" title="Discord">
              <DiscordIcon />
            </a>
            <a className="header-social-link header-social-twitch" href="https://www.twitch.tv/minecraftspeedrunfrance" target="_blank" rel="noopener noreferrer" aria-label="Twitch" title="Twitch">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" /></svg>
            </a>
            <a className="header-social-link header-social-youtube" href="https://www.youtube.com/@minecraftspeedrunfrance" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8zM9.75 15.5V8.5l6.25 3.5-6.25 3.5z" /></svg>
            </a>
            <a className="header-social-link header-social-twitter" href="https://x.com/msf_speedrun" target="_blank" rel="noopener noreferrer" aria-label="Twitter" title="Twitter">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            </a>
          </div>
              {!authChecked ? (
                <span className="header-auth-placeholder" aria-hidden="true" />
              ) : discordUser ? (
                <div className="header-user-menu" ref={userMenuRef}>
                  <button
                    type="button"
                    className="header-user-trigger"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                    onClick={() => setUserMenuOpen((open) => !open)}
                  >
                    <img
                      src={discordAvatarUrl(discordUser.id, discordUser.avatar)}
                      alt=""
                      className="header-user-avatar"
                      width={32}
                      height={32}
                    />
                    <span className="header-user-name">{discordDisplayName(discordUser)}</span>
                    <span className="nav-dropdown-chevron" aria-hidden="true" />
                  </button>
                  {userMenuOpen ? (
                    <div className="header-user-dropdown" role="menu">
                      <a
                        className="header-user-logout"
                        href="/api/auth/logout"
                        role="menuitem"
                      >
                        DÉCONNEXION
                      </a>
                    </div>
                  ) : null}
                </div>
              ) : (
                <a className="header-login-btn" href="/api/auth/discord">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 127.14 96.36" fill="currentColor" style={{marginRight: '6px', verticalAlign: 'middle'}}>
                    <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z"/>
                  </svg>
                  SE CONNECTER
                </a>
              )}
        </div>
      </div>
    </header>
  )
}

export default Header
