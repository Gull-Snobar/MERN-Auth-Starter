import express from "express";
import dotenv from "dotenv";

// 1. LOAD ENV VARIABLES FIRST
dotenv.config(); 

import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB  from "./config/db";
import router from "./routes/auth";


// 2. Connect to Database (now that env vaError:connect ECONNREFUSED 127.0.0.1:5000rs are loaded)
connectDB();

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.send("Auth API Running...");
});

app.use("/api/auth", router);

const PORT = process.env.PORT || 5000;
app.listen(5000, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
