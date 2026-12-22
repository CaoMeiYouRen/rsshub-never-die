import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import app from './app'

const ENV_KEYS = [
    'RSSHUB_NODE_URLS',
    'AUTH_KEY',
    'MODE',
    'MAX_NODE_NUM',
    'TIMEOUT',
    'MAX_BODY_SIZE',
    'CACHE_MAX_AGE',
    'MAX_RESPONSE_SIZE',
    'ALLOW_REDIRECT_HOSTS',
    'ALLOW_PRIVATE_REDIRECTS',
] as const

const originalEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {}

describe('app', () => {
    beforeAll(() => {
        for (const key of ENV_KEYS) {
            originalEnv[key] = process.env[key]
        }
    })

    beforeEach(() => {
        for (const key of ENV_KEYS) {
            delete process.env[key]
        }
        process.env.RSSHUB_NODE_URLS = ''
        process.env.MAX_NODE_NUM = '6'
    })

    afterEach(() => {
        vi.unstubAllGlobals()
        vi.restoreAllMocks()
    })

    afterAll(() => {
        for (const key of ENV_KEYS) {
            if (originalEnv[key] === undefined) {
                delete process.env[key]
            } else {
                process.env[key] = originalEnv[key]
            }
        }
    })

    it('proxy upstream response in loadbalance mode and keep query params', async () => {
        const fetchMock = vi.fn().mockResolvedValue(new Response('<rss><title>ok</title></rss>', {
            status: 200,
            headers: { 'content-type': 'application/xml' },
        }))
        vi.stubGlobal('fetch', fetchMock)

        const response = await app.request('/github/activity/CaoMeiYouRen?limit=10')
        expect(response.status).toBe(200)
        expect(await response.text()).toBe('<rss><title>ok</title></rss>')
        expect(response.headers.get('content-type')).toBe('application/xml')
        expect(response.headers.get('content-security-policy')).toContain('script-src \'none\'')
        expect(fetchMock).toHaveBeenCalledTimes(1)
        const requestUrl = String(fetchMock.mock.calls[0][0])
        expect(requestUrl).toBe('https://rsshub.app/github/activity/CaoMeiYouRen?limit=10')
    })

    it('require auth key or auth code when AUTH_KEY is set', async () => {
        process.env.AUTH_KEY = 'secret'
        const fetchMock = vi.fn().mockResolvedValue(new Response('<rss />', {
            status: 200,
            headers: { 'content-type': 'application/xml' },
        }))
        vi.stubGlobal('fetch', fetchMock)

        const missing = await app.request('/feed')
        expect(missing.status).toBe(403)
        expect(await missing.json()).toEqual({ status: 403, message: 'Auth key or auth code is required' })

        const invalid = await app.request('/feed?authKey=wrong')
        expect(invalid.status).toBe(403)
        expect(await invalid.json()).toEqual({ status: 403, message: 'Auth key is invalid' })

        const ok = await app.request('/feed?authKey=secret')
        expect(ok.status).toBe(200)
        expect(fetchMock).toHaveBeenCalledTimes(1)
        expect(String(fetchMock.mock.calls[0][0])).toBe('https://rsshub.app/feed')
    })

    it('reject executable document types on non-root path', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>', {
            status: 200,
            headers: { 'content-type': 'text/html; charset=utf-8' },
        })))

        const response = await app.request('/feed')
        expect(response.status).toBe(500)
        expect(await response.json()).toEqual({ status: 500, message: 'RSSHub node is failed' })
    })

    it('fallback to next node in failover mode', async () => {
        process.env.MODE = 'failover'
        process.env.RSSHUB_NODE_URLS = 'https://bad.example.com,https://good.example.com'
        vi.stubGlobal('fetch', vi.fn(async (input: string | URL | Request) => {
            const url = String(input)
            if (url.startsWith('https://good.example.com')) {
                return new Response('<rss>good</rss>', {
                    status: 200,
                    headers: { 'content-type': 'application/xml' },
                })
            }
            return new Response('bad gateway', { status: 502 })
        }))

        const response = await app.request('/feed')
        expect(response.status).toBe(200)
        expect(await response.text()).toBe('<rss>good</rss>')
    })

    it('return first successful node in quickresponse mode', async () => {
        process.env.MODE = 'quickresponse'
        process.env.RSSHUB_NODE_URLS = 'https://bad.example.com,https://good.example.com'
        vi.stubGlobal('fetch', vi.fn(async (input: string | URL | Request) => {
            const url = String(input)
            if (url.startsWith('https://good.example.com')) {
                return new Response('<rss>fast</rss>', {
                    status: 200,
                    headers: { 'content-type': 'application/xml' },
                })
            }
            return new Response('bad gateway', { status: 502 })
        }))

        const response = await app.request('/feed')
        expect(response.status).toBe(200)
        expect(await response.text()).toBe('<rss>fast</rss>')
    })

    it('return 404 JSON for unsupported method', async () => {
        const response = await app.request('/feed', { method: 'POST' })
        expect(response.status).toBe(404)
        expect(await response.json()).toEqual({ status: 404, message: 'Cannot POST /feed' })
    })
})
