import React, {useState,useEffect} from "react"
import {Link,useNavigate} from "react-router-dom"
import axios from "axios"

function Navbar(){

    const [role,setRole] = useState("")
    const navigate = useNavigate()

    const getRole = async()=>{
        try{
            let result = await axios.get(
                "http://localhost:5000/profile",
                {withCredentials:true}
            )

            setRole(result.data.role)
        }
        catch(err){
            console.log(err)
        }
    }

    useEffect(()=>{
        getRole()
    },[])

    const logout = async()=>{
        try{
            let result = await axios.post(
                "http://localhost:5000/logout",
                {},
                {withCredentials:true}
            )

            alert(result.data.message)

            navigate("/login",{replace:true})
        }
        catch(err){
            alert(err.message)
        }
    }

    return(
        <nav className="navbar">

            <h2>Student Management System</h2>

            <Link to="/home">Home</Link>

            <Link to="/profile">Profile</Link>

            {role === "admin" && (
                <>
                    <Link to="/admin">Admin</Link>
                    <Link to="/students">Student List</Link>
                </>
            )}

            <button className="logout-btn" onClick={logout}>
                Logout
            </button>

        </nav>
    )
}

export default Navbar