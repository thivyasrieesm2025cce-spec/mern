import mongoose from 'mongoose'
import dns from 'node:dns'
import dotenv from 'dotenv'

dotenv.config()

dns.setServers(['8.8.8.8', '8.8.4.4'])

export const connection = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI, {
            family: 4
        })

        console.log("MongoDB Connected Successfully")

    } catch (err) {

        console.log("MongoDB Connection Error:", err.message)

        throw err
    }
}