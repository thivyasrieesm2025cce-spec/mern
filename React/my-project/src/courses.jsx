import React from "react"
import Projects from "./projects"

function courses(props)
{
    return(
        <div>
            <Projects courses={props.courses}/>
        </div>
    )
}

export default courses