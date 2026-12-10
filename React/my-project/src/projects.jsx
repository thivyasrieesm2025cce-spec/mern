import React from "react"

function Projects(courses)
{
    console.log("courses from projects", courses)

    return(
        <div>
            {courses.courses.map((course) => (
                <h2 key={course}>{course}</h2>
            ))}
        </div>
    )
}

export default Projects