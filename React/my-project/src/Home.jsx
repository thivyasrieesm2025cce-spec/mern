import React, {useState,useEffect} from "react"
import axios from "axios"
import {Link} from "react-router-dom"

function Home(){

    const [user,setUser] = useState(null)

    const getUser = async()=>{
        try{
            let result = await axios.get(
                "http://localhost:5000/profile",
                {withCredentials:true}
            )

            setUser(result.data)
        }
        catch(err){
            console.log(err)
        }
    }

    useEffect(()=>{
        getUser()
    },[])

    return(
        <div className="dashboard">

            <h1>Welcome {user?.name}!</h1>
            <p>Student Management Dashboard</p>

            <div className="dashboard-cards">

                <Link to="/profile" className="dashboard-card">
                    <h2>My Profile</h2>
                    <p>View your personal information</p>
                </Link>

                {user?.role === "admin" && (
                    <>
                        <Link to="/admin" className="dashboard-card">
                            <h2>Admin Panel</h2>
                            <p>Access administration panel</p>
                        </Link>

                        <Link to="/students" className="dashboard-card">
                            <h2>Student List</h2>
                            <p>View registered students</p>
                        </Link>
                    </>
                )}

            </div>
        </div>
    )
}

export default Home