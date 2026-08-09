class ApiResponse{
    constructor(statusCode,data,message="Success"){
        this.statusCode=statusCode
        this.data=null
        this.message=message
        this.success=statusCode<400
    }
}
export { ApiResponse }
// This creates a blueprint for all successful API responses.
// Instead of writing
// res.status(200).json({
//     success: true,
//     message: "User fetched successfully",
//     data: user
// })
// everywhere, you create one object.