import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.models.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
//this function is 
const generateAccessAndRefreshTokens=async(userId)=>{
    try{
        const user=await User.findById(userId)
        const accessToken=user.gernerateAccessToken()
        const refreshToken=user.gernerateRefreshToken()

        user.refreshToken=refreshToken
        await user.save({validateBeforeSave:false}) //it is builtin function that is used to validate or not validate before save

        return {accessToken,refreshToken}
    }
    catch(error){
        throw new ApiError(500,"Something went Wrong!")
    }
}
const registerUser = asyncHandler(async (req, res) => {
    //steps to register user
    //get user details from frontend
    //validation-not empty
    //check if user already exists\:username,email
    //check for images,check for avatar
    //upload them to cloudinary,avatar
    //create user object-create entry in db
    //remove password and refresh token field from response
    //check for user creation
    //return res

    const { fullName, username, password, email } = req.body;

    console.log("email", email);

    if (
        //hover on some to get to know what is some
        [fullName, email, username, password].some((field) =>
            field?.trim() === ""
        )
    ) {
        throw new ApiError(400, "All fields are required");
    }

    const existedUser = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (existedUser) {
        throw new ApiError(4009, "User with email or usernam already exists");
    }


    //multer gives us access of files
    const avatarLocalPath = req.files?.avatar?.[0]?.path;
    // const coverImageLocalPath = req.files?.coverImage?.[0]?.path;

    let coverImageLocalPath;

    if (
        req.files &&
        Array.isArray(req.files.coverImage) &&
        req.files.coverImage.length > 0
    ) {
        coverImageLocalPath = req.files.coverImage[0].path;
    }


    // if (!avatarLocalPath) {
    //     throw new ApiError(400, "Avatar file is required");
    // }

    let avatar;
    let coverImage;

    //handle avatar only if user sends avatar
    if (avatarLocalPath) {
        avatar = await uploadOnCloudinary(avatarLocalPath);
    }

    if (coverImageLocalPath) {
        coverImage = await uploadOnCloudinary(coverImageLocalPath);
    }

    // if (!avatar) {
    //     throw new ApiError(400, "Avatar file is required");
    // }

    const user = await User.create({
        fullname: fullName,

        //if avatar is uploaded use Cloudinary URL
        //otherwise use default value because avatar is required in User model
        avatar: avatar?.url || "default-avatar",

        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    });

    const createdId = await User.findById(user._id).select(

        //- means dont select we use space to add another data
        "-password -refreshToken"
    );

    if (!createdId) {
        throw new ApiError(
            500,
            "Something went wrong while registering the user"
        );
    }

    return res.status(201).json(
        new ApiResponse(
            200,
            createdId,
            "User registerd successfully"
        )
    );
});
const loginUser=asyncHandler(async(req,res)=>{
    //first bring data from req.body
    //username or email 
    //find the user
    //check the password
    //access and refresh token generate and give to the user
    //send secure cookie


    const {password,email,username}=req.body;
    if(!(username||email)){
        throw new ApiError(404,"Please enter username or password");
    }
    const user=await User.findOne({
        $or:[{email},{username}]//or allows you to pass the data in the object
    })
    if(!user){
        throw new ApiError(404,"User not exists")
    }
    const isPasswordValid=await user.isPasswordCorrect(password)
    if(!isPasswordValid){
        throw new ApiError(401,"Invalid credentials")
    }
    const {accessToken,refreshToken}= await generateAccessAndRefreshTokens(user._id)

    const loggedInUser=await User.findById(user._id).select("-password -refreshToken")

    
    //By default cookies are allowed to modified by the anyone on teh frontend but by this 
    //thses cookie are modified by only server
    const options={
        httpOnly:true,
//This means JavaScript running in the browser cannot directly access the cookie.
// For example, frontend JavaScript cannot do:
// document.cookie
        secure:true  //Only send this cookie over HTTPS
    }
    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(
            200,
            {
                user:loggedInUser,accessToken,refreshToken
            },
            "User loggedIn suceesfully"
        )
    )
})
const logOutUser=asyncHandler(async(req,res)=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{refreshToken:undefined}
        },
        {
            new:true
        }
    )
     const options={
        httpOnly:true,
        secure:true  //Only send this cookie over HTTPS
    }
    return res.status(200).clearCookie("accessToken",options).clearCookie("refreshToken",options).json(
        new ApiResponse(200,{},"User logged Out")
    )
})
//endpoint creation for refreshtoken
const refreshAccessToken=asyncHandler(async(req,res)=>{
    //when some hit endpoint we access it through the cookies
    //than its sends refresh token
    //     Access token expires
//         ↓
// Request gets rejected
//         ↓
// Client sends refresh token
//         ↓
// Server verifies refresh token
//         ↓
// Server generates NEW access token
//         ↓
// Client uses the new access token
//         ↓
// Continue using the app
  const incomingRefreshToken=req.cookies.refreshToken||req.body.refreshToken;
  if(!incomingRefreshToken){
    throw new ApiError(401,"unauthorized request")
  }
  try {
    const decodedToken=jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    )
  
    //now find that user by id
    const user=User.findById(decodedToken?._id)
     if(!user){
      throw new ApiError(401,"Invalid refresh token ")
    }
    if(incomingRefreshToken!==user?.refreshToken){
      throw new ApiError(401,"Refresh token is expired or used")
    }
    const options={
      httpOnly:true,
      secure:true
    }
  
    const {newaccessToken,newrefreshToken}=await generateAccessAndRefreshTokens(user._id)
  
    return res.status(200)
    .cookie("accessToken",newaccessToken,options)
    .cookie("refreshToken",newrefreshToken,options)
    .json(
      new ApiResponse(
          200,
          {newaccessToken,newrefreshToken},
          "Access token refreshed"
      )
    )
  } catch (error) {
    throw new ApiError(401,error?.message||"Invalid refereshToken")
  }
})
export { registerUser,
         loginUser,
         logOutUser,
         refreshAccessToken
 };