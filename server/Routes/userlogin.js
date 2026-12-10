import express from "express"
import {register,login,profile,logout} from "../Controller/register.js"
import {verify} from "../Controller/middlewares/verify.js"
import {rolebase} from "../Controller/middlewares/rolebase.js"
import {Register} from "./model/Register.js"

let route = express.Router()

route.post('/logout',logout)
route.post('/register',register)
route.post('/login',login)
route.get('/home',verify,rolebase('admin','student'),(req,res)=>{
    res.send("Welcome to Home Page")
})
route.get('/profile',verify,rolebase('admin','student'),profile)
route.get('/admin',verify,rolebase('admin'),(req,res)=>{
    res.send("Welcome to Admin Page")
})
route.get('/students',verify,rolebase('admin'),async(req,res)=>{
    let students = await Register.find({role:"student"}).select("-password")
    res.send(students)
})

export default route