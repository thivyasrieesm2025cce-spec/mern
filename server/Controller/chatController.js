import { Register } from '../Routes/model/Register.js'

export const getUsers = async (req, res) => {
    try {
        const users = await Register.find()
            .select('name email')

        res.status(200).json(users)

    } catch (err) {
        res.status(500).json({
            message: "Unable to fetch users"
        })
    }
}

export const getOnlineUsers = async (req, res) => {
    try {
        const connectedUsers = req.app.locals.chatUsers

        const users = await Register.find()
            .select('name email')

        const onlineUsers = users.filter(user =>
            connectedUsers.get(user.email)?.online === true
        )

        res.status(200).json(onlineUsers)

    } catch (err) {
        res.status(500).json({
            message: "Unable to fetch online users"
        })
    }
}

export const getOfflineUsers = async (req, res) => {
    try {
        const connectedUsers = req.app.locals.chatUsers

        const users = await Register.find()
            .select('name email')

        const offlineUsers = users.filter(user =>
            !connectedUsers.get(user.email)?.online
        )

        res.status(200).json(offlineUsers)

    } catch (err) {
        res.status(500).json({
            message: "Unable to fetch offline users"
        })
    }
}

export const updateProfile = async (req, res) => {
    try {
        const { name } = req.body

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                message: "Name is required"
            })
        }

        const user = await Register.findByIdAndUpdate(
            req.user.id,
            { name: name.trim() },
            { new: true, runValidators: true }
        ).select('-password')

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const connectedUsers = req.app.locals.chatUsers
        const connectedUser = connectedUsers.get(user.email)

        if (connectedUser) {
            connectedUser.name = user.name

            const socket = req.app.locals.io.sockets.sockets
                .get(connectedUser.socketId)

            if (socket) {
                socket.data.name = user.name
            }
        }

        req.app.locals.updateUsers()

        res.status(200).json({
            message: "Profile updated successfully",
            user
        })

    } catch (err) {
        res.status(500).json({
            message: "Profile update failed"
        })
    }
}

export const deleteAccount = async (req, res) => {
    try {
        const user = await Register.findByIdAndDelete(
            req.user.id
        )

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const connectedUsers = req.app.locals.chatUsers
        const connectedUser = connectedUsers.get(user.email)

        if (connectedUser?.online) {
            const socket = req.app.locals.io.sockets.sockets
                .get(connectedUser.socketId)

            socket?.disconnect(true)
        }

        connectedUsers.delete(user.email)

        req.app.locals.updateUsers()

        res.clearCookie('token', {
            httpOnly: true,
            sameSite: 'lax'
        })

        res.status(200).json({
            message: "Account deleted successfully"
        })

    } catch (err) {
        res.status(500).json({
            message: "Unable to delete account"
        })
    }
}