import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate, Link } from 'react-router-dom'
import './Auth.css'

function Login() {

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    const navigate = useNavigate()

    const handleLogin = async (e) => {

        e.preventDefault()
        setError('')

        try {

            const res = await axios.post(
                'http://localhost:5000/api/auth/login',
                { email, password },
                { withCredentials: true }
            )

            console.log("Login Response:", res.data)

            const profile = await axios.get(
                'http://localhost:5000/api/auth/profile',
                { withCredentials: true }
            )

            console.log("Profile Response:", profile.data)

            navigate('/chat', { replace: true })

        } catch (err) {

            console.log("Login Error:", err.response?.data)

            setError(
                err.response?.data?.message ||
                'Unable to login'
            )
        }
    }

    return (

        <div className="auth-container">

            <div className="auth-card">

                <h1>Login</h1>

                <form onSubmit={handleLogin}>

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">
                        Login
                    </button>

                </form>

                {error && (
                    <p style={{
                        color: 'red',
                        textAlign: 'center'
                    }}>
                        {error}
                    </p>
                )}

                <p>
                    Don't have an account?{' '}
                    <Link to="/register">Register</Link>
                </p>

            </div>

        </div>
    )
}

export default Login