import { DRAFTOUT_WHITELIST } from '../../lib/draftoutWhitelist.js'
import { backendTargetUrl } from '../../lib/backendUrl.js'

const BARE_UUID = /^[0-9a-f]{32}$/i
const DASHED_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Au-dessus de 1000 : 5 secondes. 1000 ou moins, élo absent, ou compte Draftout absent : 5 minutes.
const HIGH_ELO_MIN = 1000
const HIGH_ELO_CACHE_TTL_MS = 5 * 1000
const OTHER_ELO_CACHE_TTL_MS = 5 * 60 * 1000

// Cache mémoire par instance.
const statsCache = new Map()

// Draftout répond 404 sans tirets. MCSR Ranked renvoie l'UUID sans tirets.
function dashedUuid(uuid) {
  const value = String(uuid ?? '').trim().toLowerCase()
  if (DASHED_UUID.test(value)) return value
  if (!BARE_UUID.test(value)) return null
  return value.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

function cacheTtlMs(elo) {
  if (elo != null && elo > HIGH_ELO_MIN) return HIGH_ELO_CACHE_TTL_MS
  return OTHER_ELO_CACHE_TTL_MS
}

function statsCacheId(era, key) {
  return `${era}:${key}`
}

function readStatsCache(era, key) {
  const id = statsCacheId(era, key)
  const entry = statsCache.get(id)
  if (!entry) return null
  if (entry.expiresAt <= Date.now()) {
    statsCache.delete(id)
    return null
  }
  return entry
}

function toLeaderboardPlayer(stats) {
  if (!stats) return null
  const { player, record, aggregate } = stats
  if (!player) return null
  if ((record?.matches ?? 0) === 0) return null

  return {
    uuid: player.uuid,
    username: player.username,
    elo: player.elo,
    draftoutRank: player.rank ?? null,
    rankName: player.rankName ?? 'Unranked',
    rankColor: player.rankColor,
    wins: record?.wins ?? 0,
    draws: record?.draws ?? 0,
    losses: record?.losses ?? 0,
    matches: record?.matches ?? 0,
    winRate: record?.winRate ?? 0,
    averageFinishTime: record?.averageFinishTime ?? null,
    averageGoals: record?.averageGoals ?? null,
    forfeitCount: aggregate?.forfeitCount ?? 0,
    bestStreak: aggregate?.bestStreak ?? 0,
    peakElo: aggregate?.peakElo ?? null,
  }
}

function rememberStats(era, key, stats) {
  if (!stats) return
  const elo = stats.player?.elo
  statsCache.set(statsCacheId(era, key), {
    expiresAt: Date.now() + cacheTtlMs(elo),
    player: toLeaderboardPlayer(stats),
  })
}

async function fetchDraftoutStats(key, era) {
  const response = await fetch(`https://draftoutmc.com/api/stats/${encodeURIComponent(key)}?era=${era}`, {
    signal: AbortSignal.timeout(5000),
  })
  if (!response.ok) return null
  return response.json()
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).end('Method Not Allowed')
    return
  }

  const era = req.query?.era ?? '2'

  try {
    // Récupére la liste des runners MSF
    const seasonParam = String(req.query?.season ?? '10').replace(/[^0-9]/g, '') || '10'
    const leaderboardRes = await fetch(backendTargetUrl(`/leaderboard?season=${seasonParam}`), {
      signal: AbortSignal.timeout(5000),
    })
    if (!leaderboardRes.ok) {
      res.status(leaderboardRes.status).end('Failed to fetch MSF leaderboard')
      return
    }
    const runners = await leaderboardRes.json()

    // Récupère les stats de chaque runner (ranked + whitelist).
    // Les UUID du classement sont sans tirets : on les met au format 8-4-4-4-12
    // avant l'appel Draftout, et pour reconnaître ceux déjà présents dans la whitelist.
    const rankedKeys = runners.map(runner => dashedUuid(runner.uuid) ?? runner.username)
    const rankedUuids = new Set(rankedKeys.filter(key => DASHED_UUID.test(key)))
    const whitelistExtra = DRAFTOUT_WHITELIST
      .map(uuid => dashedUuid(uuid))
      .filter(uuid => uuid && !rankedUuids.has(uuid))

    const allQueries = [...new Set([...rankedKeys, ...whitelistExtra])]
    const players = []
    const toFetch = []

    for (const key of allQueries) {
      const cached = readStatsCache(era, key)
      if (cached) {
        if (cached.player) players.push({ ...cached.player })
      } else {
        toFetch.push(key)
      }
    }

    const CONCURRENCY = 25
    for (let i = 0; i < toFetch.length; i += CONCURRENCY) {
      const batch = toFetch.slice(i, i + CONCURRENCY)
      const batchResults = await Promise.allSettled(
        batch.map(async (key) => {
          const stats = await fetchDraftoutStats(key, era)
          if (stats) rememberStats(era, key, stats)
          return toLeaderboardPlayer(stats)
        })
      )
      for (const result of batchResults) {
        if (result.status === 'fulfilled' && result.value) players.push(result.value)
      }
    }

    // Trie par elo décroissant et ajout du rang
    players.sort((a, b) => b.elo - a.elo)
    players.forEach((p, i) => { p.rank = i + 1 })

    res.status(200).json({ rows: players })
  } catch (err) {
    console.error('[draftout/stats]', err)
    res.status(502).json({ error: err?.message ?? String(err) })
  }
}
