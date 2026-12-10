let Students = [
    {id: 1, name: 'Thivya'},
    {id: 2, name: 'SECE'},
    {id: 3, name: 'Harshetha'}
]
export const getStudents = (req,res)=>{
    res.send(Students)
}
export const patchwork = (req,res)=>{
    let us = Students.map(s=>s.id==req.params.id?{...s,...req.body}:s)
    Students = us
    res.send(Students)
}

export function update(req,res){
    let id = req.params.id
    let us = Students.map(s=>s.id==id?req.body:s)
    Students = us
    res.send(Students)
} 