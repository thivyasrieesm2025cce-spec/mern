import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import jwt from 'jsonwebtoken'

import { connection } from './upload/db.js'
import { Register } from './Routes/model/Register.js'

import userRoutes from './Routes/userlogin.js'
import chatRoutes from './Routes/chatRoutes.js'
import logRoutes from './Routes/logRoutes.js'

import logger from './logger.js'
import apiLogger from './Controller/middlewares/apiLogger.js'

dotenv.config()

const app = express()

const FRONTEND_URL = "http://localhost:5173"

// MIDDLEWARE

app.use(apiLogger)

app.use(cors({
    origin: FRONTEND_URL,
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())

// SOCKET.IO SETUP

const server = createServer(app)

const io = new Server(server, {

    cors: {
        origin: FRONTEND_URL,
        methods: ["GET", "POST"],
        credentials: true
    }

})

io.engine.use(cookieParser())

const users = new Map()

// ONLINE AND OFFLINE USERS

const getUsers = () => {

    return Array.from(users, ([email, data]) => ({

        name: data.name,
        email: email,
        online: data.online

    }))
}

const updateUsers = () => {

    io.emit('connectedUsers', getUsers())

}

// SHARE VARIABLES WITH CONTROLLERS

app.locals.chatUsers = users
app.locals.io = io
app.locals.updateUsers = updateUsers

// API ROUTES

app.use('/api/auth', userRoutes)

app.use('/api/users', chatRoutes)

app.use('/api/logs', logRoutes)

app.get('/', (req, res) => {

    res.send("Private Chat Backend is Running")

})

// LOGOUT API

app.post('/api/chat/disconnect', async (req, res) => {

    try {

        const token = req.cookies.token

        if (!token) {

            return res.status(401).json({
                message: "Please login first"
            })
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        const user = users.get(decoded.email)

        if (user && user.online) {

            const socket = io.sockets.sockets.get(
                user.socketId
            )

            if (socket?.request.cookies?.token === token) {
                socket.disconnect(true)
            }
        }

        res.clearCookie("token", {
            httpOnly: true,
            sameSite: "lax"
        })

        logger.info("User logged out from chat")

        res.status(200).json({
            message: "Logout successful"
        })

    } catch (err) {

        res.status(401).json({
            message: "Invalid or expired token"
        })
    }
})

// SOCKET JWT AUTHENTICATION

io.use(async (socket, next) => {

    try {

        const token = socket.request.cookies?.token

        if (!token) {

            logger.warn(
                "Socket connection rejected: No token"
            )

            return next(
                new Error("Please login first")
            )
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        const user = await Register.findById(
            decoded.id
        ).select("-password")

        if (!user) {

            return next(
                new Error("User not found")
            )
        }

        socket.data.userId = user.email
        socket.data.name = user.name
        socket.data.expiresAt = decoded.exp * 1000

        next()

    } catch (err) {

        logger.warn("Socket authentication failed")

        next(
            new Error("Invalid or expired token")
        )
    }
})

// SOCKET CONNECTION

io.on('connection', (socket) => {

    const userId = socket.data.userId

    const existingUser = users.get(userId)

    if (existingUser?.online) {

        const oldSocket = io.sockets.sockets.get(
            existingUser.socketId
        )

        oldSocket?.disconnect(true)
    }

    users.set(userId, {

        name: socket.data.name,
        socketId: socket.id,
        online: true

    })

    logger.info("Authenticated user connected")

    socket.emit('registered', userId)

    updateUsers()

    // SESSION EXPIRY

    const expiryTimer = setTimeout(() => {

        socket.emit(
            'errorMessage',
            'Session expired'
        )

        socket.disconnect(true)

    }, Math.max(
        0,
        socket.data.expiresAt - Date.now()
    ))

    // PRIVATE MESSAGING

    socket.on('privateMessage', (data) => {

        if (Date.now() >= socket.data.expiresAt) {

            socket.emit(
                'errorMessage',
                'Session expired'
            )

            socket.disconnect(true)

            return
        }

        if (
            !data ||
            typeof data.receiver !== 'string' ||
            typeof data.message !== 'string'
        ) {

            return
        }

        const sender = socket.data.userId

        const receiver = data.receiver
            .trim()
            .toLowerCase()

        const message = data.message.trim()

        if (!receiver || !message) {

            return
        }

        const receiverUser = users.get(receiver)

        if (!receiverUser || !receiverUser.online) {

            socket.emit(
                'errorMessage',
                `${receiverUser?.name || receiver} is offline`
            )

            logger.warn(
                "Message delivery failed: Receiver offline"
            )

            return
        }

        const messageData = {

            sender,
            receiver,
            message,
            time: new Date().toLocaleTimeString()

        }

        io.to(receiverUser.socketId).emit(
            'privateMessage',
            messageData
        )

        if (receiverUser.socketId !== socket.id) {

            socket.emit(
                'privateMessage',
                messageData
            )
        }

        logger.info("Private message delivered")

    })

    // USER DISCONNECTION

    socket.on('disconnect', () => {

        clearTimeout(expiryTimer)

        const user = users.get(userId)

        if (user && user.socketId === socket.id) {

            users.set(userId, {

                name: socket.data.name,
                socketId: null,
                online: false

            })
        }

        logger.info("User disconnected")

        updateUsers()

    })

})

// INVALID API

app.use((req, res) => {

    res.status(404).json({
        message: "API not found"
    })

})

// ERROR HANDLING

app.use((err, req, res, next) => {

    if (res.headersSent) {
        return next(err)
    }

    res.status(err.status === 400 ? 400 : 500).json({
        message: err.status === 400
            ? "Invalid request"
            : "Internal server error"
    })

})

// SERVER START

const PORT = process.env.PORT || 5000

connection()

    .then(() => {

        logger.info(
            "MongoDB Connected Successfully"
        )

        server.listen(PORT, () => {

            logger.info(
                `Server running on port ${PORT}`
            )

        })

    })

    .catch(() => {

        logger.error("Server startup failed")

        process.exit(1)

    })