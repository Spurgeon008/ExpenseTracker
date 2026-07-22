import User from '../models/userModel.js';
import jwt from "jsonwebtoken";


const JWT_SECRET = "TheTOken"


export default async function authMiddleware(req,res,next){


    // Grab a token 

    const authHeader = req.headers.authorization
    
    if(!authHeader || !authHeader.startsWith("Bearer ")){
        return res.status(401).json({sucess:false,message:"Not authorized or token"})
    }

    const token = authHeader.split(" ")[1];

    try {
        const payload = jwt.verify(token,JWT_SECRET)
        const user = await User.findById(payload.id).select("-password")
        
        if(!user) return res.status(401).json({sucess:false,message:"User not found"})
            
        req.user = user 
        next()

    } catch (error) {
        console.error("JWT verification failed",error)
        return res.status(401).json({sucess:false,message:"Token Invalid "})        
    }
}