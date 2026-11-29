import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectToDatabase } from "./config/db.js";
import authRouter from "./routes/Authroutes.js";
import projectRouter from "./routes/Projectroutes.js";
const app = express();
connectToDatabase()
app.set('trust proxy', 1);

await

app.use(cors({origin: process.env.ORIGINS.split(","), credentials: true}))
app.use(cookieParser())
app.use(express.json())
app.get("/", (req, res)=> res.send("Server is Live!"))
app.use('/api/auth',authRouter)
app.use("/api/projects", projectRouter)
//Centralized error handler
app.use((rr, _req, res, _next)=>{
    console.error(`[ERROR] ${err.messages}`);
    res.status(500).json({error: err.messages})
})
const port = process.env.PORT || 3000;
app.listen(port,()=>{
    console.log(`Server is running at http://localhost:${port}`)
})