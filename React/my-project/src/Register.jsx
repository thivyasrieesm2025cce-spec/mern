import React, { useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import './Auth.css'

function Register() {

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const navigate = useNavigate()

    const handleRegister = async (e) => {

        e.preventDefault()

        setError('')
        setSuccess('')

        try {

            const res = await axios.post(
                'http://localhost:5000/api/auth/register',
                { name, email, password },
                { withCredentials: true }
            )

            setSuccess(
                res.data.message ||
                'Registration successful'
            )

            setTimeout(() => {
                navigate('/login')
            }, 1500)

        } catch (err) {

            setError(
                err.response?.data?.message ||
                'Registration failed'
            )
        }
    }

    return (

        <div className="auth-container">

            <div className="auth-card">

                <h1>Private Chat</h1>

                <h2>Register</h2>

                <form onSubmit={handleRegister}>

                    <input
                        type="text"
                        placeholder="Enter Name"
                        value={name}
                        onChange={(e) =>
                            setName(e.target.value)
                        }
                        required
                    />

                    <input
                        type="email"
                        placeholder="Enter Email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />

                    <input
                        type="password"
                        placeholder="Enter Password"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        minLength={6}
                        required
                    />

                    <button type="submit">
                        Register
                    </button>

                </form>

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="success-message">
                        {success}
                    </p>
                )}

                <p>
                    Already have an account?{' '}
                    <Link to="/login">Login</Link>
                </p>

            </div>

        </div>
    )
}

export default Register