const express=require('express');
require('dotenv').config();
const app=express();
const port=process.env.PORT||3000;

app.get('/',(req,res)=>{
    res.send('Hello World');
});
app.get('/api/jokes',(req,res)=>{
    const jokes=[
        {
            id:1,
            title:'A joke',
            content:'This is joke'
        },
        {
            id:2,
            title:'A Another joke',
            content:'This is Another joke'
        },
        {
            id:3,
            title:'A different joke',
            content:'This is different joke'
        },

    ];
    res.send(jokes);
});

app.listen(port,()=>{
    console.log(`App listening on port ${port}`);
});

