import { afterEach, describe, expect, it, vi } from 'vitest'
import { getCachedLeaderboardData } from './leaderboardCache.js'

describe('getCachedLeaderboardData', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('reuses successful data for the same key', async () => {
    const fetchData = vi.fn().mockResolvedValue([{ runner: 'Player' }])

    const first = await getCachedLeaderboardData('src:test-reuse', fetchData)
    const second = await getCachedLeaderboardData('src:test-reuse', fetchData)

    expect(second).toBe(first)
    expect(fetchData).toHaveBeenCalledTimes(1)
  })

  it('keeps different keys isolated', async () => {
    const firstFetcher = vi.fn().mockResolvedValue(['first'])
    const secondFetcher = vi.fn().mockResolvedValue(['second'])

    await expect(getCachedLeaderboardData('ranked:test-a', firstFetcher)).resolves.toEqual(['first'])
    await expect(getCachedLeaderboardData('ranked:test-b', secondFetcher)).resolves.toEqual(['second'])

    expect(firstFetcher).toHaveBeenCalledTimes(1)
    expect(secondFetcher).toHaveBeenCalledTimes(1)
  })

  it('deduplicates requests that are still in flight', async () => {
    let resolveFetch
    const fetchData = vi.fn(() => new Promise((resolve) => { resolveFetch = resolve }))

    const first = getCachedLeaderboardData('draftout:test-pending', fetchData)
    const second = getCachedLeaderboardData('draftout:test-pending', fetchData)

    expect(second).toBe(first)
    expect(fetchData).toHaveBeenCalledTimes(0)
    await Promise.resolve()
    expect(fetchData).toHaveBeenCalledTimes(1)

    resolveFetch(['rows'])
    await expect(first).resolves.toEqual(['rows'])
  })

  it('fetches again after one minute', async () => {
    vi.useFakeTimers()
    const fetchData = vi.fn()
      .mockResolvedValueOnce(['first'])
      .mockResolvedValueOnce(['second'])

    await expect(getCachedLeaderboardData('src:test-expiry', fetchData)).resolves.toEqual(['first'])
    await vi.advanceTimersByTimeAsync(60_000)
    await expect(getCachedLeaderboardData('src:test-expiry', fetchData)).resolves.toEqual(['second'])

    expect(fetchData).toHaveBeenCalledTimes(2)
  })

  it('does not cache failed requests', async () => {
    const fetchData = vi.fn()
      .mockRejectedValueOnce(new Error('temporary failure'))
      .mockResolvedValueOnce(['recovered'])

    await expect(getCachedLeaderboardData('ranked:test-error', fetchData)).rejects.toThrow('temporary failure')
    await expect(getCachedLeaderboardData('ranked:test-error', fetchData)).resolves.toEqual(['recovered'])

    expect(fetchData).toHaveBeenCalledTimes(2)
  })
})
