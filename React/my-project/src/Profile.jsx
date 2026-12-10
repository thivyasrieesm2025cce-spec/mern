import React, {useState,useEffect} from "react"
import axios from "axios"

function Profile(){

    const [user,setUser] = useState(null)

    const getProfile = async()=>{
        try{
            let result = await axios.get(
                "http://localhost:5000/profile",
                {withCredentials:true}
            )

            setUser(result.data)
        }
        catch(err){
            alert(err.response?.data?.message || err.message)
        }
    }

    useEffect(()=>{
        getProfile()
    },[])

    return(
        <div className="container">
            <div className="profile">

                <h1>My Profile</h1>

                {user && (
                    <div>
                        <p>Name: {user.name}</p>
                        <p>Email: {user.email}</p>
                        <p>Role: {user.role}</p>
                    </div>
                )}

            </div>
        </div>
    )
}

export default Profile