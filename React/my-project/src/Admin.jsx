import React, {useState,useEffect} from "react"
import axios from "axios"

function Admin(){

    const [message,setMessage] = useState("")

    const getAdmin = async()=>{
        try{
            let result = await axios.get(
                "http://localhost:5000/admin",
                {withCredentials:true}
            )

            setMessage(result.data)
        }
        catch(err){
            alert(err.response?.data || err.message)
        }
    }

    useEffect(()=>{
        getAdmin()
    },[])

    return(
        <div>
            <h1>Admin Dashboard</h1>
            <h2>{message}</h2>
            <p>You can manage student details.</p>
        </div>
    )
}

export default Admin