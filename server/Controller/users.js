import {user as User} from '../Routes/model/usersSchema.js'
import cloudinary from '../upload/cloudinary.js'

// Create User
export const adduser=async(req,res)=>{

    let imageUrl=""

    if(req.file){
        let result=await cloudinary.uploader.upload(req.file.path)

        imageUrl=result.secure_url
    }

    let user=await User.insertOne({
        ...req.body,
        file:imageUrl
    })

    res.send(user)
}

// All Users
export const users=async(req,res)=>{
    let user=await User.find()
    res.send(user)
}

// Single User
export const singleuser=async(req,res)=>{
    let user=await User.findById(req.params.id)
    res.send(user)
}

// Update User
export const updateuser=async(req,res)=>{

    let data={...req.body}

    if(req.file){
        data.file=req.file.filename
    }

    let user=await User.findByIdAndUpdate(
        req.params.id,
        data,
        {new:true,runValidators:true}
    )

    res.send(user)
}

// Delete User
export const deleteuser=async(req,res)=>{
    let user=await User.findByIdAndDelete(req.params.id)
    res.send(user)
}