import { Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { ErrorHandler, NotFoundHandler } from 'hono/types'
import { ContentfulStatusCode } from 'hono/utils/http-status'
import { __DEV__ } from '@/env'
import logger, { sanitizeLogLine } from '@/middlewares/logger'

export const errorhandler: ErrorHandler = (error: Error, c: Context) => {
    const isHttpException = error instanceof HTTPException
    const detail = error.stack || error.message || String(error)
    // 只有开发环境向客户端返回堆栈；未设置 NODE_ENV 时按生产处理，避免泄露内部路径
    let message = 'Internal Server Error'
    if (isHttpException) {
        message = error.message || 'Request failed'
    } else if (__DEV__) {
        message = detail
    }
    let status = 500
    if (isHttpException) {
        const response = (error as HTTPException).getResponse()
        status = response.status
    }
    const method = c.req.method
    const requestPath = sanitizeLogLine(c.req.path)
    // 服务端日志保留完整错误信息，客户端只看到安全文案；预期内的 HTTPException 不打印堆栈
    const logDetail = isHttpException ? (error.message || 'Request failed') : detail
    logger.error(`Error in ${method} ${requestPath}: \n${sanitizeLogLine(logDetail)}`)
    const responseStatus = [101, 204, 205, 304].includes(status) ? 500 : status as ContentfulStatusCode
    return c.json({
        status,
        message,
    }, responseStatus)
}

export const notFoundHandler: NotFoundHandler = (c: Context) => {
    const method = c.req.method
    const requestPath = sanitizeLogLine(c.req.path)
    const message = `Cannot ${method} ${requestPath}`
    logger.warn(message)
    return c.json({
        status: 404,
        message,
    }, 404)
}
