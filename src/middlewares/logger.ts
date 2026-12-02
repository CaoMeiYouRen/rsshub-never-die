import path from 'path'
// import * as winston from 'winston'
// import DailyRotateFile from 'winston-daily-rotate-file'
import type { MiddlewareHandler } from 'hono'
import { getRuntimeKey } from 'hono/adapter'
import { LOG_LEVEL, LOGFILES } from '@/env'

async function createLogger() {
    const runtimeKey = getRuntimeKey()
    if (process.env.RUNTIME_KEY === 'cloudflare-workers' || runtimeKey === 'workerd') {
        return console
    }
    const logDir = path.resolve('logs')
    const winston = await import('winston')
    const DailyRotateFile = (await import('winston-daily-rotate-file')).default

    const format = winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSSZ' }),
        winston.format.printf((info: any) => `[${info.timestamp}] ${info.level}: ${info.message}`),
    )

    const dailyRotateFileOption = {
        dirname: logDir,
        datePattern: 'YYYY-MM-DD',
        zippedArchive: false,
        maxSize: '20m',
        maxFiles: '31d',
        format,
        auditFile: path.join(logDir, '.audit.json'),
    }
    type DailyRotateFileInstance = InstanceType<typeof DailyRotateFile>
    const fileTransports: DailyRotateFileInstance[] = []
    const exceptionHandlers: DailyRotateFileInstance[] = []
    const rejectionHandlers: DailyRotateFileInstance[] = []
    if (LOGFILES) {
        fileTransports.push(
            new DailyRotateFile({
                ...dailyRotateFileOption,
                filename: '%DATE%.log',
            }),
            new DailyRotateFile({
                ...dailyRotateFileOption,
                level: 'error',
                filename: '%DATE%.errors.log',
            }),
        )
        exceptionHandlers.push(new DailyRotateFile({
            ...dailyRotateFileOption,
            level: 'error',
            filename: '%DATE%.errors.log',
        }))
        rejectionHandlers.push(new DailyRotateFile({
            ...dailyRotateFileOption,
            level: 'error',
            filename: '%DATE%.errors.log',
        }))
    }
    const winstonLogger = winston.createLogger({
        level: LOG_LEVEL,
        exitOnError: false,
        transports: [
            new winston.transports.Console({
                format: winston.format.combine(
                    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
                    winston.format.ms(),
                    winston.format.printf((info) => {
                        const infoLevel = winston.format.colorize().colorize(info.level, `[${info.timestamp}] ${info.level}`)
                        return `${infoLevel}: ${info.message}`
                    }),
                ),
            }),
            ...fileTransports,
        ],
        exceptionHandlers,
        rejectionHandlers,
    })
    return winstonLogger
}

const logger = await createLogger()

/**
 * 去除日志中的换行，避免请求路径伪造日志行
 */
export function sanitizeLogLine(value: string) {
    return value.replace(/[\r\n\u2028\u2029]+/g, ' ')
}

/**
 * 只记录路径，不记录查询串，避免 authKey / authCode 落到日志
 */
export const loggerMiddleware: MiddlewareHandler = async (c, next) => {
    const method = c.req.method
    const requestPath = sanitizeLogLine(c.req.path)
    logger.info(`<-- ${method} ${requestPath}`)
    const start = Date.now()
    await next()
    logger.info(`--> ${method} ${requestPath} ${c.res.status} ${Date.now() - start}ms`)
}

export default logger
