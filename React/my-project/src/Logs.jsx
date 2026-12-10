import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import './Logs.css'

const api = axios.create({
    baseURL: 'http://localhost:5000',
    withCredentials: true
})

function Logs() {

    const [logs, setLogs] = useState([])
    const [type, setType] = useState('combined')
    const [response, setResponse] = useState('')
    const [status, setStatus] = useState('')
    const [error, setError] = useState('')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [autoRefresh, setAutoRefresh] = useState(false)

    // FETCH LOGS

    const fetchLogs = async () => {

        try {

            const res = await api.get(
                `/api/logs?type=${type}`
            )

            setLogs(res.data.logs)
            setError('')

        } catch (err) {

            setLogs([])

            setError(
                err.response?.data?.message ||
                'Unable to fetch logs'
            )
        }
    }

    // AUTOMATIC REFRESH

    useEffect(() => {

        fetchLogs()

        if (autoRefresh) {

            const timer = setInterval(fetchLogs, 5000)

            return () => clearInterval(timer)
        }

    }, [type, autoRefresh])

    // COMMON API CALL FUNCTION

    const callAPI = async (method, url, data) => {

        setResponse('')
        setStatus('')

        try {

            const res = await api({
                method,
                url,
                data
            })

            setStatus(res.status)

            setResponse(
                JSON.stringify(res.data, null, 2)
            )

        } catch (err) {

            setStatus(
                err.response?.status || 'Network Error'
            )

            setResponse(
                JSON.stringify(
                    err.response?.data || {
                        message: err.message
                    },
                    null,
                    2
                )
            )
        }

        setTimeout(fetchLogs, 500)
    }

    // DELETE ACCOUNT CONFIRMATION

    const deleteAccount = () => {

        const confirmDelete = window.confirm(
            'This will permanently delete your logged-in account. Continue?'
        )

        if (confirmDelete) {

            callAPI(
                'DELETE',
                '/api/users/account'
            )
        }
    }

    return (

        <div className="logger-page">

            <div className="logger-header">

                <h1>API Logger Dashboard</h1>

                <Link to="/chat">
                    Back to Chat
                </Link>

            </div>

            <div className="logger-stats">

                <div className="stat-card">
                    <h3>Total APIs</h3>
                    <h2>10</h2>
                </div>

                <div className="stat-card">
                    <h3>HTTP Methods</h3>
                    <h2>4</h2>
                </div>

                <div className="stat-card">
                    <h3>Displayed Logs</h3>
                    <h2>{logs.length}</h2>
                </div>

                <div className="stat-card">
                    <h3>Logger</h3>
                    <h2>Winston</h2>
                </div>

            </div>

            <div className="api-panel">

                <h2>API Testing</h2>

                <div className="api-inputs">

                    <input
                        type="text"
                        placeholder="Enter Name"
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                    />

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                    />

                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                    />

                </div>

                <div className="api-buttons">

                    <button
                        className="post-btn"
                        onClick={() => callAPI(
                            'POST',
                            '/api/auth/register',
                            { name, email, password }
                        )}
                    >
                        POST - Register
                    </button>

                    <button
                        className="post-btn"
                        onClick={() => callAPI(
                            'POST',
                            '/api/auth/login',
                            { email, password }
                        )}
                    >
                        POST - Login
                    </button>

                    <button
                        className="get-btn"
                        onClick={() => callAPI(
                            'GET',
                            '/api/auth/profile'
                        )}
                    >
                        GET - Profile
                    </button>

                    <button
                        className="post-btn"
                        onClick={() => callAPI(
                            'POST',
                            '/api/chat/disconnect'
                        )}
                    >
                        POST - Logout
                    </button>

                    <button
                        className="get-btn"
                        onClick={() => callAPI(
                            'GET',
                            '/api/users'
                        )}
                    >
                        GET - All Users
                    </button>

                    <button
                        className="get-btn"
                        onClick={() => callAPI(
                            'GET',
                            '/api/users/online'
                        )}
                    >
                        GET - Online Users
                    </button>

                    <button
                        className="get-btn"
                        onClick={() => callAPI(
                            'GET',
                            '/api/users/offline'
                        )}
                    >
                        GET - Offline Users
                    </button>

                    <button
                        className="put-btn"
                        onClick={() => callAPI(
                            'PUT',
                            '/api/users/profile',
                            { name }
                        )}
                    >
                        PUT - Update Profile
                    </button>

                    <button
                        className="delete-btn"
                        onClick={deleteAccount}
                    >
                        DELETE - Account
                    </button>

                    <button
                        className="get-btn"
                        onClick={() => callAPI(
                            'GET',
                            `/api/logs?type=${type}`
                        )}
                    >
                        GET - View Logs
                    </button>

                </div>

                <button
                    className="test-error-btn"
                    onClick={() => callAPI(
                        'GET',
                        '/api/invalid'
                    )}
                >
                    Generate Test Error (404)
                </button>

            </div>

            <div className="response-panel">

                <h2>API Response</h2>

                {status && (

                    <p className={
                        Number(status) >= 200 &&
                        Number(status) < 300
                            ? 'success-status'
                            : 'failed-status'
                    }>

                        Status: {status}

                    </p>

                )}

                <pre>
                    {response || 'No API called yet'}
                </pre>

            </div>

            <div className="logs-panel">

                <div className="logs-heading">

                    <h2>Winston Logs</h2>

                    <button
                        className="refresh-btn"
                        onClick={fetchLogs}
                    >
                        Refresh Logs
                    </button>

                </div>

                <div className="log-tabs">

                    <button
                        className={
                            type === 'combined'
                                ? 'active-tab'
                                : ''
                        }
                        onClick={() =>
                            setType('combined')
                        }
                    >
                        Combined Logs
                    </button>

                    <button
                        className={
                            type === 'error'
                                ? 'active-tab'
                                : ''
                        }
                        onClick={() =>
                            setType('error')
                        }
                    >
                        Error Logs
                    </button>

                </div>

                <label className="auto-refresh">

                    <input
                        type="checkbox"
                        checked={autoRefresh}
                        onChange={(e) =>
                            setAutoRefresh(e.target.checked)
                        }
                    />

                    Auto Refresh (5 seconds)

                </label>

                {error && (

                    <p className="logger-error">
                        {error}
                    </p>

                )}

                <div className="log-terminal">

                    {logs.length === 0 ? (

                        <p>No logs available</p>

                    ) : (

                        logs.map((log, index) => (

                            <div
                                key={index}
                                className={
                                    log.includes('[ERROR]')
                                        ? 'error-log'
                                        : log.includes('[WARN]')
                                            ? 'warn-log'
                                            : 'info-log'
                                }
                            >
                                {log}
                            </div>

                        ))

                    )}

                </div>

            </div>

        </div>
    )
}

export default Logs