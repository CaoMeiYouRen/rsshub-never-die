import { Hono } from 'hono'
import { timeout } from 'hono/timeout'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { showRoutes } from 'hono/dev'
import { env } from 'hono/adapter'
import { bodyLimit } from 'hono/body-limit'
import { cache } from 'hono/cache'
import { __DEV__ } from './env'
import { loggerMiddleware } from './middlewares/logger'
import { errorhandler, notFoundHandler } from './middlewares/error'
import { Bindings } from './types'
import routes from './routes'

const app = new Hono<{ Bindings: Bindings }>()
app.use(loggerMiddleware)
app.use((c, next) => {
    const TIMEOUT = parseInt(env(c).TIMEOUT) || 60000
    return timeout(TIMEOUT)(c, next)
})
app.use((c, next) => {
    const MAX_BODY_SIZE = parseInt(env(c).MAX_BODY_SIZE) || 64 * 1024 // 默认 64KB，服务只代理 GET，请求体无需过大
    return bodyLimit({ maxSize: MAX_BODY_SIZE })(c, next)
})
app.use((c, next) => {
    const CACHE_MAX_AGE = parseInt(env(c).CACHE_MAX_AGE) || 300 // 默认 5 分钟缓存
    // 启用访问码时不缓存鉴权响应，避免共享缓存把内容返回给其他请求
    const cacheControl = env(c).AUTH_KEY ? 'private, no-store' : `max-age=${CACHE_MAX_AGE}`
    return cache({
        cacheName: 'rsshub-cache',
        cacheControl,
    })(c, next)
})

app.use(cors())
app.use(secureHeaders())

app.onError(errorhandler)
app.notFound(notFoundHandler)

// app.all('/', (c) => c.json({
//     message: 'Hello Hono!',
// }))

// app.all('/runtime', (c) => c.json({
//     runtime: getRuntimeKey(),
// }))

app.route('/', routes)

if (__DEV__) {
    showRoutes(app, {
        verbose: true,
    })
}

export default app
