import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js"
export const verifyJWT=asyncHandler(async(req,res,next)=>{
    //request has cookie access
    //so we need to clear the cookie 
    try {
        const token=req.cookies?.accessToken||req.header("Authorization")?.replace("Bearer","")
    
        if(!token){
            throw new ApiError(401,"Unauthorized access")
        }
        //now we need to verify using the jwt that the token is matching or not
        const decodeToken=jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
        const user=await User.findById(decodeToken?._id). //we use _id becaiuse we declared it has _id while jwt.sign
        select("-password -refreshToken")
    
        if(!user){
            throw new ApiError(401,"Invalid Access Token")
        }
        req.user=user;
        next()
    } catch (error) {
        throw new ApiError(401,error?.message||"Invalid access token")
    }
})
