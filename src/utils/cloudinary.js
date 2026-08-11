import { v2 as cloudinary } from 'cloudinary';
import fs from "fs";
// (async function() {

    // Configuration
    cloudinary.config({ 
        cloud_name: 'kusj4mur', 
        api_key: '256431339818538', 
        api_secret: '<your_api_secret>' // Click 'View API Keys' above to copy your API secret
    });
    

    const uploadOnCloudinary=async (localFilePath)=>{
        try{
            if(!localFilePath)return null;
            const response=await cloudinary.uploader.upload(localFilePath,{
                resource_type:"auto"
            })
            console.log("file uploaded on Cloudinary",response.url);
            return response;
        }
        catch(error){
            fs.unlinkSync(localFilePath);//remove the locally saved temporary file as the upload operation got failed
            return null;
        }
    }
    export {uploadOnCloudinary}
