import { useCallback, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PeriodStepper from '../../components/PeriodStepper/PeriodStepper'
import '../Mrm/Mrm.css'
import './MrmPrediction.css'
import MrmPredictionS10 from './S10/MrmPredictionS10'
import MrmPredictionS11 from './S11/MrmPredictionS11'
import {
  PREDICTION_MAX_SEASON,
  PREDICTION_MIN_SEASON,
  predictionPagePath,
} from './predictionSeason'

const SEASONS = [10, 11]

function MrmPrediction() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loadedSeasons, setLoadedSeasons] = useState(() => new Set())
  const { discordId: viewDiscordIdParam } = useParams()
  const viewDiscordId = viewDiscordIdParam?.trim() || null
  const season = parseInt(searchParams.get('season') || PREDICTION_MAX_SEASON, 10)
  const activeSeason = SEASONS.includes(season) ? season : PREDICTION_MAX_SEASON
  const isReady = loadedSeasons.size === SEASONS.length

  const markSeasonLoaded = useCallback((loadedSeason) => {
    setLoadedSeasons((previous) => {
      if (previous.has(loadedSeason)) return previous
      return new Set([...previous, loadedSeason])
    })
  }, [])

  const goToSeason = (nextSeason) => {
    navigate(predictionPagePath(nextSeason, viewDiscordId))
  }

  return (
    <div className="d-flex flex-column align-items-center text-white mrm-container mrm-prediction">
      <div className="mrm-header">
        <h1 className="mrm-title">
          <span>PRONOSTIQUES MRM</span>
          <PeriodStepper
            label={`S${season}`}
            value={season}
            min={PREDICTION_MIN_SEASON}
            max={PREDICTION_MAX_SEASON}
            onChange={goToSeason}
          />
        </h1>
      </div>

      {!isReady && <p role="status">Chargement des saisons...</p>}
      <div className="mrm-season-panel" style={{ display: isReady && activeSeason === 10 ? 'contents' : 'none' }}>
        <MrmPredictionS10 season={10} active={isReady && activeSeason === 10} onReady={markSeasonLoaded} />
      </div>
      <div className="mrm-season-panel" style={{ display: isReady && activeSeason === 11 ? 'contents' : 'none' }}>
        <MrmPredictionS11 season={season} active={isReady && activeSeason === 11} onReady={markSeasonLoaded} />
      </div>
    </div>
  )
}

export default MrmPrediction
