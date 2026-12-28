import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import DiscordIcon from '../../components/DiscordIcon'
import { CURRENT_DRAFTOUT_ERA, CURRENT_RANKED_SEASON } from '../../utils/currentPeriods'
import { getCachedLeaderboardData } from '../../utils/leaderboardCache'
import { minecraftHeadUrl } from '../../utils/minecraftHead'
import { parseRsgCsv, RSG_MAIN_SHEET, rsgSheetCsvUrl } from '../../utils/rsgSheet'
import './Home.css'

const archivePreviews = [
  { year: 'Novembre 2026', title: 'BTRL 5', gid: '1475768304' },
  { year: 'Octobre 2026', title: 'MRM S11', href: '/mrm?season=11' },
  { year: 'Mai 2026', title: 'MRM S10', href: '/mrm?season=10' },
  { year: 'Octobre 2025', title: 'BTRL 4', gid: '1699022510' },
  { year: 'Mars 2025', title: 'LOCKOUT DUO', gid: '1594103576' },
  { year: 'Janvier 2025', title: 'SEED DECAY 2', gid: '1174869059' },
]

const rankingCards = [
  { id: 'rsg', title: 'ANY%', logo: '/src.png', href: '/leaderboard/1-16', scoreLabel: 'TEMPS' },
  { id: 'ranked', title: 'RANKED', logo: '/ranked.png', href: '/leaderboard/ranked', scoreLabel: 'ELO' },
  { id: 'draftout', title: 'DRAFTOUT', logo: '/draftout.png', href: '/leaderboard/draftout', scoreLabel: 'ELO' },
]

async function fetchRsgPreview() {
  const response = await axios.get(rsgSheetCsvUrl(RSG_MAIN_SHEET))
  return parseRsgCsv(response.data)
    .map((player) => ({
      rank: Number(player.classement),
      username: player.runner,
      headName: player.pseudomc || player.runner,
      score: player.temps,
    }))
    .filter((player) => player.username && Number.isFinite(player.rank))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 5)
}

async function fetchRankedPreview() {
  const response = await axios.get(`https://back.mcsr-game.com/leaderboard?season=${CURRENT_RANKED_SEASON}`)
  return response.data
    .map((player) => ({ rank: Number(player.placement), username: player.username, score: player.elo }))
    .filter((player) => player.username && Number.isFinite(player.rank))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 5)
}

async function fetchDraftoutPreview() {
  const response = await axios.get(`/api/draftout/stats?era=${CURRENT_DRAFTOUT_ERA}`)
  return response.data.rows
    .slice(0, 5)
    .map((player) => ({ rank: Number(player.rank), username: player.username, score: player.elo }))
}

const previewLoaders = {
  rsg: fetchRsgPreview,
  ranked: fetchRankedPreview,
  draftout: fetchDraftoutPreview,
}

function ExternalLinkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 3h7v7h-2V6.41l-9.29 9.3-1.42-1.42L17.59 5H14V3ZM5 5h6v2H7v10h10v-4h2v6H5V5Z" />
    </svg>
  )
}

/** `ranking` est absent tant que le chargement est en cours. */
function RankingPreview({ title, logo, href, scoreLabel, ranking }) {
  return (
    <div className="home-ranking-item">
      <article className="home-ranking-card">
        <h3 className="home-ranking-title">
          <img className="home-ranking-logo" src={logo} alt="" />
          {title}
        </h3>
        <table className="home-ranking-table">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">RUNNER</th>
              <th scope="col">{scoreLabel}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }, (_, index) => {
              const player = ranking?.players[index]
              return (
                <tr key={index}>
                  <td>{player?.rank ?? index + 1}</td>
                  <td>
                    {player ? (
                      <span className="home-ranking-player">
                        <img
                          className="home-ranking-head"
                          src={minecraftHeadUrl(player.headName || player.username, 24)}
                          alt=""
                        />
                        <span>{player.username}</span>
                      </span>
                    ) : ranking ? null : (
                      <span className="home-ranking-loading">Chargement…</span>
                    )}
                  </td>
                  <td>{player ? (player.score ?? '-') : null}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {ranking?.error ? <p className="home-ranking-error" role="status">Classement indisponible</p> : null}
      </article>
      <Link className="home-section-link home-ranking-link" to={href}>
        <ExternalLinkIcon />
        CLASSEMENT COMPLET
      </Link>
    </div>
  )
}

function Home() {
  const [rankings, setRankings] = useState({})

  useEffect(() => {
    let active = true

    for (const [id, load] of Object.entries(previewLoaders)) {
      getCachedLeaderboardData(`home:${id}`, load)
        .then((players) => ({ players }))
        .catch((error) => {
          console.error(`Erreur de chargement du classement ${id}`, error)
          return { players: [], error: true }
        })
        .then((ranking) => {
          if (active) setRankings((current) => ({ ...current, [id]: ranking }))
        })
    }

    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-copy">
          <h1 className="home-title" id="home-title">
            <span>LA SCÈNE</span>
            <span>FRANCOPHONE</span>
            <span>DU SPEEDRUN</span>
            <span>MINECRAFT</span>
          </h1>
          <p className="home-description">
            Les résultats de tournois et classements de tous les runners de la communauté Minecraft Speedrun France
          </p>
          <a
            className="home-discord-button"
            href="https://discord.gg/XuqPjdGjSX"
            target="_blank"
            rel="noopener noreferrer"
          >
            <DiscordIcon />
            Rejoindre le Discord
          </a>
        </div>

        <div className="home-logo-wrap" aria-hidden="true">
          <div className="home-logo-glow" />
          <img className="home-logo" src="/msfmini.png" alt="" />
        </div>
      </section>

      <section className="home-event-section" aria-labelledby="home-event-heading">
        <h2 className="home-event-heading" id="home-event-heading">PROCHAIN ÉVÉNEMENT MSF</h2>
        <div className="home-event-card">
          <h3 className="home-event-title">
            MSF RANKED MASTERS <span className="home-event-season">S12</span>
          </h3>
          <p className="home-event-description">
            Les <span className="home-event-highlight">meilleurs</span> <span className="home-event-highlight">speedrunners</span> francophones se retrouvent une nouvelle fois pour déterminer le <span className="home-event-highlight">champion</span> de la <span className="home-event-highlight">saison 12</span>
            <br />
            La compétition est à retrouver en live sur Twitch et sur YouTube les <span className="home-event-highlight">30-31 janvier</span> et <span className="home-event-highlight">6-7 février 2027</span>
          </p>
          <div className="home-event-buttons">
            <a
              className="home-event-button"
              href="https://www.twitch.tv/minecraftspeedrunfrance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Minecraft Speedrun France sur Twitch"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
              </svg>
              Minecraft Speedrun France
            </a>
            <a
              className="home-event-button home-event-button-youtube"
              href="https://www.youtube.com/@minecraftspeedrunfrance"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Minecraft Speedrun France sur YouTube"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8zM9.75 15.5V8.5l6.25 3.5-6.25 3.5z" />
              </svg>
              Minecraft Speedrun France
            </a>
          </div>
        </div>
      </section>

      <section className="home-overview-section" aria-labelledby="home-rankings-heading">
        <h2 className="home-overview-heading" id="home-rankings-heading">CLASSEMENTS</h2>
        <div className="home-rankings-grid">
          {rankingCards.map((card) => (
            <RankingPreview
              key={card.id}
              title={card.title}
              logo={card.logo}
              href={card.href}
              scoreLabel={card.scoreLabel}
              ranking={rankings[card.id]}
            />
          ))}
        </div>
      </section>

      <section className="home-overview-section home-archives-section" aria-labelledby="home-archives-heading">
        <h2 className="home-overview-heading" id="home-archives-heading">ARCHIVES</h2>
        <div className="home-archives-grid">
          {archivePreviews.map((archive) => (
            <Link
              className="home-archive-card"
              key={archive.title}
              to={archive.href ?? `/tournament?archive=${encodeURIComponent(archive.gid)}`}
            >
              <span className="home-archive-year">{archive.year}</span>
              <span className="home-archive-title">{archive.title}</span>
            </Link>
          ))}
        </div>
        <Link className="home-section-link home-archives-link" to="/tournament">
          <ExternalLinkIcon />
          ARCHIVES COMPLÈTES
        </Link>
      </section>
    </>
  )
}

export default Home
