import { useSearchParams, useNavigate } from 'react-router-dom'
import PeriodStepper from '../../components/PeriodStepper/PeriodStepper'
import './Mrm.css'
import MrmS10 from './S10/MrmS10'
import MrmS11 from './S11/MrmS11'

const MIN_SEASON = 10
const MAX_SEASON = 11

const SEASON_COMPONENTS = {
  10: MrmS10,
  11: MrmS11,
}

function Mrm() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const season = parseInt(searchParams.get('season') || MAX_SEASON, 10)
  const SeasonComponent = SEASON_COMPONENTS[season] ?? MrmS11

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

      <SeasonComponent />
    </div>
  )
}

export default Mrm
