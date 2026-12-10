import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    Name: String,
    courses: [String],
    age: {
        type: Number,
        min: 10,
        required: true
    },
    address: {
        pin: Number,
        street: String
    },
    phone: {
        type: String,
        unique: true
    },
    file: String
})

export const user = mongoose.model('User',userSchema)