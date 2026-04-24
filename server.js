const express =require('express');
const cors=require('cors');
const mongoose=require('mongoose');
const router=require('./routers/authRoutes')
const rateLimit=require("express-rate-limit")
require('dotenv').config();
const app=express()
app.use(cors())
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  message: {
    message: "Too many requests, please try again later"
  }
});
app.use(express.json())
app.use("/api/auth",router);
app.use("/api/projects", require("./routers/projectRoute"));
app.use("/api/ai",aiLimiter,require("./routers/airoute"))
const connectdb = async () => {
    try{
        await mongoose.connect(process.env.mongodb);
        console.log("mongodb was connected successfully")
    }
    catch(err){
        console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1); // stop server if DB fails
    }
}
connectdb();
app.get('/',(req,res)=>{
    res.send('server is running on port 3450')
})
const PORT = process.env.PORT || 3450;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});