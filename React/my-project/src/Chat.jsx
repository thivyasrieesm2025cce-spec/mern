import React, { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import './App.css'

const socket = io('http://localhost:5000', {
    autoConnect: false,
    withCredentials: true
})

const api = axios.create({
    baseURL: 'http://localhost:5000',
    withCredentials: true
})

function Chat() {

    const [user, setUser] = useState(null)
    const [receiver, setReceiver] = useState('')
    const [message, setMessage] = useState('')
    const [messages, setMessages] = useState([])
    const [connected, setConnected] = useState(false)
    const [connectedUsers, setConnectedUsers] = useState([])
    const [error, setError] = useState('')

    const navigate = useNavigate()

    useEffect(() => {

        let active = true

        const getProfile = async () => {

            try {

                const res = await api.get('/api/auth/profile')

                if (!active) return

                setUser(res.data)

                socket.connect()

            } catch (err) {

                if (active) {
                    navigate('/login', { replace: true })
                }
            }
        }

        const onConnect = () => {
            setConnected(true)
            setError('')
        }

        const onDisconnect = () => {
            setConnected(false)
        }

        const onUsers = (users) => {
            setConnectedUsers(users)
        }

        const onMessage = (data) => {
            setMessages(prev => [...prev, data])
            setError('')
        }

        const onError = (msg) => {

            setError(msg)

            if (msg === 'Session expired') {
                navigate('/login', { replace: true })
            }
        }

        const onConnectError = (err) => {
            setConnected(false)
            setError(err.message)
        }

        socket.on('connect', onConnect)
        socket.on('disconnect', onDisconnect)
        socket.on('connectedUsers', onUsers)
        socket.on('privateMessage', onMessage)
        socket.on('errorMessage', onError)
        socket.on('connect_error', onConnectError)

        getProfile()

        return () => {

            active = false

            socket.off('connect', onConnect)
            socket.off('disconnect', onDisconnect)
            socket.off('connectedUsers', onUsers)
            socket.off('privateMessage', onMessage)
            socket.off('errorMessage', onError)
            socket.off('connect_error', onConnectError)

            socket.disconnect()
        }

    }, [navigate])

    // SEND PRIVATE MESSAGE

    const sendMessage = (e) => {

        e.preventDefault()

        setError('')

        if (!receiver.trim() || !message.trim()) {

            setError('Enter receiver and message')
            return
        }

        if (!connected) {

            setError('You are offline')
            return
        }

        const receiverValue = receiver.trim().toLowerCase()

        const matches = connectedUsers.filter(u =>
            u.email.toLowerCase() === receiverValue ||
            u.name.toLowerCase() === receiverValue
        )

        const exactEmail = matches.find(u =>
            u.email.toLowerCase() === receiverValue
        )

        if (!exactEmail && matches.length > 1) {

            setError('Multiple users found. Enter email instead')
            return
        }

        const receiverUser = exactEmail || matches[0]

        if (!receiverUser || !receiverUser.online) {

            setError(`${receiverUser?.name || receiver} is offline`)
            return
        }

        socket.emit('privateMessage', {

            receiver: receiverUser.email,
            message: message.trim()

        })

        setMessage('')
    }

    // LOGOUT

    const logout = async () => {

        try {

            await api.post('/api/chat/disconnect')

            socket.disconnect()

            navigate('/login', { replace: true })

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Logout failed'
            )
        }
    }

    // ONLINE AND OFFLINE COUNTS

    const onlineCount = connectedUsers.filter(
        u => u.online
    ).length

    const offlineCount = connectedUsers.filter(
        u => !u.online
    ).length

    // SENT AND RECEIVED MESSAGES

    const sentMessages = messages.filter(
        msg => msg.sender === user?.email
    )

    const receivedMessages = messages.filter(
        msg => msg.receiver === user?.email &&
            msg.sender !== user?.email
    )

    const getName = (email) => {

        const found = connectedUsers.find(
            u => u.email === email
        )

        return found?.name || email
    }

    return (

        <div className="chat-page">

            <div className="chat-container">

                <div className="chat-header">

                    <h1>Private Chat</h1>

                    <button
                        className="logout-btn"
                        onClick={logout}
                    >
                        Logout
                    </button>

                </div>

                <p className="username">
                    Welcome, {user?.name || 'User'}
                </p>

                <p className={
                    connected
                        ? 'connected'
                        : 'disconnected'
                }>
                    {connected ? 'Connected' : 'Disconnected'}
                </p>

                {user?.role === 'admin' && (

                    <Link
                        to="/logs"
                        className="logger-link"
                    >
                        API Logger Dashboard
                    </Link>

                )}

                <div className="online-container">

                    <div className="online-header">

                        <h3>Connected Users</h3>

                        <div className="status-count">

                            <span className="online-count">
                                Online: {onlineCount}
                            </span>

                            <span className="offline-count">
                                Offline: {offlineCount}
                            </span>

                        </div>

                    </div>

                    {connectedUsers.length === 0 && (
                        <p>No users connected</p>
                    )}

                    {connectedUsers.map(u => (

                        <div
                            className="online-user"
                            key={u.email}
                        >

                            <span>

                                <span className={
                                    u.online
                                        ? 'green-dot'
                                        : 'red-dot'
                                } />

                                {u.name}

                                {u.email === user?.email &&
                                    ' (You)'}

                            </span>

                            <span className={
                                u.online
                                    ? 'online-status'
                                    : 'offline-status'
                            }>

                                {u.online
                                    ? 'Online'
                                    : 'Offline'}

                            </span>

                        </div>

                    ))}

                </div>

                <form onSubmit={sendMessage}>

                    <input
                        className="receiver-input"
                        type="text"
                        placeholder="Enter receiver name or email"
                        value={receiver}
                        onChange={(e) => {
                            setReceiver(e.target.value)
                            setError('')
                        }}
                        required
                    />

                    <div className="message-row">

                        <input
                            type="text"
                            placeholder="Enter message"
                            value={message}
                            onChange={(e) =>
                                setMessage(e.target.value)
                            }
                            required
                        />

                        <button type="submit">
                            Send
                        </button>

                    </div>

                </form>

                {error && (

                    <p className="error-message">
                        {error}
                    </p>

                )}

                <div className="messages-container">

                    <div className="sent-section">

                        <h3>Sent Messages</h3>

                        {sentMessages.length === 0 && (

                            <p className="empty-message">
                                No sent messages
                            </p>

                        )}

                        {sentMessages.map((msg, index) => (

                            <div
                                className="sent-message"
                                key={index}
                            >

                                <strong>
                                    To: {getName(msg.receiver)}
                                </strong>

                                <p>{msg.message}</p>

                                <small>{msg.time}</small>

                            </div>

                        ))}

                    </div>

                    <div className="received-section">

                        <h3>Received Messages</h3>

                        {receivedMessages.length === 0 && (

                            <p className="empty-message">
                                No received messages
                            </p>

                        )}

                        {receivedMessages.map((msg, index) => (

                            <div
                                className="received-message"
                                key={index}
                            >

                                <strong>
                                    From: {getName(msg.sender)}
                                </strong>

                                <p>{msg.message}</p>

                                <small>{msg.time}</small>

                            </div>

                        ))}

                    </div>

                </div>

            </div>

        </div>
    )
}

export default Chat