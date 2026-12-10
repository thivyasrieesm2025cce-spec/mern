import logger from '../../logger.js'

const apiLogger = (req, res, next) => {

    const start = Date.now()

    res.on('finish', () => {

        const duration = Date.now() - start

        const message =
            `${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`

        if (res.statusCode >= 400) {

            logger.error(message)

        } else {

            logger.info(message)
        }
    })

    next()
}

export default apiLogger