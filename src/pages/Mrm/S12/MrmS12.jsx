import { useEffect } from 'react'
import './MrmS12.css'
import { Link } from 'react-router-dom'
import { minecraftHeadIdentifier, minecraftHeadUrl } from '../../../utils/minecraftHead'

const LCQ_SEED_COUNT = 8
const LCQ_QUALIFY = 4
const RUNNER_ID = 'c2e45a26339547ff86c0b3dd0c2aa2d2'

function BracketSlot({ winner = false, loser = false }) {
  return (
    <div className={`player${loser ? ' player-loser' : ''}`}>
      <div className="player-info">
        <span className={`player-name${winner ? ' player-name-winner' : ''}`} />
      </div>
      <span className={`player-score${winner ? ' player-score-winner' : ''}`} />
    </div>
  )
}

/** Match `index` d'un round. Le backend envoie soit des matchs `[[a, b], ...]`, soit une liste plate de joueurs. */
function matchAt(round, index) {
  if (!Array.isArray(round)) return [null, null]
  if (Array.isArray(round[0])) {
    const match = round[index]
    return Array.isArray(match) ? [match[0] ?? null, match[1] ?? null] : [null, null]
  }
  return [round[index * 2] ?? null, round[index * 2 + 1] ?? null]
}

function isMatchWinner(match, index) {
  if (!match?.[0] || !match?.[1]) return false
  const opponentIndex = index === 0 ? 1 : 0
  return Number(match[index].score) > Number(match[opponentIndex].score)
}

function isMatchLoser(match, index) {
  if (!match?.[0] || !match?.[1]) return false
  const opponentIndex = index === 0 ? 1 : 0
  const score = Number(match[index].score)
  const opponentScore = Number(match[opponentIndex].score)
  return Number.isFinite(score) && Number.isFinite(opponentScore) && score < opponentScore
}

function MrmS12({ onReady }) {
  useEffect(() => onReady?.(12), [onReady])

  const bracket = null
  const lcqPlayers = Array.from({ length: 16 }, (_, index) => ({
    key: `tbd-${index}`,
    uuid: RUNNER_ID,
    name: 'TBD',
  }))
  const round16 = Array.from({ length: 8 }, (_, i) => matchAt(bracket?.round16, i))
  const quarterFinal = Array.from({ length: 4 }, (_, i) => matchAt(bracket?.quarter, i))
  const semiFinal = Array.from({ length: 2 }, (_, i) => matchAt(bracket?.semi, i))
  const finalMatch = matchAt(bracket?.final, 0)
  const lowerMatch = matchAt(bracket?.lower, 0)
  // Rendu dans l'arbre et au-dessus : le CSS n'en affiche qu'un selon la largeur
  const podium = (
    <div className="mrm-podium">
      <div className="podium-wrapper">
        <div className="podium-player podium-second">
          <div className="podium-head">
            <img src={minecraftHeadUrl(minecraftHeadIdentifier(RUNNER_ID, 'TBD'), 64)} className="player-head" alt="" />
          </div>
          <div className="podium-name">TBD</div>
          <div className="podium-block podium-block-second">
            <span className="podium-rank">2</span>
          </div>
        </div>
        <div className="podium-player podium-first">
          <div className="podium-head podium-head-winner">
            <img src={minecraftHeadUrl(minecraftHeadIdentifier(RUNNER_ID, 'TBD'), 64)} className="player-head" alt="" />
            <svg className="podium-crown" viewBox="1.5 0 48 20" role="img" aria-label="Couronne du champion" shapeRendering="crispEdges">
              <path d="M3 14V6H6V9H9V11H12V12H14V5H17V8H19V9H22V5H24V2H26V5H29V9H31V8H34V5H36V12H39V11H42V9H45V6H48V14H45V18H6V14Z" fill="#F5B91B" />
              <path d="M3 14H48V18H3Z" fill="#C78313" />
              <path d="M7 14H41V16H7Z" fill="#FFE58A" />
              <path d="M10 12H12V14H10ZM23 7H25V9H23ZM36 12H38V14H36Z" fill="#E85D5D" />
            </svg>
          </div>
          <div className="podium-name">TBD</div>
          <div className="podium-block podium-block-first">
            <span className="podium-rank">1</span>
          </div>
        </div>
        <div className="podium-player podium-third">
          <div className="podium-head">
            <img src={minecraftHeadUrl(minecraftHeadIdentifier(RUNNER_ID, 'TBD'), 64)} className="player-head" alt="" />
          </div>
          <div className="podium-name">TBD</div>
          <div className="podium-block podium-block-third">
            <span className="podium-rank">3</span>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="mrm-s12 mrm-prediction-content-wrap">
      <div className="container">
        <div className="container-first container-first--bracket-podium">
          {podium}
          <div className="mrm-playoffs">
            <div className="main-bracket main-bracket--centered">
              <div className="bracket-half bracket-half-left">
                <div className="bracket-round bracket-round-16">
                  <div className="bracket-round-body">
                    <div className="bracket-column">
                      {round16.slice(0, 4).map((match, i) => (
                        <div className="bracket-slot" key={i}>
                          <div className="match">
                            <BracketSlot player={match?.[0]} winner={isMatchWinner(match, 0)} loser={isMatchLoser(match, 0)} />
                            <BracketSlot player={match?.[1]} winner={isMatchWinner(match, 1)} loser={isMatchLoser(match, 1)} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="bracket-connectors">
                      {Array.from({ length: 2 }).map((_, i) => <div className="bracket-connector-line" key={i} />)}
                    </div>
                  </div>
                </div>

                <div className="bracket-round bracket-round-qf">
                  <div className="bracket-round-body">
                    <div className="bracket-column">
                      {quarterFinal.slice(0, 2).map((match, i) => (
                        <div className="bracket-slot" key={i}>
                          <div className="match">
                            <BracketSlot player={match?.[0]} winner={isMatchWinner(match, 0)} loser={isMatchLoser(match, 0)} />
                            <BracketSlot player={match?.[1]} winner={isMatchWinner(match, 1)} loser={isMatchLoser(match, 1)} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="bracket-connectors">
                      <div className="bracket-connector-line" />
                    </div>
                  </div>
                </div>

                <div className="bracket-round bracket-round-sf">
                  <div className="bracket-round-body">
                    <div className="bracket-column">
                      <div className="bracket-slot">
                        <div className="match">
                          <BracketSlot player={semiFinal[0]?.[0]} winner={isMatchWinner(semiFinal[0], 0)} loser={isMatchLoser(semiFinal[0], 0)} />
                          <BracketSlot player={semiFinal[0]?.[1]} winner={isMatchWinner(semiFinal[0], 1)} loser={isMatchLoser(semiFinal[0], 1)} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bracket-round bracket-round-final">
                {podium}
                <div className="bracket-round-body">
                  <div className="bracket-column">
                    <div className="bracket-slot">
                      <div className="match match-final">
                        <BracketSlot player={finalMatch[0]} winner={isMatchWinner(finalMatch, 0)} loser={isMatchLoser(finalMatch, 0)} />
                        <BracketSlot player={finalMatch[1]} winner={isMatchWinner(finalMatch, 1)} loser={isMatchLoser(finalMatch, 1)} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bracket-third-place">
                  <svg className="third-place-connector" width="308" height="72" viewBox="0 0 308 72" aria-hidden="true">
                    <path d="M 0 7 L 0 71 L 90 71" pathLength="157" strokeWidth="3" strokeDasharray="5 3" fill="none" />
                    <path d="M 308 7 L 308 71 L 218 71" pathLength="157" strokeWidth="3" strokeDasharray="5 3" fill="none" />
                  </svg>
                  <div className="match match-third-place">
                    <BracketSlot player={lowerMatch[0]} winner={isMatchWinner(lowerMatch, 0)} loser={isMatchLoser(lowerMatch, 0)} />
                    <BracketSlot player={lowerMatch[1]} winner={isMatchWinner(lowerMatch, 1)} loser={isMatchLoser(lowerMatch, 1)} />
                  </div>
                </div>
              </div>

              <div className="bracket-half bracket-half-right">
                <div className="bracket-round bracket-round-sf">
                  <div className="bracket-round-body">
                    <div className="bracket-column">
                      <div className="bracket-slot">
                        <div className="match">
                          <BracketSlot player={semiFinal[1]?.[0]} winner={isMatchWinner(semiFinal[1], 0)} loser={isMatchLoser(semiFinal[1], 0)} />
                          <BracketSlot player={semiFinal[1]?.[1]} winner={isMatchWinner(semiFinal[1], 1)} loser={isMatchLoser(semiFinal[1], 1)} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bracket-round bracket-round-qf">
                  <div className="bracket-round-body">
                    <div className="bracket-column">
                      {quarterFinal.slice(2).map((match, i) => (
                        <div className="bracket-slot" key={i}>
                          <div className="match">
                            <BracketSlot player={match?.[0]} winner={isMatchWinner(match, 0)} loser={isMatchLoser(match, 0)} />
                            <BracketSlot player={match?.[1]} winner={isMatchWinner(match, 1)} loser={isMatchLoser(match, 1)} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="bracket-connectors">
                      <div className="bracket-connector-line" />
                    </div>
                  </div>
                </div>

                <div className="bracket-round bracket-round-16">
                  <div className="bracket-round-body">
                    <div className="bracket-column">
                      {round16.slice(4).map((match, i) => (
                        <div className="bracket-slot" key={i}>
                          <div className="match">
                            <BracketSlot player={match?.[0]} winner={isMatchWinner(match, 0)} loser={isMatchLoser(match, 0)} />
                            <BracketSlot player={match?.[1]} winner={isMatchWinner(match, 1)} loser={isMatchLoser(match, 1)} />
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="bracket-connectors">
                      {Array.from({ length: 2 }).map((_, i) => <div className="bracket-connector-line" key={i} />)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container-second">
          <div className="mrm-groups">
            <h2 className="playoffs-title">LAST CHANCE QUALIFIER</h2>
            <div className="group-table group-table-lcq">
              <div className="group-table-scroll">
                <table className="lcq-table">
                  <thead>
                    <tr>
                      <th className="col-rank" scope="col">#</th>
                      <th className="col-player" scope="col">Runner</th>
                      {Array.from({ length: LCQ_SEED_COUNT }, (_, i) => <th key={i} scope="col">S{i + 1}</th>)}
                      <th scope="col">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lcqPlayers.map((player, i) => (
                      <tr key={player.key} className={i < LCQ_QUALIFY ? 'row-qualify' : ''}>
                        <td className="col-rank" data-label="#">{i + 1}</td>
                        <td className="col-player" data-label="Runner">
                          <img
                            src={minecraftHeadUrl(minecraftHeadIdentifier(player.uuid, player.name), 64)}
                            className="player-head"
                            alt=""
                          />
                          <span className="lcq-player-name">{player.name}</span>
                        </td>
                        {Array.from({ length: LCQ_SEED_COUNT }, (_, seed) => (
                          <td key={seed} data-label={`S${seed + 1}`}>+0</td>
                        ))}
                        <td className="col-pts" data-label="Total">0:00</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
                <span>La qualification aux MRM s'effectue en finissant parmi les 12 plus hauts élos au <Link to="/leaderboard/ranked" className="rules-link">classement Ranked MSF</Link> à la toute fin de la saison de MCSR Ranked</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-calendar-check rules-icon" />
                <span>Un Last Chance Qualifier aura lieu le <span className="rules-highlight">30 Janvier 2027</span> à partir de <span className="rules-highlight">14h</span> (fuseau horaire de Paris), permettant aux <span className="rules-highlight">4</span> meilleurs runners d'être <span className="rules-highlight">repêchés</span> pour intégrer l'arbre principal</span>
              </div>
            </div>
          </div>

          <div className="rules-panel">
            <div className="rules-panel-header">LAST CHANCE QUALIFIER</div>
            <div className="rules-panel-body">
              <div className="rules-row">
                <i className="bi bi-check-circle-fill rules-icon" />
                <span>Le LCQ est accessible à tous les joueurs ranked <span className="rules-highlight">francophones</span> ayant atteint au moins une fois le rank <span className="rules-highlight">diamant</span> (1500 élo), visible avec le badge sur le classement</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-stopwatch rules-icon" />
                <span>Dans un format de <span className="rules-highlight">8 seeds</span>, le <span className="rules-highlight">delta</span> du temps final de chacun sera accumulé à partir du premier à terminer la seed, avec un délai maximum de <span className="rules-highlight">5 minutes</span> pour compléter la seed. Une fois les 8 seeds jouées, la <span className="rules-highlight">pire seed</span> de chaque runner est retirée du total</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-people-fill rules-icon" />
                <span> Avant de commencer le tournoi principal, un système de <span className="rules-highlight">draft</span> sera mis en place. Les <span className="rules-highlight">8 premiers</span> qualifiés avec l'élo choisiront dans l'ordre leurs adversaires parmi les <span className="rules-highlight">8 joueurs</span> restants</span>
              </div>
            </div>
          </div>

          <div className="rules-panel">
            <div className="rules-panel-header">ARBRE PRINCIPAL</div>
            <div className="rules-panel-body">
              <div className="rules-row">
                <i className="bi bi-intersect rules-icon" />
                <span>La phase de l'arbre se déroulera le <span className="rules-highlight">31 janvier puis le 6 et 7 février 2027</span> à partir de <span className="rules-highlight">13h</span> à la suite des playoffs internationaux, afin de permettre à chacun de pouvoir suivre les deux tournois</span>
              </div>
              <div className="rules-row">
                <i className="bi bi-trophy-fill rules-icon" />
                <span>L'arbre est <span className="rules-highlight">à élimination directe</span>, il n'y a pas de lower bracket. Tous les matchs jusqu'aux quarts se joueront en <span className="rules-highlight">BO3</span>. Les demi-finales et la petite finale se dérouleront eux en <span className="rules-highlight">BO5</span> tandis que la grande finale se jouera en <span className="rules-highlight">BO7</span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MrmS12
