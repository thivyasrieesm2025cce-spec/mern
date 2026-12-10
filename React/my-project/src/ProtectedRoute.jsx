import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { Navigate } from 'react-router-dom'

function ProtectedRoute({ children }) {

    const [authenticated, setAuthenticated] = useState(null)

    useEffect(() => {

        const checkAuth = async () => {

            try {

                const res = await axios.get(
                    'http://localhost:5000/api/auth/profile',
                    { withCredentials: true }
                )

                console.log("Authentication:", res.data)

                setAuthenticated(true)

            } catch (err) {

                console.log(
                    "Authentication Error:",
                    err.response?.data
                )

                setAuthenticated(false)
            }
        }

        checkAuth()

    }, [])

    if (authenticated === null) {
        return <h3>Loading...</h3>
    }

    if (authenticated === false) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute