import multer from "multer";
import fs from "fs";

fs.mkdirSync("uploads", {recursive:true})

const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
        cb(null,"uploads/")
    },
    filename:(req,file,cb)=>{
        cb(null,Date.now()+"-"+file.originalname)
    }
})

const upload=multer({
    storage:storage,

    fileFilter:(req,file,cb)=>{
        let extension=['.jpeg','.png','.jpg']
        let f_name=file.originalname
        let ext=f_name.slice(f_name.lastIndexOf('.'))

        if(extension.includes(ext)){
            cb(null,true)
        }
        else{
            cb(new Error("Only images are allowed"),false)
        }
    }
})

export default upload