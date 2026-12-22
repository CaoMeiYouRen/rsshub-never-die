import { describe, expect, it } from 'vitest'
import { constantTimeEqual, createAuthCode, parseNodeUrls, randomPick, weightedRandomPick } from './helper'

describe('helper', () => {
    it('generate deterministic auth code from path and key', () => {
        const code = createAuthCode('/github/activity/CaoMeiYouRen', 'secret')
        expect(code).toMatch(/^[0-9a-f]{64}$/)
        expect(createAuthCode('/github/activity/CaoMeiYouRen', 'secret')).toBe(code)
        expect(createAuthCode('/other', 'secret')).not.toBe(code)
    })

    it('compare secrets with constant time helper', () => {
        expect(constantTimeEqual('abc', 'abc')).toBe(true)
        expect(constantTimeEqual('abc', 'abd')).toBe(false)
        expect(constantTimeEqual('abc', 'abcd')).toBe(false)
    })

    it('parse node urls with weights and deduplicate entries', () => {
        const nodes = parseNodeUrls('https://a.example.com|weight=3, https://b.example.com, https://a.example.com|weight=5')
        expect(nodes).toEqual([
            { url: 'https://a.example.com', weight: 3 },
            { url: 'https://b.example.com', weight: 1 },
        ])
    })

    it('ignore empty entries and legacy markers', () => {
        expect(parseNodeUrls(' , https://a.example.com|priority, https://b.example.com|backup ')).toEqual([
            { url: 'https://a.example.com', weight: 1 },
            { url: 'https://b.example.com', weight: 1 },
        ])
        expect(parseNodeUrls('')).toEqual([])
    })

    it('pick requested count without duplicates', () => {
        const source = [1, 2, 3, 4]
        const picked = randomPick(source, 2)
        expect(picked).toHaveLength(2)
        expect(new Set(picked).size).toBe(2)
        expect(source).toEqual([1, 2, 3, 4])
    })

    it('pick weighted nodes without duplicates and respect count bounds', () => {
        const nodes = [
            { url: 'a', weight: 1 },
            { url: 'b', weight: 2 },
        ]
        expect(weightedRandomPick(nodes, 0)).toEqual([])
        expect(weightedRandomPick([], 2)).toEqual([])
        const picked = weightedRandomPick(nodes, 5)
        expect(picked).toHaveLength(2)
        expect(new Set(picked.map((node) => node.url)).size).toBe(2)
    })
})
