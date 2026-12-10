import express from 'express'
import {adduser,users,singleuser,updateuser,deleteuser} from '../Controller/users.js'
import upload from '../upload/addfile.js'

let route=express.Router()

route.post('/users',upload.single('file'),adduser)
route.get('/users',users)
route.get('/users/:id',singleuser)
route.put('/users/:id',upload.single('file'),updateuser)
route.delete('/users/:id',deleteuser)

export default route