import express from 'express'

import {
    getUsers,
    getOnlineUsers,
    getOfflineUsers,
    updateProfile,
    deleteAccount
} from '../Controller/chatController.js'

import { verify } from '../Controller/middlewares/verify.js'

const router = express.Router()

router.get('/', verify, getUsers)

router.get('/online', verify, getOnlineUsers)

router.get('/offline', verify, getOfflineUsers)

router.put('/profile', verify, updateProfile)

router.delete('/account', verify, deleteAccount)

export default router