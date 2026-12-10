import React, {useState,useEffect} from "react"
import axios from "axios"

function StudentList(){

    const [students,setStudents] = useState([])

    const getStudents = async()=>{
        try{
            let result = await axios.get(
                "http://localhost:5000/students",
                {withCredentials:true}
            )

            setStudents(result.data)
        }
        catch(err){
            alert(err.response?.data || err.message)
        }
    }

    useEffect(()=>{
        getStudents()
    },[])

    return(
        <div>
            <h1>Student List</h1>

            <table border="1">
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                    </tr>
                </thead>

                <tbody>
                    {students.map((s,i)=>(
                        <tr key={s._id}>
                            <td>{i+1}</td>
                            <td>{s.name}</td>
                            <td>{s.email}</td>
                            <td>{s.role}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default StudentList