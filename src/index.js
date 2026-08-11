import dotenv from "dotenv";
import app from "./app.js";
import { DB_NAME } from "./constants.js";
import connectDB from "./db/index.js";

dotenv.config({
    path:'./.env'
})

connectDB()
.then(()=>{
    app.listen(process.env.PORT||8000,()=>{
        console.log(`Server is running at port:${process.env.PORT}`);
    })
})
.catch((err)=>{
    console.log("MongoDB Connection failed! ! !",err);
})



























/*

const app=express();
async function connectDB() {
    try{
       await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
       app.on("error",()=>{                                       //callback
        console.log("ERR:",error);
        throw error;
       })
       app.listen(process.env.PORT,()=>{
        console.log(`App is listening on port ${process.env.PORT}`);
       })
    }
    catch(error){
        console.log("Error:",error);
        throw error;
    }
}
connectDB();



//promises

// mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`).then(()=>{
//     console.log("Database connected successfully");
// })
// .catch((error)=>{
//     console.log(error.message);
// });
*/