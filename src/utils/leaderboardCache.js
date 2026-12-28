const CACHE_TTL_MS = 60_000
const cache = new Map()

/** Partage les requêtes en cours et garde les réponses réussies pendant une minute. */
export function getCachedLeaderboardData(key, fetchData) {
  const cached = cache.get(key)
  if (cached && cached.expiresAt > Date.now()) return cached.request

  const entry = { expiresAt: Infinity }
  entry.request = Promise.resolve()
    .then(fetchData)
    .then(
      (value) => {
        entry.expiresAt = Date.now() + CACHE_TTL_MS
        return value
      },
      (error) => {
        cache.delete(key)
        throw error
      },
    )
  cache.set(key, entry)
  return entry.request
}
