import express from 'express'
import { User } from '../models/User.js'


const router = express.Router()

router.get("/user-data",async (req,res)=>{
    const {id}=req.user;
    try{
        const userData=await User.findById(id);

        res.status(200).json({success:true,message:"user data fetched",userData:userData})

    }catch(e){
        console.log("error while geting user data");
        res.status(500).json({success:false,message:"failed to fetch user data"});
    }
})

export default router