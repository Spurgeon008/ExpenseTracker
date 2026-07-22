import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import userRouter from "./route/userRoute.js";
import incomeRouter from "./route/incomeRoute.js";


const app = express();
const port = 4000;


//Middlewares
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({extended:true}));


// DB 
connectDB();


// Routes
app.use("/api/user",userRouter)
app.use("/api/income",incomeRouter)

app.get('/',(req,res)=>{
    res.send("API Is Working")
})

app.listen(port,()=>{
    console.log(`Server Started on http://localhost:${port}`)
})