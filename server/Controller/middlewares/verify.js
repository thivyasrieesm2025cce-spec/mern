import jwt from 'jsonwebtoken'
import { Register } from '../../Routes/model/Register.js'

export const verify = async (req, res, next) => {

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

        const user = await Register.findById(decoded.id)
            .select('-password')

        if (!user) {

            return res.status(401).json({
                message: "User not found"
            })
        }

        req.user = {
            id: user._id,
            email: user.email,
            role: user.role
        }

        next()

    } catch (err) {

        res.status(401).json({
            message: "Invalid or expired token"
        })
    }
}