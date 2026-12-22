import { afterEach, describe, expect, it, vi } from 'vitest'
import { isPrivateHostname, proxyFetch } from './proxy-fetch'

describe('proxyFetch', () => {
    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('follow same-origin redirect and return upstream result', async () => {
        const fetchMock = vi.fn()
            .mockResolvedValueOnce(new Response(null, { status: 302, headers: { location: '/feed' } }))
            .mockResolvedValueOnce(new Response('<rss />', { status: 200, headers: { 'content-type': 'application/xml; charset=utf-8' } }))
        vi.stubGlobal('fetch', fetchMock)

        const result = await proxyFetch('https://rsshub.example.com/start')
        expect(result).toEqual({
            status: 200,
            contentType: 'application/xml; charset=utf-8',
            body: '<rss />',
            finalUrl: 'https://rsshub.example.com/feed',
        })
        expect(fetchMock).toHaveBeenCalledTimes(2)
    })

    it('reject cross-host redirect without allowlist', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, {
            status: 302,
            headers: { location: 'https://evil.example.com/feed' },
        })))

        await expect(proxyFetch('https://rsshub.example.com/feed')).rejects.toThrow('Redirect to untrusted host')
    })

    it('allow listed host but block private target by default', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, {
            status: 302,
            headers: { location: 'http://127.0.0.1/feed' },
        })))

        await expect(proxyFetch('https://rsshub.example.com/feed', {
            allowedRedirectHosts: ['127.0.0.1'],
        })).rejects.toThrow('Redirect to private network is not allowed')

        const fetchMock = vi.fn().mockResolvedValue(new Response('<rss />', {
            status: 200,
            headers: { 'content-type': 'application/xml' },
        }))
        vi.stubGlobal('fetch', fetchMock)
        await expect(proxyFetch('https://rsshub.example.com/feed')).resolves.toMatchObject({ status: 200 })
    })

    it('reject response exceeding max bytes and non-ok status', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('0123456789', {
            status: 200,
            headers: { 'content-type': 'text/plain' },
        })))
        await expect(proxyFetch('https://rsshub.example.com/feed', { maxBytes: 4 })).rejects.toThrow('exceeds the limit')

        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('fail', { status: 502 })))
        await expect(proxyFetch('https://rsshub.example.com/feed')).rejects.toThrow('Upstream request failed with status 502')
    })

    it('detect private hostnames', () => {
        expect(isPrivateHostname('localhost')).toBe(true)
        expect(isPrivateHostname('127.0.0.1')).toBe(true)
        expect(isPrivateHostname('10.1.2.3')).toBe(true)
        expect(isPrivateHostname('192.168.1.2')).toBe(true)
        expect(isPrivateHostname('::1')).toBe(true)
        expect(isPrivateHostname('rsshub.example.com')).toBe(false)
    })
})
