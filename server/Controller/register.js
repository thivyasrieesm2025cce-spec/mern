import { Register } from "../Routes/model/Register.js"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"

// Register
export const register = async (req, res) => {

    try {

        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        let user = await Register.findOne({ email })

        if (user) {
            return res.status(400).json({
                message: "User already exists"
            })
        }

        let pass = await bcrypt.hash(password, 10)

        await Register.create({
            name,
            email,
            password: pass,
            role: "student"
        })

        res.status(201).json({
            message: "User registered successfully"
        })

    } catch (err) {

        res.status(500).json({
            message: "Registration failed"
        })
    }
}

// Login
export const login = async (req, res) => {

    try {

        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        let user = await Register.findOne({ email })

        if (!user) {
            return res.status(400).json({
                message: "Email or password is incorrect"
            })
        }

        let match = await bcrypt.compare(
            password, user.password
        )

        if (!match) {
            return res.status(400).json({
                message: "Email or password is incorrect"
            })
        }

        let token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        )

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 60 * 60 * 1000
        })

        res.status(200).json({
            message: "Login successful",
            role: user.role
        })

    } catch (err) {

        res.status(500).json({
            message: "Login failed"
        })
    }
}

// Profile
export const profile = async (req, res) => {

    try {

        let user = await Register.findById(
            req.user.id
        ).select("-password")

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        res.status(200).json(user)

    } catch (err) {

        res.status(500).json({
            message: "Unable to fetch profile"
        })
    }
}

// Logout
export const logout = (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax"
    })

    res.status(200).json({
        message: "Logout successful"
    })
}