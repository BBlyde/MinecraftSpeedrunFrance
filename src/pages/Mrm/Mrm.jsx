import { useCallback, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import PeriodStepper from '../../components/PeriodStepper/PeriodStepper'
import './Mrm.css'
import MrmS10 from './S10/MrmS10'
import MrmS11 from './S11/MrmS11'
import MrmS12 from './S12/MrmS12'

const MIN_SEASON = 10
const MAX_SEASON = 12

const SEASONS = [10, 11, 12]

function Mrm() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loadedSeasons, setLoadedSeasons] = useState(() => new Set())
  const season = parseInt(searchParams.get('season') || MAX_SEASON, 10)
  const activeSeason = SEASONS.includes(season) ? season : MAX_SEASON
  const isReady = loadedSeasons.size === SEASONS.length

  const markSeasonLoaded = useCallback((loadedSeason) => {
    setLoadedSeasons((previous) => {
      if (previous.has(loadedSeason)) return previous
      return new Set([...previous, loadedSeason])
    })
  }, [])

  return (
    <div className="d-flex flex-column align-items-center text-white mrm-container mrm-page">
      <div className="mrm-header">
        <h1 className="mrm-title">
          <span>MSF RANKED MASTERS</span>
          <PeriodStepper
            label={`S${season}`}
            value={season}
            min={MIN_SEASON}
            max={MAX_SEASON}
            onChange={(next) => navigate(`/mrm?season=${next}`)}
          />
        </h1>
      </div>
      {!isReady && <p role="status">Chargement des saisons...</p>}
      <div className="mrm-season-panel" style={{ display: isReady && activeSeason === 10 ? 'contents' : 'none' }}>
        <MrmS10 active={isReady && activeSeason === 10} onReady={markSeasonLoaded} />
      </div>
      <div className="mrm-season-panel" style={{ display: isReady && activeSeason === 11 ? 'contents' : 'none' }}>
        <MrmS11 active={isReady && activeSeason === 11} onReady={markSeasonLoaded} />
      </div>
      <div className="mrm-season-panel" style={{ display: isReady && activeSeason === 12 ? 'contents' : 'none' }}>
        <MrmS12 active={isReady && activeSeason === 12} onReady={markSeasonLoaded} />
      </div>
    </div>
  )
}

export default Mrm
