import { useEffect, useState } from 'react'
import './MrmS10.css'
import { Link } from 'react-router-dom'
import { TOURNAMENT_WS_URL, usePersistentWebSocket } from '../../../utils/usePersistentWebSocket'
import { minecraftHeadIdentifier, minecraftHeadUrl } from '../../../utils/minecraftHead'

function BracketSlot({ player, winner = false, loser = false }) {
  const name = player?.name || ''
  const score = player?.score ?? '0'
  return (
    <div className={`player${loser ? ' player-loser' : ''}`}>
      <div className="player-info">
        <img src={minecraftHeadUrl(minecraftHeadIdentifier(player?.id, name), 64)} className="player-head" width={24} height={24} />
        <span className={`player-name${winner ? ' player-name-winner' : ''}`}>{name ? name : 'TBD'}</span>
      </div>
      <span className={`player-score${winner ? ' player-score-winner' : ''}`}>{score}</span>
    </div>
  )
}

function getMatchWinner(match, requiredScore) {
  if (!match?.[0] || !match?.[1]) return null
  const s0 = Number(match[0].score), s1 = Number(match[1].score)
  if (s0 < requiredScore && s1 < requiredScore) return null
  return s0 > s1 ? match[0] : match[1]
}

function getMatchLoser(match, requiredScore) {
  if (!match?.[0] || !match?.[1]) return null
  const s0 = Number(match[0].score), s1 = Number(match[1].score)
  if (s0 < requiredScore && s1 < requiredScore) return null
  return s0 < s1 ? match[0] : match[1]
}

function isMatchWinner(match, index) {
  if (!match?.[0] || !match?.[1]) return false
  return Number(match[index].score) > Number(match[index === 0 ? 1 : 0].score)
}

function isMatchLoser(match, index) {
  if (!match?.[0] || !match?.[1]) return false
  const score = Number(match[index].score)
  const opponentScore = Number(match[index === 0 ? 1 : 0].score)
  return Number.isFinite(score) && Number.isFinite(opponentScore) && score < opponentScore
}

const GROUP_SEEDS = ['s1', 's2', 's3', 's4', 's5', 's6']
const GROUP_QUALIFY = 2

/** Rang du joueur sur une seed (le plus de points en premier), 0 s'il n'en a marqué aucun. */
function seedRank(players, player, seed) {
  const points = Number(player[seed])
  if (!(points > 0)) return 0
  return 1 + players.filter((other) => Number(other[seed]) > points).length
}

function GroupTable({ players, loading }) {
  return (
    <div className="group-table group-table-lcq">
      <div className="group-table-scroll">
        <table className="lcq-table">
          <thead>
            <tr>
              <th className="col-rank" scope="col">#</th>
              <th className="col-player" scope="col">Runner</th>
              {GROUP_SEEDS.map((seed) => <th key={seed} scope="col">{seed.toUpperCase()}</th>)}
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {players.map((player, i) => (
              <tr key={player.uuid || player.name || i} className={i < GROUP_QUALIFY ? 'row-qualify' : ''}>
                <td className="col-rank" data-label="#">{i + 1}</td>
                <td className="col-player" data-label="Runner">
                  <img
                    src={minecraftHeadUrl(minecraftHeadIdentifier(player.uuid, player.name), 64)}
                    className="player-head"
                    alt=""
                  />
                  <span className="lcq-player-name">{player.name}</span>
                </td>
                {GROUP_SEEDS.map((seed) => {
                  const rank = seedRank(players, player, seed)
                  return (
                    <td
                      key={seed}
                      className={rank >= 1 && rank <= 3 ? `lcq-place-${rank}` : undefined}
                      data-label={seed.toUpperCase()}
                    >
                      {player[seed]}
                    </td>
                  )
                })}
                <td className="col-pts" data-label="Total">{player.total}</td>
              </tr>
            ))}
            {!loading && players.length === 0 && (
              <tr>
                <td colSpan={GROUP_SEEDS.length + 3} className="col-player">Aucune donnée</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function MrmS10({ active = true, onReady }) {
  const [mrmData, setMrmData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tournament/mrm')
      .then((res) => res.json())
      .then((data) => setMrmData(data))
      .catch((err) => console.error('Erreur chargement données MRM', err))
      .finally(() => {
        setLoading(false)
        onReady?.(10)
      })
  }, [onReady])

  usePersistentWebSocket(TOURNAMENT_WS_URL, (data) => {
    if (!data?.bracket?.round16) setMrmData(data)
  }, active)

  const group1 = [...(mrmData?.group1 ?? [])].sort((a, b) => Number(b.total) - Number(a.total))
  const group2 = [...(mrmData?.group2 ?? [])].sort((a, b) => Number(b.total) - Number(a.total))

  const bracket = mrmData?.bracket
  const finalWinner = getMatchWinner(bracket?.final, 3)
  const finalLoser = getMatchLoser(bracket?.final, 3)
  const lowerWinner = getMatchWinner(bracket?.lower, 2)

  return (
    <div className="mrm-s10 mrm-prediction-content-wrap">
      <div className="container">
        <div className="container-first">
          <div className="mrm-podium">
            <div className="podium-wrapper">
              <div className="podium-player podium-second">
                <div className="podium-head">
                  <img src={minecraftHeadUrl(minecraftHeadIdentifier(finalLoser?.id, finalLoser?.name), 64)} className="player-head" />
                </div>
                <div className="podium-name">{finalLoser?.name ?? 'TBD'}</div>
                <div className="podium-block podium-block-second">
                  <span className="podium-rank">2</span>
                </div>
              </div>
              <div className="podium-player podium-first">
                <div className="podium-head podium-head-winner">
                  {finalWinner && (
                    <svg className="podium-crown" viewBox="1.5 0 48 20" role="img" aria-label="Couronne du champion" shapeRendering="crispEdges">
                      <path d="M3 14V6H6V9H9V11H12V12H14V5H17V8H19V9H22V5H24V2H26V5H29V9H31V8H34V5H36V12H39V11H42V9H45V6H48V14H45V18H6V14Z" fill="#F5B91B" />
                      <path d="M3 14H48V18H3Z" fill="#C78313" />
                      <path d="M7 14H41V16H7Z" fill="#FFE58A" />
                      <path d="M10 12H12V14H10ZM23 7H25V9H23ZM36 12H38V14H36Z" fill="#E85D5D" />
                    </svg>
                  )}
                  <img src={minecraftHeadUrl(minecraftHeadIdentifier(finalWinner?.id, finalWinner?.name), 64)} className="player-head" />
                </div>
                <div className="podium-name">{finalWinner?.name ?? 'TBD'}</div>
                <div className="podium-block podium-block-first">
                  <span className="podium-rank">1</span>
                </div>
              </div>
              <div className="podium-player podium-third">
                <div className="podium-head">
                  <img src={minecraftHeadUrl(minecraftHeadIdentifier(lowerWinner?.id, lowerWinner?.name), 64)} className="player-head" />
                </div>
                <div className="podium-name">{lowerWinner?.name ?? 'TBD'}</div>
                <div className="podium-block podium-block-third">
                  <span className="podium-rank">3</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mrm-playoffs">
            <div className="bracket">
              <div className="bracket-matches">
                <div className="match">
                  <BracketSlot player={bracket?.semi?.[0]} winner={isMatchWinner(bracket?.semi, 0)} loser={isMatchLoser(bracket?.semi, 0)} />
                  <BracketSlot player={bracket?.semi?.[1]} winner={isMatchWinner(bracket?.semi, 1)} loser={isMatchLoser(bracket?.semi, 1)} />
                </div>
                <div className="connector" />
                <div className="match match-final">
                  <BracketSlot player={bracket?.final?.[0]} winner={isMatchWinner(bracket?.final, 0)} loser={isMatchLoser(bracket?.final, 0)} />
                  <BracketSlot player={bracket?.final?.[1]} winner={isMatchWinner(bracket?.final, 1)} loser={isMatchLoser(bracket?.final, 1)} />
                </div>
                <div className="connector" />
                <div className="match">
                  <BracketSlot player={bracket?.semi?.[2]} winner={isMatchWinner(bracket?.semi?.slice(2), 0)} loser={isMatchLoser(bracket?.semi?.slice(2), 0)} />
                  <BracketSlot player={bracket?.semi?.[3]} winner={isMatchWinner(bracket?.semi?.slice(2), 1)} loser={isMatchLoser(bracket?.semi?.slice(2), 1)} />
                </div>
              </div>
              <div className="third-place-wrapper">
                <svg className="third-place-connectors" width="1088" height="95" viewBox="0 0 1088 95" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <path d="M 390 0 L 390 64 L 480 64" pathLength="157" stroke="#3a3a3a" strokeWidth="2" strokeDasharray="5 3" fill="none" />
                  <path d="M 698 0 L 698 64 L 608 64" pathLength="157" stroke="#3a3a3a" strokeWidth="2" strokeDasharray="5 3" fill="none" />
                </svg>
                <div className="bracket-third-place">
                  <div className="match match-third-place">
                    <BracketSlot player={bracket?.lower?.[0]} winner={isMatchWinner(bracket?.lower, 0)} loser={isMatchLoser(bracket?.lower, 0)} />
                    <BracketSlot player={bracket?.lower?.[1]} winner={isMatchWinner(bracket?.lower, 1)} loser={isMatchLoser(bracket?.lower, 1)} />
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="container-second">
          <div className="mrm-groups">
            <h2 className="playoffs-title">PHASE DE GROUPES</h2>
            <div className="groups-wrapper">
              <GroupTable players={group1} loading={loading} />
              <GroupTable players={group2} loading={loading} />
            </div>
          </div>
        </div>

        <div className="container-third">
          <h2 className="playoffs-title rules-section-title">EXPLICATION DU FORMAT</h2>
          <div className="rules-panel">
            <div className="rules-panel-header">QUALIFICATION</div>
            <div className="rules-panel-body">
              <div className="rules-row">
                <i className="bi bi-bar-chart-fill rules-icon" />
                <span>La qualification aux MRM s'effectue en finissant parmi les 16 plus hauts élos au <Link to="/leaderboard/ranked" className="rules-link">classement Ranked MSF</Link> à la toute fin de la saison de MCSR Ranked</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-people-fill rules-icon" />
                <span>Les 16 participant·e·s sont alors placé·e·s dans deux groupes de 8 de manière aléatoire, à la suite d'un <span className="rules-highlight">tirage au sort</span> effectué en stream la semaine suivante</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-calendar-event rules-icon" />
                <span>La phase de groupes se déroulera le samedi <span className="rules-highlight">23/05/2026</span> à la suite des playoffs internationaux, afin de permettre à chacun de pouvoir suivre les deux tournois</span>
              </div>
            </div>
          </div>

          <div className="rules-panel">
            <div className="rules-panel-header">PHASE DE GROUPES</div>
            <div className="rules-panel-body">
              <div className="rules-row">
                <i className="bi bi-calendar-check rules-icon" />
                <span>Le <span className="rules-highlight">groupe 1</span> commence à jouer le samedi à <span className="rules-highlight">14h</span> (fuseau horaire de Paris) et le <span className="rules-highlight">groupe 2</span> enchaine à <span className="rules-highlight">16h</span> le même jour</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-stopwatch rules-icon" />
                <span>Chaque groupe consiste en <span className="rules-highlight">6 seeds</span> qui s'enchainent et une limite de temps de <span className="rules-highlight">15 minutes par seed</span>, avec une pause de 5 minutes entre les seeds 3 et 4</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-database rules-icon" />
                <span>Chaque joueur·se accumule des points en fonction de son placement sur chaque seed : <span className="rules-highlight">10-8-6-5-4-3-2-1</span>, et 0 points pour ceux·celles n'étant pas en mesure de finir</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-check-circle-fill rules-icon" />
                <span>Les deux participant·e·s restant·e·s de chaque groupe se qualifient pour la phase finale des MRM qui se déroulera le lendemain soit le <span className="rules-highlight">24/05/2026</span></span>
              </div>
            </div>
          </div>

          <div className="rules-panel">
            <div className="rules-panel-header">PHASE FINALE</div>
            <div className="rules-panel-body">
              <div className="rules-row">
                <i className="bi bi-intersect rules-icon" />
                <span>Le premier de chaque groupe affronte le second du groupe suivant en demi-finale lors d'un <span className="rules-highlight">BO3</span> (pas de seed type en double par match) à partir de <span className="rules-highlight">15h</span></span>
              </div>
              <div className="rules-row">
                <i className="bi bi-people-fill rules-icon" />
                <span>Les perdants de chaque demi-finale s'affrontent en <span className='rules-highlight'>BO3</span> après une pause de 10 minutes suivant la deuxième demi-finale pour déterminer qui monte sur le podium</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-trophy-fill rules-icon" />
                <span>Les finalistes s'affrontent dans la foulée lors d'un <span className='rules-highlight'>BO5</span> comprenant une seed de chaque type </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MrmS10
