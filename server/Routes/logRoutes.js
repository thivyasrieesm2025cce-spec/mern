import express from 'express'

import { getLogs } from '../Controller/logController.js'

import { verify } from '../Controller/middlewares/verify.js'

const router = express.Router()

router.get('/', verify, (req, res, next) => {

    if (req.user.role !== 'admin') {

        return res.status(403).json({
            message: "Admin access required"
        })
    }

    next()

}, getLogs)

export default router