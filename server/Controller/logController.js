import fs from 'fs/promises'
import path from 'path'

export const getLogs = async (req, res) => {

    try {

        const type = req.query.type || 'combined'

        if (type !== 'combined' && type !== 'error') {

            return res.status(400).json({
                message: "Invalid log type"
            })
        }

        const fileName = type === 'error'
            ? 'error.log'
            : 'combined.log'

        const filePath = path.join(
            process.cwd(),
            'logs',
            fileName
        )

        let data

        try {

            data = await fs.readFile(filePath, 'utf8')

        } catch (err) {

            if (err.code === 'ENOENT') {

                return res.status(200).json({
                    type,
                    total: 0,
                    logs: []
                })
            }

            throw err
        }

        const logs = data
            .split('\n')
            .filter(line => line.trim() !== '')
            .slice(-200)
            .reverse()

        res.status(200).json({
            type,
            total: logs.length,
            logs
        })

    } catch (err) {

        res.status(500).json({
            message: "Unable to fetch logs"
        })
    }
}