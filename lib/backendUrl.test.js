import { describe, it, expect, afterEach } from 'vitest'
import { backendTargetUrl } from './backendUrl.js'

const ORIGINAL = process.env.BACKEND_API_BASE_URL
afterEach(() => {
  if (ORIGINAL === undefined) delete process.env.BACKEND_API_BASE_URL
  else process.env.BACKEND_API_BASE_URL = ORIGINAL
})

describe('backendTargetUrl', () => {
  it('utilise le backend par défaut', () => {
    delete process.env.BACKEND_API_BASE_URL
    expect(backendTargetUrl('/leaderboard?season=10')).toBe('https://back.mcsr-game.com/leaderboard?season=10')
  })

  it('respecte BACKEND_API_BASE_URL et retire le slash final', () => {
    process.env.BACKEND_API_BASE_URL = 'http://localhost:8090/'
    expect(backendTargetUrl('/health')).toBe('http://localhost:8090/health')
  })

  it('retire le suffixe /api si présent', () => {
    process.env.BACKEND_API_BASE_URL = 'http://localhost:8090/api'
    expect(backendTargetUrl('/health')).toBe('http://localhost:8090/health')
  })

  it('mappe /api/tournament vers /tournament', () => {
    delete process.env.BACKEND_API_BASE_URL
    expect(backendTargetUrl('/api/tournament/live')).toBe('https://back.mcsr-game.com/tournament/live')
    expect(backendTargetUrl('/api/tournament')).toBe('https://back.mcsr-game.com/tournament')
  })

  it('mappe /api/lcq-mrm vers /msf-lcq-mrm', () => {
    delete process.env.BACKEND_API_BASE_URL
    expect(backendTargetUrl('/api/lcq-mrm/season')).toBe('https://back.mcsr-game.com/msf-lcq-mrm/season')
  })

  it('ajoute le slash manquant sur le chemin', () => {
    delete process.env.BACKEND_API_BASE_URL
    expect(backendTargetUrl('leaderboard')).toBe('https://back.mcsr-game.com/leaderboard')
  })
})
