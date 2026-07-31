import dotenv from "dotenv";

import { DB_NAME } from "./constants.js";
import connectDB from "./db/index.js";

dotenv.config({
    path:'./env'
})

connectDB()



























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