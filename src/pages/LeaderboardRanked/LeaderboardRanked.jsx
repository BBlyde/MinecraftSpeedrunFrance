import { Fragment, useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './LeaderboardRanked.css'
import '../LeaderboardRsg/LeaderboardRsg.css'
import coal1Img from '../../assets/coal1.png'
import coal2Img from '../../assets/coal2.png'
import coal3Img from '../../assets/coal3.png'
import iron1Img from '../../assets/iron1.png'
import iron2Img from '../../assets/iron2.png'
import iron3Img from '../../assets/iron3.png'
import gold1Img from '../../assets/gold1.png'
import gold2Img from '../../assets/gold2.png'
import gold3Img from '../../assets/gold3.png'
import emerald1Img from '../../assets/emerald1.png'
import emerald2Img from '../../assets/emerald2.png'
import emerald3Img from '../../assets/emerald3.png'
import diamond1Img from '../../assets/diamond1.png'
import diamond2Img from '../../assets/diamond2.png'
import diamond3Img from '../../assets/diamond3.png'
import netheriteImg from '../../assets/netherite.png'
import PeriodStepper from '../../components/PeriodStepper/PeriodStepper'
import { CURRENT_RANKED_SEASON } from '../../utils/currentPeriods'
import { minecraftHeadUrl } from '../../utils/minecraftHead'
import { getCachedLeaderboardData } from '../../utils/leaderboardCache'

const TOP_LCQ_PLAYERS_COUNT = 60
const BACKEND_API_URL = 'https://back.mcsr-game.com/leaderboard'

/** La qualification LCQ ne concerne que la saison en cours et la précédente. */
function hasLcqQualification(season) {
  return season === CURRENT_RANKED_SEASON - 1 || season === CURRENT_RANKED_SEASON
}

function getLcqQualified(seasonPeakElo, player) {
  return Number(seasonPeakElo ?? player.peakElo ?? 0) > 1499
}

function fetchRankedUserData(season, username) {
  const cacheKey = `ranked:user:${season}:${encodeURIComponent(username.toLowerCase())}`
  return getCachedLeaderboardData(cacheKey, async () => {
    const response = await axios.get(`${BACKEND_API_URL}/users/${encodeURIComponent(username)}?season=${season}`)
    return response.data
  })
}

/** Classement de la saison et date de fin, avec la qualification LCQ vérifiée runner par runner. */
async function fetchRankedSeason(season) {
  const [response, mcsrResponse] = await Promise.all([
    axios.get(`${BACKEND_API_URL}?season=${season}`),
    axios.get(`${BACKEND_API_URL}/season?season=${season}`),
  ])

  const players = response.data.map((player) => ({ ...player, lcqQualified: false }))

  // Every per-runner check must finish before the leaderboard is shown.
  if (hasLcqQualification(season)) {
    const topPlayers = players.filter((player) => Number(player.placement) <= TOP_LCQ_PLAYERS_COUNT)
    const checks = await Promise.allSettled(
      topPlayers.map(async (player) => {
        const userData = await fetchRankedUserData(season, player.username)
        return getLcqQualified(userData?.data?.seasonResult?.highest, player)
      }),
    )

    checks.forEach((result, index) => {
      topPlayers[index].lcqQualified = result.status === 'fulfilled' ? result.value : getLcqQualified(undefined, topPlayers[index])
    })
  }

  return { players, seasonEndDate: mcsrResponse.data.data.season.endsAt }
}

const LeaderboardRanked = () => {
  const [players, setPlayers] = useState([])
  const [filteredPlayers, setFilteredPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [timeLeft, setTimeLeft] = useState('')
  const [seasonEndDate, setSeasonEndDate] = useState(null)
  const [hoveredPlayer, setHoveredPlayer] = useState(null)
  const [isScoreBadgeHovered, setIsScoreBadgeHovered] = useState(false)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const season = parseInt(searchParams.get('season') || CURRENT_RANKED_SEASON, 10)

  /**
   * Formatt time as "minutes:seconds" or "-" if invalid
   * 
   * @param {number} ms 
   * @returns {string} formatted time
   */
  const formatTime = (ms) => {
    if (ms) {
      const totalSeconds = Math.floor(ms / 1000)
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60
      return `${minutes}:${seconds.toString().padStart(2, '0')}`
    } else {
      return '-'
    }
  }

  /**
   * Handle mouse enter event on a leaderboard row to fetch and display player stats in a tooltip.
   * 
   * @param {object} player The player object for the hovered row.
   * @param {object} e The mouse event object.
   */
  const handleRowMouseEnter = useCallback(async (player, e) => {
    setHoveredPlayer({ ...player, stats: null })
    setTooltipPos({ x: e.clientX, y: e.clientY })
    try {
      const userData = await fetchRankedUserData(season, player.username)
      const stats = { ...userData.data.statistics.season, eloRank: userData.data.eloRank }
      setHoveredPlayer(prev =>
        prev?.uuid === player.uuid ? { ...prev, stats } : prev
      )
    } catch {
      setHoveredPlayer(prev =>
        prev?.uuid === player.uuid ? { ...prev, stats: 'error' } : prev
      )
    }
  }, [season])

  /**
   * Handle mouse move event on a leaderboard row to update the tooltip position.
   * 
   * @param {object} e The mouse event object.
   */
  const handleRowMouseMove = useCallback((e) => {
    setTooltipPos({ x: e.clientX, y: e.clientY })
  }, [])

  /**
   * Handle mouse leave event on a leaderboard row to hide the tooltip.
   */
  const handleRowMouseLeave = useCallback(() => {
    setHoveredPlayer(null)
  }, [])

  /**
   * Get the rank image and label based on the player's elo rating.
   *
   * @param {number} elo The player's elo rating.
   * @returns {object} An object containing the rank image source and label.
   */
  const getRankImg = (elo) => {
    if (elo >= 2000) return { src: netheriteImg, label: 'Netherite' }
    if (elo >= 1800) return { src: diamond3Img, label: 'Diamond III' }
    if (elo >= 1650) return { src: diamond2Img, label: 'Diamond II' }
    if (elo >= 1500) return { src: diamond1Img, label: 'Diamond I' }
    if (elo >= 1400) return { src: emerald3Img, label: 'Emerald III' }
    if (elo >= 1300) return { src: emerald2Img, label: 'Emerald II' }
    if (elo >= 1200) return { src: emerald1Img, label: 'Emerald I' }
    if (elo >= 1100) return { src: gold3Img, label: 'Gold III' }
    if (elo >= 1000) return { src: gold2Img, label: 'Gold II' }
    if (elo >= 900) return { src: gold1Img, label: 'Gold I' }
    if (elo >= 800) return { src: iron3Img, label: 'Iron III' }
    if (elo >= 700) return { src: iron2Img, label: 'Iron II' }
    if (elo >= 600) return { src: iron1Img, label: 'Iron I' }
    if (elo >= 500) return { src: coal3Img, label: 'Coal III' }
    if (elo >= 400) return { src: coal2Img, label: 'Coal II' }
    return { src: coal1Img, label: 'Coal I' }
  }

  /**
   * Get the URL of the country's flag image
   * 
   * @param {string} countryCode The ISO 3166-1 alpha-2 country code.
   * @returns {string} The URL of the country's flag image.
   */
  const countryToFlag = (countryCode) => {
    if (!countryCode) return ''
    return `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`
  }

  /**
   * Format the time left until the given end timestamp.
   *
   * @param {number} endTimestamp The end timestamp in seconds.
   * @returns {string} The formatted time left.
   */
  const formatTimeLeft = (endTimestamp) => {
    if (!endTimestamp) return '...'
    const targetDate = endTimestamp * 1000
    const now = new Date().getTime()
    const difference = targetDate - now

    if (difference <= 0) {
      return 'SAISON TERMINÉE'
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24))
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24)
    const minutes = Math.floor((difference / 1000 / 60) % 60)
    const seconds = Math.floor((difference / 1000) % 60)

    return `${days}j ${hours}h ${minutes}m ${seconds}s`
  }

  /**
   * Format the end date of the given end timestamp.
   *
   * @param {number} endTimestamp The end timestamp in seconds.
   * @returns {string} The formatted end date.
   */
  const formatEndDate = (endTimestamp) => {
    if (!endTimestamp) return ''
    const endDate = new Date(endTimestamp * 1000)
    const date = endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    const time = endDate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    return `${date} ${time}`
  }

  useEffect(() => {
    let active = true
    const fetchLeaderboard = async () => {
      setLoading(true)
      setError(null)
      try {
        const leaderboard = await getCachedLeaderboardData(`ranked:season:${season}`, () => fetchRankedSeason(season))
        if (!active) return
        setPlayers(leaderboard.players)
        setSeasonEndDate(leaderboard.seasonEndDate)
      } catch {
        if (active) setError('Erreur de récupération du classement')
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchLeaderboard()
    return () => {
      active = false
    }
  }, [season])

  useEffect(() => {
    setTimeLeft(formatTimeLeft(seasonEndDate))
    const timer = setInterval(() => {
      setTimeLeft(formatTimeLeft(seasonEndDate))
    }, 1000)

    return () => clearInterval(timer)
  }, [seasonEndDate])

  useEffect(() => {
    const filtered = players.filter(player =>
      (player.name || player.username || '').toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredPlayers(filtered)
  }, [searchTerm, players])



  return (
    // Main container for the ranked leaderboard page
    <div className="leaderboard-rsg leaderboard-ranked">
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <h1>
            <img className="leaderboard-title-logo" src="/ranked.png" alt="" />
            <span className="leaderboard-title-period">
              <span>CLASSEMENT RANKED</span>
              <PeriodStepper
                label={`S${season}`}
                value={season}
                min={1}
                max={CURRENT_RANKED_SEASON}
                onChange={(next) => navigate(`/leaderboard/ranked?season=${next}`)}
              />
            </span>
          </h1>
          <p className="leaderboard-subtitle">
            {season === 10 || season === 11 || season === CURRENT_RANKED_SEASON
              ? <>Détermine la qualification au <Link to={`/mrm?season=${season}`}>MSF Ranked Masters</Link></>
              : <>Mode de jeu <a href="https://mcsrranked.com/stats" target="_blank" rel="noopener noreferrer">MCSR Ranked</a></>
            }
          </p>
        </div>

        <div className="season-nav">
          <div className="countdown">
            <p className="countdown-label">FIN DE SAISON</p>
            <div className="countdown-timer">{loading ? '...' : timeLeft}</div>
            <p className="countdown-date">{loading ? '...' : formatEndDate(seasonEndDate)}</p>
          </div>
        </div>

        {loading && <div className="loading">Chargement du classement...</div>}
        {error && <div className="error">{error}</div>}

        {!loading && !error && (
          <>
            <div className="search-container">
              <div className="search-wrapper">
                <input
                  type="text"
                  placeholder="Rechercher un runner..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
            </div>

            <div className="leaderboard-list">
              {filteredPlayers.length === 0 ? (
                <p className="no-data">
                  {searchTerm ? `Aucun runner trouvé pour "${searchTerm}"` : 'Aucune donnée disponible'}
                </p>
              ) : (
                <table className="leaderboard-table">
                  <thead>
                    <tr>
                      <th className="rank">#</th>
                      <th className="player-name">Runner</th>
                      <th className="score">Elo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlayers.map((player, index) => (
                      <Fragment key={`${season}-${player.id || player.username}-${searchTerm}`}>
                        <tr
                          className="rank-row"
                          onClick={() => window.open(`https://mcsrranked.com/stats/${player.username}?season=${season}`, '_blank')}
                          style={{ cursor: 'pointer', animationDelay: `${Math.min(index, 10) * 30}ms` }}
                          onMouseEnter={(e) => handleRowMouseEnter(player, e)}
                          onMouseMove={handleRowMouseMove}
                          onMouseLeave={handleRowMouseLeave}
                        >
                          <td className="rank">
                            <span className="rank-number">{player.placement}</span>
                          </td>
                          <td className="player-name">
                            <span className="player-name-inner">
                              <img
                                src={minecraftHeadUrl(player.username, 24)}
                                alt=""
                                className="player-head"
                              />
                              <span className="player-username">{player.username}</span>
                            </span>
                          </td>
                          <td className="score">
                            <div className="score-inner">
                              <span className="score-badges">
                                {player.lcqQualified && (
                                  <span
                                    className="lcq-qualified-badge"
                                    aria-label="qualifié pour le lcq"
                                    onMouseEnter={() => setIsScoreBadgeHovered(true)}
                                    onMouseLeave={() => setIsScoreBadgeHovered(false)}
                                  >
                                    <span className="lcq-qualified-icon" aria-hidden="true">
                                      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                                        <path d="m3.5 8.4 3.1 3.1 6-6.8" />
                                      </svg>
                                    </span>
                                    <span className="lcq-qualified-tooltip">Qualifié LCQ</span>
                                  </span>
                                )}
                                <span
                                  className="rank-badge-tooltip"
                                  onMouseEnter={() => setIsScoreBadgeHovered(true)}
                                  onMouseLeave={() => setIsScoreBadgeHovered(false)}
                                >
                                  <span className="elo-value">{player.elo}</span>
                                  <img src={getRankImg(player.elo).src} alt={getRankImg(player.elo).label} className="rank-badge-img" />
                                  <span className="rank-tooltip-text">{getRankImg(player.elo).label}</span>
                                </span>
                              </span>
                            </div>
                          </td>
                        </tr>
                        {hasLcqQualification(season) && player.placement === 12 && (
                          <tr className="qualification-threshold">
                            <td colSpan="3">
                              <div className="threshold-line">
                                <span className="threshold-text">AUTO-QUALIFICATION MRM</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>

      {hoveredPlayer && !isScoreBadgeHovered && (
        <div
          className="row-stats-tooltip rst-ranked"
          style={{ left: tooltipPos.x + 18, top: tooltipPos.y + 18 }}
        >
          <div className="rst-header">
            <div className="rst-identity">
              <span className="rst-rank">#{hoveredPlayer.stats?.eloRank ?? hoveredPlayer.placement}</span>
              {hoveredPlayer.username}
            </div>
            {hoveredPlayer.country && (
              <img
                src={countryToFlag(hoveredPlayer.country)}
                alt={hoveredPlayer.country}
                className="rst-flag"
              />
            )}
          </div>
          {!hoveredPlayer.stats ? (
            <div className="rst-loading">Chargement...</div>
          ) : hoveredPlayer.stats === 'error' ? (
            <div className="rst-loading">Données indisponibles</div>
          ) : (
            <div className="rst-grid">
              <span className="rst-label">W-D-L</span>
              <span className="rst-value">
                <span className="rst-win">{hoveredPlayer.stats.wins.ranked}</span>
                {' - '}
                <span className="rst-draw">{hoveredPlayer.stats.playedMatches.ranked - hoveredPlayer.stats.wins.ranked - hoveredPlayer.stats.loses.ranked}</span>
                {' - '}
                <span className="rst-loss">{hoveredPlayer.stats.loses.ranked}</span>
                <span className="rst-matches"> / {hoveredPlayer.stats.playedMatches.ranked}</span>
              </span>

              <span className="rst-label">Winrate</span>
              <span className="rst-value rst-win">
                {hoveredPlayer.stats.playedMatches.ranked > 0
                  ? ((hoveredPlayer.stats.wins.ranked + ((hoveredPlayer.stats.playedMatches.ranked - hoveredPlayer.stats.wins.ranked - hoveredPlayer.stats.loses.ranked) / 2)) / hoveredPlayer.stats.playedMatches.ranked * 100).toFixed(1)
                  : '0.0'}%
              </span>

              <span className="rst-label">Average</span>
              <span className="rst-value">{formatTime(hoveredPlayer.stats.completionTime.ranked / hoveredPlayer.stats.completions.ranked)}</span>

              <span className="rst-label">PB</span>
              <span className="rst-value">{formatTime(hoveredPlayer.stats.bestTime.ranked)}</span>

              <span className="rst-label">Peak elo</span>
              <span className="rst-value">{hoveredPlayer.peakElo ?? '-'}</span>

              <span className="rst-label">Win streak</span>
              <span className="rst-value">
                {hoveredPlayer.stats.currentWinStreak.ranked}
                <span className="rst-matches"> ({hoveredPlayer.stats.highestWinStreak.ranked} best)</span>
              </span>

              <span className="rst-label">Forfeits</span>
              <span className="rst-value">
                {hoveredPlayer.stats.forfeits.ranked}
                {hoveredPlayer.stats.playedMatches.ranked > 0 && (
                  <span className="rst-matches"> ({((hoveredPlayer.stats.forfeits.ranked / hoveredPlayer.stats.playedMatches.ranked) * 100).toFixed(1)}%)</span>
                )}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default LeaderboardRanked