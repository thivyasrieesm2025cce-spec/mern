export const rolebase = (...roles)=>{
    return (req,res,next)=>{
        let role = req.user.role

        if(roles.includes(role)){
            next()
        }
        else{
            return res.status(403).send("Not allowed")
        }
    }
}