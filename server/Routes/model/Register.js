import mongoose from "mongoose"

const registerSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["admin", "student"],
        default: "student"
    }

}, { timestamps: true })

export const Register = mongoose.model(
    "Register", registerSchema
)