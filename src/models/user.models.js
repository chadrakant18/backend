import mongoose, { Schema } from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const userSchema=new mongoose.Schema(
    {
        username:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
            index:true
            
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            trim:true,
            
        },
        fullname:{
            type:String,
            required:true,
            trim:true,
            index:true
        },
        avatar:{
            type:String,//cloudinary url
            required:true
            
        },
        coverImage:{
            type:String,//cloudinary url
            
        },
        watchHistory:[//store array
            {
                type:Schema.Types.ObjectId,
                ref:"Video"
            }
        ],
        password:{
            type:String,
            required:[true,'Password is required']
        },
        refreshToken:{
            type:String
        }
    },
    {timestamps:true}
)

//preHook
//"save" before saving data encrypt it
userSchema.pre("save",async function (next){ //here for callback we cant use fucntion as just () because we want object reference so without function keyword it is not possible so we cant manipuate the data.
    if(!this.isModified("password"))return ;
    this.password= await bcrypt.hash(this.password,10);

});





// Every Mongoose schema has a methods object.

// Anything you add here becomes available on every document (instance) created from that schema.

// You're creating a custom function named isPasswordCorrect.
// Every user document will now have this function.
userSchema.methods.isPasswordCorrect=async function (password) {
    return await bcrypt.compare(password,this.password)
}


//This is a Mongoose instance method that generates a JWT Access Token for a user.
//You're adding a custom function to every User document.
/*
you can simply write:

const accessToken = await user.generateAccessToken();
*/
userSchema.methods.gernerateAccessToken= function () {//async is not required because it is faster
    return jwt.sign(//to generate token

        //payload
        {
            _id:this._id,
            email:this.email,
            username:this.username,
            fullname:this.fullname
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY,
        }
    )
}

userSchema.methods.gernerateRefreshToken= function () {//async is not required because it is faster
    return jwt.sign(//to generate token

        //payload
        {
            _id:this._id //in referesh token information will be less because the refresh will happen many time
        },//Used to get a new access token when the access token expires.
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY,
        }
    )
}
export const User=mongoose.model("User",userSchema);
