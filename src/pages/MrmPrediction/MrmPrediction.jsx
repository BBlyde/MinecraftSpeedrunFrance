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

const SEASON_COMPONENTS = {
  10: MrmPredictionS10,
  11: MrmPredictionS11,
}

function MrmPrediction() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { discordId: viewDiscordIdParam } = useParams()
  const viewDiscordId = viewDiscordIdParam?.trim() || null
  const season = parseInt(searchParams.get('season') || PREDICTION_MAX_SEASON, 10)
  const SeasonComponent = SEASON_COMPONENTS[season] ?? MrmPredictionS11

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

      <SeasonComponent season={season} />
    </div>
  )
}

export default MrmPrediction
