import { describe, it, expect, afterEach } from 'vitest'
import handler from '../../../api/auth/me.js'
import { signPayload, COOKIE_SESSION } from '../../../lib/oauth.js'

const SECRET = 'test-secret-0123456789'
const ORIGINAL_SECRET = process.env.AUTH_JWT_SECRET
const ORIGINAL_ADMINS = process.env.DISCORD_ADMIN_IDS

afterEach(() => {
  if (ORIGINAL_SECRET === undefined) delete process.env.AUTH_JWT_SECRET
  else process.env.AUTH_JWT_SECRET = ORIGINAL_SECRET
  if (ORIGINAL_ADMINS === undefined) delete process.env.DISCORD_ADMIN_IDS
  else process.env.DISCORD_ADMIN_IDS = ORIGINAL_ADMINS
})

function makeRes() {
  return {
    statusCode: null,
    body: undefined,
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
    end(payload) {
      this.body = payload
      return this
    },
  }
}

function makeReq({ method = 'GET', cookie } = {}) {
  return { method, headers: { cookie } }
}

describe('GET /api/auth/me', () => {
  it('répond 405 hors GET', () => {
    process.env.AUTH_JWT_SECRET = SECRET
    const res = makeRes()
    handler(makeReq({ method: 'POST' }), res)
    expect(res.statusCode).toBe(405)
  })

  it('répond 500 sans AUTH_JWT_SECRET', () => {
    delete process.env.AUTH_JWT_SECRET
    const res = makeRes()
    handler(makeReq(), res)
    expect(res.statusCode).toBe(500)
    expect(res.body).toEqual({ user: null, error: 'not_configured' })
  })

  it('répond user null sans cookie', () => {
    process.env.AUTH_JWT_SECRET = SECRET
    const res = makeRes()
    handler(makeReq(), res)
    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ user: null, isAdmin: false })
  })

  it('répond user null sur cookie invalide', () => {
    process.env.AUTH_JWT_SECRET = SECRET
    const res = makeRes()
    handler(makeReq({ cookie: `${COOKIE_SESSION}=faux.token` }), res)
    expect(res.body).toEqual({ user: null, isAdmin: false })
  })

  it('retourne le utilisateur du cookie signé, non admin par défaut', () => {
    process.env.AUTH_JWT_SECRET = SECRET
    delete process.env.DISCORD_ADMIN_IDS
    const token = signPayload(
      { id: '123', username: 'phili', globalName: 'Phili', avatar: null, exp: Math.floor(Date.now() / 1000) + 3600 },
      SECRET,
    )
    const res = makeRes()
    handler(makeReq({ cookie: `${COOKIE_SESSION}=${encodeURIComponent(token)}` }), res)
    expect(res.statusCode).toBe(200)
    expect(res.body.user).toEqual({ id: '123', username: 'phili', globalName: 'Phili', avatar: null })
    expect(res.body.isAdmin).toBe(false)
  })

  it('marque isAdmin true si l’ID est dans DISCORD_ADMIN_IDS', () => {
    process.env.AUTH_JWT_SECRET = SECRET
    process.env.DISCORD_ADMIN_IDS = '123, 456'
    const token = signPayload({ id: '456', username: 'admin', exp: Math.floor(Date.now() / 1000) + 3600 }, SECRET)
    const res = makeRes()
    handler(makeReq({ cookie: `${COOKIE_SESSION}=${encodeURIComponent(token)}` }), res)
    expect(res.body.isAdmin).toBe(true)
  })
})
