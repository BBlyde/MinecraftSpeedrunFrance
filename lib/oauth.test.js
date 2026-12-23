import { describe, it, expect } from 'vitest'
import {
  signPayload,
  verifySignedPayload,
  parseCookies,
  cookieAttrs,
} from './oauth.js'

const SECRET = 'test-secret-0123456789'

describe('signPayload / verifySignedPayload', () => {
  it('fait un aller-retour sign/verify', () => {
    const payload = { id: '123', username: 'phili', exp: Math.floor(Date.now() / 1000) + 3600 }
    const token = signPayload(payload, SECRET)
    expect(verifySignedPayload(token, SECRET)).toEqual(payload)
  })

  it('retourne null si le payload est modifié', () => {
    const token = signPayload({ id: '123' }, SECRET)
    const [, sig] = token.split('.')
    const forgedBody = Buffer.from(JSON.stringify({ id: '999' }), 'utf8').toString('base64url')
    expect(verifySignedPayload(`${forgedBody}.${sig}`, SECRET)).toBeNull()
  })

  it('retourne null avec un mauvais secret', () => {
    const token = signPayload({ id: '123' }, SECRET)
    expect(verifySignedPayload(token, 'autre-secret')).toBeNull()
  })

  it('retourne null si le token est expiré', () => {
    const token = signPayload({ id: '123', exp: Math.floor(Date.now() / 1000) - 10 }, SECRET)
    expect(verifySignedPayload(token, SECRET)).toBeNull()
  })

  it('accepte un payload sans exp', () => {
    const token = signPayload({ id: '123' }, SECRET)
    expect(verifySignedPayload(token, SECRET)).toEqual({ id: '123' })
  })

  it('retourne null sur entrée invalide', () => {
    expect(verifySignedPayload(null, SECRET)).toBeNull()
    expect(verifySignedPayload('', SECRET)).toBeNull()
    expect(verifySignedPayload('sans-point', SECRET)).toBeNull()
    expect(verifySignedPayload('body.signature-invalide', SECRET)).toBeNull()
  })
})

describe('parseCookies', () => {
  it('parse une en-tête Cookie standard', () => {
    const cookies = parseCookies('a=1; msf_discord_session=abc%20x; b=')
    expect(cookies.a).toBe('1')
    expect(cookies.msf_discord_session).toBe('abc x')
    expect(cookies.b).toBe('')
  })

  it('retourne {} sans en-tête', () => {
    expect(parseCookies(undefined)).toEqual({})
    expect(parseCookies('')).toEqual({})
  })
})

describe('cookieAttrs', () => {
  it('inclut Path, HttpOnly et SameSite', () => {
    const attrs = cookieAttrs({ maxAge: 3600 })
    expect(attrs).toContain('Path=/')
    expect(attrs).toContain('HttpOnly')
    expect(attrs).toContain('SameSite=Lax')
    expect(attrs).toContain('Max-Age=3600')
    expect(attrs).not.toContain('Secure')
  })

  it('ajoute Secure quand demandé', () => {
    expect(cookieAttrs({ maxAge: 0, secure: true })).toContain('Secure')
  })
})
