class ApiError extends Error{ //"Create a new class called ApiError that has all the properties of the normal JavaScript Error."
    constructor(
        statusCode,
        message="Something went wrong",
        errors=[],
        stack=""
    )
//     Whenever you create an object
//     this constructor runs.
//     new ApiError(...)
//     ex-throw new ApiError(
//     404,
//     "User not found"
// )
    {
        super(message);
        this.statusCode=statusCode
        this.data=null
        this.message=message
        this.success=false
        this.errors=errors

        if(stack){
            this.stack=stack
        }
        else{
            Error.captureStackTrace(this,this.constructor)
        }
    }
}
export {ApiError}