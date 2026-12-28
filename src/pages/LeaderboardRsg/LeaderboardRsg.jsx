import { useState, useEffect, useMemo, useCallback } from 'react'
import axios from 'axios'
import './LeaderboardRsg.css'
import { minecraftHeadUrl } from '../../utils/minecraftHead'
import { getCachedLeaderboardData } from '../../utils/leaderboardCache'
import { parseRsgCsv, RSG_MAIN_SHEET, RSG_SHEET_LINK, RSG_STATS_SHEET, rsgSheetCsvUrl } from '../../utils/rsgSheet'
import LeaderboardCategoryTabs from '../LeaderboardCategoryTabs'

function LeaderboardRsg() {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [hoveredPlayer, setHoveredPlayer] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const normalize = (value) => (value || '').toString().trim().toLowerCase()

  const handleRowMouseEnter = useCallback((player, e) => {
    setHoveredPlayer(player)
    setTooltipPos({ x: e.clientX, y: e.clientY })
  }, [])

  const handleRowMouseMove = useCallback((e) => {
    setTooltipPos({ x: e.clientX, y: e.clientY })
  }, [])

  const handleRowMouseLeave = useCallback(() => {
    setHoveredPlayer(null)
  }, [])

  const fetchLeaderboard = useCallback(async () => {
    try {
      setLoading(true)
      const mergedData = await getCachedLeaderboardData('src:1-16', async () => {
        const [mainResponse, statsResponse] = await Promise.all([
          axios.get(rsgSheetCsvUrl(RSG_MAIN_SHEET)),
          axios.get(rsgSheetCsvUrl(RSG_STATS_SHEET)),
        ])

        const mainData = parseRsgCsv(mainResponse.data)
        const statsData = parseRsgCsv(statsResponse.data).filter((row) => normalize(row.runner))

        return mainData.map((player) => {
          const stats = statsData.find((row) => normalize(row.runner) === normalize(player.runner)) || {}
          return {
            ...player,
            tooltipTypeOw: stats["type d'ow"] || '-',
            tooltipBastion: stats.bastion || '-',
            tooltipRates: stats.rates || '-',
            tooltipTravelMethod: stats['travel method'] || '-',
            tooltipTypeEndfight: stats["type d'endfight"] || '-',
          }
        })
      })

      setPlayers(mergedData)
      setLoading(false)
    } catch (err) {
      console.error('Erreur de récupération du classement :', err)
      setError('Erreur de récupération du classement')
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
      void fetchLeaderboard()
    }, 0)
    return () => clearTimeout(id)
  }, [fetchLeaderboard])

  const filteredPlayers = useMemo(
    () =>
      players.filter((player) =>
        (player.runner || '').toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [searchTerm, players],
  )
  return (
    <div className="leaderboard-rsg">
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <h1>
            <img className="leaderboard-title-logo" src="/src.png" alt="" />
            CLASSEMENT SRC
          </h1>
          <p className="leaderboard-subtitle">
            Catégorie RSG Any% 1.16.1 (runners francophones avec un sub 15)
          </p>
        </div>
        <LeaderboardCategoryTabs activeSlug="1-16" />

        <div className="search-container">
          <div className="search-wrapper">
            <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Rechercher un runner..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {loading && <div className="loading">Chargement du classement...</div>}
        {error && <div className="error">{error}</div>}

        {!loading && !error && (
          <>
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
                      <th className="wins">Temps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPlayers.map((player, index) => (
                      <tr
                        className="rank-row"
                        key={`${player.id || player.runner}-${searchTerm}`}
                        onClick={() => window.open(`${player.lien}`, '_blank')}
                        style={{ cursor: 'pointer', animationDelay: `${index * 30}ms` }}
                        onMouseEnter={(e) => handleRowMouseEnter(player, e)}
                        onMouseMove={handleRowMouseMove}
                        onMouseLeave={handleRowMouseLeave}
                      >
                        <td className="rank">
                          <span className="rank-number">{player.classement}</span>
                        </td>
                        <td className="player-name">
                          <span className="player-name-inner">
                            <img
                              src={minecraftHeadUrl(player.pseudomc || player.runner, 24)}
                              alt={player.runner}
                              className="player-head"
                            />
                            <span className="player-username">{player.runner}</span>
                          </span>
                        </td>
                        <td className="time">{player.temps}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <a
              className="sheet-source"
              href={RSG_SHEET_LINK}
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="sheet-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path fill="#0F9D58" d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" />
                <path fill="#fff" d="M7 7h4v2H7zm0 4h4v2H7zm0 4h4v2H7zm6-8h4v2h-4zm0 4h4v2h-4zm0 4h4v2h-4z" />
              </svg>
            Basé sur la Google Sheet des sub 15 MSF d'Avocat & Lunet
            </a>
          </>
        )}

        {hoveredPlayer && (
          <div
            className="row-stats-tooltip rst-rsg"
            style={{ left: tooltipPos.x + 18, top: tooltipPos.y + 18 }}
          >
            <div className="rst-header">
              <div>
                <span className="rst-rank">#{hoveredPlayer.classement || '-'}</span>
                {hoveredPlayer.runner}
              </div>
              <div>{hoveredPlayer['f3/nof3'] || '-'}</div>
            </div>
            <div className="rst-grid">
              <span className="rst-label">Overworld</span>
              <span className="rst-value">{hoveredPlayer.tooltipTypeOw || '-'}</span>

              <span className="rst-label">Bastion</span>
              <span className="rst-value">{hoveredPlayer.tooltipBastion || '-'}</span>

              <span className="rst-label">Blaze rates</span>
              <span className="rst-value">{hoveredPlayer.tooltipRates || '-'}</span>

              <span className="rst-label">Travel Method</span>
              <span className="rst-value">{hoveredPlayer.tooltipTravelMethod || '-'}</span>

              <span className="rst-label">Endfight</span>
              <span className="rst-value">{hoveredPlayer.tooltipTypeEndfight || '-'}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LeaderboardRsg
