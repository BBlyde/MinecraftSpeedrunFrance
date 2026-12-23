import { describe, it, expect } from 'vitest'
import {
  lcqSeedValues,
  lcqEightSeedsEntered,
  lcqWorstSeedIndex,
  lcqTotalFromSeeds,
  withLcqDropWorst,
} from './lcqScoring.js'

describe('lcqSeedValues', () => {
  it('retourne 8 valeurs, 0 si absentes', () => {
    expect(lcqSeedValues({})).toEqual([0, 0, 0, 0, 0, 0, 0, 0])
    expect(lcqSeedValues({ s1: '12', s3: 5 })).toEqual([12, 0, 5, 0, 0, 0, 0, 0])
  })

  it('respecte seedCount', () => {
    expect(lcqSeedValues({ s1: 1, s2: 2 }, 2)).toEqual([1, 2])
  })
})

describe('lcqEightSeedsEntered', () => {
  it('false si la liste est vide ou non-tableau', () => {
    expect(lcqEightSeedsEntered([])).toBe(false)
    expect(lcqEightSeedsEntered(null)).toBe(false)
  })

  it('true si chaque seed a au moins un joueur > 0', () => {
    const players = [
      { s1: 5, s2: 5, s3: 5, s4: 5, s5: 5, s6: 5, s7: 5, s8: 5 },
      { s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0, s8: 3 },
    ]
    expect(lcqEightSeedsEntered(players)).toBe(true)
  })

  it('false si un seed est nul pour tout le monde', () => {
    const players = [{ s1: 5, s2: 0, s3: 5, s4: 5, s5: 5, s6: 5, s7: 5, s8: 5 }]
    expect(lcqEightSeedsEntered(players)).toBe(false)
  })
})

describe('lcqWorstSeedIndex', () => {
  it('retourne l’index du max', () => {
    expect(lcqWorstSeedIndex({ s1: 1, s2: 9, s3: 2 })).toBe(1)
    expect(lcqWorstSeedIndex({})).toBe(0)
  })
})

describe('lcqTotalFromSeeds', () => {
  it('somme les seeds', () => {
    expect(lcqTotalFromSeeds({ s1: 1, s2: 2, s3: 3 })).toBe(6)
  })

  it('dropWorst retire le max', () => {
    expect(lcqTotalFromSeeds({ s1: 1, s2: 9, s3: 3 }, { dropWorst: true })).toBe(4)
  })
})

describe('withLcqDropWorst', () => {
  it('retourne [] sur entrée non-tableau', () => {
    expect(withLcqDropWorst(null)).toEqual([])
  })

  it('applique dropWorst quand les 8 seeds sont saisies', () => {
    const players = [
      { name: 'a', s1: 5, s2: 5, s3: 5, s4: 5, s5: 5, s6: 5, s7: 5, s8: 10 },
    ]
    const result = withLcqDropWorst(players)
    expect(result[0].total).toBe(35)
    expect(result[0].droppedSeed).toBe(7)
  })

  it('ne droppe pas quand les 8 seeds ne sont pas saisies', () => {
    const players = [{ name: 'a', s1: 5, s2: 5, s3: 0, s4: 5, s5: 5, s6: 5, s7: 5, s8: 5 }]
    const result = withLcqDropWorst(players)
    expect(result[0].total).toBe(35)
    expect(result[0].droppedSeed).toBeNull()
  })

  it('ne droppe pas avec un seedCount != 8', () => {
    const players = [{ s1: 5, s2: 9 }]
    const result = withLcqDropWorst(players, 2)
    expect(result[0].total).toBe(14)
    expect(result[0].droppedSeed).toBeNull()
  })
})
