import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import axios from 'axios'
import '../LeaderboardRsg/LeaderboardRsg.css'
import { minecraftHeadUrl } from '../../utils/minecraftHead'
import LeaderboardCategoryTabs from '../LeaderboardCategoryTabs'
import { getLeaderboardCategory } from '../leaderboardCategories'
import { getCachedLeaderboardData } from '../../utils/leaderboardCache'
import { parseCSVLine } from '../../utils/csv'

function parseCSV(csv) {
    const lines = csv.trim().split(/\r?\n/)
    if (lines.length < 2) return []

    const headers = parseCSVLine(lines[0]).map((header) => header.toLowerCase())
    return lines.slice(1).flatMap((line, index) => {
        const values = parseCSVLine(line)
        if (values.length !== headers.length) return []

        const row = { classement: index + 1 }
        headers.forEach((header, valueIndex) => {
            row[header] = values[valueIndex]
        })
        return row.pseudo ? [row] : []
    })
}

function LeaderboardSheet() {
    const { sheetName } = useParams()
    const leaderboard = getLeaderboardCategory(sheetName)
    const [players, setPlayers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        if (!leaderboard) return undefined

        let active = true
        const fetchLeaderboard = async () => {
            try {
                setLoading(true)
                setError(null)
                setPlayers([])
                const rows = await getCachedLeaderboardData(`src:${leaderboard.slug}`, async () => {
                    const url = `https://docs.google.com/spreadsheets/d/${leaderboard.spreadsheetId}/gviz/tq?tqx=out:csv&gid=${leaderboard.gid}`
                    const response = await axios.get(url)
                    return parseCSV(response.data)
                })
                if (active) setPlayers(rows)
            } catch (fetchError) {
                if (active) {
                    console.error('Erreur de récupération du classement :', fetchError)
                    setError('Erreur de récupération du classement')
                }
            } finally {
                if (active) setLoading(false)
            }
        }

        void fetchLeaderboard()
        return () => {
            active = false
        }
    }, [leaderboard])

    const filteredPlayers = useMemo(
        () => players.filter((player) => player.pseudo.toLowerCase().includes(searchTerm.toLowerCase())),
        [players, searchTerm],
    )
    if (!leaderboard) return <Navigate to="/leaderboard/1-16" replace />

    return (
        <div className="leaderboard-rsg">
            <div className="leaderboard-container">
                <div className="leaderboard-header">
                    <h1>
                        <img className="leaderboard-title-logo" src="/src.png" alt="" />
                        CLASSEMENT SRC
                    </h1>
                    <p className="leaderboard-subtitle">{leaderboard.description}</p>
                </div>

                <LeaderboardCategoryTabs activeSlug={sheetName} />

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
                            onChange={(event) => setSearchTerm(event.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>
                {loading && <div className="loading">Chargement du classement...</div>}
                {error && <div className="error">{error}</div>}

                {!loading && !error && (
                    <>
                        <div className="leaderboard-list">
                            <table className="leaderboard-table">
                                <thead>
                                    <tr>
                                        <th className="rank">#</th>
                                        <th className="player-name">Runner</th>
                                        <th className="wins">{leaderboard.timeLabel}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPlayers.map((player, index) => (
                                        <tr className="rank-row" key={`${player.pseudo}-${player.classement}`} style={{ animationDelay: `${index * 30}ms` }}>
                                            <td className="rank"><span className="rank-number">{player.classement}</span></td>
                                            <td className="player-name">
                                                <span className="player-name-inner">
                                                    <img src={minecraftHeadUrl(player.uuid || player.pseudo, 24)} alt={player.pseudo} className="player-head" />
                                                    <span className="player-username">{player.pseudo}</span>
                                                </span>
                                            </td>
                                            <td className="time">{player[leaderboard.timeField] || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <a className="sheet-source" href={`https://docs.google.com/spreadsheets/d/${leaderboard.spreadsheetId}/edit?gid=${leaderboard.gid}#gid=${leaderboard.gid}`} target="_blank" rel="noopener noreferrer"><svg className="sheet-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <path fill="#0F9D58" d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" />
                            <path fill="#fff" d="M7 7h4v2H7zm0 4h4v2H7zm0 4h4v2H7zm6-8h4v2h-4zm0 4h4v2h-4zm0 4h4v2h-4z" />
                        </svg>Basé sur la Google Sheet MSF des temps communautaires</a>
                    </>
                )}
            </div>
        </div>
    )
}

export default LeaderboardSheet