const User = require("../models/User")
const jwt=require('jsonwebtoken')
const bcrypt = require("bcryptjs");
require('dotenv').config();
const register=async(req,res)=>{
    try{
        const {name,email,password,confirmpassword}=req.body;
        if(!name||!email||!password||!confirmpassword){
            return res.status(400).json({
                message:'Please fill all the fields'
            })

        }
        if(password!==confirmpassword){
            return res.status(400).json({
                message:'Password does not match'
            })
        }
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({
                message:'User already exists'
            })
        }
        const hashedPassword = await bcrypt.hash(password,12);
        const user=await User.create({name,email,password:hashedPassword})
        res.json({
      msg: "User registered successfully",
      user
    });


    }
    catch(err){
        console.log(err)
        res.status(500).json({ err: err.message });
    }
}
const Login=async(req,res)=>{
    try{
    const {email,password}=req.body
    if(!email||!password){
        console.log("Please fill all the details");
        return res.status(400).json({
            message:'Please fill all the details'
        })
    }
    const user=await User.findOne({email})
    if(!user){
        console.log("User not found");
        return res.status(400).json({
            message:'User not found'
        })
    }
    const ismatch=await bcrypt.compare(password,user.password)
    if(!ismatch){
        return res.status(400).json({
            message:'Password incorrect'
        })
    }
    const secret_key=process.env.secretkey
    const refreshkey=process.env.refresh_secret_key
    const accesstoken=jwt.sign({id:user.id,name:user.name},secret_key,{expiresIn:"15m"})
    const refreshtoken=jwt.sign({id:user.id,name:user.name},refreshkey,{expiresIn:"7d"})
    user.refreshToken=refreshtoken
    await user.save()
    res.cookie("refreshToken", refreshtoken, {
  httpOnly: true,   // cannot access via JS
  secure: true,    // true in production (https)
  sameSite: "strict"
});

        res.json({
        accesstoken:accesstoken
        });

}
    catch(err){
        res.status(500).json({
            err:err.message
        })
    }


}
const refreshAccessToken=async(req,res)=>{
   try{ const{refreshToken}=req.body
    if(!refreshToken){
        return res.status(400).json({
            message:"No refresh token"
        })
    }
    const decode=jwt.verify(refreshToken,process.env.refresh_secret_key)
    const user=await User.findById(decode.id)
    if(!user||user.refreshToken!==refreshToken){
        return res.status(403).json({
            message:'Invalid refresh token'
        })
    }
    const newaccesstoken=jwt.sign({id:user.id,name:user.name},process.env.secretkey,{
        expiresIn:"15m"
    })
    res.json({ accessToken: newaccesstoken })
   }
   catch(err){
    res.status(500).json({message:err.message})
   }
}
module.exports={register,Login,refreshAccessToken}
