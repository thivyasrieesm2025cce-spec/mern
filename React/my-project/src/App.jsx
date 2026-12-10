import React from 'react'

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom'

import Login from './Login'
import Register from './Register'
import Chat from './Chat'
import Logs from './Logs'
import ProtectedRoute from './ProtectedRoute'

import './App.css'

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/chat"
                    element={
                        <ProtectedRoute>
                            <Chat />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/logs"
                    element={
                        <ProtectedRoute>
                            <Logs />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>

        </BrowserRouter>
    )
}

export default App